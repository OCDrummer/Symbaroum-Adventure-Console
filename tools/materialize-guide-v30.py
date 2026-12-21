"""One-time v30 guide content update; no changes to encounter/find cards, pools, or item art."""
import json
from pathlib import Path

manifest = json.loads(Path("module.json").read_text())
assert manifest["version"] == "1.1.13"
catalog_path = Path("data/catalog.json")
original = catalog_path.read_text()
catalog = json.loads(original)
pages = json.loads(Path("tools/guide-v30.json").read_text())
assert len(pages) == 13
for key, html in pages.items():
    old = catalog["cards"][key]["html"]
    assert key.startswith("GM User Guide:") and "v1.1.13 / PACKAGE v30" in html
    if old == html:
        continue
    assert "v1.1.12 / PACKAGE v29" in old, f"Unexpected guide version for {key}"
    # Replace exact JSON-string representation, preserving the rest of the file.
    for ascii_mode in (False, True):
        previous = json.dumps(old, ensure_ascii=ascii_mode)
        if original.count(previous) == 1:
            original = original.replace(previous, json.dumps(html, ensure_ascii=ascii_mode), 1)
            break
    else:
        raise AssertionError(f"Cannot safely replace guide page {key}")
    catalog["cards"][key]["html"] = html
# The only non-page change is the explicit list of bundled guide captures.
old_guide=catalog["artwork"]["guideFiles"]
new_guide=json.loads(Path("data/artwork-manifest.json").read_text())["guideFiles"]
assert len(new_guide)==14 and len(set(new_guide))==14
assert set(old_guide)<=set(new_guide)
assert all(Path(path).is_file() for path in new_guide)
if old_guide != new_guide:
    for ascii_mode in (False, True):
        previous=json.dumps(old_guide,ensure_ascii=ascii_mode,separators=(",",":"))
        if original.count(previous)==1:
            original=original.replace(previous,json.dumps(new_guide,ensure_ascii=ascii_mode,separators=(",",":")),1)
            break
    else:
        raise AssertionError("Cannot safely replace guide artwork list")
    catalog["artwork"]["guideFiles"]=new_guide
assert json.loads(original) == catalog
catalog_path.write_text(original)
print("Verified all 13 v30 guide pages; other catalog data unchanged.")
