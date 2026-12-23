/**
 * The keys that scroll a page, for a column that scrolls beside cards that stay. The page itself
 * doesn't scroll there, so without this they would do nothing until the column has the focus.
 * (Once focus is inside the column, the browser does it.)
 */
export function scrollColumnByKey(e: KeyboardEvent, column: HTMLElement) {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
  if (column.contains(document.activeElement) || column.scrollHeight <= column.clientHeight) return;
  // On a flowing page the column is laid out in full, or not a box at all
  if (getComputedStyle(column).overflowY !== "auto") return;
  const space = e.key === " " && !document.activeElement?.matches("a, button");
  const page = column.clientHeight * 0.85;
  const by = {
    ArrowDown: 60,
    ArrowUp: -60,
    PageDown: page,
    PageUp: -page,
    Home: -column.scrollHeight,
    End: column.scrollHeight,
    " ": space ? (e.shiftKey ? -page : page) : 0,
  }[e.key];
  if (!by) return;
  e.preventDefault();
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  column.scrollBy({ top: by, behavior: still ? "instant" : "smooth" });
}
