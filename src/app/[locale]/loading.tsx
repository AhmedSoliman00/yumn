export default function LocaleLoading() {
  return (
    <main
      aria-busy="true"
      aria-live="polite"
      className="min-h-[70vh] bg-white py-12"
    >
      <div className="wrap space-y-10">
        <div className="h-[300px] w-full animate-pulse rounded-[var(--r)] border border-line bg-sand md:h-[380px]" />

        <div className="space-y-4">
          <div className="h-4 w-32 animate-pulse rounded-[var(--r)] bg-stone" />
          <div className="h-8 w-72 max-w-full animate-pulse rounded-[var(--r)] bg-sand" />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-[var(--r)] border border-line bg-white"
            >
              <div className="aspect-[4/3] w-full animate-pulse bg-stone" />
              <div className="space-y-3 p-5">
                <div className="h-5 w-2/3 animate-pulse rounded-[var(--r)] bg-sand" />
                <div className="h-4 w-1/2 animate-pulse rounded-[var(--r)] bg-sand" />
                <div className="h-10 w-full animate-pulse rounded-[var(--r)] bg-stone" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
