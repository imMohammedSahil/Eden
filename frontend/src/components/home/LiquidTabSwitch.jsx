import { useId } from "react";
import { motion } from "framer-motion";
import { Link2, Upload } from "lucide-react";

const DEFAULT_OPTIONS = [
  { id: "url", label: "Link Analysis", icon: Link2 },
  { id: "upload", label: "Media Upload", icon: Upload },
];

export default function LiquidTabSwitch({
  options = DEFAULT_OPTIONS,
  activeTab,
  onChange,
  size = "md",
  accent = "dark",
}) {
  const layoutId = useId();
  const btnPadding = size === "sm" ? "px-3.5 py-1.5" : "px-4 py-1.5";
  const iconSize = size === "sm" ? 12 : 13;

  return (
    <div
      className="relative inline-flex items-center p-1 rounded-full bg-gradient-to-b from-[#E3E3DC] to-[#EFEFEA] border border-black/15 select-none"
      style={{
        boxShadow:
          "inset 0 2px 5px rgba(0,0,0,0.14), inset 0 1px 1px rgba(0,0,0,0.1), 0 1px 0 rgba(255,255,255,0.95)",
      }}
    >
      {options.map((opt) => {
        const Icon = opt.icon;
        const isActive = opt.id === activeTab;

        return (
          <motion.button
            key={opt.id}
            type="button"
            whileTap={{ scale: 0.97, y: 0.5 }}
            onClick={() => onChange(opt.id)}
            className={`relative z-10 flex items-center gap-1.5 ${btnPadding} rounded-full text-xs font-semibold cursor-pointer border-0 bg-transparent transition-colors duration-150 whitespace-nowrap ${
              isActive
                ? "text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.55)]"
                : "text-black/55 hover:text-[#111111]"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={`pill-${layoutId}`}
                transition={{ type: "spring", stiffness: 440, damping: 34, mass: 0.75 }}
                className="absolute inset-0 rounded-full bg-gradient-to-b from-[#2E2E32] via-[#18181B] to-[#0B0B0D] ring-1 ring-black/40 -z-10"
                style={{
                  boxShadow:
                    "inset 0 1px 0 rgba(255,255,255,0.24), inset 0 -1px 1px rgba(0,0,0,0.65), 0 4px 10px rgba(0,0,0,0.28), 0 1px 3px rgba(0,0,0,0.22)",
                }}
              />
            )}
            {Icon && (
              <Icon
                size={iconSize}
                className={`transition-colors duration-150 ${
                  isActive && accent === "orange" ? "text-[#FF551A]" : ""
                }`}
              />
            )}
            <span>{opt.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
