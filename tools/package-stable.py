import hashlib,json,zipfile,re,shutil
from pathlib import Path
manifest=Path('module.json').read_bytes();module=json.loads(manifest)
dist=Path('dist');dist.mkdir(exist_ok=True)
adv=module['id']=='symbaroum-adventure-console';tag='v'+module['version']
name='Symbaroum_Adventure_Console_v64.zip' if adv else 'symbaroum-encounter-console.zip'
assert re.fullmatch(r'v\d+\.\d+\.\d+',tag)
assert module['manifest']==module['url']+'/releases/latest/download/module.json'
assert module['download']==module['url']+'/releases/download/'+tag+'/'+name
(dist/'module.json').write_bytes(manifest)
def archive(name,paths,prefix='',relative=Path('.')):
 with zipfile.ZipFile(dist/name,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
  for path in paths:
   p=Path(path);assert p.exists(),p
   for f in ([p] if p.is_file() else sorted(p.rglob('*'))):
    if f.is_file() and not f.name.endswith('.inspect.ndjson'):z.write(f,prefix+f.relative_to(relative).as_posix())
 with zipfile.ZipFile(dist/name) as z:assert z.testzip() is None
prefix=module['id']+'/' if adv else ''
archive(name,['module.json','README.md','scripts','styles','assets','docs','Console Sounds']+(['data'] if adv else ['schema','encounters']),prefix)
with zipfile.ZipFile(dist/name) as z:
 assert z.read(prefix+'module.json')==manifest
 names=set(z.namelist());data=json.loads(z.read(prefix+('data/' if adv else 'encounters/')+'identity-associations.json'))
 if adv:
  catalog=json.loads(z.read(prefix+'data/catalog.json'))
  for p in catalog['artwork']['moduleFiles']+catalog['artwork']['guideFiles']:assert prefix+p in names,p
  for row in data['entries']:
   for k in ['mundane_art','revealed_art']:assert prefix+row[k].removeprefix('modules/'+module['id']+'/') in names,row['association_id']
 else:
  for i in range(1,len(data['entries'])+1):assert f'assets/identity-mundane/{i:04d}.webp' in names
wiki=Path('wiki' if adv else 'docs/wiki')
wiki_name='Symbaroum_Adventure_Console_Wiki_v64.zip' if adv else 'Symbaroum-Encounter-Console-Wiki.zip'
for p in wiki.glob('*.md'):
 md=p.read_text()
 if adv:
  for image in re.findall(r'https://raw\.githubusercontent\.com/OCDrummer/Symbaroum-Adventure-Console/[^/]+/(assets/guide/[^)\s]+)',md):assert Path(image).is_file(),(p,image)
 else:
  for image in re.findall(r'\]\((images/[^)\s]+)\)',md):assert (wiki/image).is_file(),(p,image)
archive(wiki_name,[wiki],relative=wiki)
if adv:
 with zipfile.ZipFile(dist/wiki_name,'a',zipfile.ZIP_DEFLATED) as z:
  for p in Path('assets/guide').rglob('*.png'):z.write(p,'images/'+p.relative_to('assets/guide').as_posix())
 wb=list(Path('docs').glob('*.xlsx'))
else:
 wb=list(Path('collection').glob('*.xlsx'))
 archive('Symbaroum-Encounter-Collection.zip',[Path('collection')/n for n in ['encounters','packages','artwork','index.json','Symbaroum-Encounter-Collection.xlsx']],relative=Path('collection'))
 archive('SEEF-Creation-Kit-1.2.zip',['schema','encounters','assets','docs/CREATION-BRIEF.md','docs/creation-kit.html','docs/wiki/Standard-Encounter-Format.md','docs/wiki/Creator-Guide.md'])
 for p in Path('collection/packages').glob('*.zip'):shutil.copyfile(p,dist/p.name)
for p in wb:shutil.copyfile(p,dist/p.name.replace(' ','.'))
(dist/'SHA256SUMS.txt').write_text(''.join(hashlib.file_digest(p.open('rb'),'sha256').hexdigest()+'  '+p.name+'\n' for p in sorted(dist.iterdir()) if p.is_file() and p.name!='SHA256SUMS.txt'))
print('Stable package verified:',name)
