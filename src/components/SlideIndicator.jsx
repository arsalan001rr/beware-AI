const SLIDES = [
  { index: 0, code: '01', label: 'HOME' },
  { index: 1, code: '02', label: 'AI PROTECTION' },
  { index: 2, code: '03', label: 'FAMILYSHIELD' },
];

export default function SlideIndicator({ activeSlide, scrollProgress, onSelectSlide }) {
  return (
    <>
      {/* Subtle Top Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-[57px] right-0 left-0 z-20 h-[1px] bg-[#2A2A2A]"
      >
        <div
          className="h-full bg-[#AA88FF] transition-all duration-150"
          style={{ width: `${Math.max(5, Math.min(100, scrollProgress * 100))}%` }}
        />
      </div>

      {/* Three-Position Vertical Indicator on Right Side */}
      <aside
        aria-label="Slide navigation indicator"
        className="fixed top-1/2 right-4 z-20 hidden -translate-y-1/2 flex-col items-end gap-4 md:flex lg:right-7"
      >
        {SLIDES.map((s) => {
          const isActive = activeSlide === s.index;
          return (
            <button
              key={s.code}
              type="button"
              onClick={() => onSelectSlide(s.index)}
              aria-label={`Jump to ${s.label}`}
              className="group flex items-center gap-2.5"
            >
              <span
                className={`text-[10px] font-bold tracking-[0.2em] transition ${
                  isActive
                    ? 'text-[#AA88FF] opacity-100'
                    : 'text-[#8A8A8A] opacity-0 group-hover:opacity-100'
                }`}
              >
                {s.code}
              </span>
              <span
                className={`block rounded-full transition-all ${
                  isActive
                    ? 'h-8 w-1.5 bg-[#AA88FF] shadow-[0_0_12px_rgba(170,136,255,0.65)]'
                    : 'h-3 w-1 bg-[#2A2A2A] group-hover:bg-[#8A8A8A]'
                }`}
              />
            </button>
          );
        })}
      </aside>
    </>
  );
}
