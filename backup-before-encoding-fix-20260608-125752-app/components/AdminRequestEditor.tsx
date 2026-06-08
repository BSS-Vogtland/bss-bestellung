"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type AdminRequestEditorProps = {
  requestId: string;
  initialStatus: string;
  initialInternalNote: string | null;
};

const statusOptions = [
  { value: "new", label: "Neu" },
  { value: "in_progress", label: "In Bearbeitung" },
  { value: "done", label: "Erledigt" },
  { value: "archived", label: "Archiviert" },
];

function statusLabel(status: string) {
  if (status === "new") return "Neu";
  if (status === "in_progress") return "In Bearbeitung";
  if (status === "done") return "Erledigt";
  if (status === "archived") return "Archiviert";
  return status;
}

export default function AdminRequestEditor({
  requestId,
  initialStatus,
  initialInternalNote,
}: AdminRequestEditorProps) {
  const router = useRouter();

  const [status, setStatus] = useState(initialStatus || "new");
  const [internalNote, setInternalNote] = useState(initialInternalNote ?? "");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "">("");

  async function handleSave() {
    setSaving(true);
    setMessage("");
    setMessageType("");

    try {
      const response = await fetch(`/api/admin/anfragen/${requestId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status,
          internalNote,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.message || "Die Anfrage konnte nicht gespeichert werden.");
      }

      setMessage(data?.message || "Anfrage wurde gespeichert.");
      setMessageType("success");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Beim Speichern ist ein unbekannter Fehler aufgetreten."
      );
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      "MÃ¶chtest Du diese Anfrage wirklich dauerhaft lÃ¶schen? Dieser Vorgang kann nicht rÃ¼ckgÃ¤ngig gemacht werden."
    );

    if (!confirmed) return;

    const secondConfirmed = window.confirm(
      "Bitte nochmal bestÃ¤tigen: Die Anfrage wird endgÃ¼ltig aus der Datenbank gelÃ¶scht."
    );

    if (!secondConfirmed) return;

    setDeleting(true);
    setMessage("");
    setMessageType("");

    try {
      const response = await fetch(`/api/admin/anfragen/${requestId}`, {
        method: "DELETE",
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.message || "Die Anfrage konnte nicht gelÃ¶scht werden.");
      }

      setMessage(data?.message || "Anfrage wurde gelÃ¶scht.");
      setMessageType("success");

      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Beim LÃ¶schen ist ein unbekannter Fehler aufgetreten."
      );
      setMessageType("error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="rounded-[1.5rem] border border-slate-200 bg-white p-4">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
            Bearbeitung
          </p>
          <h4 className="mt-1 text-lg font-black text-[#071832]">
            Status & interne Notiz
          </h4>
        </div>

        <span className="rounded-full bg-[#F3F6F9] px-3 py-1 text-xs font-black text-slate-700">
          Aktuell: {statusLabel(status)}
        </span>
      </div>

      <div className="grid gap-4">
        <label className="block">
          <span className="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-500">
            Status
          </span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-500">
            Interne Notiz
          </span>
          <textarea
            value={internalNote}
            onChange={(event) => setInternalNote(event.target.value)}
            rows={5}
            placeholder="Interne Hinweise, RÃ¼ckrufnotiz, Angebotsidee oder Bearbeitungsstand eintragen..."
            className="w-full resize-y rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
          />
        </label>

        {message ? (
          <div
            className={
              messageType === "success"
                ? "rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
                : "rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-900"
            }
          >
            {message}
          </div>
        ) : null}

        <div className="grid gap-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || deleting}
            className="rounded-full bg-[#AF1B14] px-5 py-3 text-sm font-black text-white transition hover:bg-[#90140F] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Speichert..." : "Status & Notiz speichern"}
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={saving || deleting}
            className="rounded-full border border-red-200 bg-red-50 px-5 py-3 text-sm font-black text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deleting ? "LÃ¶scht..." : "Anfrage lÃ¶schen"}
          </button>
        </div>

        <p className="text-xs leading-5 text-slate-500">
          Hinweis: LÃ¶schen entfernt die Anfrage dauerhaft aus der Datenbank. FÃ¼r normale
          AblÃ¤ufe ist â€žArchiviertâ€œ oft besser als LÃ¶schen.
        </p>
      </div>
    </div>
  );
}

