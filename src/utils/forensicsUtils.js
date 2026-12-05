export async function computeSha256FromBuffer(arrayBuffer) {
  const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function computeSha256FromText(text) {
  const encoder = new TextEncoder();
  return computeSha256FromBuffer(encoder.encode(String(text || '')).buffer);
}

export function validateCoordinates(latInput, lngInput) {
  const latStr = String(latInput ?? '').trim();
  const lngStr = String(lngInput ?? '').trim();
  if (!latStr || !lngStr) {
    return { valid: false, error: 'Both latitude and longitude are required.' };
  }
  const lat = Number(latStr);
  const lng = Number(lngStr);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return { valid: false, error: 'Coordinates must be valid numbers.' };
  }
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return { valid: false, error: 'Latitude must be -90..90 and longitude -180..180.' };
  }
  if (lat === 0 && lng === 0) {
    return { valid: false, error: 'Null Island (0, 0) is rejected as invalid placeholder coordinates.' };
  }
  return { valid: true, latitude: Number(lat.toFixed(6)), longitude: Number(lng.toFixed(6)) };
}

export function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function readString(view, offset, length) {
  let out = '';
  for (let i = 0; i < length; i++) {
    const code = view.getUint8(offset + i);
    if (code === 0) break;
    out += String.fromCharCode(code);
  }
  return out;
}

function readRational(view, offset, littleEndian) {
  const num = view.getUint32(offset, littleEndian);
  const den = view.getUint32(offset + 4, littleEndian);
  return den === 0 ? 0 : num / den;
}

export function extractJpegExifMetadata(arrayBuffer) {
  try {
    const view = new DataView(arrayBuffer);
    if (view.byteLength < 12 || view.getUint16(0, false) !== 0xffd8) {
      return { hasExif: false, hasGps: false, note: 'Not a JPEG file or no EXIF header.' };
    }

    let offset = 2;
    while (offset + 4 < view.byteLength) {
      const marker = view.getUint16(offset, false);
      offset += 2;
      if (marker === 0xffe1) {
        const size = view.getUint16(offset, false);
        if (offset + 8 <= view.byteLength && readString(view, offset + 2, 4) === 'Exif') {
          const tiffStart = offset + 8;
          const littleEndian = view.getUint16(tiffStart, false) === 0x4949;
          const firstIfdOffset = view.getUint32(tiffStart + 4, littleEndian);
          const ifd0 = tiffStart + firstIfdOffset;
          const entries = view.getUint16(ifd0, littleEndian);

          let gpsIfdPointer = null;
          let dateTimeStr = null;

          for (let i = 0; i < entries; i++) {
            const entryOffset = ifd0 + 2 + i * 12;
            const tag = view.getUint16(entryOffset, littleEndian);
            const count = view.getUint32(entryOffset + 4, littleEndian);
            const valOffset = view.getUint32(entryOffset + 8, littleEndian);

            if (tag === 0x0132 && count <= 24) {
              dateTimeStr = readString(view, tiffStart + valOffset, count);
            }
            if (tag === 0x8825) {
              gpsIfdPointer = tiffStart + valOffset;
            }
          }

          if (!gpsIfdPointer || gpsIfdPointer + 2 >= view.byteLength) {
            return {
              hasExif: true,
              hasGps: false,
              metadataTimestamp: dateTimeStr || null,
              note: 'EXIF present, but no GPS coordinates embedded.',
            };
          }

          const gpsEntries = view.getUint16(gpsIfdPointer, littleEndian);
          let latRef = 'N';
          let lngRef = 'E';
          let latArr = null;
          let lngArr = null;

          for (let i = 0; i < gpsEntries; i++) {
            const entry = gpsIfdPointer + 2 + i * 12;
            if (entry + 12 > view.byteLength) break;
            const tag = view.getUint16(entry, littleEndian);
            const valOffset = view.getUint32(entry + 8, littleEndian);

            if (tag === 1) {
              latRef = String.fromCharCode(view.getUint8(entry + 8)) || 'N';
            } else if (tag === 3) {
              lngRef = String.fromCharCode(view.getUint8(entry + 8)) || 'E';
            } else if (tag === 2 && tiffStart + valOffset + 24 <= view.byteLength) {
              const base = tiffStart + valOffset;
              latArr = [
                readRational(view, base, littleEndian),
                readRational(view, base + 8, littleEndian),
                readRational(view, base + 16, littleEndian),
              ];
            } else if (tag === 4 && tiffStart + valOffset + 24 <= view.byteLength) {
              const base = tiffStart + valOffset;
              lngArr = [
                readRational(view, base, littleEndian),
                readRational(view, base + 8, littleEndian),
                readRational(view, base + 16, littleEndian),
              ];
            }
          }

          if (latArr && lngArr) {
            let lat = latArr[0] + latArr[1] / 60 + latArr[2] / 3600;
            let lng = lngArr[0] + lngArr[1] / 60 + lngArr[2] / 3600;
            if (latRef === 'S') lat = -lat;
            if (lngRef === 'W') lng = -lng;
            const checked = validateCoordinates(lat, lng);
            if (checked.valid) {
              return {
                hasExif: true,
                hasGps: true,
                latitude: checked.latitude,
                longitude: checked.longitude,
                metadataTimestamp: dateTimeStr || null,
                note: 'Valid EXIF GPS coordinates extracted from image metadata.',
              };
            }
          }

          return {
            hasExif: true,
            hasGps: false,
            metadataTimestamp: dateTimeStr || null,
            note: 'EXIF metadata found, but valid GPS coordinates are missing.',
          };
        }
        offset += size;
      } else if ((marker & 0xff00) !== 0xff00) {
        break;
      } else {
        if (offset + 2 > view.byteLength) break;
        offset += view.getUint16(offset, false);
      }
    }

    return { hasExif: false, hasGps: false, note: 'No EXIF GPS metadata found in image.' };
  } catch {
    return { hasExif: false, hasGps: false, note: 'Could not parse EXIF metadata.' };
  }
}

export function correlateEvidence(evidenceItems, locations) {
  const timelineNotes = [];
  const missingTimestamps = evidenceItems.filter((e) => !e.incidentTimestamp);
  if (missingTimestamps.length > 0) {
    timelineNotes.push(
      `${missingTimestamps.length} evidence item(s) (${missingTimestamps
        .map((e) => e.id)
        .join(', ')}) are missing incident timestamps.`
    );
  }

  const withTime = evidenceItems
    .filter((e) => e.incidentTimestamp)
    .map((e) => ({ ...e, parsedMs: Date.parse(e.incidentTimestamp) }))
    .filter((e) => !Number.isNaN(e.parsedMs))
    .sort((a, b) => a.parsedMs - b.parsedMs);

  if (withTime.length >= 2) {
    const spanHours = (
      (withTime[withTime.length - 1].parsedMs - withTime[0].parsedMs) /
      3600000
    ).toFixed(1);
    timelineNotes.push(
      `Timeline spans ${spanHours} hour(s) across ${withTime.length} timestamped items (displayed in local browser timezone / IST UTC+05:30 assumption).`
    );
  }

  // Detect conflicting locations (> 100 km apart)
  const geoPoints = locations.filter(
    (l) => typeof l.latitude === 'number' && typeof l.longitude === 'number'
  );
  let hasConflict = false;
  let conflictDetail = '';

  for (let i = 0; i < geoPoints.length; i++) {
    for (let j = i + 1; j < geoPoints.length; j++) {
      const dist = haversineKm(
        geoPoints[i].latitude,
        geoPoints[i].longitude,
        geoPoints[j].latitude,
        geoPoints[j].longitude
      );
      if (dist > 100) {
        hasConflict = true;
        conflictDetail = `${geoPoints[i].evidenceId} (${geoPoints[i].locationText}) and ${geoPoints[j].evidenceId} (${geoPoints[j].locationText}) are ~${Math.round(dist)} km apart.`;
        break;
      }
    }
    if (hasConflict) break;
  }

  if (hasConflict) {
    timelineNotes.push(`CONFLICTING EVIDENCE: ${conflictDetail}`);
  }

  return {
    sortedTimeline: withTime,
    timelineNotes,
    hasConflict,
    conflictDetail,
  };
}

export function buildOfflineForensicSummary(question, caseContext) {
  const ev = caseContext.evidence || [];
  const locs = caseContext.locations || [];
  const notes = caseContext.timelineNotes || [];

  return [
    `[Offline Forensic Summary — Question: "${question}"]`,
    '',
    'Extracted Facts:',
    ev.length > 0
      ? ev.map((e) => `- ${e.id} (${e.type}): ${e.summary} [SHA-256: ${e.sha256.slice(0, 12)}...]`).join('\n')
      : '- No evidence items uploaded yet.',
    '',
    'Location Findings:',
    locs.length > 0
      ? locs.map((l) => `- ${l.evidenceId}: ${l.status} — ${l.locationText} (${l.precision})`).join('\n')
      : '- UNVERIFIED: No location-bearing evidence available.',
    '',
    'Timeline & Missing Info:',
    notes.length > 0 ? notes.map((n) => `- ${n}`).join('\n') : '- No timeline inconsistencies detected.',
    '',
    'Lawful Next Steps:',
    '- Preserve original files and request official ISP/bank logs through lawful legal process.',
    '- Never attribute identity solely from an IP address or phone number.',
  ].join('\n');
}
