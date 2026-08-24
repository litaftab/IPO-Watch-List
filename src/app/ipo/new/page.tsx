import Link from "next/link";
import { IpoForm } from "@/components/ipo-form";

export default function NewIpoPage() {
  return (
    <div className="mx-auto w-full max-w-[1180px] px-10 py-14 pb-24">
      <Link href="/" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted hover:text-gold">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        Back to Watchlist
      </Link>
      <h1 className="m-0 mb-1 mt-4.5 text-[28px] font-semibold tracking-tight">Add an IPO</h1>
      <p className="mb-7 text-[13.5px] text-muted">Enter figures straight from the RHP. Anything left blank shows as Pending on the drilldown.</p>
      <IpoForm />
    </div>
  );
}
