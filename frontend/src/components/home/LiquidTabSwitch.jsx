import { useEffect, useRef } from "react";
import Matter from "matter-js";
import { Link2, Upload } from "lucide-react";

const DROPLET_COUNT = 18; // 9 columns x 2 rows = smooth capsule
const DROPLET_RADIUS = 11.5;
const DROP_FLOOR_OFFSET = 32; // px below the pill track where liquid drops & splashes

function computePillTargets(rect, containerWidth, containerHeight) {
  if (!rect || rect.width === 0) {
    return Array.from({ length: DROPLET_COUNT }, (_, i) => ({
      x: containerWidth * 0.25 + (i % 9) * 10,
      y: containerHeight * 0.5,
    }));
  }

  const cols = 9;
  const rows = 2;
  const padX = Math.min(14, rect.width * 0.12);
  const usableW = Math.max(20, rect.width - padX * 2);
  const rowTop = rect.top + rect.height * 0.36;
  const rowBot = rect.top + rect.height * 0.64;

  const targets = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tx = rect.left + padX + (usableW * c) / (cols - 1);
      const ty = r === 0 ? rowTop : rowBot;
      targets.push({ x: tx, y: ty });
    }
  }
  return targets;
}

export default function LiquidTabSwitch({ activeTab, onChange }) {
  const containerRef = useRef(null);
  const urlBtnRef = useRef(null);
  const uploadBtnRef = useRef(null);
  const circleRefs = useRef([]);

  const engineRef = useRef(null);
  const dropletsRef = useRef([]);
  const targetsRef = useRef([]);
  const modeRef = useRef("gather"); // "drop" | "gather"
  const activeTabRef = useRef(activeTab);
  const wallsRef = useRef([]);

  const getTabRect = (tab) => {
    const container = containerRef.current;
    const btn = tab === "url" ? urlBtnRef.current : uploadBtnRef.current;
    if (!container || !btn) return null;
    return {
      left: btn.offsetLeft,
      top: btn.offsetTop,
      width: btn.offsetWidth,
      height: btn.offsetHeight,
    };
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const { Engine, World, Bodies, Body, Events } = Matter;
    const engine = Engine.create({
      gravity: { x: 0, y: 1.75, scale: 0.001 },
    });
    engineRef.current = engine;

    const width = container.offsetWidth || 280;
    const height = container.offsetHeight || 40;
    const initialRect = getTabRect(activeTabRef.current);
    const initialTargets = computePillTargets(initialRect, width, height);
    targetsRef.current = initialTargets;

    // Static boundaries: floor below the pill track so liquid can drop down & splash
    const floorY = height + DROP_FLOOR_OFFSET + 20;
    const walls = [
      Bodies.rectangle(width / 2, floorY, width + 120, 40, { isStatic: true, restitution: 0.35 }),
      Bodies.rectangle(-24, height / 2, 48, height + 160, { isStatic: true }),
      Bodies.rectangle(width + 24, height / 2, 48, height + 160, { isStatic: true }),
    ];
    wallsRef.current = walls;
    World.add(engine.world, walls);

    // Spawn liquid droplets at initial pill targets
    const droplets = initialTargets.map((t) =>
      Bodies.circle(t.x, t.y, DROPLET_RADIUS, {
        restitution: 0.35,
        friction: 0.02,
        frictionAir: 0.045,
        density: 0.002,
        collisionFilter: { group: 0 },
      })
    );
    dropletsRef.current = droplets;
    World.add(engine.world, droplets);

    // Physics force step: either free-fall drop or spring gather into target pill
    Events.on(engine, "beforeUpdate", () => {
      if (modeRef.current !== "gather") return;
      const targets = targetsRef.current;
      for (let i = 0; i < droplets.length; i++) {
        const body = droplets[i];
        const target = targets[i];
        if (!target) continue;

        const dx = target.x - body.position.x;
        const dy = target.y - body.position.y;

        // Counteract gravity + apply spring pull toward target pill slot
        const fx = dx * 0.00042 - body.velocity.x * 0.014;
        const fy = dy * 0.00052 - body.velocity.y * 0.014 - engine.gravity.y * engine.gravity.scale * body.mass;
        Body.applyForce(body, body.position, { x: fx, y: fy });
      }
    });

    let rafId;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(32, now - lastTime);
      lastTime = now;
      Engine.update(engine, dt || 16.67);

      for (let i = 0; i < droplets.length; i++) {
        const el = circleRefs.current[i];
        const body = droplets[i];
        if (el && body) {
          el.setAttribute("cx", body.position.x.toFixed(2));
          el.setAttribute("cy", body.position.y.toFixed(2));
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    const handleResize = () => {
      const w = container.offsetWidth || 280;
      const h = container.offsetHeight || 40;
      const rect = getTabRect(activeTabRef.current);
      targetsRef.current = computePillTargets(rect, w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      World.clear(engine.world, false);
      Engine.clear(engine);
    };
  }, []);

  // Trigger drop -> splash beside -> rearrange into pill on tab switch
  useEffect(() => {
    if (activeTabRef.current === activeTab) return;
    const prevTab = activeTabRef.current;
    activeTabRef.current = activeTab;

    const container = containerRef.current;
    const droplets = dropletsRef.current;
    if (!container || !droplets.length) return;

    const width = container.offsetWidth || 280;
    const height = container.offsetHeight || 40;
    const nextRect = getTabRect(activeTab);
    targetsRef.current = computePillTargets(nextRect, width, height);

    // Direction toward the newly selected tab
    const dir = activeTab === "upload" && prevTab === "url" ? 1 : -1;

    // Phase 1: Drop down under gravity and splash sideways
    modeRef.current = "drop";
    droplets.forEach((body, idx) => {
      Matter.Body.setVelocity(body, {
        x: dir * (1.8 + Math.random() * 2.6) + (idx % 3 - 1) * 0.4,
        y: 1.2 + Math.random() * 2.4,
      });
    });

    // Phase 2: Rearrange droplets up into the new tab pill
    const gatherTimer = setTimeout(() => {
      modeRef.current = "gather";
    }, 300);

    return () => clearTimeout(gatherTimer);
  }, [activeTab]);

  return (
    <div
      ref={containerRef}
      className="relative inline-flex items-center bg-[#F4F4F1] p-1 rounded-full border border-black/10 isolate select-none"
    >
      {/* Liquid Metaball Physics Layer */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none overflow-visible z-0"
      >
        <defs>
          <filter id="eden-liquid-goo" x="-20%" y="-40%" width="140%" height="260%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="4.8" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
              result="goo"
            />
          </filter>
        </defs>
        <g filter="url(#eden-liquid-goo)">
          {Array.from({ length: DROPLET_COUNT }).map((_, idx) => (
            <circle
              key={idx}
              ref={(el) => {
                circleRefs.current[idx] = el;
              }}
              cx={0}
              cy={0}
              r={DROPLET_RADIUS}
              fill="#111111"
            />
          ))}
        </g>
      </svg>

      {/* Interactive Tab Buttons with mix-blend-difference over the liquid */}
      <button
        ref={urlBtnRef}
        type="button"
        onClick={() => onChange("url")}
        className="relative z-10 flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer border-0 bg-transparent text-white mix-blend-difference"
      >
        <Link2 size={13} />
        <span>Link Analysis</span>
      </button>

      <button
        ref={uploadBtnRef}
        type="button"
        onClick={() => onChange("upload")}
        className="relative z-10 flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer border-0 bg-transparent text-white mix-blend-difference"
      >
        <Upload size={13} />
        <span>Media Upload</span>
      </button>
    </div>
  );
}
