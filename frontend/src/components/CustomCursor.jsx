import { useEffect, useRef, useState } from "react";

export default function CustomCursor() {
  const cursorRef = useRef(null);
  const posRef = useRef({ x: -9999, y: -9999 });
  const targetRef = useRef({ x: -9999, y: -9999 });
  const rafRef = useRef(null);
  const visibleRef = useRef(false);

  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove("eden-custom-cursor-active");
      return;
    }

    document.documentElement.classList.add("eden-custom-cursor-active");
    let initialized = false;

    const tick = () => {
      if (initialized && cursorRef.current) {
        posRef.current.x += (targetRef.current.x - posRef.current.x) * 0.32;
        posRef.current.y += (targetRef.current.y - posRef.current.y) * 0.32;
        cursorRef.current.style.transform = `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0) translate(-50%, -50%)`;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    const handleMove = (e) => {
      if (!initialized) {
        initialized = true;
        posRef.current.x = e.clientX;
        posRef.current.y = e.clientY;
      }
      targetRef.current.x = e.clientX;
      targetRef.current.y = e.clientY;
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }
      const interactive = Boolean(
        e.target &&
          e.target.closest &&
          e.target.closest('a, button, input, textarea, select, [role="button"], label[for]')
      );
      setHovering(interactive);
    };

    const handleLeave = () => {
      visibleRef.current = false;
      setVisible(false);
      setPressed(false);
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);

    window.addEventListener("mousemove", handleMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", handleLeave);
    window.addEventListener("mousedown", handleDown, { passive: true });
    window.addEventListener("mouseup", handleUp, { passive: true });

    return () => {
      document.documentElement.classList.remove("eden-custom-cursor-active");
      window.removeEventListener("mousemove", handleMove);
      document.documentElement.removeEventListener("mouseleave", handleLeave);
      window.removeEventListener("mousedown", handleDown);
      window.removeEventListener("mouseup", handleUp);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [enabled]);

  if (!enabled) return null;

  const scale = pressed ? 0.8 : hovering ? 1.38 : 1;
  const rotate = hovering ? 22.5 : 0;

  return (
    <>
      <div
        ref={cursorRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          zIndex: 999998,
          pointerEvents: "none",
          mixBlendMode: "difference",
          opacity: visible ? 1 : 0,
          transform: "translate3d(-9999px, -9999px, 0) translate(-50%, -50%)",
          transition: "opacity 0.18s ease",
          willChange: "transform, opacity",
        }}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          style={{
            display: "block",
            transform: `scale(${scale}) rotate(${rotate}deg)`,
            transition: "transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <path
            d="M12 1L14.6 6.2L20.2 4.3L18.3 9.9L23.5 12.5L18.3 15.1L20.2 20.7L14.6 18.8L12 24L9.4 18.8L3.8 20.7L5.7 15.1L0.5 12.5L5.7 9.9L3.8 4.3L9.4 6.2L12 1Z"
            fill="#FF551A"
          />
        </svg>
      </div>

      <style>{`
        @media (hover: hover) and (pointer: fine) {
          html.eden-custom-cursor-active,
          html.eden-custom-cursor-active * {
            cursor: none !important;
          }
        }
      `}</style>
    </>
  );
}
