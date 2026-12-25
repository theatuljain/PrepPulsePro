import { Crumbs } from "./crumbs";

export function PageHead({
  crumbs,
  current,
  title,
  text,
  children,
}: {
  crumbs: [string, string][];
  current: string;
  title: string;
  text: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="bg-[#eaf0ff]">
      <div className="mx-auto max-w-6xl px-4 pt-6 pb-10 sm:px-6">
        <Crumbs items={crumbs} current={current} />
        <h1 className="mt-6 text-4xl font-bold tracking-tight text-balance sm:text-5xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-lg text-[#3d4a68]">{text}</p>
        {children}
      </div>
    </div>
  );
}
