'use strict';
/* Alle Bilder werden hier Pixel für Pixel gezeichnet. */
const PIX={h:'#5a3423',s:'#f0b98d',k:'#1b1626',m:'#a8503c',t:'#c8423b',T:'#8f2b30',b:'#4a3020',p:'#34527a',o:'#3a2418',d:'#b87842',w:'#f4e3c5',n:'#1b1626',
 g:'#56616f',G:'#7d8a98',l:'#aeb9c2',r:'#e5533d',y:'#f4b63f',v:'#5b4a78',V:'#40325a',c:'#5aa08a',C:'#3c7a6b',f:'#d9e2e4'};
const HERO=['....hhhhhhh.....','...hhhhhhhhh....','...hhhhhhhhh....','...hhsssssss....','...hssksskss....','...hssssssss....','....ssssmss.....','.....sssss......','...ttttttttt....','..ttttttttttt...','..tttttttttTt...','..sstttttttTss..','..ss.bbbbbb.ss..','.....pppppp.....','.....pppppp.....','.....pp..pp.....','.....pp..pp.....','....ooo..ooo....'];
/* Katzen Micki und Darla. Farben: p rosa Nase, d Fell, D Glanz, w Schnauze, Brust und Pfoten, e Augen, n Nase und Kinnfleck */
const CATCOLOR={d:'#1f1e26',D:'#3b3a47',w:'#fbfaf5',e:'#cfd65a',n:'#1f1e26',p:'#f0929c'};
const CAT=['..........d.....d.','.d........dd...dd.','dd........ddddddd.','d.........deddded.','d.........ddwnwdd.','.d.......wdwwwnwdw','.d.DDDDDDDdwwwwwd.','..ddddddddddwww...','..dddddddddddww...','..ddd....dd.dd....','..dd.d...dd..d....','..ww.w...ww..w....'];
// Darla: schmale Blesse, rosa Nase mit dunklem Fleck, nur die Zehenspitzen weiß
const DARLA=['..........d.....d.','.d........dd...dd.','dd........dddwddd.','d.........dedwded.','d.........ddwwwdd.','.d.......wdwnpwwdw','.d.DDDDDDDdwwwwwd.','..ddddddddddwww...','..dddddddddddww...','..ddd....dd.dd....','..dd.d...dd..d....','..dw.w...dw..w....'];
const FOES=[ // jeweils die linke Hälfte, rechts wird gespiegelt
 ['........','......VV','.....VVV','.V...VrV','.VV..VVy','.VVVVVVy','..VVVVVV','..VvVVVV','...vVVVV','....VVVV','......y.','.....yy.'],
 ['........','........','.....ccc','...ccccc','..cccccc','.ccckkcc','.ccckkcc','.ccccccc','ccccckkk','cCcccccc','cCCccCcc','.CCCCCCC'],
 ['....ggGG','...gGGGG','...gyyGG','...gGGGG','.gg.gkkk','gGGggGGG','gGGgGGGl','gGGgGGll','gGg.gGGG','.g..gGGG','...gGGg.','..ggggg.'],
 ['.V......','.VV....V','.VVV.VVV','.VVVVVVV','..VyyVVV','..VyyVVV','...VVVVV','...VVvvk','....Vvvv','....vfkf','.....vvv','......vv'],
 ['......rr','....GGGG','...GGGGG','...Gkkkk','...Gkyyk','...GGGGG','.vvGGGGl','.vvgGGGl','.v.gGGGG','.G.ggggg','...gGG..','...ggg..'],
 ['...y..yy','...yyyyy','...yyryy','...VVVVV','...VrrVV','...VVVVV','.vvVVkfk','vvvvVVVV','vVvvvVVV','vVVvvvyy','vVVvvvvv','VVVVvvvv']].map(a=>a.map(r=>r+[...r].reverse().join('')));
function sprite(c,map,x,y,z=1,flip,pal){map.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch!=='.'){c.fillStyle=pal?.[ch]||PIX[ch];c.fillRect(x+(flip?row.length-1-i:i)*z,y+j*z,z,z)}}))}
const box=c=>(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const GOLD='#f4b63f',PALE='#f3f7f8',DARK='#1b1626',WOOD='#8a5f3a';
/* Ausrüstung: je Art sechs Zeichnungen von Grau bis Rot. q malt relativ zur Figur, f ist die Farbe der Stufe. */
const DRAW={
 cape:[(q,f)=>q(1,8,12,7,f),
  (q,f)=>{q(0,8,14,8,f);for(let i=0;i<7;i++)q(i*2,16,1,1,f);[[0,10],[13,12],[0,14],[8,14]].forEach(([a,b])=>q(a,b,1,1,'#a5e0ae'))},
  (q,f)=>{q(0,8,13,7,f);q(-2,11,4,5,f);q(-4,13,3,3,f);q(-4,16,5,1,PALE)},
  (q,f)=>{q(0,8,14,9,f);[[0,10],[13,12],[1,15],[13,9],[8,14],[12,16]].forEach(([a,b])=>q(a,b,1,1,'#ffe9a0'))},
  (q,f)=>{q(0,8,14,6,f);q(-1,13,3,4,f);q(12,13,3,4,f);q(5,13,5,3,f);q(-1,16,1,2,GOLD);q(1,16,1,1,GOLD);q(12,16,1,1,GOLD);q(14,16,1,2,GOLD);q(7,14,1,3,GOLD)},
  (q,f)=>{q(-1,8,16,8,f);q(-1,16,16,2,'#fff');for(let i=0;i<5;i++)q(i*3+1,16+i%2,1,1,DARK)}],
 bow:[(q,f)=>{q(0,4,2,2,f);q(-1,6,2,5,f);q(0,11,2,2,f);q(1,5,1,7,PALE)},
  (q,f)=>{bowArc(q,f);q(-2,3,1,2,'#a5e0ae');q(-2,12,1,2,'#a5e0ae');q(-3,7,1,1,'#a5e0ae')},
  (q,f)=>{bowArc(q,f);q(1,0,2,1,PALE);q(1,16,2,1,PALE);q(-3,6,1,1,PALE);q(-3,10,1,1,PALE)},
  (q,f)=>{bowArc(q,f);q(-3,5,2,7,f);q(-4,7,1,3,f);q(-3,8,1,1,'#ffe9a0')},
  (q,f)=>{bowArc(q,f);q(-4,8,2,1,GOLD);q(-3,4,1,1,GOLD);q(-3,12,1,1,GOLD);q(-2,7,2,3,GOLD)},
  (q,f)=>{bowArc(q,f);q(1,-1,2,2,f);q(1,16,2,2,f);q(-3,4,1,2,GOLD);q(-3,11,1,2,GOLD);q(-4,7,2,3,f);q(-3,8,1,1,GOLD)}],
 armor:[(q,f)=>{q(3,8,9,4,f);for(let j=0;j<4;j++)for(let i=j%2;i<9;i+=2)q(3+i,8+j,1,1,'#c9d1d8')},
  (q,f)=>{q(3,8,9,4,f);q(7,8,1,3,'#5b3620');q(3,11,9,1,'#5b3620');q(1,8,2,1,f);q(12,8,2,1,f)},
  (q,f)=>{q(3,8,9,4,f);q(3,8,9,1,'#dcebf7');q(7,9,1,3,'#dcebf7');q(0,8,3,3,f);q(12,8,3,3,f);q(0,8,3,1,'#dcebf7');q(12,8,3,1,'#dcebf7')},
  (q,f)=>{q(3,8,9,8,f);q(2,12,11,4,f);q(7,8,1,8,'#e3cdf6');q(2,15,11,1,GOLD)},
  (q,f)=>{q(3,8,9,5,f);q(0,8,3,3,GOLD);q(12,8,3,3,GOLD);q(5,9,5,3,GOLD);q(6,10,1,1,DARK);q(8,10,1,1,DARK)},
  (q,f)=>{q(3,8,9,5,f);[[4,9],[6,9],[8,9],[10,9],[5,10],[7,10],[9,10]].forEach(([a,b])=>q(a,b,1,1,'#7f1813'));q(0,7,3,3,f);q(12,7,3,3,f);q(0,5,1,2,GOLD);q(14,5,1,2,GOLD);q(3,12,9,1,GOLD);q(5,13,2,3,f);q(9,13,2,3,f)}],
 hat:[q=>{q(1,2,13,1,'#c98f2e');q(4,-1,7,3,'#f0c75a');q(4,1,7,1,'#8c98a3')},
  (q,f)=>{q(1,2,12,1,'#2f7d45');q(4,-1,7,3,f);q(4,1,7,1,'#5b3620');q(10,-4,1,4,'#e5533d');q(11,-3,1,2,'#e5533d')},
  (q,f)=>{q(3,-1,9,4,f);q(4,-2,7,1,f);q(2,1,2,6,f);q(11,1,1,6,f);q(3,2,9,1,'#dcebf7');q(6,-4,3,2,PALE);q(4,-5,3,2,PALE)},
  (q,f)=>{q(1,2,13,1,f);q(3,0,9,2,f);q(4,-2,7,2,f);q(6,-4,4,2,f);q(8,-6,3,2,f);q(3,1,9,1,GOLD);q(6,-2,1,1,'#ffe9a0');q(8,-3,1,1,'#ffe9a0')},
  (q,f)=>{q(3,-1,9,4,f);q(4,-2,7,1,f);q(3,2,9,1,GOLD);q(7,-2,1,4,GOLD);[[1,-1,2,2],[0,-4,2,3],[12,-1,2,2],[13,-4,2,3]].forEach(r=>q(...r,PALE))},
  (q,f)=>{q(3,-1,9,3,GOLD);[3,7,11].forEach(a=>q(a,-4,1,3,GOLD));[5,9].forEach(a=>q(a,-2,1,1,GOLD));[4,7,10].forEach(a=>q(a,0,1,1,f));q(3,1,9,1,f)}],
 lamp:[(q,f)=>{q(13,12,1,3,'#3a2418');q(12,14,3,4,f);q(13,15,1,2,'#fff6cf')}],
 sword:[(q,f)=>{q(13,5,2,6,f);q(13,5,1,6,PALE);q(13,4,1,1,f);grip(q,WOOD,12,4)},
  (q,f)=>{q(13,2,2,9,f);q(12,4,4,4,f);q(13,3,1,8,'#c9f0cf');grip(q,'#5b3620',11,6)},
  (q,f)=>{q(13,-1,2,12,f);q(13,0,1,11,PALE);q(15,3,1,2,'#a9d3f5');q(12,6,1,2,'#a9d3f5');q(14,-2,1,1,f);grip(q,'#dcebf7',11,6)},
  (q,f)=>{q(12,1,4,10,f);q(13,0,2,1,f);[[13,2],[14,4],[13,6],[14,8]].forEach(([a,b])=>q(a,b,1,1,'#fff'));grip(q,GOLD,11,6)},
  (q,f)=>{for(let i=0;i<6;i++){q(12+i%2,i*2-1,3,2,f);q(13,i*2-1,1,2,'#ffe08a')}q(13,-2,1,1,f);grip(q,GOLD,11,6)},
  (q,f)=>{q(12,0,4,11,f);q(13,1,1,10,'#ffc9bf');[2,6].forEach(b=>{q(11,b,1,2,f);q(16,b,1,2,f)});q(12,-2,1,2,f);q(15,-2,1,2,f);grip(q,GOLD,10,8);q(10,10,1,1,GOLD);q(17,10,1,1,GOLD)}],
 shield:[(q,f)=>{q(-1,9,4,6,DARK);q(-2,10,6,4,DARK);q(-1,10,4,4,'#b87842');q(0,11,2,2,f)},
  (q,f)=>{q(-2,8,6,6,DARK);q(-1,14,4,1,DARK);q(0,15,2,1,DARK);q(-1,9,4,4,f);q(0,13,2,1,f);q(0,9,1,5,'#c9f0cf')},
  (q,f)=>{q(-3,7,7,10,DARK);q(-2,8,5,8,f);q(0,8,1,8,PALE);q(-2,11,5,1,PALE)},
  (q,f)=>{q(-3,8,8,8,DARK);q(-2,9,6,6,f);q(0,10,2,4,'#ffe9a0');q(-1,11,4,2,'#ffe9a0')},
  (q,f)=>{q(-3,8,8,8,f);q(-4,11,1,2,GOLD);q(5,11,1,2,GOLD);q(0,7,2,1,GOLD);q(0,16,2,1,GOLD);q(-1,10,4,4,GOLD);q(0,11,2,2,'#fff3b8')},
  (q,f)=>{q(-3,8,8,7,DARK);q(-2,15,6,1,DARK);q(-1,16,4,1,DARK);q(-2,9,6,5,f);q(-1,14,4,1,f);q(-4,6,2,3,GOLD);q(4,6,2,3,GOLD);q(-1,11,1,1,'#ffe08a');q(2,11,1,1,'#ffe08a')}],
 neck:[(q,f)=>{q(11,6,5,1,f);q(12,7,3,1,f);q(13,8,1,1,f)},
  (q,f)=>{q(10,6,7,2,f);q(11,8,5,1,f);[[11,6,'#fff'],[13,7,'#f0a3b8'],[15,6,'#ffe08a']].forEach(([a,b,k])=>q(a,b,1,1,k))},
  (q,f)=>{q(10,6,7,1,f);q(12,7,3,2,GOLD);q(13,8,1,1,DARK)},
  (q,f)=>{q(10,6,3,3,f);q(14,6,3,3,f);q(13,7,1,1,'#e3cdf6')},
  (q,f)=>{q(10,6,7,1,f);q(12,7,3,3,GOLD);q(13,8,1,1,f)},
  (q,f)=>{q(9,6,9,2,f);q(9,8,9,1,'#fff');q(11,8,1,1,DARK);q(15,8,1,1,DARK);q(13,7,1,1,GOLD)}],
 helm:[(q,f)=>{q(12,0,3,2,f);q(11,2,5,1,f);q(13,-1,1,1,'#e5533d')},
  (q,f)=>{q(11,1,5,2,f);q(12,0,3,1,f);q(13,-2,1,2,'#7a4a2b');q(14,-2,2,1,'#a5e0ae')},
  (q,f)=>{q(11,0,5,3,f);q(12,-1,3,1,f);q(11,2,5,1,'#dcebf7');q(12,-3,2,2,PALE)},
  (q,f)=>{q(10,2,7,1,f);q(11,0,5,2,f);q(12,-2,3,2,f);q(13,-4,2,2,f);q(11,1,5,1,GOLD)},
  (q,f)=>{q(8,0,11,7,f);q(9,-2,9,11,f);[[8,2],[18,4],[10,-2],[14,-2],[17,7],[9,7]].forEach(([a,b])=>q(a,b,1,1,GOLD))},
  (q,f)=>{q(11,0,5,2,GOLD);[11,13,15].forEach(a=>q(a,-2,1,2,GOLD));q(13,0,1,1,f)}]};
function bowArc(q,f){q(0,1,2,2,f);q(-1,3,2,3,f);q(-2,6,2,5,f);q(-1,11,2,3,f);q(0,14,2,2,f);q(1,3,1,11,'#f7f3e8')}
function grip(q,f,a,w){q(a,11,w,1,f);q(13,12,2,3,'#4a3020')}
const put=(q,worn,kind)=>{const i=worn.map(w=>ITEM[w]).find(i=>i?.kind===kind);if(i)DRAW[kind.replace('2','')][i.rank](q,RANKS[i.rank][2])};
function hero(c,x,y,worn,lv,tick=0){const R=box(c),q=(a,b,w,h,f)=>R(x+a,y+b,w,h,f);
 put(q,worn,'cape');put(q,worn,'bow');sprite(c,HERO,x,y);
 if(lv>=4){q(1,9,2,3,'#c8423b');q(12,9,2,2,'#c8423b')}if(lv>=8){q(2,8,11,1,'#c8423b');q(0,10,2,2,'#f0b98d');q(13,10,2,2,'#f0b98d')}
 ['armor','hat','lamp','sword','shield'].forEach(k=>put(q,worn,k));if(worn.includes('cape.5'))q(2,8,11,1,'#fff');
 // Ab der Stufe Episch funkelt die Ausrüstung
 worn.forEach((w,n)=>{const i=ITEM[w],P=i&&{sword:[16,1],shield:[-3,8],bow:[-3,2],cape:[0,15],armor:[11,8],hat:[12,-2]}[i.kind];if(!P||i.rank<3)return;const k=(tick+n*2)%4;if(k<2)q(P[0]+k,P[1],1,1,'#fff');if(k===1)q(P[0]+1,P[1]-2,1,1,RANKS[i.rank][2])})}
function cat(c,x,y,worn,darla){const R=box(c),q=(a,b,w,h,f)=>R(x+a,y+b,w,h,f),H=darla?'helm2':'helm',mane=worn.includes(H+'.4');
 if(mane)put(q,worn,H);sprite(c,darla?DARLA:CAT,x,y,1,0,CATCOLOR);put(q,worn,darla?'neck2':'neck');if(!mane)put(q,worn,H)}
/* Gebäude: x ist die Mitte, b die Bodenlinie */
const HOUSE={
 0(R,x,b){R(x-11,b-10,22,10,'#8593a0');for(let i=0;i<4;i++)R(x-10+i*6,b-(i%2?5:9),4,3,'#aeb9c2');R(x-9,b-12,18,3,'#2e6d92');R(x-10,b-28,2,18,'#6b452c');R(x+8,b-28,2,18,'#6b452c');for(let i=0;i<6;i++)R(x-14+i*2,b-28-i*2,28-i*4,2,i%2?'#b8472f':'#93331f');R(x,b-27,1,11,'#e6d3a8');R(x-2,b-17,5,4,'#6b452c')},
 1(R,x,b){R(x-17,b-20,34,20,'#c99a62');for(let i=0;i<4;i++)R(x-17,b-16+i*5,34,1,'#a3743f');for(let i=0;i<9;i++)R(x-21+i*2,b-21-i*2,42-i*4,2,i%2?'#d9ac4b':'#b98a30');R(x-4,b-13,9,13,'#5b3620');R(x+2,b-7,1,2,'#f4b63f');R(x-14,b-14,7,7,'#ffe08a');R(x-11,b-14,1,7,'#5b3620');R(x+9,b-14,6,7,'#ffe08a')},
 2(R,x,b){R(x+9,b-44,8,24,'#66707c');R(x+8,b-45,10,3,'#4b535e');R(x-18,b-21,36,21,'#7d8a98');for(let j=0;j<4;j++)for(let i=0;i<5;i++)R(x-17+i*7+(j%2)*3,b-20+j*5,4,3,'#939fab');for(let i=0;i<6;i++)R(x-21+i*2,b-22-i*2,42-i*4,2,i%2?'#4b535e':'#39404a');R(x-12,b-14,14,14,'#2a2028');R(x-9,b-6,8,6,'#e5533d');R(x-7,b-9,4,5,'#f4b63f');R(x+7,b-6,9,2,'#22262c');R(x+10,b-4,3,4,'#22262c')},
 3(R,x,b){R(x-18,b-24,36,24,'#f2e6cf');R(x-18,b-24,2,24,'#7a4a2b');R(x+16,b-24,2,24,'#7a4a2b');R(x-18,b-13,36,2,'#7a4a2b');for(let i=0;i<8;i++)R(x-21+i*2,b-25-i*2,42-i*4,2,i%2?'#c8573a':'#a53f28');R(x+7,b-43,6,10,'#a53f28');for(let i=0;i<6;i++)R(x-15+i*3,b-15,3,4,i%2?'#fff':'#c8423b');R(x-15,b-10,17,6,'#ffe08a');R(x-13,b-7,4,3,'#b87842');R(x-7,b-7,5,3,'#b87842');R(x+5,b-11,8,11,'#5b3620');R(x-3,b-22,7,5,'#d69a4b')},
 4(R,x,b,t){for(let i=0;i<34;i++){const w=22-Math.floor(i/4);R(x-w/2,b-i-1,w,1,i%6?'#efe9dc':'#cfc6b2')}for(let i=0;i<5;i++)R(x-8+i*2,b-36-i*2,16-i*4,2,'#a53f28');R(x-4,b-11,8,11,'#5b3620');R(x-3,b-24,5,5,'#ffe08a');const o=t?[[1,1],[-1,1],[1,-1],[-1,-1]]:[[1,0],[-1,0],[0,1],[0,-1]];o.forEach(([a,c])=>{for(let k=2;k<16;k++)R(x-1+a*k,b-31+c*k,a&&c?3:a?1:4,a&&c?2:a?4:1,k%4?'#f7f3e8':'#7a4a2b')});R(x-2,b-32,4,4,'#4a3020')},
 5(R,x,b){R(x-11,b-46,22,46,'#9ba7b1');for(let j=0;j<9;j++)for(let i=0;i<3;i++)R(x-10+i*7+(j%2)*2,b-45+j*5,4,3,'#b7c1c9');R(x-13,b-48,26,3,'#66707c');R(x-6,b-43,12,12,'#2b3550');R(x-3,b-41,6,6,'#f4b63f');R(x-4,b-35,8,2,'#f4b63f');for(let i=0;i<8;i++)R(x-14+i*2,b-50-i*2,28-i*4,2,i%2?'#35628a':'#274b6d');R(x-1,b-70,2,6,'#f4b63f');R(x-5,b-13,10,13,'#5b3620');R(x-2,b-25,4,7,'#ffe08a')}};
const hash=(x,y)=>((x*73856093^y*19349663)>>>0)%97/97;
/* Jahreszeit nach Monat, Licht nach Uhrzeit. sky ist nur im Probelauf gesetzt. */
let sky=null;
/* Micki geht vor dem Helden, Darla hinter ihm. till: so lange freut sich die Katze über ein Antippen. */
const CATS=[{dx:21,x:0,till:0},{dx:-20,x:0,till:0}];
const SEASON=[{n:'Winter',sky:['#8fb4c8','#a3c3d2','#b8d0da','#cddde2','#dfe8ea'],hz:'#eef2f2',h1:'#a9bfc6',h2:'#8ba7ac',g:'#e4ecee',g1:'#f8fbfb',g2:'#c9d6da',path:'#cbb999',path2:'#b19d7c',tree:'#eef4f6',tree2:'#ffffff'},
 {n:'Frühling',sky:['#7cbcd6','#93cada','#abd8da','#c6e4d8','#dfeed0'],hz:'#eef2cc',h1:'#8bb5a5',h2:'#6ba57f',g:'#7ab558',g1:'#a5d273',g2:'#639c45',path:'#d8b679',path2:'#c39c5e',tree:'#f0a3b8',tree2:'#fbd0da'},
 {n:'Sommer',sky:['#6fb3cf','#86c2d3','#a2d1d3','#c0dfd0','#dcebc9'],hz:'#ecefc4',h1:'#7fa9a4',h2:'#5c917c',g:'#69a350',g1:'#7db75d',g2:'#568b42',path:'#d8b679',path2:'#c39c5e',tree:'#5a9a4a',tree2:'#c8423b'},
 {n:'Herbst',sky:['#83a9bd','#9cb9c2','#b9c8c2','#d6d6bd','#ecdfb6'],hz:'#f3e2b0',h1:'#a59a83',h2:'#a5794f',g:'#93964a',g1:'#b0a852',g2:'#7d7d3c',path:'#cfa869',path2:'#b48a4e',tree:'#d9782c',tree2:'#eba43c'}];
function light(){if(sky!=null)return[Math.floor(sky/3),sky%3];const d=new Date(),h=d.getHours()+d.getMinutes()/60;return[Math.floor((now().getMonth()+1)%12/3),h<6||h>=20?2:h<8||h>=18?1:0]}
const WIN={0:[],1:[[-14,-14,7,7],[9,-14,6,7]],2:[[-9,-6,8,6]],3:[[-15,-10,17,6]],4:[[-3,-24,5,5]],5:[[-2,-25,4,7],[-3,-41,6,6]]};
function petCat(n){const k=CATS[n];k.till=Date.now()+2400;const go=()=>{village($('scene'),S,level(),tick);if(Date.now()<k.till+150)setTimeout(go,120)};go()}
document.getElementById('scene').addEventListener('click',e=>{const b=e.target.getBoundingClientRect(),x=(e.clientX-b.left)*320/b.width,y=(e.clientY-b.top)*160/b.height;const n=CATS.findIndex(k=>Math.abs(x-k.x-8)<18&&Math.abs(y-144)<18);if(n>=0)petCat(n)});
function statue(R,x,y){R(x,y+14,14,5,'#8593a0');R(x-1,y+18,16,3,'#66707c');R(x+1,y+14,12,1,'#b7c1c9');[[3,0,2,3],[8,0,2,3],[3,2,7,5],[4,7,6,7],[3,9,8,5],[11,8,1,5],[12,6,1,3]].forEach(([a,b,w,h])=>R(x+a,y+b,w,h,'#f4b63f'));R(x+4,y+4,1,1,'#7a4a2b');R(x+8,y+4,1,1,'#7a4a2b');R(x+4,y+8,1,5,'#ffe08a')}
/* Himmel und Landschaft liegen auf zwei Ebenen. So wird abends und nachts die ganze Landschaft gleich dunkel, ohne Kante. */
const LAND=document.createElement('canvas');LAND.width=320;LAND.height=160;
function village(cv,S,lv,t){const m=cv.getContext('2d'),K=box(m),c=LAND.getContext('2d'),R=box(c),[se,li]=light(),A=SEASON[se],own=i=>S.worn.includes(i),won=S.won,all=won>=STAGES.length;
 (li===2?['#16213f','#1c2b4d','#24365a','#2e4467','#3a5373']:li===1?['#7f8fb8','#a99bb8','#d3a5a8','#eeb594','#f6cb94']:A.sky).forEach((f,i)=>K(0,i*16,320,16,f));c.clearRect(0,0,320,160);K(0,80,320,20,li===2?'#466080':li===1?'#f8dba4':A.hz);
 if(li===2){for(let i=0;i<34;i++)if((i+t)%9)K(hash(i,21)*318,hash(i,7)*58,1,1,'#f3f0d0');for(let y=-8;y<9;y++)for(let x=-8;x<9;x++)if(x*x+y*y<70&&(x+5)**2+(y+3)**2>58)K(270+x,20+y,1,1,'#f6f1d2')}else{const y=li?46:14;K(262,y,16,16,li?'#ffd98a':'#fff3b8');K(260,y+4,20,8,li?'#ffd98a':'#fff3b8')}
 [[30,20],[118,12],[196,28]].forEach(([x,y])=>{const d=(x+t)%340-10,f=li===2?'#4d6484':li?'#fbe3cf':'#f3fafa';K(d,y,26,5,f);K(d+5,y-4,13,4,f)});
 for(let x=0;x<320;x+=4){const a=62+Math.sin(x/29)*13+Math.sin(x/13)*4,b=80+Math.sin(x/21+2)*8;R(x,a,4,60,A.h1);R(x,b,4,60,A.h2)}
 R(0,96,320,64,A.g);for(let i=0;i<260;i++)R(hash(i,3)*320,98+hash(i,8)*60,2,1,i%2?A.g1:A.g2);
 R(0,136,320,15,A.path);R(0,136,320,2,A.path2);for(let i=0;i<60;i++)R(hash(i,5)*320,139+hash(i,2)*10,3,1,A.path2);
 const X=i=>32+i*51;if(own('tree'))[6,310].forEach(x=>{R(x-2,100,4,20,'#6b452c');R(x-11,82,22,18,A.tree);R(x-7,77,14,5,A.tree);R(x-9,86,3,3,A.tree2);R(x+2,81,3,3,A.tree2);R(x+5,92,3,3,A.tree2)});
 if(own('flags'))for(let i=0;i<20;i++){R(i*16,60+(i%4===0?0:i%4===2?4:2),16,1,'#6b452c');R(i*16+5,62+(i%4===0?0:i%4===2?4:2),6,5,['#c8423b','#f4b63f','#35628a'][i%3])}
 STAGES.forEach((s,i)=>{const b=i%2?128:121,x=X(i),done=i<won,cur=i===won,p=done?1:cur?Math.min(1,S.bricks/RULE.pointsPerQuest):0;
  R(x-20,b-1,40,3,'#a98a5a');if(p>0){const h=Math.ceil(72*p);c.save();c.beginPath();c.rect(x-26,b-h,52,h);c.clip();HOUSE[i](R,x,b,t%4>1);c.restore()}
  if(cur&&p<1){[-21,20].forEach(d=>R(x+d,b-46,2,46,'#8a5f3a'));[12,28,44].forEach(d=>R(x-21,b-d,43,1,'#8a5f3a'))}
  if(!done&&!all){const den=cur?.72*(1-p):.86;for(let j=0;j<27;j++)for(let k=0;k<27;k++)if(hash(j+i*31,k)<den*1.5-1.15*Math.hypot((j-13+Math.sin(t/7+i)*1.5)/15,(k-15)/14)**3)R(x-27+j*2,b-50+k*2,2,2,(j+k)%3?'#c3ccd6':'#a9b4c2')}});
 if(own('fence'))for(let x=0;x<320;x+=8){R(x+2,130,2,7,'#f2e6cf');R(x,132,8,1,'#f2e6cf')}
 if(own('flowers'))for(let i=0;i<34;i++){const x=hash(i,11)*316,y=152+hash(i,4)*6;R(x,y,3,3,['#e5533d','#f4b63f','#f7f3e8','#a06ac0'][i%4]);R(x+1,y+1,1,1,'#7a4a2b')}
 if(own('lights'))[57,159,261].forEach(x=>{R(x,116,2,22,'#39404a');R(x-2,110,6,7,'#ffe08a');R(x-3,109,8,1,'#39404a')});
 if(own('statue'))statue(R,204,113);
 const hx=all?150:X(Math.min(won,5))-10;hero(c,hx,131-(t%2),S.worn,lv,t);const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 // Gerettete Dorfbewohner stehen vor ihren Häusern
 for(let i=0;i<won;i++)if(Math.abs(X(i)+12-hx-10)>24)sprite(c,HERO,X(i)+8,121+(i%2)*4-((t+i)%6===0),1,i%2,FOLK[i][1]);
 CATS.forEach((k,n)=>{k.x=hx+k.dx;const hop=Date.now()<k.till&&!calm?[0,2,4,5,4,2][Math.floor(Date.now()/110)%6]:0;cat(c,k.x,139-hop,S.worn,n)});
 if(li){c.save();c.globalCompositeOperation='source-atop';c.fillStyle=li===2?'rgba(18,28,66,.52)':'rgba(120,50,60,.15)';c.fillRect(0,0,320,160);c.restore()}m.drawImage(LAND,0,0);
 if(li===2){STAGES.forEach((s,i)=>{if(i<won)WIN[i].forEach(([x,y,w,h])=>K(X(i)+x,(i%2?128:121)+y,w,h,'#ffd766'))});if(own('lights'))[57,159,261].forEach(x=>{K(x-2,110,6,7,'#ffe9a0');[12,8,5].forEach(r=>{m.fillStyle='rgba(255,220,120,.13)';m.fillRect(x+1-r,113-r,2*r,2*r);m.fillRect(x+1-r-2,113-r+3,2*r+4,2*r-6)})})}
 if(se===0)for(let i=0;i<46;i++)K((hash(i,31)*320+t*(1+i%2)+Math.sin(t/3+i)*2)%320,(hash(i,17)*160+t*(3+i%3))%160,1+(i%3===0),1+(i%3===0),'#fff');
 if(se===3)for(let i=0;i<16;i++)K((hash(i,31)*320+t*3)%320,60+(hash(i,17)*100+t*3)%100,2,2,i%2?'#d9782c':'#c8512a');
 if(se===1)for(let i=0;i<9;i++)K((hash(i,31)*320+t*2)%320,70+(hash(i,17)*80+t*2)%80,1,1,'#fbd0da');
 CATS.forEach(k=>{if(Date.now()>=k.till)return;const y=126-Math.floor((2400-(k.till-Date.now()))/300),x=k.x+13;K(x-3,y,3,3,'#e5533d');K(x+1,y,3,3,'#e5533d');K(x-3,y+2,7,2,'#e5533d');K(x-2,y+4,5,1,'#e5533d');K(x-1,y+5,3,1,'#e5533d');K(x,y+6,1,1,'#e5533d')})}
/* Übungsbilder: Gelenkpunkte in einem Raster von 96 mal 80 */
const ST={h:[40,17],s:[40,27],p:[40,46],k:[42,59],a:[40,72]},FL={h:[15,67],s:[26,69],p:[46,69],k:[57,57],a:[62,71],e:[34,72],w:[43,72]},QU={h:[66,52],s:[57,55],p:[37,57],k:[37,71],a:[25,72],f:[-4,0],e:[58,64],w:[57,72]};
const SPL={h:[40,18],s:[40,28],p:[40,47],k:[51,58],a:[51,72],k2:[34,60],a2:[27,71]};
const POSE={
 squat:{pr:'stool',a:[{...ST,e:[45,36],w:[53,34]},{h:[42,27],s:[38,37],p:[29,55],k:[45,59],a:[40,72],e:[47,40],w:[56,38]}]},
 row:{pr:'door',an:[86,33],a:[{...ST,e:[50,30],w:[60,32]},{...ST,e:[30,34],w:[41,35]}]},
 press:{pr:'doorL',an:[10,32],a:[{...SPL,s:[40,28],e:[31,34],w:[42,31]},{...SPL,e:[50,29],w:[60,29]}]},
 bridge:{pr:'mat',a:[FL,{...FL,p:[44,61],k:[57,55]}]},
 bird:{pr:'mat',a:[{...QU,k2:[39,71],a2:[27,72],f2:[-4,0]},{...QU,k2:[24,57],a2:[11,57],f2:[0,4]}]},
 split:{pr:'chair',a:[{...SPL,e:[50,35],w:[61,39]},{...SPL,h:[40,23],s:[40,33],p:[40,52],k:[52,60],k2:[34,65],e:[50,37],w:[61,39]}]},
 pull:{pr:'door',an:[86,8],a:[{...ST,e:[49,21],w:[57,14]},{...ST,e:[41,38],w:[50,33]}]},
 face:{pr:'door',an:[86,18],a:[{...ST,e:[50,27],w:[60,23]},{...ST,e:[31,24],w:[44,16]}]},
 calf:{pr:'wall',a:[{...ST,e:[50,33],w:[62,32]},{h:[40,12],s:[40,22],p:[40,41],k:[41,54],a:[40,67],f:[5,5],e:[50,30],w:[62,31]}]},
 brace:{pr:'mat',a:[{...FL,e:[33,72],w:[42,72]},{...FL,e:[33,72],w:[42,72],belly:1}]},
 heel:{pr:'mat',a:[{...FL,k2:[57,57],a2:[62,71]},{...FL,k2:[61,65],a2:[75,71],f2:[1,-4]}]},
 walk:{pr:'pad',a:[{...ST,k:[47,56],a:[50,67],k2:[37,57],a2:[29,66],e:[35,36],w:[41,43]},{...ST,k:[38,57],a:[30,66],k2:[46,56],a2:[49,67],e:[45,36],w:[52,41]}]}};
function figure(cv,id,n){const c=cv.getContext('2d'),R=box(c),P=POSE[id],q=P.a[n];
 const L=(a,b,w,f)=>{const m=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),1);for(let i=0;i<=m;i++)R(a[0]+(b[0]-a[0])*i/m-w/2,a[1]+(b[1]-a[1])*i/m-w/2,w,w,f)};
 R(0,0,96,80,'#dcebe6');R(0,74,96,6,'#a9c4b6');
 if(P.pr==='mat')R(4,74,88,3,'#35628a');if(P.pr==='pad'){R(10,69,70,5,'#39404a');R(12,69,66,1,'#7d8a98')}
 if(P.pr==='door'||P.pr==='doorL'){const x=P.pr==='door'?86:0;R(x,2,10,72,'#b07b4a');R(x+(x?1:0),2,1,72,'#7a4a2b')}
 if(P.pr==='wall')R(64,2,32,72,'#c5b9a6');if(P.pr==='stool'){R(12,58,18,3,'#8a5f3a');R(13,61,2,13,'#6b452c');R(27,61,2,13,'#6b452c');R(12,38,2,21,'#6b452c')}
 if(P.pr==='chair'){R(60,40,3,34,'#6b452c');R(60,57,20,3,'#8a5f3a');R(77,60,3,14,'#6b452c')}
 const leg=(k,a,f,col)=>{L(q.p,k,6,col);L(k,a,5,col);f=f||[6,0];L([a[0],a[1]],[a[0]+f[0],a[1]+f[1]],3,'#3a2418')};
 if(q.k2)leg(q.k2,q.a2,q.f2,'#23395a');if(P.an&&P.pr==='doorL')L(P.an,q.w,1,'#d8342b');
 leg(q.k,q.a,q.f,'#34527a');L(q.s,q.p,8,'#2f8f6b');if(q.belly){const x=(q.s[0]+2*q.p[0])/3;R(x-6,q.p[1]-5,11,4,'#f4b63f');R(x-1,q.p[1]-17,2,7,'#c8423b');R(x-3,q.p[1]-12,6,2,'#c8423b');R(x-2,q.p[1]-10,4,1,'#c8423b')}
 L(q.s,q.h,4,'#f0b98d');const[hx,hy]=q.h;R(hx-4,hy-5,9,10,'#f0b98d');R(hx-5,hy-4,11,8,'#f0b98d');
 if(P.pr==='mat'&&id!=='bird'){R(hx-6,hy-4,4,9,'#5a3423')}else{R(hx-5,hy-6,9,3,'#5a3423');R(hx-6,hy-4,4,7,'#5a3423');R(hx+3,hy-1,1,2,'#1b1626')}
 L(q.s,q.e,4,'#1f6f51');L(q.e,q.w,3,'#f0b98d');if(P.an){if(P.pr==='door')L(q.w,P.an,1,'#d8342b');R(q.w[0]-2,q.w[1]-2,4,5,'#1b1626');R(P.an[0]-1,P.an[1]-2,3,4,'#1b1626')}}
/* Muskelbild: vorn links, hinten rechts. Flächen sind Abstand zur Mitte, Höhe, Breite, Länge und werden gespiegelt. */
const FRONT={chest:[[1,18,7,5],[2,23,5,1]],delt:[[8,16,3,2],[9,18,3,4]],biceps:[[9,23,3,7]],abs:[[0,26,3,12]],oblique:[[4,27,3,9]],quad:[[2,43,6,10],[3,53,4,4]]};
const BACK={trap:[[0,12,2,3],[0,15,6,4],[0,19,4,4],[0,23,2,4]],rdelt:[[8,16,3,2],[9,18,3,4]],triceps:[[9,23,3,7]],lat:[[5,21,3,4],[3,25,5,5],[3,30,3,3]],erector:[[0,28,2,9]],glute:[[1,38,7,6]],ham:[[2,46,5,10]],calf:[[2,59,5,7],[3,66,3,2]]};
function muscles(cv,id){const c=cv.getContext('2d'),R=box(c),e=PLAN.ex[id],main=e.m.split(' '),help=e.m2.split(' ');R(0,0,96,80,'#dcebe6');
 [[26,FRONT],[70,BACK]].forEach(([x,set],n)=>{const P=(d,y,w,h,f)=>{R(x+d,y,w,h,f);R(x-d-w,y,w,h,f)},b='#f3dcc8',l='#d3b299';
  P(0,2,4,10,b);P(4,3,1,7,b);if(n)P(0,2,5,6,'#5a3423');else{P(0,2,5,2,'#5a3423');R(x-3,6,1,2,'#1b1626');R(x+2,6,1,2,'#1b1626')}
  P(0,12,2,3,b);P(0,15,8,18,b);P(0,33,7,5,b);P(0,38,8,6,b);P(8,16,4,15,b);P(9,31,3,8,b);P(9,39,3,4,b);P(1,44,7,13,b);P(2,57,5,14,b);P(2,71,6,3,b);P(8,23,1,18,l);R(x,16,1,21,l);
  for(const[k,a]of Object.entries(set))a.forEach(([d,y,w,h])=>{if(main.includes(k))P(d,y,w,h,'#cf2f2a');else if(help.includes(k)){P(d,y,w,h,'#f2a14a');for(let j=0;j<h;j++)for(let i=j%2;i<w;i+=2)P(d+i,y+j,1,1,'#d97f22')}});
  if(set===FRONT&&(main.includes('abs')||help.includes('abs')))[29,33].forEach(y=>P(0,y,3,1,b))})}
function paint(root){root.querySelectorAll('canvas[data-folk]').forEach(cv=>sprite(cv.getContext('2d'),HERO,2,1,1,0,FOLK[+cv.dataset.folk][1]));
 const got=root.querySelector('canvas[data-badge]')?earned():[];root.querySelectorAll('canvas[data-badge]').forEach(cv=>{const c=cv.getContext('2d'),R=box(c),b=BADGES.find(x=>x[0]===cv.dataset.badge),has=got.includes(b[0]),f=has?b[3]:'#c3ccd1',e=has?'#f4b63f':'#a9b4ba';R(3,0,9,15,e);R(1,2,13,11,e);R(0,3,15,9,e);R(3,1,9,13,f);R(2,3,11,9,f);b[4].split('|').forEach((r,j)=>[...r].forEach((q,i)=>{if(q==='x')R(5+i,5+j,1,1,'#fff')}))});
 root.querySelectorAll('canvas[data-mus]').forEach(cv=>muscles(cv,cv.dataset.mus));root.querySelectorAll('canvas[data-hero]').forEach(cv=>{const c=cv.getContext('2d');c.clearRect(0,0,66,26);cat(c,2,12,S.worn,1);hero(c,25,6,S.worn,level());cat(c,46,12,S.worn)});
 root.querySelectorAll('canvas[data-fig]').forEach(cv=>{const[id,n]=cv.dataset.fig.split(':');figure(cv,id,+n)});
 root.querySelectorAll('canvas[data-foe]').forEach(cv=>{const c=cv.getContext('2d');c.clearRect(0,0,20,16);sprite(c,FOES[+cv.dataset.foe],2,2)});
 root.querySelectorAll('canvas[data-item]').forEach(cv=>{const id=cv.dataset.item,c=cv.getContext('2d'),kind=ITEM[id].who;
  if(kind==='Held')hero(c,8,7,[id],1);else if(kind==='Micki'||kind==='Darla')cat(c,7,9,[id],kind==='Darla');else{const R=box(c);
   if(id==='flowers')[[6,14],[14,10],[22,15],[17,19]].forEach(([x,y],i)=>{R(x,y,3,3,['#e5533d','#f4b63f','#a06ac0','#fff'][i]);R(x+1,y+3,1,4,'#3c7a3b')});
   if(id==='fence'){for(let x=3;x<29;x+=6)R(x,9,3,13,'#fff');R(2,12,28,2,'#fff');R(2,17,28,2,'#fff')}
   if(id==='lights'){R(15,10,2,14,'#39404a');R(12,3,8,8,'#ffe08a');R(11,2,10,1,'#39404a')}
   if(id==='flags')for(let i=0;i<4;i++){R(1+i*8,7,8,1,'#6b452c');R(2+i*8,8,6,6,['#c8423b','#f4b63f','#35628a'][i%3])}
   if(id==='statue')statue(R,9,3);
   if(id==='tree'){R(14,15,4,9,'#6b452c');R(6,4,20,12,'#f0a3b8');R(10,1,12,3,'#f0a3b8')}}})}
