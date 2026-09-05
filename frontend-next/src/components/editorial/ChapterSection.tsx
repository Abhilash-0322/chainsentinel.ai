"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ChapterSectionProps {
  id?: string;
  chapter: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
  variant?: "light" | "dark" | "accent";
  className?: string;
}

export function ChapterSection({
  id,
  chapter,
  title,
  description,
  children,
  variant = "light",
  className,
}: ChapterSectionProps) {
  const bg =
    variant === "dark"
      ? "bg-charcoal text-cream"
      : variant === "accent"
        ? "bg-cream-dark"
        : "bg-cream";

  return (
    <section id={id} className={cn("relative py-24 lg:py-32", bg, className)}>
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="editorial-grid items-start">
          <div className="col-span-12 lg:col-span-1">
            <span
              className={cn(
                "chapter-marker hidden lg:block",
                variant === "dark" ? "text-cream/40" : "text-stone"
              )}
            >
              {chapter}
            </span>
          </div>
          <div className="col-span-12 lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6 }}
            >
              <p
                className={cn(
                  "mb-3 text-[10px] uppercase tracking-[0.3em] lg:hidden",
                  variant === "dark" ? "text-cream/50" : "text-stone"
                )}
              >
                {chapter}
              </p>
              <h2
                className={cn(
                  "font-serif text-3xl leading-tight tracking-tight sm:text-4xl lg:text-5xl",
                  variant === "dark" ? "text-cream" : "text-ink"
                )}
              >
                {title}
              </h2>
              {description && (
                <p
                  className={cn(
                    "mt-6 text-base leading-relaxed",
                    variant === "dark" ? "text-cream/70" : "text-stone"
                  )}
                >
                  {description}
                </p>
              )}
            </motion.div>
          </div>
          {children && (
            <div className="col-span-12 lg:col-span-6">{children}</div>
          )}
        </div>
      </div>
    </section>
  );
}
