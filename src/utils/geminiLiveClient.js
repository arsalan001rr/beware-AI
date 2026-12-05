import { GoogleGenAI, Modality } from '@google/genai';

function float32ToInt16Base64(float32Array) {
  const int16 = new Int16Array(float32Array.length);
  for (let i = 0; i < float32Array.length; i++) {
    const s = Math.max(-1, Math.min(1, float32Array[i]));
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToFloat32(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 32768;
  }
  return float32;
}

export async function createGeminiLiveSession({
  token,
  model,
  onStateChange,
  onTranscript,
  onAudioLevel,
  onError,
  onClose,
}) {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw Object.assign(
      new Error('Microphone access is not supported in this browser.'),
      { code: 'MIC_UNSUPPORTED' }
    );
  }

  let mediaStream;
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        sampleRate: 16000,
        echoCancellation: true,
        noiseSuppression: true,
      },
    });
  } catch (err) {
    throw Object.assign(
      new Error(
        err?.name === 'NotAllowedError'
          ? 'Microphone permission was denied. You can still use Text Chat below.'
          : 'Could not access your microphone.'
      ),
      { code: 'MIC_PERMISSION_DENIED' }
    );
  }

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const inputCtx = new AudioCtx({ sampleRate: 16000 });
  const outputCtx = new AudioCtx({ sampleRate: 24000 });

  let isMuted = false;
  let closed = false;
  let nextPlayTime = 0;
  let activeSources = [];
  let levelRaf = null;
  let session = null;

  const sourceNode = inputCtx.createMediaStreamSource(mediaStream);
  const analyser = inputCtx.createAnalyser();
  analyser.fftSize = 64;
  const processor = inputCtx.createScriptProcessor(2048, 1, 1);

  sourceNode.connect(analyser);
  analyser.connect(processor);
  processor.connect(inputCtx.destination);

  const freqData = new Uint8Array(analyser.frequencyBinCount);
  const pumpAudioLevel = () => {
    if (closed) return;
    analyser.getByteFrequencyData(freqData);
    let sum = 0;
    for (let i = 0; i < freqData.length; i++) sum += freqData[i];
    const avg = sum / freqData.length / 255;
    onAudioLevel?.(isMuted ? 0 : avg);
    levelRaf = requestAnimationFrame(pumpAudioLevel);
  };
  levelRaf = requestAnimationFrame(pumpAudioLevel);

  const stopPlaybackQueue = () => {
    for (const src of activeSources) {
      try {
        src.stop();
      } catch {
        // Ignore already stopped source
      }
    }
    activeSources = [];
    nextPlayTime = outputCtx.currentTime;
  };

  const enqueuePcmAudio = (base64Data) => {
    if (closed) return;
    if (outputCtx.state === 'suspended') {
      outputCtx.resume().catch(() => {});
    }
    const float32 = base64ToFloat32(base64Data);
    const buffer = outputCtx.createBuffer(1, float32.length, 24000);
    buffer.getChannelData(0).set(float32);

    const src = outputCtx.createBufferSource();
    src.buffer = buffer;
    src.connect(outputCtx.destination);

    const startAt = Math.max(outputCtx.currentTime, nextPlayTime);
    src.start(startAt);
    nextPlayTime = startAt + buffer.duration;
    activeSources.push(src);

    src.onended = () => {
      activeSources = activeSources.filter((s) => s !== src);
      if (activeSources.length === 0 && !closed) {
        onStateChange?.('listening');
      }
    };
  };

  const cleanup = () => {
    if (closed) return;
    closed = true;
    if (levelRaf) cancelAnimationFrame(levelRaf);
    stopPlaybackQueue();
    try {
      processor.disconnect();
      analyser.disconnect();
      sourceNode.disconnect();
    } catch {
      // Ignore disconnect errors
    }
    for (const track of mediaStream.getTracks()) {
      track.stop();
    }
    inputCtx.close().catch(() => {});
    outputCtx.close().catch(() => {});
    try {
      session?.close();
    } catch {
      // Ignore close errors
    }
  };

  onStateChange?.('connecting');

  try {
    const ai = new GoogleGenAI({
      apiKey: token,
      httpOptions: { apiVersion: 'v1alpha' },
    });

    session = await ai.live.connect({
      model,
      config: {
        responseModalities: [Modality.AUDIO],
      },
      callbacks: {
        onopen: () => {
          if (!closed) {
            onStateChange?.('listening');
          }
        },
        onmessage: (msg) => {
          if (closed) return;
          const sc = msg?.serverContent;
          if (!sc) return;

          if (sc.interrupted) {
            stopPlaybackQueue();
            onStateChange?.('listening');
          }

          if (sc.inputTranscription?.text) {
            onTranscript?.({
              role: 'user',
              text: sc.inputTranscription.text,
              streaming: true,
            });
          }

          if (sc.outputTranscription?.text) {
            onTranscript?.({
              role: 'assistant',
              text: sc.outputTranscription.text,
              streaming: true,
            });
          }

          if (sc.modelTurn?.parts) {
            for (const part of sc.modelTurn.parts) {
              if (part?.inlineData?.data) {
                onStateChange?.('speaking');
                enqueuePcmAudio(part.inlineData.data);
              } else if (part?.text) {
                onTranscript?.({
                  role: 'assistant',
                  text: part.text,
                  streaming: true,
                });
              }
            }
          }

          if (sc.turnComplete) {
            if (activeSources.length === 0) {
              onStateChange?.('listening');
            }
          }
        },
        onerror: (err) => {
          onError?.(err?.message || 'Gemini Live connection error.');
        },
        onclose: () => {
          cleanup();
          onClose?.();
        },
      },
    });
  } catch (err) {
    cleanup();
    throw err;
  }

  processor.onaudioprocess = (event) => {
    if (closed || isMuted || !session) return;
    const channel = event.inputBuffer.getChannelData(0);
    const base64Pcm = float32ToInt16Base64(channel);
    try {
      session.sendRealtimeInput({
        audio: {
          data: base64Pcm,
          mimeType: 'audio/pcm;rate=16000',
        },
      });
    } catch {
      // Ignore transient send errors during disconnect
    }
  };

  return {
    setMuted(muted) {
      isMuted = Boolean(muted);
    },
    interrupt() {
      stopPlaybackQueue();
      onStateChange?.('listening');
    },
    sendText(text) {
      if (closed || !session || !text.trim()) return;
      onStateChange?.('thinking');
      session.sendClientContent({
        turns: [{ role: 'user', parts: [{ text: text.trim() }] }],
        turnComplete: true,
      });
    },
    disconnect() {
      cleanup();
      onClose?.();
    },
  };
}
