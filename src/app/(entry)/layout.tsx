import Image from "next/image";
import Link from "next/link";

/** The login and the first profile form. */
export default function EntryLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="dots hidden flex-col justify-end p-12 text-white lg:flex">
        <p className="max-w-md font-heading text-4xl leading-tight font-bold">Your reports, on every device.</p>
        <p className="mt-4 max-w-md text-lg text-white/80">
          Take tests, see your weak subjects and practise the questions you got wrong.
        </p>
      </div>
      <main className="flex items-center justify-center bg-ivory px-4 py-10">
        <div className="w-full max-w-md">
          <Link href="/" className="inline-block">
            <Image src="/images/preppulsepro-logo.png" alt="PrepPulsePro home" width={900} height={311} priority className="h-16 w-auto" />
          </Link>
          <div className="panel mt-6 p-6 sm:p-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
