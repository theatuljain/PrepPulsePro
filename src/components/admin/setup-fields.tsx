import { saveCategory, saveExam, saveSubject } from "@/app/admin/exam-actions";
import { CategoryIcon, iconNames } from "@/components/category-icon";
import { screens, type CategoryRow, type ExamRow, type SubjectRow } from "@/lib/exams";
import { Field, SetupForm } from "./setup-form";

export function CategoryForm({ row }: { row?: CategoryRow }) {
  return (
    <SetupForm action={saveCategory} back="/admin/categories" save={row ? "Save changes" : "Add category"}>
      <input type="hidden" name="slug" value={row?.slug ?? ""} />
      <Field label="Name" name="name" required maxLength={40} defaultValue={row?.name} placeholder="Engineering" wide />
      <Field label="Short description" name="about" maxLength={200} defaultValue={row?.about} placeholder="Junior Engineer exams for central and state departments" wide />
      <fieldset className="sm:col-span-2">
        <legend className="font-semibold">Icon</legend>
        <div className="mt-2 flex flex-wrap gap-2.5">
          {Object.entries(iconNames).map(([icon, name], i) => (
            <label key={icon} title={name} className="grid size-14 cursor-pointer place-items-center rounded-xl border-2 border-line has-checked:border-ink has-checked:bg-mist has-focus-visible:outline-3 has-focus-visible:outline-pulse">
              <input type="radio" name="icon" value={icon} defaultChecked={row ? row.icon === icon : i === 0} aria-label={name} className="sr-only" />
              <CategoryIcon icon={icon} className="size-7 text-pulse-dark" />
            </label>
          ))}
        </div>
      </fieldset>
    </SetupForm>
  );
}

export function SubjectForm({ row }: { row?: SubjectRow }) {
  return (
    <SetupForm action={saveSubject} back="/admin/subjects" save={row ? "Save changes" : "Add subject"}>
      <input type="hidden" name="slug" value={row?.slug ?? ""} />
      <Field label="Name" name="name" required maxLength={80} defaultValue={row?.name} placeholder="General Science" wide />
      <Field label="Topics" name="topics" lines={9} defaultValue={row?.topics.join("\n")} placeholder={"Physics\nChemistry\nBiology"} hint="One topic on each line. Students see them under Topics to revise." wide />
    </SetupForm>
  );
}

export function ExamForm({ row, categories, category }: { row?: ExamRow; categories: CategoryRow[]; category?: string }) {
  return (
    <SetupForm action={saveExam} back={row ? `/admin/exams/${row.slug}` : "/admin/exams"} save={row ? "Save changes" : "Add exam"}>
      <input type="hidden" name="slug" value={row?.slug ?? ""} />
      <Field label="Short name" name="name" required maxLength={60} defaultValue={row?.name} placeholder="SSC JE" />
      <Field label="Full name" name="fullName" required maxLength={120} defaultValue={row?.fullName} placeholder="Junior Engineer" />
      <label className="block font-semibold">
        Category
        <select name="category" defaultValue={row?.category ?? category ?? categories[0]?.slug} className="field font-normal">
          {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
      </label>
      <label className="block font-semibold">
        Test screen
        <select name="screen" defaultValue={row?.screen ?? "standard"} className="field font-normal">
          {Object.entries(screens).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <span className="mt-1 block text-sm font-normal text-muted">How the test looks to students.</span>
      </label>
      <Field label="Held by" name="body" required maxLength={120} defaultValue={row?.body} placeholder="Staff Selection Commission" />
      <Field label="Official website (optional)" name="website" maxLength={80} defaultValue={row?.website} placeholder="ssc.gov.in" />
      <Field label="Eligibility" name="eligibility" required maxLength={120} defaultValue={row?.eligibility} placeholder="Diploma or degree in engineering" wide />
      <Field label="Posts" name="posts" required maxLength={400} defaultValue={row?.posts} placeholder="Junior Engineer in CPWD, BRO and MES" wide />
      <Field label="Selection steps" name="selection" required lines={4} defaultValue={row?.selection.join("\n")} placeholder={"Paper 1\nPaper 2\nDocument verification"} hint="One step on each line, in order." wide />
    </SetupForm>
  );
}
