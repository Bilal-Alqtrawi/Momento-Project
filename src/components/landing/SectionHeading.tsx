export function SectionHeading({
  id,
  title,
  lead,
}: {
  id: string;
  title: string;
  lead?: string;
}) {
  return (
    <div className="section-scroll-reveal flex flex-col items-center gap-2 text-center md:gap-3">
      <h2 id={id} className="text-section font-bold tracking-tight text-balance">
        {title}
      </h2>
      {lead && <p className="max-w-2xl text-[15px] leading-[1.75] text-pretty text-ink-2 md:text-base">{lead}</p>}
    </div>
  );
}
