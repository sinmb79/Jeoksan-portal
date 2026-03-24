#!/usr/bin/env python3
"""
Import and normalize unit price CSV data using Claude API.
Usage: python import_prices.py <csv_path> <source_name>
"""

import anthropic
import json
import sys
import csv

client = anthropic.Anthropic()

SYSTEM = """You are a Korean construction cost data analyst.
You receive raw CSV rows and return ONLY valid JSON. No explanation, no markdown."""

CATEGORIES = "RC, STEEL, TILE, WATERP, PAINT, WINDOW, INSUL, EARTH, FOUND, MASONRY, CARP, GLASS, STONE, ROOF, SANIT, ROAD, RETAIN, DRAIN, ELEC"


def normalize_batch(rows: list, source_name: str) -> list:
    prompt = f"""Normalize these unit price rows from source: "{source_name}".
For each row, return:
- item_name_normalized: string (clean, consistent Korean term)
- suggested_category_code: string (one of: {CATEGORIES})
- unit_normalized: string (standard unit)
- is_duplicate_suspect: boolean
- outlier_flag: boolean (true if price seems statistically unusual)
- confidence_note: string (brief note if flagged, else empty string)

Raw rows:
{json.dumps(rows, ensure_ascii=False)}

Return a JSON array only."""

    message = client.messages.create(
        model="claude-3-5-haiku-20241022",
        max_tokens=4096,
        system=SYSTEM,
        messages=[{"role": "user", "content": prompt}],
    )
    return json.loads(message.content[0].text)


def main():
    if len(sys.argv) < 3:
        print("Usage: python import_prices.py <csv_path> <source_name>")
        sys.exit(1)

    csv_path = sys.argv[1]
    source_name = sys.argv[2]

    rows = []
    with open(csv_path, encoding="utf-8-sig") as f:
        reader = csv.DictReader(f)
        rows = list(reader)

    print(f"Processing {len(rows)} rows from {csv_path}...")

    BATCH_SIZE = 20
    results = []
    for i in range(0, len(rows), BATCH_SIZE):
        batch = rows[i : i + BATCH_SIZE]
        print(f"  Batch {i // BATCH_SIZE + 1}/{(len(rows) + BATCH_SIZE - 1) // BATCH_SIZE}...")
        try:
            normalized = normalize_batch(batch, source_name)
            for raw, norm in zip(batch, normalized):
                results.append({**raw, **norm})
        except Exception as e:
            print(f"  Warning: batch failed ({e}), using raw data")
            for raw in batch:
                results.append({**raw, "outlier_flag": False, "is_duplicate_suspect": False})

    output_path = csv_path.replace(".csv", "_normalized.json")
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(results, f, ensure_ascii=False, indent=2)

    flagged = sum(1 for r in results if r.get("outlier_flag"))
    duplicates = sum(1 for r in results if r.get("is_duplicate_suspect"))
    print(f"\nDone: {len(results)} rows → {output_path}")
    print(f"  Flagged as outlier: {flagged}")
    print(f"  Suspected duplicates: {duplicates}")


if __name__ == "__main__":
    main()
