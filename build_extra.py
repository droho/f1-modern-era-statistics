"""Build championships and circuit metadata for the exact existing F1DB export."""
import sqlite3,json,hashlib,sys
from pathlib import Path
from collections import Counter
out=Path(__file__).parent
p=Path(sys.argv[1]); d=json.loads((out/'data.json').read_text())
assert hashlib.sha256(p.read_bytes()).hexdigest()==d['sha256']
c=sqlite3.connect(p.resolve().as_uri()+'?mode=ro',uri=True)
assert c.execute('pragma quick_check').fetchone()[0]=='ok'
ix={v:i for i,v in enumerate(d['event_ids'])}
tracks=c.execute('''select distinct c.id,c.name,c.full_name,c.previous_names,c.country_id from circuit c join race r on c.id=r.circuit_id where r.year between 1950 and 2026 and exists(select 1 from race_data where race_id=r.id and type='RACE_RESULT') order by c.name''').fetchall()
ti={r[0]:i for i,r in enumerate(tracks)}
races=c.execute('''select id,year,circuit_id,circuit_type from race where year between 1950 and 2026 and exists(select 1 from race_data where race_id=race.id and type='RACE_RESULT') order by year,round''').fetchall(); ri={r[0]:i for i,r in enumerate(races)}
assert Counter(r[1] for r in races)=={int(k):v for k,v in d['calendar'].items()}
points=[25,18,15,12,10,8,6,4,2,1]; packed=[]; race_ix=[]
for y,r,dr,pos,w,po,fl,gs,st in c.execute('''select r.year,r.id,d.driver_id,min(d.position_number),max(d.position_number=1),max(d.race_pole_position),max(d.race_fastest_lap),max(d.race_grand_slam),max(case when d.position_text not in ('DNS','DNQ','DNPQ','DNP','EX') then 1 else 0 end) from race_data d join race r on r.id=d.race_id where type='RACE_RESULT' and r.year between 1950 and 2026 group by r.id,d.driver_id order by r.year,r.round,d.driver_id'''):
    w,po,fl,gs=[int(x or 0) for x in (w,po,fl,gs)]; flags=[st,w,int(pos is not None and 1<=pos<=3),po,fl,gs,int(pos is not None and 1<=pos<=5),int(pos is not None and 1<=pos<=10),int(w and po and fl)]; pts=points[pos-1] if pos is not None and 1<=pos<=10 else 0
    if any(flags) or pts: packed.append([y,ix[dr],sum(v<<k for k,v in enumerate(flags)),pts]);race_ix.append(ri[r])
assert packed==d['events'], 'Existing event export differs'
seasons=[]
for y,dr,st,pos,champ in c.execute('''select sd.year,sd.driver_id,sd.total_race_starts,s.position_number,coalesce(s.championship_won,0) from season_driver sd left join season_driver_standing s on s.year=sd.year and s.driver_id=sd.driver_id where sd.year between 1950 and 2026 and sd.total_race_starts>0 order by sd.year,sd.driver_id'''):
    seasons.append([y,ix[dr],st,pos,int(champ)])
assert Counter((y,i) for y,i,*_ in seasons)==Counter((y,ix[dr]) for y,dr,st,*_ in d['rows'] if st>0)
assert Counter(y for y,i,st,pos,ch in seasons if ch)=={int(y):1 for y in d['calendar']}
assert Counter(d['event_ids'][i] for y,i,st,pos,ch in seasons if ch)==dict(c.execute('select id,total_championship_wins from driver where total_championship_wins>0'))
obj={'source':d['source'],'sha256':d['sha256'],'tracks':tracks,'races':[[y,ti[t],k] for _,y,t,k in races],'event_race':race_ix,'seasons':seasons}
raw=json.dumps(obj,ensure_ascii=False,separators=(',',':'))
(out/'extra-data.js').write_text('window.F1_EXTRA='+raw+';\n',encoding='utf-8');print(len(tracks),len(races),len(race_ix),len(seasons),sum(s[4] for s in seasons),len(raw))
