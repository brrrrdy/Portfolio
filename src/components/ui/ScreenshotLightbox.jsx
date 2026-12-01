import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import "../../styles/lightbox.css";

const pick = (field, language) => field?.[language] || field?.en || "";

// Pull the arrow's end back a little so the head sits just outside the target ring
const ARROW_GAP = 10;

function Annotation({ annotation, index, size, isActive, onToggle, language, markerId }) {
  const { target, label } = annotation;
  const tx = (target.x / 100) * size.width;
  const ty = (target.y / 100) * size.height;
  const lx = (label.x / 100) * size.width;
  const ly = (label.y / 100) * size.height;

  const dx = tx - lx;
  const dy = ty - ly;
  const length = Math.hypot(dx, dy) || 1;
  const ex = tx - (dx / length) * ARROW_GAP;
  const ey = ty - (dy / length) * ARROW_GAP;

  const title = pick(annotation.title, language);
  const note = pick(annotation.note, language);

  return (
    <>
      <svg
        className={`annotation-arrow ${isActive ? "active" : ""}`}
        width={size.width}
        height={size.height}
        aria-hidden="true"
      >
        <line x1={lx} y1={ly} x2={ex} y2={ey} markerEnd={`url(#${markerId})`} />
      </svg>

      <span
        className={`annotation-target ${isActive ? "active" : ""}`}
        style={{ left: `${target.x}%`, top: `${target.y}%` }}
        aria-hidden="true"
      />

      <button
        type="button"
        className={`annotation-callout ${isActive ? "active" : ""}`}
        style={{ left: `${label.x}%`, top: `${label.y}%` }}
        aria-expanded={isActive}
        onClick={() => onToggle(index)}
      >
        <span className="annotation-number">{index + 1}</span>
        <span className="annotation-title">{title}</span>
        {isActive && note && <span className="annotation-note">{note}</span>}
      </button>
    </>
  );
}

export default function ScreenshotLightbox({
  screenshots,
  startIndex,
  language,
  labels,
  onClose,
}) {
  const [index, setIndex] = useState(startIndex);
  const [activeAnnotation, setActiveAnnotation] = useState(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  // Dev-only: live x/y readout for placing annotations
  const [cursor, setCursor] = useState(null);
  const [copied, setCopied] = useState(false);
  const frameRef = useRef(null);
  const closeRef = useRef(null);
  const markerId = `arrowhead-${useId().replace(/:/g, "")}`;

  const shot = screenshots[index];
  const annotations = shot.annotations || [];
  const hasMultiple = screenshots.length > 1;

  const go = (step) => {
    setIndex((i) => (i + step + screenshots.length) % screenshots.length);
    setActiveAnnotation(null);
  };

  // Keyboard: Esc closes, arrows move between screenshots
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (hasMultiple && e.key === "ArrowRight") go(1);
      if (hasMultiple && e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Lock page scroll while open and move focus into the dialog
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  // Track the rendered image size so arrows can be drawn in pixels
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const toPercent = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const round = (n) => Math.round(n * 10) / 10;
    return {
      x: round(((e.clientX - rect.left) / rect.width) * 100),
      y: round(((e.clientY - rect.top) / rect.height) * 100),
      px: e.clientX - rect.left,
      py: e.clientY - rect.top,
    };
  };

  const copyCoords = (e) => {
    const { x, y } = toPercent(e);
    navigator.clipboard?.writeText(`{ "x": ${x}, "y": ${y} }`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  const toggleAnnotation = (i) =>
    setActiveAnnotation((current) => (current === i ? null : i));

  return (
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={pick(shot.alt, language)}
      onClick={onClose}
    >
      <div className="lightbox" onClick={(e) => e.stopPropagation()}>
        <button
          ref={closeRef}
          type="button"
          className="lightbox-close"
          aria-label={labels.close}
          onClick={onClose}
        >
          ×
        </button>

        <div className="lightbox-stage">
          {hasMultiple && (
            <button
              type="button"
              className="lightbox-nav prev"
              aria-label={labels.previous}
              onClick={() => go(-1)}
            >
              ‹
            </button>
          )}

          <div
            className={`lightbox-frame ${activeAnnotation !== null ? "has-active" : ""}`}
            ref={frameRef}
          >
            <img
              className="lightbox-image"
              src={shot.src}
              alt={pick(shot.alt, language)}
              {...(import.meta.env.DEV && {
                onMouseMove: (e) => setCursor(toPercent(e)),
                onMouseLeave: () => setCursor(null),
                onClick: copyCoords,
              })}
            />

            {import.meta.env.DEV && cursor && (
              <span
                className="coord-readout"
                style={{ left: cursor.px, top: cursor.py }}
                aria-hidden="true"
              >
                {copied ? "copied!" : `x: ${cursor.x}  y: ${cursor.y}`}
              </span>
            )}

            <svg className="annotation-defs" width="0" height="0" aria-hidden="true">
              <defs>
                <marker
                  id={markerId}
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="7"
                  markerHeight="7"
                  orient="auto-start-reverse"
                >
                  <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
                </marker>
              </defs>
            </svg>

            {size.width > 0 &&
              annotations.map((annotation, i) => (
                <Annotation
                  key={i}
                  index={i}
                  annotation={annotation}
                  size={size}
                  isActive={activeAnnotation === i}
                  onToggle={toggleAnnotation}
                  language={language}
                  markerId={markerId}
                />
              ))}
          </div>

          {hasMultiple && (
            <button
              type="button"
              className="lightbox-nav next"
              aria-label={labels.next}
              onClick={() => go(1)}
            >
              ›
            </button>
          )}
        </div>

        {annotations.length > 0 && (
          <ol className="annotation-legend">
            {annotations.map((annotation, i) => (
              <li key={i}>
                <button
                  type="button"
                  className={activeAnnotation === i ? "active" : ""}
                  aria-expanded={activeAnnotation === i}
                  onClick={() => toggleAnnotation(i)}
                >
                  <span className="annotation-number">{i + 1}</span>
                  <span className="annotation-title">
                    {pick(annotation.title, language)}
                  </span>
                  {activeAnnotation === i && annotation.note && (
                    <span className="annotation-note">
                      {pick(annotation.note, language)}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ol>
        )}

        <p className="lightbox-caption">
          {pick(shot.alt, language)}
          {hasMultiple && (
            <span className="lightbox-count">
              {index + 1} / {screenshots.length}
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
