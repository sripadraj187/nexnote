"use client";

import { CalloutBlock as CalloutBlockType } from "@/types/notebook";
import { Info, AlertTriangle, CheckCircle, Lightbulb, Star } from "lucide-react";

interface CalloutBlockProps {
  block: CalloutBlockType;
}

const CALLOUT_CONFIG = {
  info: {
    icon: Info,
    className: "callout-info",
    iconColor: "text-blue-500",
    titleColor: "text-blue-700",
    textColor: "text-blue-800",
  },
  warning: {
    icon: AlertTriangle,
    className: "callout-warning",
    iconColor: "text-amber-500",
    titleColor: "text-amber-700",
    textColor: "text-amber-800",
  },
  success: {
    icon: CheckCircle,
    className: "callout-success",
    iconColor: "text-green-500",
    titleColor: "text-green-700",
    textColor: "text-green-800",
  },
  tip: {
    icon: Lightbulb,
    className: "callout-tip",
    iconColor: "text-purple-500",
    titleColor: "text-purple-700",
    textColor: "text-purple-800",
  },
  important: {
    icon: Star,
    className: "callout-important",
    iconColor: "text-rose-500",
    titleColor: "text-rose-700",
    textColor: "text-rose-800",
  },
};

export function CalloutBlock({ block }: CalloutBlockProps) {
  const config = CALLOUT_CONFIG[block.variant];
  const Icon = config.icon;

  return (
    <div
      className={`${config.className} rounded-r-lg p-4 my-3 flex gap-3`}
      role="note"
    >
      <Icon className={`w-4 h-4 flex-shrink-0 mt-0.5 ${config.iconColor}`} />
      <div>
        {block.title && (
          <p className={`text-sm font-semibold mb-0.5 ${config.titleColor}`}>
            {block.title}
          </p>
        )}
        <p className={`text-sm leading-relaxed ${config.textColor}`}>
          {block.text}
        </p>
      </div>
    </div>
  );
}
