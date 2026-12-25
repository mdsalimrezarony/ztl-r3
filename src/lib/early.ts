/** Words typed into a field before React was ready. The small script in layout.tsx records them. Read once. */
export function early(id: string): string {
  const w = window as unknown as { __early?: Record<string, string> }, v = w.__early?.[id] ?? "";
  if (w.__early) delete w.__early[id];
  return v;
}
