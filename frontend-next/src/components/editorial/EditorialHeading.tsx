"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface EditorialHeadingProps {
  chapter?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  dark?: boolean;
  className?: string;
}

export function EditorialHeading({
  chapter,
  title,
  subtitle,
  align = "left",
  dark = false,
  className,
}: EditorialHeadingProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        align === "center" && "text-center",
        className
      )}
    >
      {chapter && (
        <p
          className={cn(
            "mb-4 text-[10px] uppercase tracking-[0.3em]",
            dark ? "text-cream/50" : "text-stone"
          )}
        >
          {chapter}
        </p>
      )}
      <h1
        className={cn(
          "font-serif text-4xl leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl",
          dark ? "text-cream" : "text-ink"
        )}
      >
        {title}
      </h1>
      {subtitle && (
        <p
          className={cn(
            "mt-6 max-w-2xl text-base leading-relaxed sm:text-lg",
            align === "center" && "mx-auto",
            dark ? "text-cream/70" : "text-stone"
          )}
        >
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
