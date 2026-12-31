import type { DatasetStats } from "./stats.ts";

export interface CardOptions {
  title?: string;
  sourceName?: string;
  generatedAt?: Date;
}

function formatPct(count: number, total: number): string {
  if (total === 0) {
    return "0.0%";
  }
  return ((count / total) * 100).toFixed(1) + "%";
}

function escapeCell(value: string): string {
  return value
    .replaceAll("|", "&#124;")
    .replaceAll(String.fromCharCode(10), " ")
    .replaceAll(String.fromCharCode(13), " ");
}

export function renderCard(stats: DatasetStats, options: CardOptions = {}): string {
  const title = options.title ?? "Dataset Card";
  const sourceName = options.sourceName ?? "JSONL input";
  const generatedAt = options.generatedAt ?? new Date();
  const date = generatedAt.toISOString().slice(0, 10);
  const labelRows = stats.labelCounts.length
    ? stats.labelCounts
        .map(({ label, count }) => `| ${escapeCell(label)} | ${count} | ${formatPct(count, stats.parsedRecords)} |`)
        .join(String.fromCharCode(10))
    : "| _none_ | 0 | 0.0% |";

  return [
    `# ${title}`,
    "",
    `Generated from ${sourceName} on ${date}.`,
    "",
    "## Summary",
    "",
    "| Metric | Value |",
    "| --- | ---: |",
    `| Records | ${stats.parsedRecords} |`,
    `| Invalid lines | ${stats.invalidLines} |`,
    `| Empty text fields | ${stats.emptyText} |`,
    `| Unique labels | ${stats.uniqueLabels} |`,
    `| Average text length | ${stats.avgTextLength.toFixed(1)} |`,
    `| Min / max text length | ${stats.minTextLength} / ${stats.maxTextLength} |`,
    "",
    "## Label counts",
    "",
    "| Label | Count | Share |",
    "| --- | ---: | ---: |",
    labelRows,
    "",
    "## Notes",
    "",
    `- Total non-empty input lines: ${stats.totalLines}.`,
    "- Percentages use parsed records as the denominator.",
    "- Invalid lines are counted but excluded from label and length statistics.",
    "",
  ].join(String.fromCharCode(10));
}
