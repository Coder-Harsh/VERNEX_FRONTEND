import * as React from "react"
import { cn } from "@/src/lib/utils"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant = "default", size = "default", ...props }, ref) => {
  const variants = {
    default: "bg-cyan-500 text-[#020617] hover:bg-cyan-400 shadow-sm",
    destructive: "bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20 shadow-sm",
    outline: "border border-cyan-500/20 bg-transparent hover:bg-cyan-950/30 text-cyan-500",
    secondary: "bg-[#0a0f1d] text-slate-300 hover:bg-slate-800 border border-slate-700",
    ghost: "hover:bg-slate-800/50 hover:text-slate-100 text-slate-400",
    link: "text-cyan-500 underline-offset-4 hover:underline",
  }
  const sizes = {
    default: "h-10 px-5 py-2.5",
    sm: "h-8 rounded-md px-3 text-xs",
    lg: "h-12 rounded-lg px-8 text-sm",
    icon: "h-10 w-10",
  }
  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-xs font-bold uppercase tracking-wider ring-offset-[#020617] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  )
})
Button.displayName = "Button"

export { Button }
