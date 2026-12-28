/** Scrollable table surface; the page supplies its table, columns and business actions. */
export function TableLayout({ children, ...props }) {
  return (
    <div {...props} className="bg-surface border border-border rounded-lg overflow-x-auto shadow-sm">
      {children}
    </div>
  );
}
