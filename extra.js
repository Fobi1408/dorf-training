'use strict';
/* Geschichte, Abzeichen, Verlaufskurve, Bericht und Taktgeber. Alles wird nur auf dem Gerät berechnet. */

/* ---------- Geschichte: ein Kapitel zu Beginn und eines nach jedem Gegner ---------- */
const FOLK=[['Brunnenmeisterin Ada',{h:'#8c8f98',t:'#2e6d92',T:'#23536f'}],['Zimmermann Jorin',{h:'#a5602b',t:'#6b8f3c',T:'#4f6c2b'}],['Schmiedin Runa',{h:'#1f1a22',t:'#55606c',T:'#3d454f'}],['Bäcker Tomme',{h:'#d9b45a',t:'#f2e6cf',T:'#cdbd9d'}],['Müllerin Elsbet',{h:'#7a3b22',t:'#8a5aa8',T:'#66407f'}],['Glöckner Veit',{h:'#e6e6e6',t:'#35628a',T:'#274b6d'}]];
const STORY=[
 ['Der Nebel',null,'Eines Morgens lag das Dorf im Nebel, und keiner fand mehr nach Hause. Nur die Katzen Micki und Darla kannten noch den Weg. Sie setzten sich auf den alten Brunnen, sahen den Helden an und warteten. „Dann fangen wir eben hier an“, sagte der Held.'],
 ['Das erste Wasser',0,'„Hörst du das? Es plätschert wieder! Die Nebelkrähe hat die Kurbel gestohlen, aber Micki hat sie im Gras gefunden. Mein Großvater sagte immer: Ein Brunnen füllt sich über Nacht, nicht durch Rühren. Ruh dich aus. Morgen ist wieder Wasser da.“'],
 ['Ein Dach für alle',1,'„Der Moorschleim saß im Keller und war eigentlich nur müde. Darla hat ihn gefunden und sich einfach daneben gelegt. Jetzt schläft er im Teich, da stört er niemanden. Unter meinem Dach ist Platz für jeden, der im Nebel unterwegs war. Hinter dem Hügel habe ich übrigens Hammerschläge gehört.“'],
 ['Feuer in der Esse',2,'„Der Steinbeißer hat mir das halbe Pflaster weggefressen. Dabei lag unter dem letzten Stein ein Stück Glockenbronze. Es ist alt und trägt ein Zeichen vom Turm. Gutes Eisen braucht Hitze und dann Ruhe, sonst wird es spröde. Merk dir das.“'],
 ['Der Duft von Brot',3,'„Der Schattenwolf hat nicht gebissen, er hatte Hunger! Seit dem ersten Laib liegt er vor der Tür und lässt sich von Micki die Ohren putzen, während Darla auf seinem Rücken schläft. Er sagt, der Nebel kommt aus dem Turm. Dort läutet nichts mehr, seit die Glocke zerbrochen ist.“'],
 ['Wind in den Flügeln',4,'„Der Nebelritter hat meine Mühle bewacht, weil er vergessen hatte, warum er hier ist. Als sich die Flügel drehten, fiel es ihm wieder ein: Er war einmal unser Turmwächter. Er gab mir das zweite Stück der Glocke. Eines fehlt noch.“'],
 ['Die Glocke läutet',5,'„Der Nebelkönig hielt das letzte Stück in der Hand. Er war nur der Glöckner vor mir, den alle vergessen hatten. Du hast ihm zugehört. Nun läuten wir zu zweit, morgens und abends. Und wenn es still bleibt, ist einfach Ruhetag. Willkommen zu Hause.“']];
const folkPic=i=>`<canvas width="20" height="20" data-folk="${i}" aria-hidden="true"></canvas>`;
const chapter=i=>{const[t,w,x]=STORY[i];return`<div class="tale">${w==null?'':folkPic(w)}<div><h3>${t}</h3>${w==null?'':`<small>${FOLK[w][0]} erzählt</small>`}<p>${x}</p></div></div>`};
const story=()=>`<h2>Die Geschichte</h2>${chapter(S.won)}${S.won?`<details><summary><b>Frühere Kapitel</b><small>${S.won}</small></summary>${[...Array(S.won).keys()].map(chapter).join('')}</details>`:''}${S.won<STAGES.length?'<p class="soft">Nach dem nächsten Gegner geht es weiter.</p>':''}`;

/* ---------- Abzeichen: keine Serien, nichts zu Schmerzwerten, nichts für Extra-Einheiten ---------- */
const notes=()=>S.log.reduce((n,l)=>n+(l.note?.trim()?1:0)+Object.values(l.ex||{}).filter(x=>x.note?.trim()).length,0);
const kinds=k=>S.log.filter(l=>l.kind===k).length;
const weekKey=d=>{const x=date(d);x.setDate(x.getDate()-(x.getDay()+6)%7);return iso(x)};
function balanced(){const w={};S.log.forEach(l=>{(w[weekKey(l.d)]??=new Set()).add(l.kind)});return Object.values(w).some(s=>s.size===3)}
/* Ausgerüstet bleibt, wenn später etwas abgelegt wird. equipped merkt sich das im Spielstand. */
const dressed=()=>['Held','Micki','Darla'].every(k=>S.worn.some(i=>ITEM[i]?.who===k));
const BADGES=[
 ['start','Aufgebrochen','Den ersten Tag eintragen','#5b8f3c','..x..|.xxx.|xxxxx|..x..|..x..',()=>S.log.length>0],
 ['ways','Zwei Wege','Training A und B je einmal schaffen','#2f7f8f','x...x|.x.x.|..x..|..x..|..x..',()=>kinds('kraft')>=2],
 ['tech','Saubere Technik','Bei einer Übung alle Sätze sauber mit der höchsten Zahl schaffen','#3a7d2c','....x|...xx|x.xx.|xxx..|.x...',()=>units().some(l=>Object.values(l.ex||{}).some(x=>x.s&&x.top&&!x.q))],
 ['kraft10','Eingespielt','Insgesamt zehn Krafttrainings','#a8423b','x...x|xx.xx|xxxxx|xx.xx|x...x',()=>kinds('kraft')>=10],
 ['pause1','Gut geruht','Einen Pausentag nehmen','#4a6fa5','.xxx.|xx...|xx...|xx...|.xxx.',()=>kinds('pause')>0],
 ['pause5','Kluge Pause','Insgesamt fünf Pausentage nehmen','#35507f','xxxxx|...x.|..x..|.x...|xxxxx',()=>kinds('pause')>=5],
 ['walk5','Dorfspaziergang','Insgesamt fünf Gehtage','#2f8f6b','.x...|.x.x.|...x.|.x...|.x...',()=>kinds('gehen')>=5],
 ['walk20','Wanderfreund','Insgesamt zwanzig Gehtage','#1f6f51','..x..|.xxx.|.x.x.|xx.xx|x...x',()=>kinds('gehen')>=20],
 ['mix','Gute Mischung','In einer Woche Kraft, Gehen und Pause','#a06a1f','xx...|xx.xx|...xx|.xx..|.xx..',balanced],
 ['diary','Tagebuch','Insgesamt fünf Notizen schreiben','#7a5a9a','xxxx.|x..x.|xxxx.|x..x.|xxxx.',()=>notes()>=5],
 ['gear','Ausgerüstet','Held, Micki und Darla tragen je einen Gegenstand','#b86a2a','xxxxx|xxxxx|xxxxx|.xxx.|..x..',()=>!!S.equipped||dressed()],
 ['foe1','Erster Lichtblick','Den ersten Gegner vertreiben','#c08a1a','x.x.x|.xxx.|xxxxx|.xxx.|x.x.x',()=>S.won>0],
 ['foe3','Halbzeit','Drei Gegner vertreiben','#6a4a9c','xxxx.|xxxx.|xxxx.|x....|x....',()=>S.won>=3],
 ['foe6','Freies Dorf','Alle sechs Gegner vertreiben','#c23a2e','x.x.x|xxxxx|xxxxx|.xxx.|xxxxx',()=>S.won>=6]];
const earned=()=>BADGES.filter(b=>b[5]()).map(b=>b[0]);
const newBadges=old=>{const n=BADGES.filter(b=>b[5]()&&!old.includes(b[0]));return n.length?` <b>Neues Abzeichen: ${n.map(b=>b[1]).join(', ')}.</b>`:''};
function badges(){const e=earned();return`<h2>Abzeichen</h2><p>${e.length} von ${BADGES.length} gesammelt. Alle haben Zeit, keines braucht eine lückenlose Serie.</p><ul class="badges">${BADGES.map(([id,n,how])=>{const has=e.includes(id);return`<li class="${has?'has':''}"><canvas width="15" height="15" data-badge="${id}" aria-hidden="true"></canvas><span><b>${n}</b><br><small>${has?'Geschafft':how}</small></span></li>`}).join('')}</ul>`}

/* ---------- Verlaufskurve: dieselben Grundformen für Bildschirm und PDF ---------- */
let range=28,picked='';
const BLUE='#2a6fb0',ORANGE='#c4621a',INK='#1c2733',GREY='#526070';
const span=()=>{const to=day();if(range){const d=now();d.setDate(d.getDate()-range+1);return[iso(d),to]}return[S.log[0]?.d||to,to]};
const inSpan=()=>{const[a,b]=span();return S.log.filter(l=>l.d>=a&&l.d<=b)};
const short=d=>date(d).toLocaleDateString('de-DE',{day:'numeric',month:'numeric'});
function chart(w){const[a,b]=span(),n=Math.max(7,gap(a,b)+1),L=74,Rr=12,step=(w-L-Rr)/n,x=d=>L+step*(gap(a,d)+.5),y=v=>14+(10-v)*15,P=[],logs=inSpan();
 const line=(x1,y1,x2,y2,c,lw=1,dash)=>P.push({t:'l',x1,y1,x2,y2,c,lw,dash}),text=(X,Y,s,o={})=>P.push({t:'x',x:X,y:Y,s,z:12,c:GREY,a:'start',...o});
 [0,2,5,10].forEach(v=>{line(L,y(v),w-Rr,y(v),v===2?'#7d9a86':'#dbe2e5',1,v===2);text(L-8,y(v)+4,String(v),{a:'end'})});
 text(0,y(10)+4,'Schmerz');
 const every=Math.ceil(n/Math.max(2,Math.floor((w-L)/72)));for(let i=0;i<n;i+=every){const d=date(a);d.setDate(d.getDate()+i);text(L+step*(i+.5),248,short(iso(d)),{a:'middle'})}
 logs.forEach((l,i)=>{const p=logs[i-1];if(p&&gap(p.d,l.d)<=4)line(x(p.d),y(p.pain),x(l.d),y(l.pain),BLUE,2)});
 const r=Math.max(2.5,Math.min(5,step/2.4));
 logs.forEach(l=>{if(l.after!=null){if(l.after!==l.pain)line(x(l.d),y(l.pain),x(l.d),y(l.after),ORANGE,1.5);P.push({t:'c',x:x(l.d),y:y(l.after),r:r+2,f:null,c:ORANGE,lw:2.5})}P.push({t:'c',x:x(l.d),y:y(l.pain),r,f:BLUE})});
 [['kraft','Kraft'],['gehen','Gehen'],['pause','Pause']].forEach(([k,t],i)=>{const Y=186+i*16;text(0,Y+9,t,{c:INK});line(L,Y+5,w-Rr,Y+5,'#edf1f2');const s=Math.max(3,Math.min(11,step-2));logs.filter(l=>l.kind===k).forEach(l=>P.push({t:'r',x:x(l.d)-s/2,y:Y,w:s,h:11,f:INK}))});
 return{w,h:254,P,x,step,a,n}}
const svgOf=c=>c.P.map(p=>p.t==='l'?`<line x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}" stroke="${p.c}" stroke-width="${p.lw}" ${p.dash?'stroke-dasharray="5 4"':''}/>`:p.t==='c'?`<circle cx="${p.x}" cy="${p.y}" r="${p.r}" fill="${p.f||'none'}" ${p.c?`stroke="${p.c}" stroke-width="${p.lw}"`:''}/>`:p.t==='r'?`<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="${p.f}"/>`:`<text x="${p.x}" y="${p.y}" font-size="${p.z}" fill="${p.c}" text-anchor="${p.a}">${esc(p.s)}</text>`).join('');
const legend='<p class="legend"><span><i style="background:#2a6fb0"></i>vor dem Training</span><span><i class="ring"></i>nach dem Training</span><span><i class="dash"></i>bis 2 in Ordnung</span></p>';
const dayLine=l=>`${nice(l.d)}: ${NAME[l.kind]}${l.light?', leicht':''}, Schmerz vorher ${l.pain}${l.after!=null?', nachher '+l.after:''}${l.cmp?' ('+cmpText(l)+')':''}${extras(l).map(x=>'. '+x[0].toUpperCase()+x.slice(1)).join('')}.`;
const ranges=()=>`<div class="row">${[[28,'4 Wochen'],[84,'12 Wochen'],[0,'Alles']].map(([v,t])=>btn('range',t,range===v?'on':'',v,`aria-pressed="${range===v}"`)).join('')}</div>`;
const curve=()=>`<h2 style="margin-top:0">Verlaufskurve</h2>${S.log.length?`${ranges()}<svg id="curve" height="254" role="img" aria-label="Schmerzwerte und Trainingstage. Alle Werte stehen auch im Tagebuch."></svg>${legend}<p id="picked" role="status">${esc(picked)||'Tippe auf einen Tag, um die Werte zu sehen.'}</p>`:'<p>Nach dem ersten Eintrag erscheint hier die Kurve.</p>'}<p class="soft">Trag immer ein, was du wirklich spürst. Hohe Werte kosten nichts und helfen, den Plan anzupassen.</p>`;
function drawCurve(){const el=$('curve');if(!el)return;const w=Math.max(280,Math.round(el.clientWidth)),c=chart(w);el.setAttribute('viewBox',`0 0 ${w} ${c.h}`);el.innerHTML=svgOf(c);
 el.onclick=e=>{const b=el.getBoundingClientRect(),i=(e.clientX-b.left)*w/b.width,l=inSpan().map(l=>[Math.abs(c.x(l.d)-i),l]).sort((p,q)=>p[0]-q[0])[0];if(l&&l[0]<Math.max(24,c.step)){picked=dayLine(l[1]);$('picked').textContent=picked}}}
addEventListener('resize',()=>drawCurve());

/* ---------- Bericht ---------- */
const mean=a=>a.length?(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1).replace('.',','):'keine Angabe';
function report(){const[a,b]=span(),logs=inSpan(),of=k=>logs.filter(l=>l.kind===k),k=of('kraft'),g=of('gehen'),af=logs.filter(l=>l.after!=null).map(l=>l.after),B=[];
 const dn=d=>date(d).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'});
 B.push(['h1','Trainingsbericht'],['p',`Zeitraum ${dn(range&&logs[0]&&logs[0].d>a?logs[0].d:a)} bis ${dn(b)}. Alle Angaben sind selbst eingetragen, Schmerz von 0 bis 10 in Ruhe.${logs.some(l=>l.move==null)?' Bei älteren Einträgen hat die App noch nicht ausdrücklich nach Ruheschmerz gefragt.':''}`]);
 B.push(['h2','Überblick'],['table',['Was','Wert'],[
  ['Krafttraining',`${k.length} ${k.length===1?"Einheit":"Einheiten"}, davon ${k.filter(l=>l.light).length} leicht`],['Gehen',`${g.length} ${g.length===1?"Tag":"Tage"}${g.some(l=>l.min)?`, im Schnitt ${mean(g.filter(l=>l.min).map(l=>l.min))} Minuten`:''}`],['Pause',`${of("pause").length} ${of("pause").length===1?"Tag":"Tage"}`],
  ['Schmerz vor dem Training',`Schnitt ${mean(logs.map(l=>l.pain))}, höchster Wert ${logs.length?Math.max(...logs.map(l=>l.pain)):'keine Angabe'}`],['Schmerz nach dem Training',`Schnitt ${mean(af)}, höchster Wert ${af.length?Math.max(...af):'keine Angabe'}`],
  ['Bekannter Schmerz bei Bewegungen',logs.some(l=>l.move!=null)?`an ${logs.filter(l=>l.move).length} von ${logs.filter(l=>l.move!=null).length} ${logs.filter(l=>l.move!=null).length===1?'Tag':'Tagen'}`:'keine Angabe'],
  ['Direkt danach im Vergleich',logs.some(l=>l.cmp)?Object.entries({...(logs.some(l=>l.cmp==='worse')?{worse:'schlechter ohne Abstufung'}:{}),much:'deutlich schlechter',bit:'etwas schlechter',same:'wie vorher',less:'im Moment weniger'}).map(([k,v])=>`${logs.filter(l=>l.cmp===k).length} Mal ${v}`).join(', '):'keine Angabe'],
  ['Rücken in der Zeit nach dem Krafttraining schlechter als sonst',`${k.filter(l=>l.worse).length} Mal`],
  ...(logs.some(l=>l.stop)?[['Abgebrochen wegen neuer Beschwerden',`${logs.filter(l=>l.stop).length} Mal`]]:[]),...(pausedNames().length?[['Zurzeit pausierte Übungen',pausedNames().join(', ')]]:[]),['Anstrengung',['leicht','passt','schwer'].map(e=>`${k.filter(l=>l.effort===e).length} Mal ${EF[e]}`).join(', ')]],[.42,.58]]);
 B.push(['h2','Schmerz und Trainingstage'],['chart']);
 const rows=Object.keys(PLAN.ex).map(id=>{const all=logs.filter(l=>l.ex?.[id]).map(l=>l.ex[id]),off=all.filter(x=>x.skip).length,u=all.filter(x=>!x.skip);if(!all.length)return;if(!u.length)u.push({s:0});const z=u[u.length-1],q=t=>u.filter(x=>x.q===t).length,p=[];
  if(q('less'))p.push(`${q('less')} Mal 3 bis 4`);if(q('stop'))p.push(`${q('stop')} Mal ab 5`);if(q('sharp'))p.push(`${q('sharp')} Mal stechend oder ausstrahlend`);
  if(off)p.push(`${off} Mal entfallen wegen Schmerz bei dieser Bewegung`);
  return[PLAN.ex[id].n,String(u.filter(x=>x.s).length),String(z.s),u.filter(x=>x.band).pop()?.band||'',p.join(', ')||'keine Meldung']}).filter(Boolean);
 if(rows.length)B.push(['h2','Übungen'],['table',['Übung','Einheiten','Sätze zuletzt','Band zuletzt','Schmerz während der Übung'],rows,[.3,.12,.13,.2,.25]]);
 const nt=[];logs.forEach(l=>{if(l.note?.trim())nt.push(`${dn(l.d)}: ${l.note.trim()}`);Object.entries(l.ex||{}).forEach(([i,x])=>{if(x.skip||x.note?.trim())nt.push(`${dn(l.d)}, ${PLAN.ex[i]?.n||i}: ${[x.skip&&'Entfallen. '+SKIP+'.',x.note?.trim()].filter(Boolean).join(' ')}`)})});
 if(nt.length)B.push(['h2','Notizen'],['list',nt]);return B}
function bericht(){const logs=inSpan();return`${btn('tab','Zurück zum Verlauf','','verlauf')}<div style="margin-top:20px">${ranges()}</div>${logs.length?btn('pdf','Bericht als PDF teilen oder drucken','go big'):''}<p class="soft" style="margin-top:12px">Der Bericht entsteht nur auf diesem Gerät. Er enthält auch deine Notizen, lies ihn vor dem Verschicken kurz durch.</p><article class="report">${logs.length?report().map(([t,...v])=>t==='chart'?`<svg id="curve" height="254" role="img" aria-label="Schmerzwerte und Trainingstage"></svg>${legend}<p id="picked" class="soft"></p>`:t==='table'?`<div class="scroll"><table><thead><tr>${v[0].map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${v[1].map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:t==='list'?`<ul>${v[0].map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`:`<${t}>${esc(v[0])}</${t}>`).join(''):'<p>In diesem Zeitraum gibt es noch keine Einträge.</p>'}</article>`}
/* Kleiner PDF-Schreiber: A4, Helvetica, nur Text, Linien und Kreise */
function pdf(blocks){const W=595,H=842,M=44,cv=document.createElement('canvas').getContext('2d'),pages=[];let o,Y;
 const f=n=>(Math.round(n*100)/100).toString(),rgb=h=>[1,3,5].map(i=>f(parseInt(h.substr(i,2),16)/255)).join(' '),SP={'„':132,'“':147,'”':148,'‚':130,'‘':145,'’':146,'–':150,'—':151,'…':133,'€':128,'•':149};
 const clean=s=>String(s).normalize('NFC').replace(/\s+/g,' '),enc=s=>[...clean(s)].map(ch=>{const c=SP[ch]||ch.codePointAt(0);return c>255||c>126&&c<160&&!SP[ch]?'?':c>126?'\\'+c.toString(8).padStart(3,'0'):'()\\'.includes(ch)?'\\'+ch:ch}).join('');
 const wide=(s,z,b)=>{cv.font=`${b?'bold ':''}${z}px Helvetica,Arial,sans-serif`;return cv.measureText(clean(s)).width*1.01};
 const page=()=>{o=[];pages.push(o);Y=M},need=h=>{if(Y+h>H-M-14)page()};
 const put=(s,x,y,z,b,c=INK)=>o.push(`BT /${b?'B':'F'} ${f(z)} Tf ${rgb(c)} rg ${f(x)} ${f(H-y)} Td (${enc(s)}) Tj ET`);
 const wrap=(s,z,w,b)=>{const out=[];let l='';for(let word of clean(s).split(' ')){while(wide(word,z,b)>w){let i=word.length;while(i>1&&wide(word.slice(0,i),z,b)>w)i--;if(l){out.push(l);l=''}out.push(word.slice(0,i));word=word.slice(i)}const t=l?l+' '+word:word;if(wide(t,z,b)>w){out.push(l);l=word}else l=t}out.push(l);return out};
 const rule=(x1,y1,x2,y2,c,w=.6,d)=>o.push(`${rgb(c)} RG ${f(w)} w ${d?'[4 3]':'[]'} 0 d ${f(x1)} ${f(H-y1)} m ${f(x2)} ${f(H-y2)} l S`);
 const disc=(x,y,r,fill,c,w)=>{const k=r*.5523,q=H-y;o.push(`[] 0 d ${fill?rgb(fill)+' rg ':''}${c?rgb(c)+' RG '+f(w)+' w ':''}${f(x+r)} ${f(q)} m ${f(x+r)} ${f(q+k)} ${f(x+k)} ${f(q+r)} ${f(x)} ${f(q+r)} c ${f(x-k)} ${f(q+r)} ${f(x-r)} ${f(q+k)} ${f(x-r)} ${f(q)} c ${f(x-r)} ${f(q-k)} ${f(x-k)} ${f(q-r)} ${f(x)} ${f(q-r)} c ${f(x+k)} ${f(q-r)} ${f(x+r)} ${f(q-k)} ${f(x+r)} ${f(q)} c ${fill?'f':'S'}`)};
 page();
 for(const[t,...v]of blocks){
  if(t==='h1'){put(v[0],M,Y+18,20,1);Y+=30}
  else if(t==='h2'){need(70);Y+=10;put(v[0],M,Y+12,13,1);Y+=20}
  else if(t==='p'||t==='list')(t==='p'?[v[0]]:v[0]).forEach(s=>{wrap(s,9.5,W-2*M-(t==='list'?10:0)).forEach((l,i)=>{need(13);if(t==='list'&&!i)put('•',M,Y+10,9.5);put(l,M+(t==='list'?10:0),Y+10,9.5);Y+=13})})
  else if(t==='table'){const[hd,rows,ws]=v,row=(cells,b)=>{const c=cells.map((s,i)=>wrap(s,9,ws[i]*(W-2*M)-8,b)),h=Math.max(...c.map(l=>l.length))*11.5+5;need(h);let x=M;c.forEach((ls,i)=>{ls.forEach((l,j)=>put(l,x+2,Y+11+j*11.5,9,b));x+=ws[i]*(W-2*M)});Y+=h;rule(M,Y,W-M,Y,b?'#1c2733':'#cfd9dc')};row(hd,1);rows.forEach(r=>row(r))}
  else if(t==='chart'){const s=.78,c=chart((W-2*M)/s);need(c.h*s+22);c.P.forEach(p=>{const X=n=>M+n*s,Q=n=>Y+n*s;if(p.t==='l')rule(X(p.x1),Q(p.y1),X(p.x2),Q(p.y2),p.c,p.lw*s,p.dash);else if(p.t==='c')disc(X(p.x),Q(p.y),p.r*s,p.f,p.c,(p.lw||1)*s);else if(p.t==='r')o.push(`${rgb(p.f)} rg ${f(X(p.x))} ${f(H-Q(p.y)-p.h*s)} ${f(p.w*s)} ${f(p.h*s)} re f`);else{const z=p.z*s,w=wide(p.s,z);put(p.s,X(p.x)-(p.a==='end'?w:p.a==='middle'?w/2:0),Q(p.y),z,0,p.c)}});Y+=c.h*s+6;
   disc(M+5,Y+6,3.5,BLUE);put('vor dem Training',M+13,Y+9,9);disc(M+115,Y+6,3.5,null,ORANGE,1.8);put('nach dem Training',M+123,Y+9,9);rule(M+222,Y+6,M+240,Y+6,'#7d9a86',1,1);put('bis 2 in Ordnung',M+245,Y+9,9);Y+=16}}
 const objs=['<</Type/Catalog/Pages 2 0 R>>','','<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>','<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>'],kids=[];
 pages.forEach((p,i)=>{o=p;put(`Nebeldorf Training, Seite ${i+1} von ${pages.length}`,M,H-28,8,0,GREY);const s=p.join('\n'),n=objs.length+1;kids.push(n+' 0 R');objs.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</Font<</F 3 0 R/B 4 0 R>>>>/Contents ${n+1} 0 R>>`,`<</Length ${s.length}>>stream\n${s}\nendstream`)});
 objs[1]=`<</Type/Pages/Count ${kids.length}/Kids[${kids.join(' ')}]>>`;let out='%PDF-1.4\n';const off=objs.map((s,i)=>{const n=out.length;out+=`${i+1} 0 obj\n${s}\nendobj\n`;return n}),x=out.length;
 return out+`xref\n0 ${objs.length+1}\n0000000000 65535 f \n${off.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')}trailer<</Size ${objs.length+1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`}

/* ---------- Taktgeber: Zeiten stehen bei den Übungen in plan.js ---------- */
let beat=null,audio=null;
const hadUp=(id,t)=>t.up===id||units().some(l=>l.ex?.[id]?.up);
const beatOf=(id,t)=>{const e=PLAN.ex[id];return(hadUp(id,t)&&e.beatUp)||e.beat};
function beatState(){if(!beat)return null;const ph=beatOf(beat.id,S.today||{}),max=PLAN.ex[beat.id].max,cyc=ph.reduce((s,p)=>s+p[1],0);let s=(Date.now()-beat.t0)/1e3;if(s<0)return{lead:Math.ceil(-s),key:'l'+Math.ceil(-s)};const rep=Math.floor(s/cyc);if(rep>=max)return{over:true,key:'end'};s-=rep*cyc;let i=0;while(s>=ph[i][1]){s-=ph[i][1];i++}return{rep:rep+1,name:ph[i][0],left:Math.ceil(ph[i][1]-s),first:s<.35,i,key:rep+':'+i+':'+Math.ceil(ph[i][1]-s)}}
const beatText=b=>!b?'':b.lead?`<b>${b.lead}</b><span>Gleich geht es los</span>`:b.over?'<b>Fertig</b><span>Höchstzahl erreicht</span>':`<b>${b.left}</b><span>${b.name}<br><small>Wiederholung ${b.rep}</small></span>`;
function beatBox(id,t){const ph=beatOf(id,t);if(!ph)return'';const on=beat?.id===id,side=/je Seite/.test(PLAN.ex[id].r);return`<div class="beat"><p><b>Taktgeber:</b> ${ph.map(p=>`${p[0]} ${p[1]} s`).join(', ')}.${side?' Für jede Seite neu starten.':''} Du darfst jederzeit früher aufhören.</p>${on?`<div class="count" id="beat">${beatText(beatState())}</div>`:''}<div class="row">${on?btn('beat','Anhalten','on',id):btn('beat','Takt starten','',id)}${btn('sound',S.sound?'Ton ist an':'Ton ist aus','','',`aria-pressed="${S.sound}"`)}</div></div>`}
function beep(hz){if(!S.sound||!audio)return;try{const o=audio.createOscillator(),g=audio.createGain(),n=audio.currentTime;o.frequency.value=hz;g.gain.setValueAtTime(.16,n);g.gain.exponentialRampToValueAtTime(.001,n+.14);o.connect(g).connect(audio.destination);o.start(n);o.stop(n+.15)}catch(e){}}
function startBeat(id){beat={id,t0:Date.now()+3e3,key:''};if(S.sound)try{audio??=new(self.AudioContext||self.webkitAudioContext)();audio.resume()}catch(e){}}
setInterval(()=>{if(!beat)return;if(!S.today||tab!=='heute'){beat=null;return}const b=beatState();if(b.key===beat.key)return;beat.key=b.key;const el=$('beat');if(el)el.innerHTML=beatText(b);beep(b.over?990:b.lead?440:b.first?[660,520,590][b.i]||590:330);if(b.over){const id=beat.id;setTimeout(()=>{if(beat?.id===id&&beat.key==='end'){beat=null;draw()}},2500)}},100);
