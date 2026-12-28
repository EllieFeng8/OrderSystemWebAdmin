/** Responsive summary grid: four dashboard/finance metrics or three inventory metrics. */
export function MetricsGrid({ children, columns = 4, ...props }) {
  return (
    <section {...props} className={columns === 3
      ? 'grid grid-cols-1 sm:grid-cols-3 gap-space-4 items-stretch'
      : 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-4 items-stretch'}>
      {children}
    </section>
  );
}
