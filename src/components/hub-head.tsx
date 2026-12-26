/** Dark heading of an exam section, with the exams as buttons once one is chosen. */
export function HubHead({
  title,
  text,
  exams,
  active,
  onPick,
}: {
  title: string;
  text: string;
  exams: { id: string; name: string }[];
  /** null while the student still has to choose. */
  active: string | null;
  onPick: (id: string | null) => void;
}) {
  const pill = "min-h-11 rounded-full px-4 font-semibold transition-colors sm:px-5";
  return (
    <div className="dots rounded-3xl p-5 text-white sm:p-7">
      <h1 className="text-2xl font-extrabold text-balance sm:text-3xl">{title}</h1>
      {active !== null && (
        <div role="group" aria-label="Exam" className="mt-4 flex flex-wrap gap-2">
          {exams.map((e) => (
            <button
              key={e.id}
              aria-pressed={e.id === active}
              onClick={() => onPick(e.id)}
              className={`${pill} ${e.id === active ? "bg-gold text-ink" : "bg-white/12 hover:bg-white/25"}`}
            >
              {e.name}
            </button>
          ))}
          {exams.length > 1 && (
            <button onClick={() => onPick(null)} className={`${pill} underline underline-offset-4 hover:bg-white/12`}>
              See all exams
            </button>
          )}
        </div>
      )}
      <p className="mt-3 text-[#d3e3df]">{text}</p>
    </div>
  );
}
