type OuvidoriaSummaryProps = {
  totals: { total: number; received: number; inAnalysis: number; answered: number };
};

export function OuvidoriaSummary({ totals }: OuvidoriaSummaryProps) {
  const items = [
    { label: "Total", value: totals.total },
    { label: "Recebidas", value: totals.received },
    { label: "Em análise", value: totals.inAnalysis },
    { label: "Respondidas", value: totals.answered },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <article key={item.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-400">{item.label}</p>
          <p className="mt-2 text-2xl font-black text-[#082544]">{item.value}</p>
        </article>
      ))}
    </div>
  );
}
