'use strict';
const VORSCHAU=!!document.querySelector('meta[name=vorschau]'),PROBE=VORSCHAU||new URLSearchParams(location.search).has('probe'),KEY='nebeldorf-'+PLAN.id+(PROBE?'-probe':'');
const fresh=()=>({v:1,offset:0,coins:0,own:[],worn:[],shop:2,paused:{},bricks:0,won:0,sets:2,log:[],bands:{},sub:false,arm:false,core:'brace',hold:false,sound:true,today:null,saved:null});
let S=fresh(),tab='heute',ck={},msg='',restEnd=0,restMsg='',stored=true,tick=0,lock=null;
const $=i=>document.getElementById(i),esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const now=()=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+(PROBE?S.offset:0));return d},day=()=>iso(now());
const date=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c,12)},gap=(a,b)=>Math.round((date(b)-date(a))/864e5);
const monday=()=>{const d=now();d.setDate(d.getDate()-(d.getDay()+6)%7);return iso(d)};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));stored=true}catch(e){stored=false}};
const units=()=>S.log.filter(l=>l.kind==='kraft'),week=()=>S.log.filter(l=>l.d>=monday()),inWeek=k=>week().filter(l=>l.kind===k).length;
const level=()=>1+Math.floor(S.log.filter(l=>l.full).length/RULE.daysPerLevel);
/* Zwei Energiepunkte: Krafttraining leert sie, jeder abgeschlossene Tag ohne Krafttraining füllt einen auf. */
const energy=()=>{const l=units().pop();return l?Math.max(0,Math.min(2,gap(l.d,day())-1)):2};
const walkMin=()=>Math.min(30,10+2*Math.floor(S.log.filter(l=>l.kind==='gehen'&&!l.stop&&!isWorse(l)&&(l.cmp||l.after<=PLAN.painOk)).length/3));
/* bit und much gibt es seit Fassung 8, worse steht in älteren Einträgen. */
const isWorse=l=>['worse','bit','much'].includes(l.cmp);
const due=()=>energy()===2&&inWeek('kraft')<PLAN.strengthPerWeek;
/* pain ist der Schmerz in Ruhe. neu: neuer oder deutlich stärkerer Schmerz. late: Rücken seit dem letzten Krafttraining (none, back, still). */
function decide(c){
 if(S.hold||c.flag)return'stop';
 if(c.pain>PLAN.painReduce||c.neu)return'pause';
 if(c.late==='still')return'gehen';
 if(due()&&session().some(i=>!c.out?.includes(i)))return c.pain>PLAN.painOk?'leicht':'kraft';
 return inWeek('gehen')<PLAN.walksPerWeek?'gehen':'pause';
}
/* Pausierte Übungen fallen weg, für die Schrittstellung kommt dann die Kniebeuge zum Stuhl. out sind Übungen, die nur heute wegfallen. */
const session=()=>PLAN.days[units().length%2?'B':'A'].map(i=>i==='split'&&(S.sub||S.paused.split)?'squat':i==='brace'?S.core:i).filter(i=>!S.paused[i]);
const todays=t=>session().filter(i=>!t.out?.includes(i));
/* Gut vertragen: danach weniger, oder vorher und nachher schmerzfrei. Bei gleichem Schmerz bleibt der Umfang, wie er ist. */
const fine=l=>!l.stop&&!l.worse&&!isWorse(l)&&l.after!=null&&(l.cmp==='less'||l.after===0&&(l.pain===0||!l.cmp));
const strong=l=>!l.light&&l.pain<=PLAN.painOk;
/* Nach zwei guten Einheiten mit voller Wiederholungszahl darf eine Übung pro Training etwas schwerer werden. */
function nextUp(list){return list.find(id=>{let h=units().filter(l=>l.ex?.[id]&&!l.ex[id].skip);const i=h.map(l=>!!l.ex[id].up).lastIndexOf(true);if(i>0)h=h.slice(i);h=h.slice(-2);
 return h.length===2&&h.every(l=>l.ex[id].top&&!l.ex[id].q&&strong(l)&&fine(l))})}
function adapt(l){
 (l.bad||[]).forEach(i=>{if(PLAN.ex[i])S.paused[i]=l.d});
 if(l.bad?.includes('unsure'))S.sets=1;
 else if(l.stop||isWorse(l)||l.effort==='schwer')S.sets=Math.max(1,S.sets-1);
 else if(l.light)return;
 else if(l.dur==='lang')S.sets=Math.min(2,S.sets);
 else if(S.sets===1&&fine(l))S.sets=2;
 else{const good=x=>x&&strong(x)&&fine(x)&&x.effort!=='schwer'&&x.dur!=='lang',u=units();
  if(S.sets===2&&u.length>=4&&good(l)&&good(u[u.length-2]))S.sets=3}
}
/* Text und Knöpfe */
const btn=(a,t,c='',v='',x='')=>`<button type="button" class="${c}" data-a="${a}" data-v="${v}" ${x}>${t}</button>`;
const pains=(a,sel)=>`<div class="pain" role="group" aria-label="Schmerz von 0 bis 10">${[...Array(11).keys()].map(n=>btn(a,n,sel===n?'on':'',n,`aria-pressed="${sel===n}"`)).join('')}</div><p class="soft">0 ist kein Schmerz, 10 der stärkste vorstellbare.</p>`;
const pick=(a,k,cur,o)=>`<div class="row">${o.map(([v,t])=>btn(a,t,cur===v?'on':'',k+':'+v,`aria-pressed="${cur===v}"`)).join('')}</div>`;
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const NAME={kraft:'Krafttraining',gehen:'Gehen',pause:'Pause'};
const nice=d=>date(d).toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'});
const URGENT='Bei neuer Lähmung oder deutlicher Schwäche, Taubheit im Schritt oder neuen Problemen mit Blase oder Darm sofort 112 rufen oder in die Notaufnahme gehen.';
function trend(){const k=S.log.slice(-6);return k.filter(l=>l.worse||isWorse(l)).length>1||k.filter(l=>l.pain>PLAN.painOk||l.after>PLAN.painOk).length>2?'<p class="note bad">Die Schmerzwerte waren zuletzt mehrmals erhöht. Zeig das Tagebuch bitte deiner Physiotherapie oder ärztlichen Praxis, bevor du steigerst.</p>':''}
const SHARPQ=`<div class="note bad" style="margin-top:16px"><p><b>Bleib stehen. Ist das neu, deutlich stärker als sonst, strahlt es aus, oder spürst du Kribbeln, Taubheit oder Kraftverlust?</b></p><div class="row">${btn('sharp','Ja','',1)}${btn('sharp','Nein','',0)}</div></div>`;
function heute(){
 const t=S.today,done=S.log.find(l=>l.d===day());
 if(S.hold)return`<h1>Training ist ausgesetzt</h1><div class="note bad"><p><b>${URGENT}</b></p><p>Bei den anderen Anzeichen bitte bald bei der Physiotherapie oder ärztlichen Praxis melden.</p></div><p>Held, Micki und Darla warten am Lagerfeuer. Es geht nichts verloren.</p>${btn('unhold','Fachlich abgeklärt, weitermachen','big')}${btn('unhold','Ich habe mich vertippt','big')}`;
 if(done)return`<h1>${done.full?'Geschafft für heute':'Pause eingetragen'}</h1><p>${NAME[done.kind]} ist eingetragen und bringt ${done.coins} Münzen${done.brick?' und einen Quest-Punkt':''}. ${done.full&&!done.brick&&S.won<STAGES.length?'Die fünf Quest-Punkte dieser Woche hast du schon. ':''}Mehr Training bringt heute nichts extra.</p>${done.kind==='kraft'?'<p>Die Energie ist leer. Jeder Tag ohne Krafttraining füllt eine Energie auf.</p>':''}${done.kind!=='kraft'?'':done.cmp==='much'?`<p class="note bad">${pausedNames().length?`Pausiert, bis die Ursache geklärt ist: <b>${pausedNames().join(', ')}</b>. `:''}Das nächste Krafttraining wird leichter. Sprich die Verschlechterung am besten in der Physiotherapie an.</p>`:isWorse(done)?'<p class="note">Das nächste Krafttraining wird nicht gesteigert und nach Möglichkeit um einen Satz gekürzt.</p>':''}${battle()}${trend()}<label for="dn">Notiz zum Tag</label><textarea id="dn" data-note="${done.d}" maxlength="500">${esc(done.note)}</textarea>${PROBE?btn('next','Nächsten Tag simulieren','go big'):''}`;
 if(!t)return before();
 if(t.rec==='pause')return`<h1>Heute ist Pause</h1><p>${t.neu?'Der Schmerz ist neu oder deutlich stärker als sonst. Deshalb setzt das Training heute aus. Wird es nicht besser, lass es fachlich beurteilen.':t.pain>PLAN.painReduce?'Der Schmerz in Ruhe ist heute deutlich, deshalb kein Krafttraining. Lockeres Gehen ohne Steigung ist möglich, wenn es dir guttut. Bleibt der Schmerz so, lass ihn fachlich beurteilen.':'Muskeln wachsen in der Erholung. Der Pausentag gehört zum Plan.'}</p>${btn('rest','Pause annehmen','go big')}${t.neu?'':btn('walk','Lieber locker gehen','big')}`;
 if(t.rec==='gehen')return`<h1>Heute wird locker gegangen</h1><p>${t.late==='still'?'Der Rücken ist seit dem letzten Krafttraining noch nicht wieder wie sonst. Deshalb heute kein Krafttraining. Bleibt das so, lass es fachlich beurteilen.':t.worse||t.pain>PLAN.painOk?'Heute kein Krafttraining. Lockeres Gehen ohne Steigung ist in Ordnung.':'Auf dem Walkingpad oder draußen.'}</p><div class="pic">${fig('walk')}</div><ul><li>Ziel: etwa ${walkMin()} Minuten ohne Steigung.</li><li>Tempo so, dass ganze Sätze möglich sind.</li><li>Wird der Schmerz stärker, hör auf. Das kostet nichts.</li></ul>${t.ended?'<p class="note bad"><b>Geh für heute nicht weiter.</b> Trag unten den Schmerz ein und beende das Gehen.</p>':''}<div class="time" id="clock">${clock(t.t0?(Date.now()-t.t0)/1e3:0)}</div>${t.t0?`<h2>Schmerz nach dem Gehen, wieder in Ruhe</h2>${pains('after',t.after)}${versus(t,'Gehen')}${btn('finish','Gehen beenden','go big','',t.after==null||!t.cmp?'disabled':'')}${t.ended?'':btn('wsharp','Stechend, einschießend oder ausstrahlend','stop big')}${t.sharp==='walk'?SHARPQ:''}`:btn('begin','Losgehen','go big')}${skipBtn()}`;
 const list=todays(t),light=t.rec==='leicht',off=[...(t.out||[]).map(i=>PLAN.ex[i].n+' (heute)'),...pausedNames()],n=light?1:S.sets;
 if(!t.t0)return`<h1>${light?'Heute ist leichtes Krafttraining':'Heute ist Krafttraining'}</h1><p>${list.length} Übungen mit ${n===1?'einem Satz':'je '+n+' Sätzen'}. Hör auf, wenn du noch etwa drei Wiederholungen schaffen würdest.</p>${light?'<p class="note">Der Schmerz in Ruhe ist erhöht. Nimm weniger Bandzug und mach kleinere Bewegungen, oder geh heute lieber locker. Ist er höher als sonst, ist Pause die bessere Wahl.</p>':''}${off.length?`<p class="note">Fällt weg: ${off.join(', ')}.</p>`:''}${new Date().getHours()<12?'<p class="note">Vormittags ist der Rücken oft noch steif. Krafttraining passt besser ab Mittag, der Vorschlag bleibt stehen.</p>':''}<p>${list.map(i=>PLAN.ex[i].n).join(', ')}.</p>${btn('begin','Training starten','go big')}${light?btn('walk','Lieber locker gehen','big'):''}${skipBtn()}`;
 const some=Object.values(t.ex).some(x=>x.s||x.q),full=some&&t.after!=null&&t.cmp&&(t.cmp!=='much'||t.bad?.length)&&t.effort&&t.dur;
 return`<h1>Training ${units().length%2?'B':'A'}</h1><div class="note"><p><b>Aufwärmen:</b> fünf Minuten locker auf dem Walkingpad gehen.</p>${btn('warm','Fünf Minuten starten')}<p style="margin:14px 0 0"><b>Band und Tür:</b> Band auf Risse prüfen, Türanker sichern und auf der Seite trainieren, zu der die Tür nicht aufgeht.</p></div>${list.map(id=>exercise(id,t,n)).join('')}${(t.out||[]).map(id=>`<section class="ex"><h2 style="margin-top:0">${PLAN.ex[id].n}</h2><p><b>Entfällt heute.</b> ${SKIP}. Das steht so im Tagebuch.</p><label for="n-${id}">Eigene Notiz dazu</label><input type="text" id="n-${id}" data-exnote="${id}" maxlength="300" value="${esc(t.ex[id]?.note)}"></section>`).join('')}
 <section class="ex"><h1>Nach dem Training</h1><h2>Schmerz nach dem Training, wieder in Ruhe</h2>${pains('after',t.after)}${versus(t,'Training')}${which(t)}${btn('wsharp','Neu: Kribbeln, Taubheit, Kraftverlust, stechender oder ausstrahlender Schmerz','stop big')}${t.sharp==='walk'?SHARPQ:''}<h2>Anstrengung</h2>${pick('fb','effort',t.effort,[['leicht','Zu leicht'],['passt','Passt'],['schwer','Zu schwer']])}<h2>Dauer</h2>${pick('fb','dur',t.dur,[['kurz','Zu kurz'],['passt','Passt'],['lang','Zu lang']])}${btn('finish','Training beenden','go big','',full?'':'disabled')}</section>`}
/* Vor dem Training: Ruheschmerz als Zahl, bekannter Bewegungsschmerz getrennt davon. */
const lateK=()=>{const k=units().pop(),last=S.log[S.log.length-1];return k&&(last.kind==='kraft'||k.late==='still')?k:null};
const toggles=(a,ids,sel,x='')=>`<div class="row wide">${ids.map(i=>btn(a,PLAN.ex[i].n,sel?.includes(i)?'on':'',i,`aria-pressed="${!!sel?.includes(i)}"`)).join('')}${x}</div>`;
function before(){const k=lateK(),ok=['pain','move','neu','flag'].every(x=>ck[x]!=null)&&(!k||ck.late);
 return`${battle()}<h1>Vor dem Training</h1><p>Danach schlägt die App Kraft, Gehen oder Pause vor. Alle drei zählen gleich viel.</p><h2>Schmerz in Ruhe</h2><p>Was spürst du jetzt im Stehen, Sitzen oder Liegen, ohne dich zu bewegen? Mach keine Bewegung nur, um den Schmerz zu testen.</p>${pains('pain',ck.pain)}
 <h2>Bekannter Schmerz bei bestimmten Bewegungen?</h2><p>Zum Beispiel beim Drehen oder Vorbeugen. Er zählt nicht zur Zahl oben und spricht nicht grundsätzlich gegen das Training.</p>${pick('ck','move',ck.move,[[1,'Ja'],[0,'Nein']])}${ck.move&&due()?`<div class="note"><p><b>Kommt so eine Bewegung in einer Übung von heute vor?</b> Tippe die Übung an, dann fällt nur sie heute weg. Sonst einfach weitergehen.</p>${toggles('out',session(),ck.out)}</div>`:''}
 ${k?k.late==='still'?`<h2>Ist der Rücken seit dem letzten Krafttraining wieder wie sonst?</h2>${pick('ck','late',ck.late,[['back','Ja'],['still','Nein']])}`:`<h2>War der Rücken am Abend oder am Tag nach dem letzten Krafttraining schlechter als sonst?</h2>${pick('ck','late',ck.late,[['none','Nein'],['back','Ja, aber jetzt wieder wie sonst'],['still','Ja, immer noch']])}`:''}
 <h2>Ist der Schmerz neu oder deutlich stärker als sonst?</h2>${pick('ck','neu',ck.neu,[[1,'Ja'],[0,'Nein']])}
 <h2>Ist eines davon neu?</h2><ul><li>Stechende oder einschießende Rückenschmerzen</li><li>In Arme oder Beine ausstrahlende Schmerzen</li><li>Kribbeln, Taubheit oder spürbarer Kraftverlust</li><li>Probleme mit Blase oder Darm</li><li>Fieber, ungewollter Gewichtsverlust, starke Schmerzen in der Nacht oder Schmerzen nach einem Sturz</li></ul>${pick('ck','flag',ck.flag,[[1,'Ja'],[0,'Nein']])}${btn('check','Vorschlag ansehen','go big','',ok?'':'disabled')}`}
/* Vergleich nach dem Training. Entscheidend ist, ob der Schmerz durch das Training zugenommen hat, nicht die Zahl allein. */
const CMP={worse:'schlechter durch das Training',bit:'etwas schlechter durch das Training',much:'deutlich schlechter durch das Training',same:'wie vorher',less:'im Moment weniger'};
const versus=(t,w)=>`<h2>Und im Vergleich zu vorher?</h2><p>Vor dem ${w} hast du ${t.pain} eingetragen.</p>${pick('fb','cmp',t.cmp,[['less','Im Moment weniger'],['same','Schmerz wie vorher'],['bit',`Durch das ${w} etwas schlechter`],['much',`Durch das ${w} deutlich schlechter`]])}<p class="soft">Das ist nur eine Momentaufnahme. Nach dem Abend und dem nächsten Tag fragt die App beim nächsten Mal.</p>`;
const which=t=>t.cmp!=='much'?'':`<div class="note bad"><p><b>Welche Übung war es?</b> Sie pausiert, bis die Ursache geklärt ist. Mehrere sind möglich.</p>${toggles('bad',todays(t).filter(i=>t.ex[i]?.s||t.ex[i]?.q),t.bad,btn('bad','Weiß ich nicht',t.bad?.includes('unsure')?'on':'','unsure',`aria-pressed="${!!t.bad?.includes('unsure')}"`))}</div>`;
const fig=id=>['Start','Ende'].map((l,i)=>`<figure><canvas width="96" height="80" data-fig="${id}:${i}" role="img" aria-label="${esc(PLAN.ex[id]?.n||'Gehen')}, ${l}"></canvas><figcaption>${id==='walk'?(i?'Schritt 2':'Schritt 1'):l}</figcaption></figure>`).join('');
const pausedNames=()=>Object.keys(S.paused).filter(i=>PLAN.ex[i]).map(i=>PLAN.ex[i].n);
const SKIP='Die Bewegung dieser Übung hat an dem Tag geschmerzt';
const names=m=>m.split(' ').map(k=>MUSCLES[k]).join(' und ');
/* Wer bei erhöhtem Schmerz lieber pausiert, bekommt die volle Belohnung. */
const sore=()=>S.today.pain>PLAN.painOk||S.today.worse,skipBtn=()=>btn('skip',`Heute lieber Pause, ${sore()?RULE.full:RULE.small} Münzen`,'big');
function exercise(id,t,n){const e=PLAN.ex[id],x=t.ex[id]||{s:0},m=x.lim??n,end=x.q==='stop'||x.q==='sharp';
 const steps=id==='bird'&&S.arm?[e.a[0],'Ein Bein langsam nach hinten strecken, dann den Arm der anderen Seite nach vorn dazu.',...e.a.slice(2)]:e.a;
 return`<section class="ex ${end||x.s>=m?'done':''}" id="x-${id}"><h2 style="margin-top:0">${e.n}</h2><p class="soft">${e.g}. ${e.r}.</p><div class="pic three">${fig(id)}<figure><canvas width="96" height="80" data-mus="${id}" role="img" aria-label="Muskeln vorn und hinten"></canvas><figcaption>Muskeln vorn und hinten</figcaption></figure></div><p><b>Trainiert (rot):</b> ${names(e.m)}.${e.m2?` <b>Hilft mit (orange):</b> ${names(e.m2)}.`:''}</p><h3>Ablauf</h3><ol>${steps.map(c=>`<li>${c}</li>`).join('')}</ol><h3>Darauf achten</h3><ul>${e.c.map(c=>`<li>${c}</li>`).join('')}</ul>${t.up===id?`<p class="note"><b>Kleiner Schritt nach oben:</b> heute ${e.up}. Nur wenn es sich gut anfühlt.</p>`:''}
 ${end?`<p><b>Übung beendet.</b> Gute Entscheidung, das kostet nichts.</p>`:`<div class="row">${[...Array(m).keys()].map(i=>btn('set',`Satz ${i+1}${i<x.s?' fertig':''}`,i<x.s?'on':'',id+':'+(i+1),`aria-pressed="${i<x.s}"`)).join('')}</div>`}
 ${x.q==='less'&&!end?'<p class="note bad">Nimm weniger Zug und mach die Bewegung kleiner. Bleibt der Schmerz bei 3 oder mehr, beende die Übung.</p>':''}
 ${end?'':`<p style="margin-bottom:6px"><b>Schmerz während der Übung?</b> Bis 2 ist in Ordnung, solange nichts schlechter wird.</p><div class="row">${btn('q','3 bis 4',x.q==='less'?'on':'',id+':less')}${btn('q','Ab 5','stop',id+':stop')}${btn('q','Stechend, einschießend oder ausstrahlend','stop',id+':sharp')}</div>`}
 ${x.q==='sharp'&&t.sharp===id?SHARPQ:''}
 ${end?'':beatBox(id,t)}
 ${end||!x.s?'':`<label class="check"><input type="checkbox" id="top-${id}" data-top="${id}" ${x.top?'checked':''}>Alle Sätze sauber mit der höchsten Zahl geschafft</label>`}
 ${e.band?`<label for="b-${id}">Band und Abstand zur Tür</label><input type="text" id="b-${id}" data-band="${id}" maxlength="80" value="${esc(S.bands[id])}">`:''}<label for="n-${id}" style="margin-top:12px">Notiz</label><input type="text" id="n-${id}" data-exnote="${id}" maxlength="300" value="${esc(x.note)}"></section>`}
function battle(){if(S.won>=STAGES.length||S.bricks<RULE.pointsPerQuest)return'';const[b,f]=STAGES[S.won];return`<div class="foe"><canvas width="20" height="16" data-foe="${S.won}" role="img" aria-label="${f}"></canvas><div><h2 style="margin:0 0 6px">${f} ist geschwächt</h2><p>${b==='Hütte'||b==='Schmiede'||b==='Bäckerei'||b==='Mühle'?'Die':'Der'} ${b} steht. Vertreibt den Nebel aus diesem Teil des Dorfs.</p><canvas class="team" width="66" height="26" data-hero role="img" aria-label="Held mit den Katzen Micki und Darla in ihrer Ausrüstung"></canvas>${btn('fight','Nebel vertreiben','on big')}</div></div>`}
function dorf(){const all=S.won>=STAGES.length;return`<h1>${all?'Das Dorf ist frei':'Der Nebel weicht'}</h1>${all?'<p>Alle sechs Gebäude stehen und der Nebelkönig ist fort. Münzen und Tagebuch laufen weiter.</p>':battle()||`<div class="foe"><canvas width="20" height="16" data-foe="${S.won}" role="img" aria-label="${STAGES[S.won][1]}"></canvas><div><h2 style="margin:0 0 6px">${STAGES[S.won][1]}</h2><p>Noch ${RULE.pointsPerQuest-S.bricks} ${RULE.pointsPerQuest-S.bricks===1?'Quest-Punkt':'Quest-Punkte'}, dann verliert dieser Gegner seine Kraft.</p></div></div>`}<p>Jeder befolgte Vorschlag bringt einen Quest-Punkt, höchstens fünf pro Woche. Eine Quest dauert so mindestens zwei Wochen. Wer aussetzt, verliert nichts.</p><ol class="steps">${STAGES.map(([b,f],i)=>`<li><span><b>${b}</b><br><small>${i<=S.won?'Gegner: '+f:'Gegner noch im Nebel'}</small></span><span>${i<S.won?'Fertig':i===S.won?Math.min(10,S.bricks)+' von 10':''}</span></li>`).join('')}</ol>${story()}${badges()}<h2>Das Dorf lebt</h2><p>Jahreszeit und Tageslicht richten sich nach Datum und Uhrzeit. Micki und Darla freuen sich, wenn du sie oben im Bild antippst.</p><div class="row">${btn('pet','Micki streicheln','',0)}${btn('pet','Darla streicheln','',1)}${PROBE?btn('sky','Jahreszeit und Tageszeit wechseln'):''}</div>`}
/* Laden: Jeder vertriebene Gegner bringt eine Farbe dazu. Ausrüstung ist nur Schmuck und ändert keine Trainingsregel. */
let shelf=null;
const free=r=>r<=S.won,shelfNow=()=>shelf??Math.min(S.won,5);
const ware=i=>{const w=S.worn.includes(i.id);return`<div class="ware"><canvas width="32" height="26" data-item="${i.id}" aria-hidden="true" style="border-color:${RANKS[i.rank][2]}"></canvas><b>${i.name}</b>${S.own.includes(i.id)?btn('wear',w?'Ablegen':'Benutzen',w?'on':'',i.id):btn('buy',i.price+' Münzen','',i.id,S.coins<i.price?'disabled':'')}</div>`};
function laden(){const r=shelfNow();return`<h1>Laden</h1><p>Du hast ${S.coins} Münzen. Jeder vertriebene Gegner bringt eine neue Farbe in den Laden. Du musst keine Farbe vollständig haben und kannst jederzeit zu einer früheren zurück. Die Gegenstände verändern nur das Aussehen, das Training bleibt gleich.</p><div class="ranks" role="group" aria-label="Farbe wählen">${RANKS.map(([n,f],k)=>btn('shelf',`${f}<br><small>${free(k)?n:'nach Gegner '+k}</small>`,k===r?'on':'',k,`style="border-color:${RANKS[k][2]}" aria-pressed="${k===r}" ${free(k)?'':'disabled'}`)).join('')}</div>${['Held','Micki','Darla','Dorf'].map(k=>`<h2>Für ${k==='Held'?'den Helden':k==='Dorf'?'das Dorf':k}</h2><div class="shop">${ITEMS.filter(i=>i.who===k&&i.rank===r).map(ware).join('')}</div>`).join('')}`}
const EF={leicht:'zu leicht',passt:'passt',schwer:'zu schwer',kurz:'zu kurz',lang:'zu lang'};
const cmpText=l=>CMP[l.cmp].replace('das Training',l.kind==='gehen'?'das Gehen':'das Training');
/* Zusätzliche Angaben zu einem Eintrag, für Tagebuch und Kurve */
const nm=a=>a.filter(i=>PLAN.ex[i]).map(i=>PLAN.ex[i].n).join(', ');
const extras=l=>[l.neu&&'vorher neuer oder deutlich stärkerer Schmerz',l.move&&'bekannter Schmerz bei bestimmten Bewegungen',l.stop&&'abgebrochen wegen neuer Beschwerden',l.bad?.length&&'betroffene Übung: '+(nm(l.bad)||'unklar'),l.worse&&'in der Zeit danach war der Rücken schlechter als sonst'+(l.late==='back'?', dann wieder wie sonst':'')].filter(Boolean);
function verlauf(){return`<h1>Verlauf</h1>${trend()}${curve()}${S.log.length?btn('tab','Bericht für die Physiotherapie ansehen','go big','bericht'):''}<h2>Tagebuch</h2>${S.log.length?S.log.slice().reverse().map(l=>`<details><summary><span><b>${NAME[l.kind]}${l.light?', leicht':''}</b><br><small>${nice(l.d)}${l.min?', '+l.min+' Min.':''}</small></span><span class="ba">Schmerz vorher ${l.pain}${l.after!=null?'<br>nachher '+l.after:''}</span></summary>${l.cmp?`<p>Nach ${l.kind==='gehen'?'dem Gehen':'dem Training'}: ${cmpText(l)}.</p>`:''}${extras(l).map(x=>`<p>${x[0].toUpperCase()+x.slice(1)}.</p>`).join('')}${l.effort?`<p>Anstrengung: ${EF[l.effort]||''}. Dauer: ${EF[l.dur]||''}.</p>`:''}${l.ex?Object.entries(l.ex).filter(([i])=>PLAN.ex[i]).map(([i,x])=>`<label><b>${PLAN.ex[i].n}</b>, ${x.skip?'entfallen. '+SKIP+'.':x.s===1?'1 Satz':x.s+' Sätze'}${x.q?', '+({less:'währenddessen Schmerz 3 bis 4',stop:'beendet ab Schmerz 5',sharp:'beendet wegen stechendem Schmerz'}[x.q]):''}${x.band?', Band: '+esc(x.band):''}<input type="text" data-lognote="${l.d}:${i}" id="l-${l.d}-${i}" maxlength="300" placeholder="Notiz" value="${esc(x.note)}"></label>`).join(''):''}<label for="d-${l.d}">Notiz zum Tag</label><textarea id="d-${l.d}" data-note="${l.d}" maxlength="500">${esc(l.note)}</textarea></details>`).join(''):'<p>Nach dem ersten Tag stehen hier Training, Schmerzwerte und deine Notizen.</p>'}
<h2>Sicherung</h2><p>Alle Einträge liegen nur auf diesem iPad. Sichere sie etwa einmal pro Woche in „Dateien“.${S.saved?' Letzte Sicherung: '+nice(S.saved)+'.':''}</p><div class="row">${btn('backup','Sicherung speichern','go')}${btn('copy','Als Text kopieren')}</div><label for="file">Aus Datei wiederherstellen</label><input type="file" id="file" accept=".json,application/json,text/plain"><label for="bk" style="margin-top:14px">Oder Sicherungstext einfügen</label><textarea id="bk"></textarea>${btn('restore','Text wiederherstellen')}
<h2>Übungen anpassen</h2>${pausedNames().length?`<div class="note"><p><b>Pausierte Übungen.</b> Nimm sie erst wieder auf, wenn die Ursache der Verschlechterung geklärt ist, und fang leicht an.</p><div class="row">${Object.keys(S.paused).filter(i=>PLAN.ex[i]).map(i=>btn('resume',PLAN.ex[i].n+' wieder aufnehmen','',i)).join('')}</div></div>`:''}<label class="check"><input type="checkbox" id="sub" data-opt="sub" ${S.sub?'checked':''}>Kniebeuge zum Stuhl statt Schrittstellung</label><label class="check"><input type="checkbox" id="arm" data-opt="arm" ${S.arm?'checked':''}>Vierfüßler mit Arm, erst nach fachlicher Rücksprache</label><label class="check"><input type="checkbox" id="core" data-opt="core" ${S.core==='heel'?'checked':''}>Fersenschieben statt Bauchspannung</label>
<p class="soft">Dieser Plan ist individuell abgestimmt und nicht für andere gedacht. Er ersetzt keine Behandlung.</p>${PROBE?`${VORSCHAU?'':'<p><a href="./">Probelauf verlassen</a></p>'}${btn('wipe','Probelauf zurücksetzen','stop')}`:'<p><a href="./?probe">Probelauf öffnen</a>, um Tage zu simulieren. Er hat einen eigenen Spielstand.</p>'}`}
function head(){const e=energy(),all=S.won>=STAGES.length,b=Math.min(10,S.bricks);$('stats').innerHTML=`<span>Stufe ${level()}</span><span>Energie ${e} von 2</span><span>${S.coins} Münzen</span>`;
 $('goal').innerHTML=all?'<p>Das ganze Dorf ist aufgebaut.</p>':`<div class="bar" role="img" aria-label="${b} von 10 Quest-Punkten">${[...Array(10).keys()].map(i=>`<i class="${i<b?'f':''}"></i>`).join('')}</div><p>Quest ${S.won+1} von 6: ${STAGES[S.won][0]}. Diese Woche ${week().filter(l=>l.brick).length} von 5 Quest-Punkten.</p>`;village($('scene'),S,level(),tick)}
let shown;
function draw(top){shown=day();const f=document.activeElement,k=f?.dataset?.a?`[data-a="${f.dataset.a}"][data-v="${f.dataset.v}"]`:f?.id&&f.id!=='app'?'#'+CSS.escape(f.id):'';head();
 $('app').innerHTML=(PROBE?'<p class="note"><b>Probelauf.</b> Hier wird nur ausprobiert, nicht trainiert.</p>':'')+(stored?'':'<p class="note bad">Dieser Browser speichert gerade nichts. Bitte die App vom Home-Bildschirm öffnen.</p>')+(!PROBE&&navigator.standalone===false?'<p class="note"><b>Zuerst installieren:</b> in Safari auf Teilen tippen, dann „Zum Home-Bildschirm“. Trainiere danach nur über das neue Symbol, denn der Spielstand in Safari ist getrennt.</p>':'')+(msg?`<p class="note" role="status">${msg}</p>`:'')+({heute,dorf,laden,verlauf,bericht}[tab])();msg='';paint($('app'));drawCurve();
 $('nav').innerHTML=[['heute','Heute'],['dorf','Dorf'],['laden','Laden'],['verlauf','Verlauf']].map(([v,n])=>btn('tab',n,tab===v||v==='verlauf'&&tab==='bericht'?'on':'',v,tab===v?'aria-current="page"':'')).join('');
 if(top)scrollTo(0,0);else if(k)document.querySelector(k)?.focus({preventScroll:true})}
function book(o){if(S.log.some(l=>l.d===day()))return;beat=null;const had=earned(),t=S.today||{},l={d:day(),pain:t.pain??0,...(t.move!=null?{move:!!t.move}:{}),...(t.neu?{neu:true}:{}),...o,coins:o.full?RULE.full:RULE.small};
 l.brick=!!(o.full&&S.won<STAGES.length&&week().filter(x=>x.brick).length<RULE.pointsPerWeek);if(l.brick)S.bricks++;S.coins+=l.coins;S.log.push(l);if(t.out?.length)l.ex={...l.ex,...skipped(t)};if(l.kind==='kraft')adapt(l);S.today=null;ck={};restEnd=0;lock?.release?.().catch(()=>{});lock=null;save();const nb=newBadges(had);if(nb)msg=(msg||'')+nb;draw(1)}
function finishStrength(){const t=S.today,ex={};if(t.ex.split?.q)S.sub=true;for(const[i,x]of Object.entries(t.ex))ex[i]={...x,...(S.bands[i]?{band:S.bands[i]}:{}),...(t.up===i?{up:true}:{})};
 book({kind:'kraft',full:true,light:t.rec==='leicht',after:t.after,...(t.cmp?{cmp:t.cmp}:{}),...(t.cmp==='much'?{bad:t.bad}:{}),...(t.stop?{stop:true}:{}),effort:t.effort,dur:t.dur,min:mins(t),ex})}
const mins=t=>Math.max(1,Math.min(240,Math.round((Date.now()-t.t0)/6e4)));
const num=n=>Number.isFinite(n)&&n>=0;
function valid(o){return!!o&&o.v===1&&num(o.coins)&&num(o.bricks)&&num(o.won)&&o.won<=6&&num(o.offset)&&[1,2,3].includes(o.sets)&&['own','worn','log'].every(k=>Array.isArray(o[k]))&&['brace','heel'].includes(o.core)&&(o.paused==null||typeof o.paused==='object')&&o.bands&&typeof o.bands==='object'&&(o.tiers==null||typeof o.tiers==='object'&&Object.values(o.tiers).every(n=>Number.isInteger(n)&&n>=0&&n<6))&&(o.saved==null||/^\d{4}-\d\d-\d\d$/.test(o.saved))&&o.log.every(l=>l&&/^\d{4}-\d\d-\d\d$/.test(l.d)&&NAME[l.kind]&&num(l.pain)&&num(l.coins)&&(l.after==null||num(l.after))&&(l.cmp==null||!!CMP[l.cmp])&&(l.bad==null||Array.isArray(l.bad))&&(l.min==null||num(l.min))&&(l.ex==null||Object.values(l.ex).every(x=>x&&num(x.s))))}
/* Bis Fassung 5 hatte jeder Gegenstand eine Stufe zum Aufwerten. Wer aufgewertet hatte, besitzt jetzt den Gegenstand jeder bezahlten Farbe.
   Wo es keine passenden Farben gibt (Krone, Laterne), kommen die Münzen für das Aufwerten zurück. */
function migrate(o){if(o.shop===2)return o;const own=new Set(o.own),up=o.tiers||{};let worn=[...o.worn],coins=o.coins;
 for(const[id,r]of Object.entries(up)){if(!r||!own.has(id))continue;if(GEAR.some(g=>g[0]===id)){for(let k=1;k<=r;k++)own.add(itemId(id,k));worn=worn.map(w=>w===id?itemId(id,r):w)}else coins+=UPGRADE.slice(0,r).reduce((a,b)=>a+b,0)}
 return{...o,own:[...own],worn,coins,tiers:{},shop:2}}
const load=(o,x)=>({...fresh(),...migrate(o),...x});
function restore(txt){let o;try{o=JSON.parse(txt)}catch(e){}if(valid(o)){S=load(o,{today:null});save();msg='Der Stand ist wiederhergestellt.'}else msg='Das ist keine gültige Sicherung. Es wurde nichts geändert.';draw(1)}
/* Teilen-Menü, sonst Download */
async function give(name,type,text){const f=new File([text],name,{type});if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return true}catch(e){if(e.name==='AbortError')return false}}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);return true}
const wearOn=id=>{const k=slot(ITEM[id].kind);S.worn=S.worn.filter(x=>x!==id&&(!ITEM[x]||slot(ITEM[x].kind)!==k));S.worn.push(id)};
const kit=had=>{if(dressed())S.equipped=true;save();msg=newBadges(had);draw(msg?1:0)};
/* Wegen Bewegungsschmerz entfallene Übungen stehen mit eigenem Vermerk im Eintrag, die eigene Notiz bleibt daneben. */
const skipped=t=>Object.fromEntries((t.out||[]).map(i=>[i,{...t.ex?.[i],s:0,skip:true}]));
const flip=(a=[],i)=>a.includes(i)?a.filter(x=>x!==i):[...a,i];
const ACT={
 range(v){range=+v;picked='';draw()},pet(n){petCat(+n);if(S.today?.t0==null)scrollTo(0,0)},sky(){sky=((sky??-1)+1)%12;draw()},
 beat(id){if(beat?.id===id)beat=null;else startBeat(id);draw()},sound(){S.sound=!S.sound;if(S.sound&&beat)startBeat(beat.id);save();draw()},
 async pdf(){if(await give('trainingsbericht-'+day()+'.pdf','application/pdf',pdf(report())))msg='Bericht erstellt. Drucken geht über das Teilen-Menü.';draw(1)},
 tab(v){beat=null;picked='';tab=v;draw(1)},pain(v){ck.pain=+v;draw()},ck(v){const[k,b]=v.split(':');ck[k]=isNaN(b)?b:+b;draw()},
 out(i){ck.out=flip(ck.out,i);draw()},bad(i){const t=S.today;t.bad=i==='unsure'?flip(t.bad?.filter(x=>x===i),i):flip(t.bad?.filter(x=>x!=='unsure'),i);save();draw()},resume(i){delete S.paused[i];save();draw()},
 check(){const l=lateK();if(!ck.move)delete ck.out;
  // Spätere Verschlechterung: ein Satz weniger, aber nur einmal pro Training. Ist der Rücken wieder wie sonst, braucht es keinen zusätzlichen Ruhetag.
  if(l&&ck.late){const bad=ck.late!=='none';if(bad&&!l.worse&&!isWorse(l)&&!l.stop&&l.effort!=='schwer')S.sets=Math.max(1,S.sets-1);l.worse=bad||!!l.worse;if(bad)l.late=ck.late}
  const rec=decide(ck),allOut=rec==='gehen'&&ck.late!=='still'&&due()&&!!ck.out?.length;if(allOut)msg='Alle Übungen von heute fallen weg, weil ihre Bewegung schmerzt. Deshalb ist heute Gehen dran.';if(!allOut&&rec!=='kraft'&&rec!=='leicht')delete ck.out;if(rec==='stop')S.hold=true;else S.today={d:day(),pain:ck.pain,move:ck.move,neu:!!ck.neu,late:ck.late,worse:!!ck.late&&ck.late!=='none',...(ck.out?.length?{out:ck.out}:{}),rec,ex:{},after:null};ck={};save();draw(1)},
 unhold(){S.hold=false;save();draw(1)},
 begin(){const t=S.today;t.t0=Date.now();if(t.rec==='kraft'&&!t.worse)t.up=nextUp(todays(t));save();navigator.wakeLock?.request('screen').then(l=>lock=l).catch(()=>{});draw(1)},
 walk(){S.today.rec='gehen';save();draw(1)},rest(){book({kind:'pause',full:true})},skip(){book({kind:'pause',full:sore()})},
 warm(){restEnd=Date.now()+3e5;restMsg='Aufwärmen'},
 set(v){const[id,n]=v.split(':'),x=S.today.ex[id]??={s:0},old=x.s;x.s=old>=+n?+n-1:+n;if(x.s>old){restEnd=Date.now()+PLAN.restSeconds*1e3;restMsg='Satzpause'}if(!x.s)x.top=false;save();draw()},
 q(v){const[id,q]=v.split(':'),t=S.today,x=t.ex[id]??={s:0};if(beat?.id===id)beat=null;if(q==='less'&&x.q==='less'){delete x.q;delete x.lim}else{x.q=q;if(q==='less')x.lim=Math.max(1,x.s);if(q==='sharp')t.sharp=id;x.top=false}save();draw()},
 wsharp(){S.today.sharp='walk';save();draw()},
 sharp(v){const t=S.today,walk=t.rec==='gehen';delete t.sharp;if(walk&&!+v)t.ended=true;if(+v){S.hold=true;t.stop=true;if(walk)return book({kind:'gehen',full:true,stop:true,after:t.after,min:mins(t)});finishStrength()}else{save();draw()}},
 after(v){S.today.after=+v;save();draw()},fb(v){const[k,x]=v.split(':');S.today[k]=x;save();draw()},
 finish(){const t=S.today;t.rec==='gehen'?book({kind:'gehen',full:true,after:t.after,cmp:t.cmp,min:mins(t)}):finishStrength()},
 next(){S.offset++;save();draw(1)},fight(){if(S.bricks>=10&&S.won<6){const f=STAGES[S.won][1],had=earned();S.bricks-=10;S.won++;shelf=null;S.coins+=50;save();msg=`<b>${f} ist vertrieben.</b> Dafür gibt es 50 Münzen extra.${RANKS[S.won]?` Im Laden gibt es jetzt die Farbe ${RANKS[S.won][1]} (${RANKS[S.won][0]}).`:''}${newBadges(had)}</p>${chapter(S.won)}<p hidden>`;tab='dorf';draw(1)}},
 shelf(v){shelf=+v;draw()},
 buy(id){const i=ITEM[id];if(i&&free(i.rank)&&S.coins>=i.price&&!S.own.includes(id)){const had=earned();S.coins-=i.price;S.own.push(id);wearOn(id);kit(had)}},
 wear(id){const had=earned();if(dressed())S.equipped=true;if(S.worn.includes(id))S.worn=S.worn.filter(x=>x!==id);else wearOn(id);kit(had)},
 async backup(){const old=S.saved;S.saved=day();if(await give('nebeldorf-'+day()+'.json','application/json',JSON.stringify(S))){save();msg='Sicherung erstellt.'}else S.saved=old;draw(1)},
 async copy(){const x=JSON.stringify(S);try{await navigator.clipboard.writeText(x);msg='Sicherung kopiert. Füge sie zum Beispiel in Notizen ein.'}catch(e){msg='Bitte den Text im Feld unten markieren und kopieren.'}draw(1);$('bk').value=x},
 restore(){restore($('bk').value)},wipe(){if(PROBE){S=fresh();save();tab='heute';draw(1)}}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)ACT[b.dataset.a](b.dataset.v)});
document.addEventListener('input',e=>{const d=e.target.dataset,v=e.target.value;if(d.band)S.bands[d.band]=v;else if(d.exnote)(S.today.ex[d.exnote]??={s:0}).note=v;else if(d.note){const l=S.log.find(l=>l.d===d.note);if(l)l.note=v}else if(d.lognote){const[a,i]=d.lognote.split(':');S.log.find(l=>l.d===a).ex[i].note=v}else return;save()});
document.addEventListener('change',e=>{const el=e.target,d=el.dataset;if(d.top)S.today.ex[d.top].top=el.checked;else if(d.opt)S[d.opt]=d.opt==='core'?(el.checked?'heel':'brace'):el.checked;else if(el.id==='file'){el.files[0]?.text().then(restore);return}else return;save()});
setInterval(()=>{tick++;const r=Math.ceil((restEnd-Date.now())/1e3),t=S.today;$('rest').hidden=!restEnd||r<-5||tab!=='heute';$('rest').textContent=r>0?restMsg+' '+clock(r):'Weiter geht es';if(t?.t0&&$('clock'))$('clock').textContent=clock((Date.now()-t.t0)/1e3);
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&!document.hidden)village($('scene'),S,level(),tick);
 if(day()!==shown){shown=day();if(S.today&&S.today.d!==shown&&!(S.today.t0&&Date.now()-S.today.t0<144e5))S.today=null;draw()}},600);
try{const o=JSON.parse(localStorage.getItem(KEY));if(valid(o))S=load(o);else if(o)localStorage.setItem(KEY+'-defekt',JSON.stringify(o))}catch(e){stored=false}
if(S.today&&S.today.d!==day())S.today=null;shown=day();draw();
if(!PROBE)navigator.storage?.persist?.().catch(()=>{});
if(!VORSCHAU&&'serviceWorker'in navigator){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!S.today?.t0)location.reload()}); // neue Fassung sofort zeigen, aber nie mitten im Training
 navigator.serviceWorker.register('sw.js').catch(()=>{})}
