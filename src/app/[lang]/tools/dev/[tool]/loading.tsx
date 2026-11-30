export default function Loading() {
  return (
    <div className="container-page animate-pulse pt-12 sm:pt-16" aria-busy="true">
      <div className="h-4 w-28 rounded bg-surface-2" />
      <div className="mt-10 h-12 w-1/2 rounded-lg bg-surface-2" />
      <div className="mt-5 h-5 w-2/3 rounded bg-surface-2" />
      <div className="mt-10 h-11 w-80 rounded-xl bg-surface" />
      <div className="mt-6 h-96 rounded-2xl bg-surface" />
    </div>
  );
}
