interface MobilePlaceholderPageProps {
  title: string;
}

/** Stand-in for a mobile screen that a later phase builds from its Figma frame. */
export function MobilePlaceholderPage({ title }: MobilePlaceholderPageProps) {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
      <h1 className="font-heading text-page-title font-semibold text-ink">{title}</h1>
      <p className="text-label text-muted">The mobile version of this screen is coming in a later phase.</p>
    </section>
  );
}
