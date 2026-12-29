/** A plain number, or a fraction such as 1/3. */
export function parseMarks(value: string) {
  const parts = value.split("/").map((p) => (p.trim() === "" ? NaN : Number(p)));
  if (parts.length > 2) return NaN;
  return parts.length === 2 ? parts[0] / parts[1] : parts[0];
}
