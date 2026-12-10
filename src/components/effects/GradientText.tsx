"use client";

import type { ReactNode, CSSProperties } from "react";

interface GradientTextProps {
  children: ReactNode;
  className?: string;
  from?: string;
  via?: string;
  to?: string;
  animate?: boolean;
  style?: CSSProperties;
  as?: "span" | "h1" | "h2" | "h3" | "p";
}

export function GradientText({
  children,
  className = "",
  from = "#4ade80",
  via = "#2dd4bf",
  to = "#818cf8",
  animate = true,
  style,
  as: Tag = "span",
}: GradientTextProps) {
  return (
    <Tag
      className={`gradient-text ${animate ? "gradient-text-animate" : ""} ${className}`}
      style={{
        backgroundImage: `linear-gradient(135deg, ${from}, ${via}, ${to}, ${from})`,
        backgroundSize: animate ? "300% 300%" : "100% 100%",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        WebkitTextFillColor: "transparent",
        display: "inline",
        ...style,
      }}
    >
      {children}
    </Tag>
  );
}
