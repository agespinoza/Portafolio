export function tr(messages: Record<string, string>, key: string, fallback: string): string {
  return messages?.[key] ?? fallback;
}

export function fmt(value: number): string {
  return value.toLocaleString();
}

export function pct(value: number): string {
  const percent = (value * 100).toFixed(1);
  return `${percent}%`;
}
