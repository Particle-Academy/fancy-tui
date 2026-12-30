/**
 * `text` without the line ends at its end, in one pass. `/\n+$/` starts again at
 * every line end of a run that is not at the end, which takes seconds for a long one.
 */
export function stripTrailingNewlines(text: string): string {
  let end = text.length;
  while (end > 0 && text[end - 1] === "\n") end--;
  return text.slice(0, end);
}
