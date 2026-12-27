'use strict';
/* Übungsplan und Spielregeln. Für einen weiteren Plan diese Datei kopieren und id ändern.
   Diese Datei ist öffentlich: keine Namen, Befunde oder andere Angaben zu Personen eintragen. */
const PLAN={
 id:'plan1',strengthPerWeek:2,walksPerWeek:4,restSeconds:90,
 painOk:2,painReduce:4, // 0 bis 2 in Ordnung, 3 bis 4 reduzieren, ab 5 beenden
 days:{A:['squat','row','press','bridge','bird'],B:['split','pull','press','face','calf','brace']},
 /* beat und beatUp sind die Phasen des Taktgebers in Sekunden, beatUp gilt erst ab dem kleinen Schritt nach oben (up).
    max ist die höchste Wiederholungszahl pro Satz und Seite. */
 ex:{
  squat:{beatUp:[['Absenken',3],['Aufstehen',2]],max:15,m:'quad glute',m2:'ham',n:'Kniebeuge zum Stuhl',g:'Stabiler Stuhl, kein Band',r:'10 bis 15 Wiederholungen',c:['Hüfte nach hinten, der Rücken bleibt lang.','Den Stuhl nur leicht berühren, dann aufstehen.','Klappt das sicher, geht es auch ohne Stuhl.'],up:'langsamer absenken, etwa drei Sekunden'},
  row:{m:'lat trap',m2:'rdelt biceps',n:'Rudern im Stehen',g:'Türanker mittig, zwei Griffe',band:1,r:'10 bis 15 Wiederholungen',c:['Ellbogen nah am Körper nach hinten ziehen.','Der Oberkörper dreht nicht mit.','Langsam zurück, Brust bleibt aufrecht.'],up:'ein wenig mehr Bandzug'},
  press:{m:'chest',m2:'delt triceps',n:'Brustdrücken im Stehen',g:'Türanker mittig, Rücken zur Tür, zwei Griffe',band:1,r:'10 bis 15 Wiederholungen',c:['In Schrittstellung stehen.','Beide Arme gleichzeitig nach vorn drücken.','Kein Hohlkreuz, keine Drehung.'],up:'ein wenig mehr Bandzug'},
  bridge:{beatUp:[['Heben',2],['Halten',2],['Senken',2]],max:15,m:'glute',m2:'ham',n:'Beckenheben',g:'Matte, Rückenlage',r:'10 bis 15 Wiederholungen',c:['Füße aufstellen, Gesäß anspannen.','Becken heben, bis Schulter, Hüfte und Knie eine Linie bilden.','Oben nicht ins Hohlkreuz drücken.'],up:'oben zwei Sekunden halten'},
  bird:{beatUp:[['Strecken',2],['Halten',2],['Zurück',2]],max:15,m:'glute erector',m2:'abs',n:'Vierfüßler, ein Bein strecken',g:'Matte',r:'10 bis 15 Wiederholungen je Seite',c:['Nur ein Bein nach hinten strecken, die Hände bleiben am Boden.','Der Rücken bewegt sich nicht.','Kein Hohlkreuz, das Becken nicht verdrehen.'],up:'das Bein hinten zwei Sekunden halten'},
  split:{beatUp:[['Absenken',3],['Hochkommen',2]],max:15,m:'quad glute',m2:'ham',n:'Kniebeuge in Schrittstellung',g:'Eine Hand an der Stuhllehne oder Wand',r:'10 bis 15 Wiederholungen je Seite',c:['Nur eine kleine Bewegung nach unten.','Erst die eine Seite, dann die andere.','Immer sicher festhalten.'],up:'langsamer absenken, etwa drei Sekunden'},
  pull:{m:'lat',m2:'biceps trap',n:'Latzug mit Band',g:'Türanker oben, zwei Griffe',band:1,r:'10 bis 15 Wiederholungen',c:['Ellbogen Richtung Rippen ziehen.','Schultern weg von den Ohren.','Aufrecht bleiben, nicht nach vorn einrollen.'],up:'ein wenig mehr Bandzug'},
  face:{m:'rdelt trap',m2:'',n:'Bandzug zum Gesicht',g:'Türanker höchstens auf Gesichtshöhe, leichtes Band',band:1,r:'10 bis 15 Wiederholungen',c:['Hände neben das Gesicht ziehen.','Kinn sanft zurück, Nacken lang.','Die Rippen bleiben unten.'],up:'ein wenig mehr Bandzug'},
  calf:{beatUp:[['Heben',2],['Halten',2],['Senken',2]],max:15,m:'calf',m2:'',n:'Wadenheben',g:'Hand an der Wand',r:'10 bis 15 Wiederholungen',c:['Langsam auf die Zehenspitzen.','Oben kurz halten.','Kontrolliert absenken.'],up:'oben zwei Sekunden halten'},
  brace:{beat:[['Anspannen',5],['Lösen',3]],beatUp:[['Anspannen',8],['Lösen',3]],max:10,m:'abs oblique',m2:'',n:'Bauchspannung in Rückenlage',g:'Matte, Füße aufgestellt',r:'8 bis 10 Mal, je etwa 5 Sekunden',c:['Bauch sanft anspannen, als käme ein leichter Stups.','Ruhig weiteratmen.','Der Rücken bleibt, wo er ist, nicht fest in den Boden pressen.'],up:'je etwa acht Sekunden halten'},
  heel:{m:'abs',m2:'oblique',n:'Fersenschieben in Rückenlage',g:'Matte, Socken auf glattem Boden',r:'8 bis 10 Mal je Seite',c:['Bauch sanft anspannen.','Eine Ferse langsam nach vorn schieben und zurückholen.','Nur so weit, wie der Rücken ruhig bleibt.'],up:'langsamer schieben'}}};
const MUSCLES={quad:'vordere Oberschenkel',glute:'Gesäß',ham:'hintere Oberschenkel',lat:'großer Rückenmuskel',trap:'Trapezmuskel',rdelt:'hintere Schulter',delt:'vordere Schulter',biceps:'Bizeps',triceps:'Trizeps',chest:'Brust',erector:'Rückenstrecker',abs:'Bauch',oblique:'seitlicher Bauch',calf:'Waden'};
const STAGES=[['Brunnen','Nebelkrähe'],['Hütte','Moorschleim'],['Schmiede','Steinbeißer'],['Bäckerei','Schattenwolf'],['Mühle','Nebelritter'],['Glockenturm','Nebelkönig']];
const RANKS=[['Einfach','Grau','#8c98a3'],['Gut','Grün','#3fa45b'],['Selten','Blau','#3478c8'],['Episch','Lila','#9150c4'],['Legendär','Orange','#e8842a'],['Mythisch','Rot','#d0342c']];
const UPGRADE=[30,45,60,80,100]; // Münzen bis zur jeweils nächsten Stufe
const SLOT={hat:'kopf',crown:'kopf',sword:'hand',lamp:'hand'}; // pro Platz nur ein Gegenstand
const ITEMS=[['sword','Schwert',50,'Held'],['shield','Schild',60,'Held'],['bow','Bogen',70,'Held'],['hat','Strohhut',40,'Held'],['cape','Umhang',80,'Held'],['lamp','Laterne',100,'Held'],['armor','Rüstung',160,'Held'],['crown','Krone',300,'Held'],
 ['neck','Halstuch',50,'Micki'],['helm','Katzenhelm',120,'Micki'],['neck2','Halstuch',50,'Darla'],['helm2','Katzenhelm',120,'Darla'],['flowers','Blumen',60,'Dorf'],['fence','Zaun',70,'Dorf'],['lights','Wegelampen',90,'Dorf'],['flags','Wimpel',110,'Dorf'],['tree','Kirschbaum',150,'Dorf']];
const RULE={full:20,small:5,bricksPerStage:10,bricksPerWeek:5,daysPerLevel:5};
