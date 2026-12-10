"use client";

import type { ReactNode, Ref } from "react";
import { X } from "lucide-react";

export function NotebookDrawer({ ref, title, side, children, onClose }: {
  ref: Ref<HTMLDialogElement>;
  title: string;
  side: "left" | "right";
  children: ReactNode;
  onClose?: () => void;
}) {
  return (
    <dialog
      ref={ref}
      className={`studio-drawer studio-drawer-${side} no-print`}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="studio-drawer-heading">
        <h2>{title}</h2>
        <form method="dialog">
          <button type="submit" className="studio-header-button" aria-label={`Close ${title.toLowerCase()}`}>
            <X size={18} aria-hidden="true" />
          </button>
        </form>
      </div>
      <div className="studio-drawer-content">{children}</div>
    </dialog>
  );
}
