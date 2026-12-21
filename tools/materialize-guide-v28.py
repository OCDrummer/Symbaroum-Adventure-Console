"""One-time v28 guide content update; no changes to cards, tables, or art."""
import json
from pathlib import Path

manifest = json.loads(Path("module.json").read_text())
assert manifest["version"] == "1.1.11"
catalog_path = Path("data/catalog.json")
original = catalog_path.read_text()
catalog = json.loads(original)
pages = json.loads(Path("tools/guide-v28.json").read_text())
assert len(pages) == 13
for key, html in pages.items():
    old = catalog["cards"][key]["html"]
    assert key.startswith("GM User Guide:") and "v1.1.11 / PACKAGE v28" in html
    if old == html:
        continue
    assert "v1.1.10 / PACKAGE v27" in old, f"Unexpected guide version for {key}"
    # Replace exact JSON-string representation, preserving the rest of the file.
    for ascii_mode in (False, True):
        previous = json.dumps(old, ensure_ascii=ascii_mode)
        if original.count(previous) == 1:
            original = original.replace(previous, json.dumps(html, ensure_ascii=ascii_mode), 1)
            break
    else:
        raise AssertionError(f"Cannot safely replace guide page {key}")
    catalog["cards"][key]["html"] = html
assert json.loads(original) == catalog
catalog_path.write_text(original)
print("Verified all 13 v28 guide pages; other catalog data unchanged.")
