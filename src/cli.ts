#!/usr/bin/env node
import { readFile, writeFile } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { renderCard } from "./card.ts";
import { parseJsonl } from "./stats.ts";

export interface CliOptions {
  input: string;
  out: string;
  title: string;
}

export function parseArgs(argv: string[]): CliOptions {
  let input = "";
  let out = "CARD.md";
  let title = "Dataset Card";

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--out") {
      const value = argv[index + 1];
      if (!value) {
        throw new Error("--out requires a path");
      }
      out = value;
      index += 1;
    } else if (arg === "--title") {
      const value = argv[index + 1];
      if (!value) {
        throw new Error("--title requires text");
      }
      title = value;
      index += 1;
    } else if (arg.startsWith("-")) {
      throw new Error(`unknown option: ${arg}`);
    } else if (input.length === 0) {
      input = arg;
    } else {
      throw new Error(`unexpected argument: ${arg}`);
    }
  }

  if (input.length === 0) {
    throw new Error("usage: dcard <data.jsonl> [--out CARD.md] [--title TEXT]");
  }
  return { input, out, title };
}

export async function main(argv: string[] = process.argv.slice(2)): Promise<number> {
  try {
    const options = parseArgs(argv);
    const source = await readFile(resolve(options.input), "utf8");
    const stats = parseJsonl(source);
    const card = renderCard(stats, {
      title: options.title,
      sourceName: basename(options.input),
    });
    await writeFile(resolve(options.out), card, "utf8");
    console.log(`wrote ${options.out} (${stats.parsedRecords} records, ${stats.uniqueLabels} labels)`);
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`dcard: ${message}`);
    return 1;
  }
}

const entry = process.argv[1];
if (entry && import.meta.url === pathToFileURL(entry).href) {
  main().then((code) => {
    process.exitCode = code;
  });
}
