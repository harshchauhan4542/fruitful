export default function Loading() {
  return (
    <div className="mx-auto max-w-[1200px] px-5 md:px-10 py-16" aria-busy="true">
      <div className="h-4 w-40 bg-parchment rounded" />
      <div className="mt-6 h-20 w-2/3 bg-parchment rounded" />
      <div className="mt-8 h-4 w-1/2 bg-parchment rounded" />
      <p className="sr-only">Loading</p>
    </div>
  );
}
