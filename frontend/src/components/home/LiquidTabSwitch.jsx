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
    <div className="relative inline-flex items-center p-1 rounded-full bg-[#F2F2EE] border border-black/[0.08] shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)] select-none">
      {options.map((opt) => {
        const Icon = opt.icon;
        const isActive = opt.id === activeTab;

        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`relative z-10 flex items-center gap-1.5 ${btnPadding} rounded-full text-xs font-semibold cursor-pointer border-0 bg-transparent transition-colors duration-150 whitespace-nowrap ${
              isActive ? "text-white" : "text-black/55 hover:text-[#111111]"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={`pill-${layoutId}`}
                transition={{ type: "spring", stiffness: 440, damping: 34, mass: 0.75 }}
                className="absolute inset-0 rounded-full bg-[#111111] shadow-[0_2px_10px_rgba(0,0,0,0.18)] -z-10"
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
          </button>
        );
      })}
    </div>
  );
}
