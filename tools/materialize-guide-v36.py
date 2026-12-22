"""Materialize v36 guide pages and add the new screenshot; retain other catalog data."""
import json
from pathlib import Path
assert json.loads(Path("module.json").read_text())["version"]=="1.1.19"
p=Path("data/catalog.json")
raw=p.read_text()
catalog=json.loads(raw)
pages=json.loads(Path("tools/guide-v36.json").read_text())
assert len(pages)==13 and set(pages)=={k for k in catalog["cards"] if k.startswith("GM User Guide:")}
for key,html in pages.items():
    assert "v1.1.19 / PACKAGE v36" in html
    old=catalog["cards"][key]["html"]
    if old==html: continue
    assert "v1.1.18 / PACKAGE v35" in old,key
    for ascii_mode in (False,True):
        token=json.dumps(old,ensure_ascii=ascii_mode)
        if raw.count(token)==1:
            raw=raw.replace(token,json.dumps(html,ensure_ascii=ascii_mode),1)
            break
    else: raise AssertionError("Cannot safely replace "+key)
    catalog["cards"][key]["html"]=html
image="assets/guide/Symbaroum_Chat_19_Toughness_Damage.png"
prior=catalog["artwork"]["guideFiles"]
if image not in prior:
    # Replace the unique final filename in the original JSON array, keeping
    # every non-guide byte intact.
    last=prior[-1]
    token=json.dumps(last)
    pos=raw.rfind(token)
    assert pos>=0 and raw[pos+len(token):].lstrip().startswith("]")
    raw=raw[:pos]+token+", "+json.dumps(image)+raw[pos+len(token):]
    prior.append(image)
assert json.loads(raw)==catalog
assert len(prior)==19 and all(Path(path).is_file() for path in prior)
p.write_text(raw)
print("Verified 13 v36 guide pages and nineteen captures; other catalog values unchanged.")
