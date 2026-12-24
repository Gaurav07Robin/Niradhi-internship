import {
  BarChart3,
  Blocks,
  BrainCircuit,
  CheckSquare,
  Cloud,
  Coffee,
  Cpu,
  Layers,
  Layout,
  Palette,
  Server,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Terminal,
  Code2,
} from "lucide-react";

const ICON_MAP = {
  BarChart3,
  Blocks,
  BrainCircuit,
  CheckSquare,
  Cloud,
  Coffee,
  Cpu,
  Layers,
  Layout,
  Palette,
  Server,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Terminal,
} as const;

const ACCENT_MAP: Record<string, string> = {
  indigo: "bg-indigo-50 text-indigo-600 ring-indigo-100",
  blue: "bg-blue-50 text-blue-600 ring-blue-100",
  slate: "bg-slate-100 text-slate-700 ring-slate-200",
  emerald: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  cyan: "bg-cyan-50 text-cyan-600 ring-cyan-100",
  violet: "bg-violet-50 text-violet-600 ring-violet-100",
  amber: "bg-amber-50 text-amber-600 ring-amber-100",
  rose: "bg-rose-50 text-rose-600 ring-rose-100",
};

export function DomainIcon({
  name,
  accentColor = "indigo",
  size = "md",
}: {
  name: string;
  accentColor?: string;
  size?: "sm" | "md" | "lg";
}) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] ?? Code2;
  const colorClass = ACCENT_MAP[accentColor] ?? ACCENT_MAP.indigo;
  const sizeClass =
    size === "sm"
      ? "h-9 w-9 rounded-lg"
      : size === "lg"
      ? "h-14 w-14 rounded-2xl"
      : "h-11 w-11 rounded-xl";
  const iconSize = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-7 w-7" : "h-5 w-5";

  return (
    <div className={`inline-flex items-center justify-center ring-1 ${sizeClass} ${colorClass}`}>
      <Icon className={iconSize} />
    </div>
  );
}
