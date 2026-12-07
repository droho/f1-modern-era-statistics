"""Build static F1 data from F1DB v2026.23.0, stdlib only."""
import sqlite3,json,hashlib,sys
from pathlib import Path
from collections import defaultdict
p=Path(sys.argv[1]);out=Path(__file__).parent
c=sqlite3.connect(p.resolve().as_uri()+'?mode=ro',uri=True)
assert c.execute('pragma quick_check').fetchone()[0]=='ok'
calendar=dict(c.execute("select year,count(*) from race where year between 1950 and 2026 and exists(select 1 from race_data where race_id=race.id and type='RACE_RESULT') group by year"))
assert set(calendar)==set(range(1950,2027)) and sum(calendar.values())==1172 and sum(n for y,n in calendar.items() if y>=1970)==988 and calendar[2026]==23
metrics=['starts','wins','podiums','poles','fastest_laps','grand_slams','top5','top10','points','hat_tricks']
points=[25,18,15,12,10,8,6,4,2,1]
# One row per driver and GP. Shared cars get full credit per driver, best classified result only.
agg=defaultdict(lambda:[0]*10); events=[]
for y,r,d,pos,w,po,fl,gs,st in c.execute('''select r.year,r.id,d.driver_id,min(d.position_number),max(d.position_number=1),max(d.race_pole_position),max(d.race_fastest_lap),max(d.race_grand_slam),max(case when d.position_text not in ('DNS','DNQ','DNPQ','DNP','EX') then 1 else 0 end) from race_data d join race r on r.id=d.race_id where type='RACE_RESULT' and r.year between 1950 and 2026 group by r.id,d.driver_id order by r.year,r.round,d.driver_id'''):
    w,po,fl,gs=[int(x or 0) for x in (w,po,fl,gs)]; v=[st,w,int(pos is not None and 1<=pos<=3),po,fl,gs,int(pos is not None and 1<=pos<=5),int(pos is not None and 1<=pos<=10),points[pos-1] if pos is not None and 1<=pos<=10 else 0,int(w and po and fl)]
    agg[y,d]=[x+z for x,z in zip(agg[y,d],v)]
    if any(v):events.append([y,d,*v])
rows=[];names={}
for y,d,name,*v in c.execute('''select year,driver_id,name,season_driver.total_race_starts,season_driver.total_race_wins,season_driver.total_podiums,season_driver.total_pole_positions,season_driver.total_fastest_laps,season_driver.total_grand_slams from season_driver join driver on driver.id=season_driver.driver_id where year between 1950 and 2026 order by year,driver_id'''):
    assert v==agg[y,d][:6],(y,d,v,agg[y,d]);names[d]=name
    if any(agg[y,d]):rows.append([y,d,*agg[y,d]])
assert set((r[0],r[1]) for r in rows)==set((r[0],r[1]) for r in events)
assert all(r[7]<=r[11] for r in rows)
ids=sorted(names); ix={d:i for i,d in enumerate(ids)}
# Event rows compact; flags in mask, plus fixed points. Preserve chronological order per driver.
packed=[[y,ix[d],sum(v[j]<<k for k,j in enumerate([0,1,2,3,4,5,6,7,9])),v[8]] for y,d,*v in events]
obj={'source':'F1DB v2026.23.0','sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'calendar':calendar,'metrics':metrics,'names':names,'rows':rows,'event_ids':ids,'events':packed}
raw=json.dumps(obj,ensure_ascii=False,separators=(',',':'))
(out/'data.json').write_text(raw,encoding='utf-8');(out/'data.js').write_text('window.F1_DATA='+raw+';\n',encoding='utf-8')
print('Seasons',len(calendar),'GP',sum(calendar.values()),'rows',len(rows),'drivers',len({r[1] for r in rows if r[2]>0}),'events',len(events),'modern drivers',len({r[1] for r in rows if r[0]>=1970 and r[2]>0}))
