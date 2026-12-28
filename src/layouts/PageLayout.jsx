import { Info } from 'lucide-react';

/** Shared page heading and notice; children remain direct children of the shell's main. */
export function PageLayout({ title, description, notice, status, actions, wideHeader = false, children }) {
  return (
    <>
      {notice && (
        <div
          role="note"
          className="flex flex-wrap items-center justify-between gap-space-2 px-space-4 py-space-2 rounded-md bg-info-bg text-info border border-info/20"
        >
          <div className="flex items-center gap-space-2">
            <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-label text-label-sm">{notice}</span>
          </div>
          {status && <span className="font-label text-label-sm tabular-nums">{status}</span>}
        </div>
      )}
      <section className={wideHeader
        ? 'flex flex-col lg:flex-row lg:items-center justify-between gap-space-4'
        : 'flex flex-col md:flex-row md:items-center justify-between gap-space-4'}>
        <div className="flex flex-col gap-space-1">
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">{title}</h1>
          {description && <p className="font-body text-body-md text-text-secondary">{description}</p>}
        </div>
        {actions}
      </section>
      {children}
    </>
  );
}
