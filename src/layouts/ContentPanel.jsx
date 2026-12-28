/** A page section. Set role="tabpanel" only when used with the page's tabs. */
export function ContentPanel({ children, spacious = false, ...props }) {
  return (
    <section {...props} className={spacious ? 'flex flex-col gap-space-6' : 'flex flex-col gap-space-4'}>
      {children}
    </section>
  );
}

/** Narrow settings form card, sharing the same width, padding and spacing. */
export function SettingsPanel({ children, spacious = false, ...props }) {
  return (
    <section {...props} className={`bg-surface border border-border rounded-lg p-space-6 shadow-sm flex flex-col ${spacious ? 'gap-space-6' : 'gap-space-5'} max-w-3xl`}>
      {children}
    </section>
  );
}
