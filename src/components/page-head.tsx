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
    <div className="dots text-white">
      <div className="mx-auto max-w-7xl px-4 pt-6 pb-10 sm:px-6 lg:px-8">
        <Crumbs items={crumbs} current={current} />
        <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-lg text-[#d3e3df]">{text}</p>
        {children}
      </div>
    </div>
  );
}
