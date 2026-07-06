"use client";

import { useGameStore } from "@/state/gameStore";
import { ModalShell } from "./ModalShell";
import { IconBolt } from "@/components/system/icons";

export function DialogPanel() {
  const dialog = useGameStore((s) => s.activeDialog);
  const closeDialog = useGameStore((s) => s.closeDialog);

  if (!dialog) return null;

  return (
    <ModalShell title={dialog.speaker} accent="#7c3aed" size="sm" onClose={closeDialog}>
      <div className="space-y-3">
        {dialog.lines.map((line, i) => (
          <p key={i} className="font-mono text-sm leading-relaxed text-ink">
            {line}
          </p>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-end gap-2">
        {dialog.link && (
          <a
            href={dialog.link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
            onClick={() => closeDialog()}
          >
            <IconBolt width={16} height={16} />
            {dialog.link.label}
          </a>
        )}
        <button type="button" className="btn" onClick={closeDialog}>
          Continue
        </button>
      </div>
    </ModalShell>
  );
}
