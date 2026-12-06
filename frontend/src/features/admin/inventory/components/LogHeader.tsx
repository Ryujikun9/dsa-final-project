/** "Stock movement / Inventory Logs" heading on the Log tab. */
export function LogHeader() {
  return (
    <header className="flex flex-col font-tab">
      <p className="text-headline leading-none font-bold text-legend-ink">Stock movement</p>
      <h1 className="pl-3.75 text-log-title leading-tight font-semibold text-black/68">Inventory Logs</h1>
    </header>
  );
}
