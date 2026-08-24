"use client";

import { useActionState } from "react";
import { saveIpoAction, type FormActionState } from "@/lib/data/mutations";
import type { IpoRow, IpoFinancialsRow } from "@/lib/data/types";

const fieldClass =
  "w-full rounded-md border border-border bg-ink px-3 py-2 text-[13px] text-text placeholder:text-muted-5 focus:border-gold/50 focus:outline-none";
const labelClass = "mb-1.5 block text-[10px] font-bold tracking-wide text-muted-2 uppercase";
const groupLabelClass = "mb-2.5 mt-6 text-[10.5px] font-bold tracking-wide text-gold uppercase first:mt-0";

function Field({
  name,
  label,
  type = "text",
  defaultValue,
  errors,
  step,
}: {
  name: string;
  label: string;
  type?: string;
  defaultValue?: string | number | null;
  errors?: Record<string, string>;
  step?: string;
}) {
  const error = errors?.[name];
  return (
    <div>
      <label className={labelClass} htmlFor={name}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        step={step}
        defaultValue={defaultValue ?? ""}
        className={`${fieldClass} ${error ? "border-weak" : ""}`}
      />
      {error && <div className="mt-1 text-[11px] text-weak">{error}</div>}
    </div>
  );
}

const initialState: FormActionState = { ok: false };

export function IpoForm({ ipo, financials }: { ipo?: IpoRow; financials?: IpoFinancialsRow }) {
  const [state, formAction, isPending] = useActionState(saveIpoAction, initialState);
  const errors = state.errors ?? {};

  return (
    <form action={formAction} className="space-y-5">
      {ipo && <input type="hidden" name="id" value={ipo.id} />}

      {state.message && (
        <div className="rounded-md border border-weak/40 bg-weak/10 px-4 py-3 text-[13px] text-weak">{state.message}</div>
      )}

      <div className={groupLabelClass}>Company basics</div>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-4">
        <div className="md:col-span-2">
          <Field name="name" label="Company name" defaultValue={ipo?.name} errors={errors} />
        </div>
        <Field name="sector" label="Sector" defaultValue={ipo?.sector} errors={errors} />
        <div>
          <label className={labelClass} htmlFor="listingType">
            Listing segment
          </label>
          <select id="listingType" name="listingType" defaultValue={ipo?.listing_type ?? "mainboard"} className={fieldClass}>
            <option value="mainboard">Mainboard</option>
            <option value="sme">SME</option>
          </select>
        </div>
        <Field name="priceBandLow" label="Price band low (₹)" type="number" step="any" defaultValue={ipo?.price_band_low} errors={errors} />
        <Field name="priceBandHigh" label="Price band high (₹)" type="number" step="any" defaultValue={ipo?.price_band_high} errors={errors} />
        <Field name="issueOpenDate" label="Issue opens" type="date" defaultValue={ipo?.issue_open_date} errors={errors} />
        <Field name="issueCloseDate" label="Issue closes" type="date" defaultValue={ipo?.issue_close_date} errors={errors} />
        <div>
          <label className={labelClass} htmlFor="status">
            Status
          </label>
          <select id="status" name="status" defaultValue={ipo?.status ?? "upcoming"} className={fieldClass}>
            <option value="upcoming">Upcoming</option>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
            <option value="listed">Listed</option>
          </select>
        </div>
      </div>

      <div className="mt-3.5">
        <label className={labelClass} htmlFor="businessDescription">
          Business description
        </label>
        <textarea
          id="businessDescription"
          name="businessDescription"
          rows={3}
          defaultValue={ipo?.business_description ?? ""}
          placeholder="What does this company actually do — revenue mix, cyclicality, competitive position. From the RHP's &quot;Our Business&quot; chapter or your own research."
          className={`${fieldClass} resize-y`}
        />
      </div>

      <div className={groupLabelClass}>Financial health &amp; earnings quality</div>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-4">
        <Field name="dilutedEps" label="Diluted EPS (₹)" type="number" step="any" defaultValue={financials?.diluted_eps} errors={errors} />
        <Field name="bookValuePerShare" label="Book value / share (₹)" type="number" step="any" defaultValue={financials?.book_value_per_share} errors={errors} />
        <Field name="revenueY0" label="Revenue, 3yr ago (₹cr)" type="number" step="any" defaultValue={financials?.revenue_y0} errors={errors} />
        <Field name="revenueY3" label="Revenue, latest yr (₹cr)" type="number" step="any" defaultValue={financials?.revenue_y3} errors={errors} />
        <Field name="patY0" label="PAT, 3yr ago (₹cr)" type="number" step="any" defaultValue={financials?.pat_y0} errors={errors} />
        <Field name="patY3" label="PAT, latest yr (₹cr)" type="number" step="any" defaultValue={financials?.pat_y3} errors={errors} />
        <Field name="revenue" label="Revenue, latest yr (₹cr)" type="number" step="any" defaultValue={financials?.revenue} errors={errors} />
        <Field name="pat" label="PAT, latest yr (₹cr)" type="number" step="any" defaultValue={financials?.pat} errors={errors} />
        <Field name="ebit" label="EBIT (₹cr)" type="number" step="any" defaultValue={financials?.ebit} errors={errors} />
        <Field name="capitalEmployed" label="Capital employed (₹cr)" type="number" step="any" defaultValue={financials?.capital_employed} errors={errors} />
        <Field name="ocf" label="Operating cash flow (₹cr)" type="number" step="any" defaultValue={financials?.ocf} errors={errors} />
        <Field name="debt" label="Total debt (₹cr)" type="number" step="any" defaultValue={financials?.debt} errors={errors} />
        <Field name="equity" label="Shareholders&rsquo; equity (₹cr)" type="number" step="any" defaultValue={financials?.equity} errors={errors} />
        <Field name="netWorth" label="Net worth (₹cr)" type="number" step="any" defaultValue={financials?.net_worth} errors={errors} />
      </div>

      <div className={groupLabelClass}>Ownership &amp; deal structure</div>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-4">
        <Field name="promoterPre" label="Promoter holding, pre (%)" type="number" step="any" defaultValue={financials?.promoter_pre} errors={errors} />
        <Field name="promoterPost" label="Promoter holding, post (%)" type="number" step="any" defaultValue={financials?.promoter_post} errors={errors} />
        <Field name="freshIssueCr" label="Fresh issue (₹cr)" type="number" step="any" defaultValue={financials?.fresh_issue_cr} errors={errors} />
        <Field name="ofsCr" label="OFS (₹cr)" type="number" step="any" defaultValue={financials?.ofs_cr} errors={errors} />
        <Field name="lockInDays" label="Anchor lock-in (days)" type="number" defaultValue={financials?.lock_in_days} errors={errors} />
        <Field name="rpt" label="Related-party transactions (₹cr)" type="number" step="any" defaultValue={financials?.rpt} errors={errors} />
        <Field name="pledgedShares" label="Pledged promoter shares (count)" type="number" step="any" defaultValue={financials?.pledged_shares} errors={errors} />
        <Field name="totalPromoterShares" label="Total promoter shares (count)" type="number" step="any" defaultValue={financials?.total_promoter_shares} errors={errors} />
      </div>

      <div className={groupLabelClass}>Risk &amp; governance</div>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-4">
        <Field name="auditorChangesIn3y" label="Auditor changes, last 3yr" type="number" defaultValue={financials?.auditor_changes_in_3y} errors={errors} />
        <Field name="contingentLiabilities" label="Contingent liabilities (₹cr)" type="number" step="any" defaultValue={financials?.contingent_liabilities} errors={errors} />
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-full border border-gold bg-gold px-5 py-2 text-[13px] font-bold text-ink transition-colors hover:border-gold-hover hover:bg-gold-hover disabled:opacity-50"
        >
          {isPending ? "Saving…" : ipo ? "Save changes" : "Add IPO"}
        </button>
        <span className="text-[11px] text-muted-2">
          GMP and peer valuation are set separately — live-fetched, or from the drilldown page&rsquo;s manual-update panel.
        </span>
      </div>
    </form>
  );
}
