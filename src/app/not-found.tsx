import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[80rem] px-5 md:px-10 py-24">
      <h1 className="display text-[clamp(2.4rem,6vw,4rem)] text-forest">Page not found</h1>
      <p className="mt-4 text-[1.1rem] text-ink-2 measure">
        This page doesn&rsquo;t exist, or the fruit isn&rsquo;t in our library yet. Search the library by name, including regional names.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/fruits" className="btn btn-primary">Search the fruit library</Link>
        <Link href="/" className="btn btn-ghost">Go to the home page</Link>
      </div>
    </div>
  );
}
