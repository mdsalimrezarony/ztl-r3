/** Words typed, or a button pressed, before React was ready. The small script in layout.tsx records them. Read once. */
type W = { __early?: Record<string, string>; __press?: boolean; __ready?: boolean };
export function early(id: string): { text: string; pressed: boolean } {
  const w = window as unknown as W, text = w.__early?.[id] ?? "", pressed = !!w.__press;
  if (w.__early) delete w.__early[id];
  w.__press = false; w.__ready = true;
  return { text, pressed };
}
