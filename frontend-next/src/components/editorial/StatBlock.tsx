"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface StatBlockProps {
  label: string;
  value: string;
  detail?: string;
  dark?: boolean;
}

export function StatBlock({ label, value, detail, dark }: StatBlockProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className={cn(
        "border-t-2 pt-4",
        dark ? "border-accent text-cream" : "border-ink text-ink"
      )}
    >
      <p
        className={cn(
          "text-[10px] uppercase tracking-[0.2em]",
          dark ? "text-cream/50" : "text-stone"
        )}
      >
        {label}
      </p>
      <p className="mt-2 font-serif text-3xl tracking-tight sm:text-4xl">{value}</p>
      {detail && (
        <p className={cn("mt-1 text-xs", dark ? "text-cream/60" : "text-stone")}>
          {detail}
        </p>
      )}
    </motion.div>
  );
}

interface FeatureCardProps {
  index: number;
  title: string;
  description: string;
  href: string;
  tag: string;
  dark?: boolean;
}

export function FeatureCard({
  index,
  title,
  description,
  href,
  tag,
  dark,
}: FeatureCardProps) {
  return (
    <motion.a
      href={href}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className={cn(
        "group block border p-8 transition-colors lg:p-10",
        dark
          ? "border-cream/15 hover:border-accent hover:bg-charcoal-soft"
          : "border-border bg-cream hover:border-ink"
      )}
    >
      <span
        className={cn(
          "text-[10px] uppercase tracking-[0.2em]",
          dark ? "text-accent" : "text-stone"
        )}
      >
        {tag}
      </span>
      <h3
        className={cn(
          "mt-4 font-serif text-2xl tracking-tight transition group-hover:text-accent",
          dark ? "text-cream" : "text-ink"
        )}
      >
        {title}
      </h3>
      <p
        className={cn(
          "mt-3 text-sm leading-relaxed",
          dark ? "text-cream/65" : "text-stone"
        )}
      >
        {description}
      </p>
      <span
        className={cn(
          "mt-6 inline-block text-xs uppercase tracking-[0.15em]",
          dark ? "text-cream/80" : "text-ink"
        )}
      >
        Explore →
      </span>
    </motion.a>
  );
}
