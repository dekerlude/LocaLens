"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface GlowCardProps extends React.HTMLAttributes<HTMLDivElement> {
  glowColor?: "primary" | "success" | "warning" | "danger" | "info";
  glowIntensity?: "soft" | "medium" | "strong";
  children: React.ReactNode;
}

const GLOW_COLORS = {
  primary: "from-primary/40 to-primary/10",
  success: "from-success/40 to-success/10",
  warning: "from-warning/40 to-warning/10",
  danger: "from-danger/40 to-danger/10",
  info: "from-info/40 to-info/10",
};

const GLOW_INTENSITY = {
  soft: "opacity-20 blur-2xl",
  medium: "opacity-40 blur-3xl",
  strong: "opacity-60 blur-4xl",
};

export function GlowCard({
  glowColor = "primary",
  glowIntensity = "medium",
  className,
  children,
  ...props
}: GlowCardProps) {
  return (
    <div className="relative">
      {/* Glow background */}
      <div
        className={cn(
          `absolute -inset-0.5 rounded-lg bg-gradient-to-br ${GLOW_COLORS[glowColor]} ${GLOW_INTENSITY[glowIntensity]} -z-10`
        )}
      />

      {/* Card content */}
      <Card className={cn("relative", className)} {...props}>
        {children}
      </Card>
    </div>
  );
}
