#!/usr/bin/env python3
"""
Statistical outlier detection for unit price data.
Usage: python validate_prices.py <normalized_json_path>
"""

import json
import sys


def flag_outliers(rows: list) -> list:
    from collections import defaultdict

    # Group by category
    by_category: dict = defaultdict(list)
    for row in rows:
        cat = row.get("suggested_category_code", "UNKNOWN")
        try:
            total = (
                float(row.get("labor_cost", 0) or 0)
                + float(row.get("material_cost", 0) or 0)
                + float(row.get("expense_cost", 0) or 0)
            )
            row["_total"] = total
            by_category[cat].append(row)
        except (ValueError, TypeError):
            pass

    for cat, items in by_category.items():
        totals = sorted(r["_total"] for r in items if r["_total"] > 0)
        if len(totals) < 4:
            continue
        q1 = totals[len(totals) // 4]
        q3 = totals[3 * len(totals) // 4]
        iqr = q3 - q1
        lower = q1 - 1.5 * iqr
        upper = q3 + 1.5 * iqr
        for row in items:
            t = row["_total"]
            if t < lower or t > upper:
                row["statistical_outlier"] = True
                row["outlier_note"] = f"IQR outlier for {cat}: {t:,.0f} (range {lower:,.0f}–{upper:,.0f})"

    return rows


def main():
    if len(sys.argv) < 2:
        print("Usage: python validate_prices.py <normalized_json_path>")
        sys.exit(1)

    path = sys.argv[1]
    with open(path, encoding="utf-8") as f:
        rows = json.load(f)

    rows = flag_outliers(rows)

    outliers = [r for r in rows if r.get("statistical_outlier")]
    print(f"Found {len(outliers)} statistical outliers out of {len(rows)} rows:\n")
    for r in outliers:
        print(f"  [{r.get('suggested_category_code')}] {r.get('item_name')} → {r.get('outlier_note')}")

    output_path = path.replace(".json", "_validated.json")
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(rows, f, ensure_ascii=False, indent=2)

    print(f"\nSaved → {output_path}")


if __name__ == "__main__":
    main()
