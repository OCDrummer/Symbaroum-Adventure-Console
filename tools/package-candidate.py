"""Package the candidate with a dedicated manifest, never the regular latest-release URL."""
import hashlib,json,zipfile
from pathlib import Path
root=Path.cwd(); module=json.loads(Path('module.json').read_text());dist=Path('dist');dist.mkdir(exist_ok=True)
adventure=module['id']=='symbaroum-adventure-console'
tag='v1.1.32-rc.1' if adventure else 'v1.1.4-rc.1'
name='Symbaroum_Adventure_Console_v49_candidate.zip' if adventure else 'symbaroum-encounter-console-candidate.zip'
module.update(version=tag[1:],manifest=module['url']+'/releases/download/'+tag+'/module.json',download=module['url']+'/releases/download/'+tag+'/'+name)
module['description']=module['title']+' — original Symbaroum for Foundry VTT v13; independent Item identification, recovery and GM guide.'
manifest=(json.dumps(module,indent=2)+'\n').encode();(dist/'module.json').write_bytes(manifest)
folders=['scripts','data','assets','docs','styles'] if adventure else ['scripts','styles','schema','encounters','assets','docs']
prefix=module['id']+'/' if adventure else ''
with zipfile.ZipFile(dist/name,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    z.writestr(prefix+'module.json',manifest)
    z.write('README.md',prefix+'README.md')
    for f in folders:
        for p in sorted(Path(f).rglob('*')):
            if p.is_file() and not p.name.endswith('.inspect.ndjson'):z.write(p,prefix+p.as_posix())
with zipfile.ZipFile(dist/name) as z:
    assert z.testzip() is None and z.read(prefix+'module.json')==manifest
    data=json.loads(z.read(prefix+('data/' if adventure else 'encounters/')+'identity-associations.json'))
    if adventure:
        for row in data['entries']:
            for k in ['mundane_art','revealed_art']:
                path=row[k].removeprefix('modules/'+module['id']+'/')
                assert prefix+path in z.namelist(),(row['association_id'],path)
wiki=Path('wiki' if adventure else 'docs/wiki')
with zipfile.ZipFile(dist/'Wiki-candidate.zip','w',zipfile.ZIP_DEFLATED) as z:
    for p in sorted(wiki.rglob('*')):
        if p.is_file(): z.write(p,p.relative_to(wiki))
    if adventure:
        for p in sorted(Path('assets/guide/identity').glob('*.png')):z.write(p,'images/'+p.name)
workbook=Path('docs/Symbaroum Adventure Item Identity Associations.xlsx' if adventure else 'collection/Symbaroum Encounter Item Identity Associations.xlsx')
(dist/workbook.name).write_bytes(workbook.read_bytes())
(dist/'SHA256SUMS.txt').write_text(hashlib.sha256((dist/name).read_bytes()).hexdigest()+'  '+name+'\n')
print(f'Candidate package verified: {dist/name}')
