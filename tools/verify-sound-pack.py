"""Check the supplied independent Sound Collection and workbook every build."""
from pathlib import Path
from openpyxl import load_workbook
import re,json,hashlib,shutil
folder=Path('Console Sounds');script=Path('scripts/sound-events.mjs')
# Overlay only the verified new sounds, corrected workbook and full checksum list
# on the previous independently published collection; never modify user files.
update=Path('sound-pack-update')
if update.is_dir():
 for asset in update.iterdir():
  if asset.is_file():shutil.copyfile(asset,folder/asset.name)
files={p.name for p in folder.glob('*.mp3')}
checks=dict((name,digest) for digest,name in (line.split('  ',1) for line in (folder/'SHA256SUMS.txt').read_text().splitlines()))
assert files==set(checks)
for name,digest in checks.items():assert hashlib.file_digest((folder/name).open('rb'),'sha256').hexdigest()==digest,name
s=script.read_text()
labels=dict(re.findall(r'^\s*(\w+):\["([^"]+)"\s*,',s,re.M))
norm=lambda v:v.replace('—','-').lower().replace('advancement','advanced').strip()
lookup={norm(v):k for k,v in labels.items()}
groups={k:re.findall(r'"([^"]+)"',v) for k,v in re.findall(r'const (\w+Keys)=\[(.*?)\];',s)}
mapping={}
w=load_workbook(folder/'Consoles Sound Default Settings.xlsx',data_only=True)
for sheet,mod,specific in zip(w,['symbaroum-adventure-console','symbaroum-encounter-console'],['adventureKeys','encounterKeys']):
 rows=list(sheet.values)[1:];m={}
 for name,file in rows:
  if not name and not file:continue
  k=lookup[norm(name)];assert k not in m,name
  assert not file or file in files,(name,file)
  m[k]=file or ''
 assert list(m)==groups['dayKeys']+groups[specific]+groups['sharedKeys'],sheet.title
 mapping[mod]=m
new=json.dumps(mapping,separators=(',',':'))
s=re.sub(r'(?<=export const DEFAULT_SOUND_FILES=).*?(?=;\n)',lambda _:new,s,count=1)
script.write_text(s)
print('Sound Collection verified:',len(files),'files;',*[len(v) for v in mapping.values()],'mapped events')
