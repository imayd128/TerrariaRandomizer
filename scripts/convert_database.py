import csv
import json
from pathlib import Path

PROJECT_DIR = Path(__file__).resolve().parent.parent
CSV_FILE = PROJECT_DIR / "data" / "terraria-items.csv"
OUTPUT_DIR = PROJECT_DIR / "data" / "json"

CATEGORY_MAP = {
    "weapon": "weapons",
    "weapons": "weapons",
    "accessory": "accessories",
    "accessories": "accessories",
    "helmet": "helmet",
    "helmets": "helmet",
    "chestplate": "chestplate",
    "chestplates": "chestplate",
    "pants": "pants",
    "leggings": "pants",
    "hook": "traversal",
    "hooks": "traversal",
    "mount": "traversal",
    "mounts": "traversal",
    "minecart": "traversal",
    "minecarts": "traversal",
}

OUTPUT_FILES = {
    "weapons": "weapons.json",
    "accessories": "accessories.json",
    "helmet": "helmets.json",
    "chestplate": "chestplates.json",
    "pants": "leggings.json",
    "traversal": "traversal_equipment.json",
}

VALID_TIERS = {1, 2, 3, 4, 5, 6}


def convert_database():
    if not CSV_FILE.exists():
        print(f"ERROR: CSV file not found: {CSV_FILE}")
        return

    items = {category: [] for category in OUTPUT_FILES}
    errors = []
    seen_ids = set()

    skipped_categories = 0
    skipped_tiers = 0
    skipped_rows = 0

    with CSV_FILE.open("r", encoding="utf-8-sig", newline="") as file:
        reader = csv.reader(file)
        next(reader, None)

        for row_number, row in enumerate(reader, start=2):
            if len(row) < 9:
                skipped_rows += 1
                continue

            item_id = row[0].strip()
            item_name = row[1].strip()
            category_text = row[4].strip().casefold()
            tier_text = row[8].strip()

            # Ignore categories that aren't part of the randomizer.
            if category_text not in CATEGORY_MAP:
                skipped_categories += 1
                continue

            category = CATEGORY_MAP[category_text]

            try:
                tier = int(tier_text)
            except ValueError:
                skipped_tiers += 1
                continue

            if tier not in VALID_TIERS:
                skipped_tiers += 1
                continue

            if not item_id:
                errors.append(f"Row {row_number}: Missing item ID.")
                continue

            if not item_name:
                errors.append(f"Row {row_number}: Missing item name.")
                continue

            try:
                numeric_id = int(item_id)
            except ValueError:
                errors.append(
                    f"Row {row_number}: Invalid item ID '{item_id}'."
                )
                continue

            if numeric_id in seen_ids:
                errors.append(
                    f"Row {row_number}: Duplicate ID '{numeric_id}'."
                )
                continue

            seen_ids.add(numeric_id)

            item = {
                "id": numeric_id,
                "name": item_name,
                "tier": tier
            }

            # Column J contains the optional subtype.
            if category == "accessories" and len(row) >= 10:
                subtype = row[9].strip()

                if subtype:
                    item["subtype"] = subtype

            items[category].append(item)

    if errors:
        print("\nDatabase contains errors:")

        for error in errors:
            print(f"- {error}")

        print("\nNo JSON files were generated.")
        return

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    print("\nGenerating JSON files:\n")

    for category, filename in OUTPUT_FILES.items():
        output_file = OUTPUT_DIR / filename

        with output_file.open("w", encoding="utf-8") as file:
            json.dump(items[category], file, indent=4)

        print(f"Created {filename}: {len(items[category])} items")

    total_items = sum(len(category) for category in items.values())

    print("\n------------------------------")
    print("DATABASE CONVERSION COMPLETE!")
    print("------------------------------")
    print(f"Total eligible gear items: {total_items}")
    print(f"Skipped non-gear items: {skipped_categories}")
    print(f"Skipped invalid or missing tiers: {skipped_tiers}")
    print(f"Skipped rows with insufficient columns: {skipped_rows}")


if __name__ == "__main__":
    convert_database()