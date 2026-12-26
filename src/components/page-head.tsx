export function PageHead({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="dots rounded-3xl p-5 text-white sm:p-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-lg text-[#d3e3df]">{text}</p>
      {children}
    </div>
  );
}
