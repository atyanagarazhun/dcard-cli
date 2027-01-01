# dcard-cli

`dcard` turns JSONL records into a Markdown dataset card. It counts labels, reports malformed lines, and summarizes text lengths without any dependencies.

```sh
node --experimental-strip-types src/cli.ts data.jsonl --out CARD.md
```

Each input line should look like:

```json
{"text":"GET /health 200","label":"ok"}
```

The output includes summary metrics, label shares, and notes about invalid lines.

Run the tests with `npm test`.
