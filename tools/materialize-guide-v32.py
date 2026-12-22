"""One-time v32 guide content update; no changes to encounter/find cards, pools, or item art."""
import json
from pathlib import Path

manifest = json.loads(Path("module.json").read_text())
assert manifest["version"] == "1.1.15"
catalog_path = Path("data/catalog.json")
original = catalog_path.read_text()
catalog = json.loads(original)
pages = json.loads(Path("tools/guide-v32.json").read_text())
assert len(pages) == 13
for key, html in pages.items():
    old = catalog["cards"][key]["html"]
    assert key.startswith("GM User Guide:") and "v1.1.15 / PACKAGE v32" in html
    if old == html:
        continue
    assert "v1.1.14 / PACKAGE v31" in old, f"Unexpected guide version for {key}"
    # Replace exact JSON-string representation, preserving the rest of the file.
    for ascii_mode in (False, True):
        previous = json.dumps(old, ensure_ascii=ascii_mode)
        if original.count(previous) == 1:
            original = original.replace(previous, json.dumps(html, ensure_ascii=ascii_mode), 1)
            break
    else:
        raise AssertionError(f"Cannot safely replace guide page {key}")
    catalog["cards"][key]["html"] = html
# Preserve the renamed managed guide page title as well as its HTML.
page = catalog["cards"]["GM User Guide:04"]
old_title = "04 — Individual Travel Actions"
new_title = "04 — Standalone Actions"
assert page["title"] in (old_title, new_title)
if page["title"] == old_title:
    for ascii_mode in (False, True):
        previous=json.dumps(old_title,ensure_ascii=ascii_mode)
        if original.count(previous)==1:
            original=original.replace(previous,json.dumps(new_title,ensure_ascii=ascii_mode),1)
            break
    else:
        raise AssertionError("Cannot safely rename guide page 04")
    page["title"]=new_title
guide_files=json.loads(Path("data/artwork-manifest.json").read_text())["guideFiles"]
assert len(guide_files)==18
existing=catalog["artwork"]["guideFiles"]
if existing!=guide_files:
    assert existing==guide_files[:14]
    last=json.dumps(existing[-1],ensure_ascii=False)
    assert original.count(last)==1
    original=original.replace(last,last+","+ ",".join(json.dumps(path,ensure_ascii=False) for path in guide_files[14:]),1)
    catalog["artwork"]["guideFiles"]=guide_files
assert all(Path(path).is_file() for path in guide_files)
assert json.loads(original) == catalog
catalog_path.write_text(original)
print("Verified all 13 v32 guide pages; other catalog data unchanged.")
