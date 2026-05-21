from pathlib import Path

inventory = Path("docs/api_inventory.md")

count = 0
for line in inventory.read_text(encoding="utf-8").splitlines():
    if line.startswith("| `"):
        count += 1

print("endpoint_count =", count)
