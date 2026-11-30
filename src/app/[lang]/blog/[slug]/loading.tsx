export default function Loading() {
  return (
    <div className="container-page animate-pulse pt-12 sm:pt-16" aria-busy="true">
      <div className="h-4 w-32 rounded bg-surface-2" />
      <div className="mt-10 h-12 w-2/3 rounded-lg bg-surface-2" />
      <div className="mt-5 h-5 w-1/2 rounded bg-surface-2" />
      <div className="mt-12 h-64 rounded-3xl bg-surface" />
    </div>
  );
}
