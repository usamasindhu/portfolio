"use client";

import { useEffect, useRef } from "react";
import { IconClose } from "@/components/system/icons";

interface ModalShellProps {
  title?: string;
  accent?: string;
  onClose?: () => void;
  closeOnBackdrop?: boolean;
  size?: "sm" | "md" | "lg";
  labelledBy?: string;
  children: React.ReactNode;
}

const SIZE: Record<NonNullable<ModalShellProps["size"]>, string> = {
  sm: "max-w-md",
  md: "max-w-2xl",
  lg: "max-w-4xl",
};

export function ModalShell({
  title,
  accent = "#00d4ff",
  onClose,
  closeOnBackdrop = true,
  size = "md",
  children,
}: ModalShellProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panelRef.current?.focus();
    if (!onClose) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  return (
    <div
      className="pointer-events-auto absolute inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={closeOnBackdrop ? onClose : undefined}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`panel scroll-slim relative max-h-[88vh] w-full overflow-y-auto p-5 outline-none animate-fade-in-up sm:p-6 ${SIZE[size]}`}
        style={{ borderColor: `${accent}55`, boxShadow: `0 0 40px ${accent}22, 0 20px 60px rgba(0,0,0,.6)` }}
      >
        {(title || onClose) && (
          <div className="mb-4 flex items-center justify-between gap-4">
            {title && (
              <h2 className="font-display text-lg font-bold neon-text" style={{ color: accent }}>
                {title}
              </h2>
            )}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="ml-auto flex h-8 w-8 items-center justify-center rounded-md border border-white/10 text-ink-soft transition hover:text-neon-cyan"
              >
                <IconClose />
              </button>
            )}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
