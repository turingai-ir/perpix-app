/** Keeps one cursor across the whole page while dragging, even where the pointer leaves the element. */
export function holdPageCursor(cursor: string) {
  const previous = document.body.style.cursor;
  document.body.style.cursor = cursor;
  return () => {
    document.body.style.cursor = previous;
  };
}
