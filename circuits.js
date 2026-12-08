/* v1.9: circuit artwork and historical layout browser. All assets are local, pinned F1DB SVGs. */
(()=>{'use strict';
const C=window.F1_CIRCUITS,X=window.F1_EXTRA,D=window.F1_DATA;
if(!C||!X||!D||C.sha256!==D.sha256||C.race_layout.length!==X.races.length||C.tracks.length!==X.tracks.length){console.error(F1_T("Niezgodne dane konfiguracji torów"));return;}
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const fmt=n=>n.toLocaleString(F1_LOCALE,{minimumFractionDigits:3,maximumFractionDigits:3});
const typeNames={STREET:F1_T("uliczny"),ROAD:F1_T("drogowy"),RACE:F1_T("stały tor wyścigowy")};
function yearsText(years){const groups=[];for(const y of years){const last=groups[groups.length-1];if(last&&last[1]===y-1)last[1]=y;else groups.push([y,y]);}return groups.map(([a,b])=>a===b?String(a):`${a}–${b}`).join(', ');}
function image(id,cls,alt=''){if(!Object.hasOwn(C.layouts,id))return null;const img=el('img',undefined,cls);img.src='assets/circuits/'+id+'.svg';img.alt=alt;img.width=500;img.height=500;img.decoding='async';img.addEventListener('error',()=>{img.hidden=true;if(cls==='circuit-art')img.parentElement?.querySelector('.circuit-art-fallback')?.removeAttribute('hidden');});return img;}
const chosen=new Map();
function profile(host,trackIndex,range,ag){
 if(!host)return;host.replaceChildren();host.hidden=trackIndex==null;if(trackIndex==null)return;
 const t=X.tracks[trackIndex],m=C.tracks[trackIndex];if(!t||!m){host.hidden=true;return;}
 const rounds=X.races.map((r,j)=>({r,j})).filter(({r})=>r[1]===trackIndex),selected=rounds.filter(({r})=>r[0]>=range.from&&r[0]<=range.to);
 const key=`${trackIndex}:${range.from}:${range.to}`,latest=C.race_layout[(selected.at(-1)||rounds.at(-1)).j];
 let lid=chosen.get(key)||latest;
 const info=el('div',undefined,'circuit-copy'),tag=el('div',F1_T("PROFIL TORU"),'eyebrow');info.append(tag,el('h3',t[2]||t[1]),el('p',`${m.place} · ${m.country} · ${typeNames[(selected.at(-1)||rounds.at(-1)).r[2]]||''}`,'muted circuit-place'));
 const stats=el('div',undefined,'circuit-stats');function stat(label,value){const d=el('div');d.append(el('small',label),el('strong',value));stats.append(d);}
 stat(F1_T("Pierwsze GP w historii"),String(rounds[0].r[0]));stat(F1_T("GP w wybranym okresie"),String(selected.length));
 let best=0,leaders=[];for(const [i,by] of ag.drivers){const wins=by.get(trackIndex)?.wins||0;if(wins>best){best=wins;leaders=[D.names[D.event_ids[i]]];}else if(wins===best&&wins>0)leaders.push(D.names[D.event_ids[i]]);}
 leaders.sort((a,b)=>a.localeCompare(b,'pl'));stat(F1_T("Rekord zwycięstw w okresie"),best?`${best} · ${leaders.join(', ')}`:'—');info.append(stats);
 const lab=el('label',F1_T("Konfiguracja toru (tylko grafika)"));lab.htmlFor='circuit-layout';const select=el('select');select.id='circuit-layout';
 for(const id of m.layouts){const a=C.layouts[id],o=el('option',`${yearsText(a.years)} · ${fmt(a.length)} km`);o.value=id;select.append(o);}select.value=lid;lab.append(select);info.append(lab);
 const note=el('p',undefined,'circuit-note muted');info.append(note);const visual=el('div',undefined,'circuit-visual');const art=el('div',undefined,'circuit-art-frame');const fallback=el('p',F1_T("Nie udało się wyświetlić nitki toru."),'circuit-art-fallback muted');fallback.hidden=true;const details=el('p',undefined,'circuit-details');visual.append(art,details);
 function draw(){lid=select.value;chosen.set(key,lid);const a=C.layouts[lid];const inRange=selected.filter(({j})=>C.race_layout[j]===lid).length;art.replaceChildren(fallback);fallback.hidden=true;const img=image(lid,'circuit-art',`${t[1]}${F1_T(" – konfiguracja z lat ")}${yearsText(a.years)}`);if(img)art.prepend(img);else fallback.hidden=false;details.textContent=`${fmt(a.length)} km · ${a.turns}${F1_T(" zakrętów · ")}${inRange}${F1_T(" GP tej nitki w okresie")}`;note.textContent=(inRange?'':F1_T("Ta konfiguracja nie była używana w wybranych latach. "))+F1_T("Ranking dotyczy całego obiektu, nie tylko wyświetlanej nitki.");}
 select.addEventListener('change',draw);host.append(info,visual);draw();
 const credit=el('p',undefined,'circuit-credit');credit.append(F1_T("Nitki: Jules Roy / "));const a=el('a','F1DB');a.href='https://github.com/f1db/f1db/tree/v2026.23.0/src/assets/circuits';const lic=el('a','CC BY 4.0');lic.href='https://creativecommons.org/licenses/by/4.0/';credit.append(a,' · ',lic);host.append(credit);
}
function thumbnail(td,id,name){if(!id)return;const wrap=el('span',undefined,'circuit-cell');const img=image(id,'circuit-thumb');if(img){img.loading='lazy';img.title=F1_T("Ostatnia konfiguracja, na której kierowca wystartował w wybranym okresie");wrap.append(img);}wrap.append(el('span',name));td.replaceChildren(wrap);}
window.F1_CIRCUIT_UI={profile,thumbnail,raceLayout:i=>C.race_layout[i]};
})();
