import { useEffect, useId, useRef, useState } from "react";
import Matter from "matter-js";
import { Link2, Upload } from "lucide-react";

const DROPLET_COUNT = 16;
const DROPLET_RADIUS = 10;
const PAD_X = 16;
const PAD_TOP = 8;
const DROP_SPACE_BOTTOM = 44; // extra px below pill for liquid to drop & splash

const DEFAULT_OPTIONS = [
  { id: "url", label: "Link Analysis", icon: Link2 },
  { id: "upload", label: "Media Upload", icon: Upload },
];

function computePillTargets(rect) {
  if (!rect || rect.width === 0) {
    return Array.from({ length: DROPLET_COUNT }, (_, i) => ({
      x: PAD_X + 20 + (i % 8) * 10,
      y: PAD_TOP + 18,
    }));
  }

  const cols = 8;
  const rows = 2;
  const insetX = Math.min(13, rect.width * 0.14);
  const usableW = Math.max(16, rect.width - insetX * 2);
  const rowTop = PAD_TOP + rect.top + rect.height * 0.34;
  const rowBot = PAD_TOP + rect.top + rect.height * 0.66;

  const targets = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      targets.push({
        x: PAD_X + rect.left + insetX + (usableW * c) / (cols - 1),
        y: r === 0 ? rowTop : rowBot,
      });
    }
  }
  return targets;
}

export default function LiquidTabSwitch({
  options = DEFAULT_OPTIONS,
  activeTab,
  onChange,
  size = "md",
}) {
  const rawId = useId();
  const filterId = `eden-liquid-goo-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const btnRefs = useRef({});

  const engineRef = useRef(null);
  const dropletsRef = useRef([]);
  const targetsRef = useRef([]);
  const modeRef = useRef("gather"); // "drop" | "gather"
  const activeTabRef = useRef(activeTab);

  const [dims, setDims] = useState({ width: 260, height: 40 });

  const getTabRect = (tabId) => {
    const btn = btnRefs.current[tabId];
    if (!btn) return null;
    return {
      left: btn.offsetLeft,
      top: btn.offsetTop,
      width: btn.offsetWidth,
      height: btn.offsetHeight,
    };
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const w = container.offsetWidth || 260;
    const h = container.offsetHeight || 40;
    setDims({ width: w, height: h });

    const canvasW = w + PAD_X * 2;
    const canvasH = h + PAD_TOP + DROP_SPACE_BOTTOM;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvasW * dpr;
    canvas.height = canvasH * dpr;

    const ctx = canvas.getContext("2d");

    const { Engine, World, Bodies, Body, Events } = Matter;
    const engine = Engine.create({
      gravity: { x: 0, y: 1.85, scale: 0.001 },
    });
    engineRef.current = engine;

    const initialRect = getTabRect(activeTabRef.current);
    const initialTargets = computePillTargets(initialRect);
    targetsRef.current = initialTargets;

    // Static floor below the pill track so droplets drop down & splash across
    const floorY = PAD_TOP + h + DROP_SPACE_BOTTOM - 12 + 20;
    const walls = [
      Bodies.rectangle(canvasW / 2, floorY, canvasW + 80, 40, {
        isStatic: true,
        restitution: 0.42,
        friction: 0.05,
      }),
      Bodies.rectangle(-16, canvasH / 2, 32, canvasH + 80, { isStatic: true }),
      Bodies.rectangle(canvasW + 16, canvasH / 2, 32, canvasH + 80, { isStatic: true }),
    ];
    World.add(engine.world, walls);

    // Non-overlapping collision group (-1) so droplets fuse cleanly into a smooth pill
    const droplets = initialTargets.map((t) =>
      Bodies.circle(t.x, t.y, DROPLET_RADIUS, {
        restitution: 0.4,
        friction: 0.02,
        frictionAir: 0.045,
        density: 0.002,
        collisionFilter: { group: -1 },
      })
    );
    dropletsRef.current = droplets;
    World.add(engine.world, droplets);

    Events.on(engine, "beforeUpdate", () => {
      if (modeRef.current !== "gather") return;
      const targets = targetsRef.current;
      for (let i = 0; i < droplets.length; i++) {
        const body = droplets[i];
        const target = targets[i];
        if (!target) continue;

        const dx = target.x - body.position.x;
        const dy = target.y - body.position.y;

        const fx = (dx * 0.00012 - body.velocity.x * 0.0045) * body.mass;
        const fy =
          (dy * 0.00015 -
            body.velocity.y * 0.0045 -
            engine.gravity.y * engine.gravity.scale) *
          body.mass;
        Body.applyForce(body, body.position, { x: fx, y: fy });
      }
    });

    let rafId;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(16.667, Math.max(4, now - lastTime));
      lastTime = now;
      Engine.update(engine, dt);

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, canvasW, canvasH);
      ctx.fillStyle = "#111111";

      for (let i = 0; i < droplets.length; i++) {
        const { x, y } = droplets[i].position;
        ctx.beginPath();
        ctx.arc(x, y, DROPLET_RADIUS, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    const handleResize = () => {
      const nw = container.offsetWidth || 260;
      const nh = container.offsetHeight || 40;
      setDims({ width: nw, height: nh });
      const rect = getTabRect(activeTabRef.current);
      targetsRef.current = computePillTargets(rect);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      World.clear(engine.world, false);
      Engine.clear(engine);
    };
  }, []);

  useEffect(() => {
    if (activeTabRef.current === activeTab) return;
    const prevIdx = options.findIndex((o) => o.id === activeTabRef.current);
    const nextIdx = options.findIndex((o) => o.id === activeTab);
    activeTabRef.current = activeTab;

    const droplets = dropletsRef.current;
    if (!droplets.length) return;

    const nextRect = getTabRect(activeTab);
    targetsRef.current = computePillTargets(nextRect);

    const dir = nextIdx >= prevIdx ? 1 : -1;

    // Phase 1: Drop down under gravity & splash sideways
    modeRef.current = "drop";
    droplets.forEach((body, idx) => {
      Matter.Body.setVelocity(body, {
        x: dir * (2.2 + Math.random() * 2.8) + ((idx % 4) - 1.5) * 0.55,
        y: 1.4 + Math.random() * 2.6,
      });
    });

    // Phase 2: Pull droplets up & rearrange into the new tab pill
    const gatherTimer = setTimeout(() => {
      modeRef.current = "gather";
    }, 320);

    return () => clearTimeout(gatherTimer);
  }, [activeTab, options]);

  const btnPadding = size === "sm" ? "px-3 py-1.5" : "px-4 py-1.5";
  const iconSize = size === "sm" ? 12 : 13;
  const canvasW = dims.width + PAD_X * 2;
  const canvasH = dims.height + PAD_TOP + DROP_SPACE_BOTTOM;

  return (
    <div
      ref={containerRef}
      className="relative inline-flex items-center bg-[#F4F4F1] p-1 rounded-full border border-black/10 isolate select-none"
    >
      {/* Hidden SVG Gooey Metaball Filter */}
      <svg aria-hidden="true" className="absolute w-0 h-0 pointer-events-none">
        <defs>
          <filter
            id={filterId}
            filterUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={canvasW}
            height={canvasH}
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
          </filter>
        </defs>
      </svg>

      {/* Real-time Matter.js Liquid Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute pointer-events-none z-0"
        style={{
          left: -PAD_X,
          top: -PAD_TOP,
          width: canvasW,
          height: canvasH,
          filter: `url(#${filterId})`,
        }}
      />

      {options.map((opt) => {
        const Icon = opt.icon;
        return (
          <button
            key={opt.id}
            ref={(el) => {
              btnRefs.current[opt.id] = el;
            }}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`relative z-10 flex items-center gap-1.5 ${btnPadding} rounded-full text-xs font-semibold cursor-pointer border-0 bg-transparent text-white mix-blend-difference whitespace-nowrap`}
          >
            {Icon && <Icon size={iconSize} />}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
