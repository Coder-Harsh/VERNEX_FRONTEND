import * as React from "react"
import { cn } from "@/src/lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning";
  className?: string;
  children?: React.ReactNode;
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants = {
    default: "border-cyan-500/20 bg-cyan-500/10 text-cyan-400",
    secondary: "border-slate-700 bg-[#0a0f1d] text-slate-300",
    destructive: "border-red-500/20 bg-red-500/10 text-red-500",
    success: "border-emerald-500/20 bg-emerald-500/10 text-emerald-500",
    warning: "border-amber-500/20 bg-amber-500/10 text-amber-500",
    outline: "border-slate-700 text-slate-400",
  }

  return (
    <div className={cn("inline-flex items-center rounded-sm border px-2 py-0.5 text-[10px] uppercase tracking-wider font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-[#020617]", variants[variant], className)} {...props} />
  )
}

export { Badge }
