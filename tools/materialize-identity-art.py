"""Copy catalog artwork to neutral filenames for concealed objects."""
import json
from pathlib import Path
from shutil import copyfile
for row in json.loads(Path("data/identity-associations.json").read_text())["entries"]:
    target = Path(row["mundane_art"].removeprefix("modules/symbaroum-adventure-console/"))
    if not str(target).startswith("assets/symbaroum/mundane/") or target.is_file():
        continue
    source = Path(row["revealed_art"].removeprefix("modules/symbaroum-adventure-console/"))
    target.parent.mkdir(parents=True, exist_ok=True)
    copyfile(source, target)
