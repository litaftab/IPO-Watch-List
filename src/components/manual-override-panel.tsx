"use client";

import { useState } from "react";
import type { IpoInputData } from "@/lib/metrics/types";
import { saveManualGmpAction, saveManualPeerValuationAction } from "@/lib/data/mutations";

const fieldClass =
  "w-full rounded-md border border-border bg-ink px-3 py-2 text-[13px] text-text placeholder:text-muted-5 focus:border-gold/50 focus:outline-none";
const labelClass = "mb-1.5 block text-[10px] font-bold tracking-wide text-muted-2 uppercase";

export function ManualOverridePanel({ ipoId, data }: { ipoId: string; data: IpoInputData }) {
  const [open, setOpen] = useState(false);

  // Plain <form action> wants (formData) => void | Promise<void>; the actions
  // return FormActionState (useful if this panel later surfaces errors), so
  // wrap and discard the result here rather than changing their signature.
  const submitGmp = async (formData: FormData) => {
    await saveManualGmpAction(formData);
  };
  const submitPeer = async (formData: FormData) => {
    await saveManualPeerValuationAction(formData);
  };

  return (
    <div className="mt-2 rounded-lg border border-border bg-surface px-6 py-5">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-left text-[13px] font-semibold text-muted hover:text-text"
      >
        <span>Manually update live-fetched fields</span>
        <span className="text-[11px] font-normal text-muted-2">
          {open ? "Hide" : "Use this if the GMP fetcher is down, or before it has run for the first time"}
        </span>
      </button>

      {open && (
        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
          <form action={submitGmp} className="space-y-2.5">
            <div className="mb-1 text-[11px] font-bold tracking-wide text-gold">GMP</div>
            <input type="hidden" name="ipoId" value={ipoId} />
            <div>
              <label className={labelClass}>GMP (₹)</label>
              <input type="number" step="any" name="gmpValue" defaultValue={data.gmp?.gmpValue ?? ""} className={fieldClass} />
            </div>
            <button type="submit" className="mt-1 rounded-full border border-gold px-4 py-1.5 text-[12px] font-bold text-gold hover:bg-gold/10">
              Save GMP
            </button>
          </form>

          <form action={submitPeer} className="space-y-2.5">
            <div className="mb-1 text-[11px] font-bold tracking-wide text-gold">PEER VALUATION</div>
            <input type="hidden" name="ipoId" value={ipoId} />
            {[
              ["sectorMedianPe", "Sector median P/E", data.peerValuation?.sectorMedianPe],
              ["peerAvgPe", "Peer avg. P/E", data.peerValuation?.peerAvgPe],
              ["sectorPe", "Sector P/E", data.peerValuation?.sectorPe],
              ["niftyPe", "Nifty P/E", data.peerValuation?.niftyPe],
            ].map(([name, label, value]) => (
              <div key={name as string}>
                <label className={labelClass}>{label}</label>
                <input type="number" step="any" name={name as string} defaultValue={value ?? ""} className={fieldClass} />
              </div>
            ))}
            <button type="submit" className="mt-1 rounded-full border border-gold px-4 py-1.5 text-[12px] font-bold text-gold hover:bg-gold/10">
              Save peer valuation
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
