import { PictureView } from "@/components/exam/question-body";
import type { BankQuestion } from "@/types";

/** A question with everything the admin has to check: both languages, pictures, answer and solution. */
export function QuestionCard({ q }: { q: BankQuestion }) {
  const { hi } = q;
  return (
    <>
      <p className="text-lg font-semibold whitespace-pre-line">{q.text}</p>
      {hi && <p lang="hi" className="mt-1 text-lg whitespace-pre-line">{hi.text}</p>}
      {q.image && <div className="mt-2"><PictureView picture={q.image} alt="Picture of the question" /></div>}
      <ol className="mt-3 grid list-[upper-alpha] gap-x-10 gap-y-1 pl-6 sm:grid-cols-2">
        {q.options.map((option, i) => (
          <li key={i} className={`py-1 ${i === q.answer ? "font-bold text-[#176b2d]" : ""}`}>
            {option}
            {hi && hi.options[i] !== option && <span lang="hi">{option && ", "}{hi.options[i]}</span>}
            {q.optionImages?.[i] && <PictureView small picture={q.optionImages[i]} alt={`Picture of option ${"ABCDE"[i]}`} />}
            {i === q.answer && <span className="block text-sm">Correct answer</span>}
          </li>
        ))}
      </ol>
      <div className="mt-3 space-y-1.5 text-muted">
        <p className="whitespace-pre-line">Solution: {q.explanation || "None"}</p>
        {q.explanationHi && <p lang="hi" className="whitespace-pre-line">{q.explanationHi}</p>}
        {q.solutionImage && <PictureView picture={q.solutionImage} alt="Picture of the solution" />}
      </div>
    </>
  );
}
