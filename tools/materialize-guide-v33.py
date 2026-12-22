"""Materialize all thirteen v33 guide pages, preserving all other catalog values."""
import json
from pathlib import Path

assert json.loads(Path("module.json").read_text())["version"] == "1.1.16"
p=Path("data/catalog.json")
raw=p.read_text()
catalog=json.loads(raw)
pages=json.loads(Path("tools/guide-v33.json").read_text())
assert len(pages)==13
assert set(pages)=={k for k in catalog["cards"] if k.startswith("GM User Guide:")}
for key, html in pages.items():
    assert "v1.1.16 / PACKAGE v33" in html
    old=catalog["cards"][key]["html"]
    if old==html: continue
    assert "v1.1.15 / PACKAGE v32" in old, key
    for ascii_mode in (False,True):
        token=json.dumps(old,ensure_ascii=ascii_mode)
        if raw.count(token)==1:
            raw=raw.replace(token,json.dumps(html,ensure_ascii=ascii_mode),1)
            break
    else: raise AssertionError("Cannot safely replace "+key)
    catalog["cards"][key]["html"]=html
assert json.loads(raw)==catalog
assert len(catalog["artwork"]["guideFiles"])==18
assert all(Path(path).is_file() for path in catalog["artwork"]["guideFiles"])
p.write_text(raw)
print("Verified all 13 v33 guide pages; other catalog data unchanged.")
