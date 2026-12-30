export interface LabelCount {
  label: string;
  count: number;
}

export interface DatasetStats {
  totalLines: number;
  parsedRecords: number;
  invalidLines: number;
  emptyText: number;
  uniqueLabels: number;
  labelCounts: LabelCount[];
  avgTextLength: number;
  minTextLength: number;
  maxTextLength: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseJsonl(source: string): DatasetStats {
  const NL = String.fromCharCode(10);
  const CR = String.fromCharCode(13);
  const lines = source
    .split(NL)
    .map((line) => (line.endsWith(CR) ? line.slice(0, -1) : line))
    .filter((line) => line.trim().length > 0);

  const counts = new Map<string, number>();
  let parsedRecords = 0;
  let invalidLines = 0;
  let emptyText = 0;
  let totalLength = 0;
  let minTextLength = Number.POSITIVE_INFINITY;
  let maxTextLength = 0;

  for (const line of lines) {
    try {
      const value: unknown = JSON.parse(line);
      if (!isRecord(value)) {
        invalidLines += 1;
        continue;
      }
      const text = value.text;
      const label = value.label;
      if (typeof text !== "string" || typeof label !== "string" || label.trim().length === 0) {
        invalidLines += 1;
        continue;
      }
      parsedRecords += 1;
      totalLength += text.length;
      minTextLength = Math.min(minTextLength, text.length);
      maxTextLength = Math.max(maxTextLength, text.length);
      if (text.trim().length === 0) {
        emptyText += 1;
      }
      const key = label.trim();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    } catch {
      invalidLines += 1;
    }
  }

  const labelCounts = Array.from(counts.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  return {
    totalLines: lines.length,
    parsedRecords,
    invalidLines,
    emptyText,
    uniqueLabels: labelCounts.length,
    labelCounts,
    avgTextLength: parsedRecords === 0 ? 0 : Math.round((totalLength / parsedRecords) * 10) / 10,
    minTextLength: minTextLength === Number.POSITIVE_INFINITY ? 0 : minTextLength,
    maxTextLength,
  };
}
