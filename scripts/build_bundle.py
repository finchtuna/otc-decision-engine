#!/usr/bin/env python3
"""Bundle the 32-condition OTC clinical database & product catalog into a zero-server browser script."""

import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(ROOT, "data", "otc_clinical_database.json")
CAT_PATH = os.path.join(ROOT, "data", "product_catalog.json")
OUT_JS = os.path.join(ROOT, "data", "otc_bundle.js")


def main():
    db = json.load(open(DB_PATH, encoding="utf-8"))
    cat = json.load(open(CAT_PATH, encoding="utf-8"))
    payload = {
        "globalSafety": db["global_safety_rules"],
        "conditions": db["conditions"],
        "products": cat["products"],
        "normalization": cat.get("ingredient_normalization", {}),
    }
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write("window.OTC_DATA = ")
        json.dump(payload, f, separators=(",", ":"))
        f.write(";\n")
    print(f"Built data/otc_bundle.js: {len(db['conditions'])} conditions, {len(cat['products'])} products.")


if __name__ == "__main__":
    main()
