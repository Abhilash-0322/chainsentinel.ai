"use client";

import { cn } from "@/lib/utils";
import { motion, HTMLMotionProps } from "framer-motion";
import { forwardRef } from "react";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  variant?: "default" | "strong" | "float";
  glow?: "violet" | "cyan" | "teal" | "none";
}

const glowColors = {
  violet: "hover:shadow-[0_0_40px_rgba(139,92,246,0.2)]",
  cyan: "hover:shadow-[0_0_40px_rgba(34,211,238,0.2)]",
  teal: "hover:shadow-[0_0_40px_rgba(45,212,191,0.2)]",
  none: "",
};

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, variant = "default", glow = "violet", children, ...props }, ref) => {
    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className={cn(
          "rounded-2xl transition-all duration-300",
          variant === "strong" ? "glass-strong" : "glass-card",
          variant === "float" && "hover:-translate-y-1",
          glowColors[glow],
          className
        )}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);
GlassCard.displayName = "GlassCard";
