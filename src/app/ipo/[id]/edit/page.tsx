import Link from "next/link";
import { notFound } from "next/navigation";
import { getIpoRawForEdit } from "@/lib/data/ipos";
import { IpoForm } from "@/components/ipo-form";

export default async function EditIpoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const record = await getIpoRawForEdit(id);
  if (!record) notFound();

  return (
    <div className="mx-auto w-full max-w-[1180px] px-10 py-14 pb-24">
      <Link href={`/ipo/${id}`} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted hover:text-gold">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        Back to {record.ipo.name}
      </Link>
      <h1 className="m-0 mb-1 mt-4.5 text-[28px] font-semibold tracking-tight">Edit {record.ipo.name}</h1>
      <p className="mb-7 text-[13.5px] text-muted">Update figures as the RHP gets amended, or fix a manual-entry mistake.</p>
      <IpoForm ipo={record.ipo} financials={record.financials ?? undefined} />
    </div>
  );
}
