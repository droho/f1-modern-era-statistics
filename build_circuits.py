"""Export circuit layouts from the exact F1DB snapshot; optionally fetch pinned SVGs once."""
import argparse, hashlib, json, sqlite3, urllib.request, xml.etree.ElementTree as ET
from pathlib import Path
from collections import defaultdict
p=argparse.ArgumentParser(); p.add_argument('database',type=Path);p.add_argument('--fetch-svg',action='store_true'); args=p.parse_args()
out=Path(__file__).parent
D=json.loads((out/'data.json').read_text()); X=json.loads((out/'extra-data.js').read_text().removeprefix('window.F1_EXTRA=').rstrip().removesuffix(';'))
assert hashlib.sha256(args.database.read_bytes()).hexdigest()==D['sha256']==X['sha256']
c=sqlite3.connect(args.database.resolve().as_uri()+'?mode=ro',uri=True)
tracks={r[0]:i for i,r in enumerate(X['tracks'])}
races=c.execute("""select r.year,r.circuit_id,r.circuit_type,r.circuit_layout_id,r.course_length,r.turns from race r where r.year between 1950 and 2026 and exists(select 1 from race_data where race_id=r.id and type='RACE_RESULT') order by r.year,r.round""").fetchall()
assert [[y,tracks[t],k] for y,t,k,*_ in races]==X['races']
layouts={}; meta=[]; by=defaultdict(list)
for i,(y,t,k,l,length,turns) in enumerate(races):
    if l not in layouts: layouts[l]={'id':l,'track':tracks[t],'years':[],'last':i,'length':length,'turns':turns,'races':0};by[tracks[t]].append(l)
    a=layouts[l]; assert a['track']==tracks[t]; a['last']=i;a['length']=length;a['turns']=turns;a['races']+=1
    if y not in a['years']:a['years'].append(y)
for t in X['tracks']:
    place,country=c.execute('select c.place_name,k.name from circuit c join country k on k.id=c.country_id where c.id=?',(t[0],)).fetchone();meta.append({'place':place,'country':country,'layouts':sorted(by[tracks[t[0]]],key=lambda l:layouts[l]['last'],reverse=True)})
assert len(layouts)==160 and len(meta)==78 and sum(a['races'] for a in layouts.values())==len(races)
obj={'source':D['source'],'sha256':D['sha256'],'tracks':meta,'layouts':layouts,'race_layout':[r[3] for r in races]}
(out/'circuit-data.js').write_text('window.F1_CIRCUITS='+json.dumps(obj,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
if args.fetch_svg:
    folder=out/'assets'/'circuits';folder.mkdir(parents=True,exist_ok=True)
    for lid in sorted(layouts):
        url=f'https://raw.githubusercontent.com/f1db/f1db/v2026.23.0/src/assets/circuits/white-outline/{lid}.svg'
        with urllib.request.urlopen(url,timeout=30) as f: data=f.read()
        root=ET.fromstring(data);assert root.tag=='{http://www.w3.org/2000/svg}svg'
        assert all(e.tag.split('}')[-1] not in ('script','foreignObject','iframe','image') and all(not k.lower().startswith('on') and k.split('}')[-1] not in ('href','src') for k in e.attrib) for e in root.iter())
        (folder/(lid+'.svg')).write_bytes(data)
print(len(meta),'tracks;',len(layouts),'layouts;',len(races),'races')
