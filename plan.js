// Übungskatalog und Trainingslogik. Keine Anzeige, damit sich alles einzeln testen lässt.
// Felder: Kürzel | Name | Bereich | Stufe 1–5 | Ausschluss | Gerät | Figur | Hinweis
// Ausschluss: k Knie, b unterer Rücken, s Schulter, w Handgelenk, j Sprünge/laut. Gerät: D Kurzhanteln, K Klimmzugstange, G Liegestützgriffe
const EX = {}, SLOT = {};
`wand|Wandliegestütz|push|1|w||wall|Hände schulterbreit an die Wand, Körper bleibt eine gerade Linie.
knieliege|Knieliegestütz an Griffen|push|2||G|knee|Hüfte nach vorn schieben, Ellbogen nah am Körper führen.
liege|Liegestütz an Griffen|push|3||G|push|Bauch und Po fest, Brust zwischen die Griffe senken.
tiefliege|Langsamer tiefer Liegestütz|push|4|s|G|push|Drei Sekunden senken, unten kurz halten, kräftig hochdrücken.
hochliege|Liegestütz, Füße erhöht|push|5|s|G|elev|Füße auf einen stabilen Stuhl, Rumpf bleibt gespannt.
bodendruck|Bodendrücken|press|1||D|floor|Oberarme setzen kurz am Boden auf, dann senkrecht hochdrücken.
schulterdruck|Schulterdrücken|press|2|s|D|press|Rippen unten lassen, Hanteln leicht vor dem Kopf hochführen.
stossdruck|Schulterdrücken mit Schwung|press|4|sk|D|ppress|Kurz in die Knie, Schwung mitnehmen, langsam ablassen.
trizeps|Trizepsstrecken im Liegen|tri|1||D|tri|Oberarme stehen still, nur die Unterarme bewegen sich.
engliege|Enger Liegestütz|tri|4|s|G|push|Griffe unter die Brust, Ellbogen streifen die Rippen.
seitheben|Seitheben|raise|1|s|D|raise|Mit leicht gebeugten Armen bis Schulterhöhe, ohne Schwung.
aktivhang|Aktives Hängen|pull|1|s|K|hang|Arme gestreckt, Schulterblätter nach unten ziehen und lösen.
stuhlzug|Klimmzug mit Stuhlhilfe|pull|2|s|K|pullc|Füße auf dem Stuhl helfen nur so viel wie nötig.
negativzug|Negativer Klimmzug|pull|3|s|K|neg|Vom Stuhl aus oben starten, fünf Sekunden ablassen.
klimmzug|Klimmzug|pull|4|s|K|pullup|Aus dem gestreckten Arm ziehen, Kinn über die Stange. Bei Bedarf kurz absetzen.
stoppzug|Klimmzug mit Halt oben|pull|5|s|K|pullup|Oben zwei Sekunden halten, dann langsam ab.
rudern1|Einarmiges Rudern|row|1||D|row1|Hand auf dem Stuhl abstützen, Ellbogen Richtung Hüfte ziehen. Nach der Hälfte: Seite wechseln.
rudern|Vorgebeugtes Rudern|row|2|b|D|row|Rücken gerade, Hanteln zum Bauch ziehen, oben kurz halten.
bizeps|Bizepscurl|bi|1||D|curl|Ellbogen bleiben am Körper, langsam ablassen.
hammer|Hammercurl mit Halt|bi|3||D|curl|Daumen zeigen nach oben, auf halber Höhe zwei Sekunden halten.
rueckziehen|Rückenziehen am Boden|rear|1|||spull|In Bauchlage die Ellbogen zu den Rippen ziehen, Blick zum Boden.
reversefly|Reverse Fly|rear|2|b|D|fly|Vorgebeugt die Arme öffnen, Schulterblätter zusammenziehen.
stuhlbeuge|Kniebeuge zum Stuhl|squat|1|||chair|Langsam hinsetzen, Stuhl nur antippen, über die Fersen hoch.
kniebeuge|Kniebeuge|squat|2|k||squat|Knie folgen den Fußspitzen, Brust bleibt aufrecht.
goblet|Goblet-Kniebeuge|squat|3|k|D|goblet|Eine Hantel vor der Brust halten, tief und kontrolliert.
bulgarisch|Bulgarische Kniebeuge|squat|4|k|D|split|Hinterer Fuß auf dem Stuhl. Nach der Hälfte: Seite wechseln.
sprungbeuge|Sprungkniebeuge|squat|5|kj||jsquat|Leise landen und direkt in die nächste Beuge federn.
bruecke|Hüftbrücke|hinge|1|||bridge|Fersen drücken, oben den Po fest anspannen.
kreuzheben|Rumänisches Kreuzheben|hinge|2|b|D|rdl|Hüfte nach hinten schieben, Hanteln nah an den Beinen.
bruecke1|Einbeinige Hüftbrücke|hinge|3|||bridge1|Becken bleibt gerade. Nach der Hälfte: Seite wechseln.
kreuzheben1|Einbeiniges Kreuzheben|hinge|4|b|D|rdl1|Standbein leicht gebeugt, Rücken lang. Nach der Hälfte: Seite wechseln.
beinseit|Beinheben in Seitlage|lunge|1|||side|Oberes Bein lang und ruhig heben. Nach der Hälfte: Seite wechseln.
ausfall|Ausfallschritt rückwärts|lunge|2|k||lunge|Großer Schritt zurück, beide Knie beugen, Seiten abwechseln.
ausfalldb|Ausfallschritt mit Hanteln|lunge|3|k|D|lungedb|Oberkörper aufrecht, vorderes Knie bleibt stabil.
sprungaus|Sprung-Ausfallschritt|lunge|5|kj||lunge|Im Sprung die Beine wechseln, weich landen.
waden|Wadenheben|calf|1|||calf|Hoch auf die Zehenspitzen, oben kurz halten.
waden1|Einbeiniges Wadenheben|calf|2|||calf1|An der Wand abstützen, langsam hoch und tief. Nach der Hälfte: Seite wechseln.
tuerrudern|Rudern am Türrahmen|row|2|||doorrow|Mit beiden Händen festhalten, zurücklehnen und die Brust zum Rahmen ziehen.
tuerrudern1|Einarmiges Rudern am Türrahmen|row|3|||doorrow1|Weit zurücklehnen, Hüfte gerade halten. Nach der Hälfte: Seite wechseln.
beinbeugerneg|Beinbeuger mit Handtuch, nur hinaus|hinge|3|||hamcurl|Hüfte oben, Fersen langsam wegschieben, dann ablegen und neu ansetzen.
beinbeuger|Beinbeuger mit Handtuch|hinge|4|||hamcurl|Fersen langsam wegschieben und wieder heranziehen, Hüfte bleibt oben.
bruecke1hoch|Einbeinige Hüftbrücke, Fuß erhöht|hinge|4|||bridge1h|Ferse auf den Stuhl, Hüfte ganz hoch. Nach der Hälfte: Seite wechseln.
wadenstufe|Einbeiniges Wadenheben auf der Stufe|calf|4|||calfstep|Ferse unter die Stufe senken, dann ganz hoch. Nach der Hälfte: Seite wechseln.
rucksackrudern|Rucksackrudern|row|2|b|R|rowbag|Vorgebeugt, Rucksack mit beiden Händen zum Bauch ziehen, oben kurz halten.
rucksackrudern1|Einarmiges Rucksackrudern|row|3||R|row1bag|Auf dem Stuhl abstützen, Rucksack zur Hüfte ziehen. Nach der Hälfte: Seite wechseln.
rucksackbeuge|Kniebeuge mit Rucksack|squat|3|k|R|squatbag|Rucksack vor der Brust umarmen, tief und kontrolliert.
rucksackbulg|Bulgarische Kniebeuge mit Rucksack|squat|4|k|R|splitbag|Rucksack vor der Brust, hinterer Fuß auf dem Stuhl. Nach der Hälfte: Seite wechseln.
rucksackkreuz|Kreuzheben mit Rucksack|hinge|2|b|R|rdlbag|Hüfte weit nach hinten, Rucksack nah an den Beinen führen.
rucksackbruecke|Hüftbrücke mit Rucksack|hinge|3||R|bridgebag|Rucksack auf dem Becken festhalten, oben zwei Sekunden halten.
rucksackausfall|Ausfallschritt mit Rucksack|lunge|3|k|R|lungebag|Rucksack vor der Brust, großer Schritt zurück, Seiten abwechseln.
rucksackwaden|Wadenheben mit Rucksack|calf|3||R|calfbag|Hoch auf die Zehenspitzen, drei Sekunden ablassen.
wadendb|Wadenheben mit Hanteln|calf|3||D|calfdb|Drei Sekunden ablassen, volle Bewegung nutzen.
deadbug|Dead Bug|coref|1|||bug|Unterer Rücken bleibt am Boden, Arm und Gegenbein strecken.
plank|Unterarmstütz|coref|2|s||plank|Ellbogen unter die Schultern, Po anspannen, ruhig atmen.
hollow|Hollow Hold|coref|3|b||hollow|Unteren Rücken in den Boden drücken, Beine lang.
hangknie|Knieheben im Hang|coref|4|s|K|hknee|Knie zur Brust ziehen, ohne Schwung ablassen.
hangbein|Beinheben im Hang|coref|5|sb|K|hleg|Gestreckte Beine bis Hüfthöhe heben.
seitknie|Seitstütz auf den Knien|side|1|s||splankk|Hüfte hochschieben. Nach der Hälfte: Seite wechseln.
seitstuetz|Seitstütz|side|3|s||splank|Körper in einer Linie. Nach der Hälfte: Seite wechseln.
russian|Russian Twist|side|3|b|D|twist|Aufrecht sitzen, Oberkörper von Seite zu Seite drehen.
vogelhund|Vogel-Hund|coreb|1|||bird|Arm und Gegenbein strecken, Becken ruhig halten.
superman|Superman|coreb|2|b||super|Arme und Beine leicht heben, Nacken lang.
marsch|Marschieren mit Kniehub|cardio|1|||march|Knie auf Hüfthöhe, Arme kräftig mitnehmen.
stepjack|Hampelmann ohne Sprung|cardio|1|||step|Zur Seite tippen und die Arme über den Kopf führen.
boxen|Schattenboxen|cardio|1|||box|Schnelle Schläge, Hüfte dreht mit, Hände zurück ans Kinn.
hampel|Hampelmann|cardio|2|kj||jack|Weich auf den Ballen landen, Tempo gleichmäßig.
climber|Bergsteiger|cardio|3|sw||climb|Knie abwechselnd zur Brust, Hüfte bleibt tief.
thruster|Kniebeuge mit Schulterdrücken|cardio|3|ks|D|thrust|Aus der Beuge in einem Zug nach oben drücken.
burpee|Burpee|cardio|4|ksjw||burpee|Runter, Stütz, hoch, Sprung. Sauber bleiben, auch wenn es schnell geht.
katze|Katze und Kuh|mob|1|||cat|Mit der Ausatmung rund werden, mit der Einatmung lang.
hund|Herabschauender Hund|mob|1|sw||dog|Hüfte hoch, Fersen abwechselnd Richtung Boden.
hueftbeuger|Hüftbeuger-Dehnung|mob|1|k||hip|Becken nach vorn schieben. Nach der Hälfte: Seite wechseln.
brustauf|Brustöffner im Stand|mob|1|||chest|Arme weit öffnen, tief in die Brust atmen.
rotation|Brustwirbel-Drehung|mob|1|||rot|Arm zur Decke öffnen, Blick folgt. Nach der Hälfte: Seite wechseln.
tiefhocke|Tiefe Hocke|mob|1|k||deep|Fersen am Boden, Knie sanft nach außen drücken.
vorbeuge|Vorbeuge im Sitzen|mob|1|b||fold|Aus der Hüfte nach vorn, Schultern locker.
kind|Kindhaltung|mob|1|k||child|Po Richtung Fersen, Arme lang, ruhig atmen.
aushang|Aushängen an der Stange|mob|1|s|K|dead|Locker hängen lassen, Füße dürfen den Boden berühren.
vierer|Gesäßdehnung im Liegen|mob|1|||four|Knöchel aufs Knie, Bein heranziehen. Nach der Hälfte: Seite wechseln.
sanftbruecke|Sanfte Hüftbrücke|mob|1|||bridge|Wirbel für Wirbel auf- und abrollen.
armkreis|Armkreisen|mob|1|||circles|Große, langsame Kreise, nach der Hälfte die Richtung wechseln.
sanftbug|Ruhiger Dead Bug|mob|1|||bug|Langsam ausatmen, während Arm und Bein lang werden.
sanftmarsch|Lockeres Gehen am Platz|mob|1|||march|Ganz entspannt, Schultern sinken lassen.
handgelenk|Handgelenke vorbereiten|mob|1|w||wrist|Auf allen vieren das Gewicht sanft vor und zurück über die Hände schieben.
bogenzug|Bogenschützen-Klimmzug|pull|5|s|K|archer|Weit greifen, zu einer Hand ziehen, der andere Arm bleibt lang. Seiten abwechseln.
pikehalt|Pike-Stütz|pike|1|s|G|pikeh|Hüfte hoch, Arme lang, die Schultern schieben vom Boden weg.
pikeliege|Pike-Liegestütz|pike|2|s|G|pike|Den Kopf schräg nach vorn zwischen die Griffe senken.
pikehoch|Pike-Liegestütz, Füße erhöht|pike|4|s|G|pikee|Füße auf den Stuhl, Hüfte über die Schultern bringen.
pseudo|Pseudo-Planche-Liegestütz|push|5|s|G|pseudo|Griffe auf Höhe der Rippen, Schultern weit vor die Hände schieben.
lean|Planche Lean|xpush|5|s|G|lean|Im Stütz die Schultern so weit wie möglich vor die Hände schieben und halten.
stuetz|Stützhalt an Griffen|sit|1||G|support|Arme durchdrücken, Schultern tief, Hüfte vom Boden heben.
kompression|Beinheben im Sitzen|sit|2|b||compr|Hände neben den Knien, gestreckte Beine klein anheben.
hocksitz|Hocksitz an Griffen|sit|3||G|tuckl|Arme lang, Knie zur Brust, Füße vom Boden.
lsit1|L-Sit, ein Bein gestreckt|sit|4||G|lsit1|Ein Bein lang, eins angezogen. Nach der Hälfte: Seite wechseln.
lsit|L-Sit|sit|5||G|lsit|Beide Beine lang, Zehen ziehen, Schultern tief.
wandstand|Handstand, Bauch zur Wand|xhand|3|sw||hwall|Hände nah an der Wand, aus den Schultern lang schieben.
wandfrei|Handstand, Füße lösen|xhand|4|sw||hoff|Abwechselnd einen Fuß von der Wand nehmen und mit den Fingern steuern.
handstand|Freier Handstand|xhand|5|sw||hfree|Blick zwischen die Hände, Rippen einziehen, mit den Fingern bremsen.
pistolstuhl|Einbeinige Kniebeuge zum Stuhl|squat|4|k||pistc|Ein Bein nach vorn, langsam auf den Stuhl setzen. Nach der Hälfte: Seite wechseln.
pistolhalt|Pistol Squat mit Festhalten|squat|5|k||pisth|Am Türrahmen halten und nur so viel ziehen wie nötig. Nach der Hälfte: Seite wechseln.
pistol|Pistol Squat|xpist|5|k||pist|Freies Bein lang nach vorn, Ferse bleibt am Boden. Nach der Hälfte: Seite wechseln.
tucklever|Front Lever, gehockt|xlever|3|sb|K|tlever|Arme lang, Rücken parallel zum Boden, Knie zur Brust.
advlever|Front Lever, halb gehockt|xlever|4|sb|K|alever|Rücken gerade, Oberschenkel senkrecht nach oben.
lever1|Front Lever, ein Bein gestreckt|xlever|5|sb|K|lever1|Ein Bein lang, Hüfte auf Schulterhöhe. Nach der Hälfte: Seite wechseln.
lever|Front Lever|xlever|5|sb|K|lever|Der ganze Körper eine Linie, Arme gestreckt, Schulterblätter nach unten ziehen.
weitliege|Weiter Liegestütz|push|3|s|G|push|Griffe eine Handbreit weiter als sonst, Ellbogen zeigen schräg nach hinten.
halteliege|Liegestütz mit Halt|push|3||G|push|Auf halber Höhe zwei Sekunden halten, dann ganz hoch.
negativliege|Negativer Liegestütz|push|2||G|push|Fünf Sekunden senken, Knie ablegen und bequem wieder hochkommen.
spinnliege|Spiderman-Liegestütz|push|4|w||spider|Beim Senken ein Knie seitlich zum Ellbogen ziehen, Seiten abwechseln.
tliege|T-Liegestütz|push|4|sw||tpush|Oben aufdrehen, einen Arm zur Decke strecken, Seiten abwechseln.
tauchliege|Tauch-Liegestütz|push|4|swb||dive|Aus der hohen Hüfte nach vorn unten durchtauchen, Brust heben, zurück.
druckpresse|Enges Bodendrücken|press|1||D|floor|Hanteln beim Drücken fest gegeneinanderpressen.
wechseldruck|Schulterdrücken im Wechsel|press|2|s|D|altpress|Ein Arm drückt, der andere wartet auf Schulterhöhe.
arnold|Drehendes Schulterdrücken|press|3|s|D|arnold|Unten zeigen die Handflächen zu dir, beim Drücken drehst du sie nach vorn.
frontheben|Frontheben|raise|1|s|D|frontr|Arme nach vorn bis Schulterhöhe, ohne Schwung.
trizepsueber|Trizepsstrecken über Kopf|tri|2|s|D|ohtri|Oberarme bleiben neben den Ohren, nur die Unterarme bewegen sich.
kickback|Trizeps-Kickback|tri|1|b|D|kick|Oberarme liegen am Körper, Unterarme nach hinten strecken.
kinnstuhl|Untergriff-Klimmzug mit Stuhlhilfe|pull|2|s|K|pullc|Handflächen zu dir, Füße helfen nur so viel wie nötig.
kinnneg|Negativer Untergriff-Klimmzug|pull|3|s|K|neg|Handflächen zu dir, oben starten, fünf Sekunden ablassen.
halteoben|Halten über der Stange|pull|3|s|K|topp|Mit Stuhlhilfe hoch, Kinn über der Stange halten, Schultern tief.
kinnzug|Klimmzug im Untergriff|pull|4|s|K|pullup|Handflächen zu dir, Ellbogen eng zu den Rippen ziehen.
lzug|L-Klimmzug|pull|5|sb|K|lpull|Beine gestreckt nach vorn halten und so hochziehen.
wechselrudern|Rudern im Wechsel|row|2|b|D|altrow|Vorgebeugt bleiben, links und rechts abwechselnd ziehen.
rudernhalt|Einarmiges Rudern mit Halt|row|2||D|row1|Oben zwei Sekunden halten, langsam ab. Nach der Hälfte: Seite wechseln.
renegade|Rudern im Stütz|row|3|sbw|D|reneg|Hüfte bleibt parallel zum Boden, Hanteln abwechselnd zur Hüfte ziehen.
wechselcurl|Bizepscurl im Wechsel|bi|1||D|altcurl|Ein Arm hoch, der andere tief, ohne Schwung.
zottman|Drehcurl|bi|2||D|curl|Mit Handflächen nach oben hoch, oben drehen, mit Handflächen nach unten ab.
curldruck|Curl und Drücken|bi|2|s|D|curlp|Erst zur Schulter beugen, dann über den Kopf drücken.
tempobeuge|Kniebeuge in Zeitlupe|squat|3|k||squat|Vier Sekunden runter, zwei Sekunden halten, hoch.
sumo|Sumo-Kniebeuge|squat|3|k|D|sumo|Breiter Stand, Fußspitzen nach außen, Knie folgen den Zehen.
wandsitz|Wandsitz|squat|2|k||wsit|Rücken an die Wand, Oberschenkel fast waagerecht, ruhig atmen.
frontbeuge|Kniebeuge mit zwei Hanteln|squat|3|k|D|goblet|Beide Hanteln an den Schultern halten, Ellbogen nach vorn.
gutenmorgen|Hüftbeuge mit Händen am Kopf|hinge|1|b||goodm|Hüfte weit nach hinten schieben, Rücken bleibt lang.
marschbruecke|Hüftbrücke im Marsch|hinge|2|||mbridge|Hüfte bleibt oben, die Füße heben abwechselnd ab.
brueckedb|Hüftbrücke mit Hantel|hinge|2||D|bridgedb|Hantel auf dem Becken festhalten, oben zwei Sekunden halten.
brueckenlauf|Brückenlauf|hinge|3|||bwalk|In der Brücke mit kleinen Schritten vor und wieder zurück laufen.
schwung|Hantelschwung|hinge|3|b|D|swing|Die Hüfte schnellt nach vorn, die Arme lassen die Hantel nur mitschwingen.
eselkick|Beinheben im Vierfüßlerstand|lunge|1|||donkey|Fußsohle zur Decke schieben, Rücken bleibt ruhig. Nach der Hälfte: Seite wechseln.
seitausfall|Ausfallschritt zur Seite|lunge|2|k||sidel|Weit zur Seite treten, Hüfte zurück, das andere Bein bleibt lang.
ausfallvor|Ausfallschritt nach vorn|lunge|3|k||lunge|Sanft aufsetzen und kräftig wieder in den Stand abdrücken.
aufsteiger|Aufsteigen auf den Stuhl|lunge|3|k||stepup|Ganzer Fuß auf einem festen Stuhl, langsam wieder hinunter.
kosak|Kosaken-Kniebeuge|lunge|4|k||cossack|Breiter Stand, tief über ein Bein, das andere bleibt gestreckt.
crunch|Crunch|coref|1|b||crunch|Nur die Schulterblätter heben, Kinn bleibt von der Brust weg.
baer|Bärenstand|coref|2|w||bear|Knie zwei Fingerbreit über dem Boden halten, Rücken flach.
beinsenken|Beinsenken|coref|2|b||legdown|Beine nur so tief senken, wie der untere Rücken am Boden bleibt.
boot|Bootshalt|coref|2|b||boat|Brust heben, Beine vom Boden, ruhig weiteratmen.
tippstuetz|Stütz mit Schultertippen|coref|3|sw||taps|Füße breit, abwechselnd die Gegenschulter berühren, Hüfte ruhig.
radcrunch|Fahrrad-Crunch|coref|3|b||bicycle|Ellbogen langsam zum Gegenknie drehen.
klappmesser|Klappmesser|coref|4|b||vup|Hände und Füße treffen sich oben, langsam wieder lang werden.
seitneige|Seitneige mit Hantel|side|1|b|D|sbend|Langsam zur Hantel neigen und aufrichten. Nach der Hälfte: Seite wechseln.
koffer|Kofferträger|side|2||D|farmer|Schwere Hanteln halten und am Platz gehen, groß bleiben.
holzhacker|Holzhacker|side|2|sb|D|chop|Hantel von der Hüfte schräg nach oben führen. Nach der Hälfte: Seite wechseln.
seitdip|Seitstütz mit Hüftheben|side|4|s||sdip|Hüfte kurz senken und wieder hochschieben. Nach der Hälfte: Seite wechseln.
schwimmer|Schwimmer|coreb|1|||swim|In Bauchlage Arm und Gegenbein abwechselnd heben.
rueckstuetz|Umgekehrter Stütz|coreb|3|sw||revp|Hüfte hochschieben, Körper wird ein Brett, Brust offen.
drehknie|Kniehub mit Drehung|cardio|1|||mcrunch|Ellbogen und Gegenknie zueinander führen, aufrecht bleiben.
skater|Skaterschritte|cardio|2|k||skater|Weit zur Seite treten, das hintere Bein kreuzt, Arme schwingen mit.
beugeschlag|Kniebeuge mit Schlägen|cardio|2|k||sqpunch|Runter, hoch, schlagen, Seiten abwechseln.
raupe|Raupengang|cardio|2|swb||inch|Hände bis in den Stütz laufen lassen und wieder zurück.
krabbe|Krabbe mit Fußtipp|cardio|2|sw||crab|Hüfte hoch, Hand und Gegenfuß berühren sich.
seil|Seilspringen ohne Seil|cardio|2|kj||rope|Kleine federnde Sprünge, Handgelenke drehen mit.
baergang|Bärengang|cardio|3|sw||bearwalk|Knie knapp über dem Boden, zwei Schritte vor, zwei zurück.
stufenburpee|Burpee ohne Sprung|cardio|3|sw||sburpee|Füße einzeln in den Stütz setzen, zurücksteigen, groß machen.
umsetzen|Umsetzen mit Hanteln|cardio|3|b|D|clean|Aus der Hüfte beschleunigen und die Hanteln weich an den Schultern auffangen.
nacken|Nacken lösen|mob|1|||neck|Ohr langsam zur Schulter neigen, Schultern bleiben tief.
seitbeuge|Seitbeuge im Stand|mob|1|||sstretch|Einen Arm lang über den Kopf, in die offene Seite atmen.
hueftkreis|Hüftkreisen|mob|1|||hipc|Große, langsame Kreise, nach der Hälfte die Richtung wechseln.
beinpendel|Beinpendel|mob|1|||lswing|An der Wand festhalten, Bein locker schwingen. Nach der Hälfte: Seite wechseln.
weltdehnung|Ausfallschritt mit Drehung|mob|1|kw||wgs|Tiefer Schritt, Arm zur Decke öffnen. Nach der Hälfte: Seite wechseln.
faden|Nadel einfädeln|mob|1|w||thread|Arm unter dem Körper durchschieben, Schulter ablegen. Nach der Hälfte: Seite wechseln.
kobra|Kobra|mob|1|bw||cobra|Brust sanft heben, Schultern weg von den Ohren.
knieran|Knie zur Brust|mob|1|||khug|Beide Knie umfassen und beim Ausatmen näher heranziehen.`
  .split('\n').forEach(l => { const [id, name, slot, lvl, no, eq, fig, cue] = l.split('|'); EX[id] = { id, name, slot, lvl: +lvl, no, eq, fig, cue }; (SLOT[slot] ||= []).push(EX[id]); });
const EQ = { D: 'Kurzhanteln', K: 'Klimmzugstange', G: 'Liegestützgriffe', R: 'Rucksack' };
const GROUP = { push: 'push', press: 'push', tri: 'push', raise: 'push', pull: 'pull', row: 'pull', bi: 'pull', rear: 'pull', squat: 'legs', hinge: 'legs', lunge: 'legs', calf: 'legs', coref: 'core', side: 'core', coreb: 'core', cardio: 'cardio', mob: 'mob', pike: 'push', xpush: 'push', sit: 'core', xhand: 'push', xpist: 'legs', xlever: 'pull' };
const GNAME = { push: 'Drücken', pull: 'Ziehen', legs: 'Beine', core: 'Rumpf', cardio: 'Ausdauer' };
const FOCUS = {
  push: { name: 'Brust und Schultern', slots: ['push', 'pike', 'tri', 'press'] },
  pull: { name: 'Rücken und Arme', slots: ['pull', 'row', 'bi', 'rear'] },
  legs: { name: 'Beine und Po', slots: ['squat', 'hinge', 'lunge', 'calf'] },
  core: { name: 'Rumpf', slots: ['coref', 'side', 'coreb', 'sit'] },
  full: { name: 'Ganzkörper', slots: ['squat', 'push', 'cardio', 'hinge'] },
  cardio: { name: 'Herz und Kreislauf', slots: ['cardio', 'coref', 'cardio', 'cardio'] },
  mob: { name: 'Beweglichkeit', slots: [] },
  skill: { name: 'Skill', slots: [] },
  extra: { name: 'Überraschung', slots: ['cardio', 'coref'] },
  comeback: { name: 'Comeback', slots: [] }
};
// Was gezählt wird: Haltezeit in Sekunden oder Wiederholungen. Beweglichkeit wird nicht gezählt.
const HOLD = new Set('aktivhang plank hollow seitknie seitstuetz pikehalt lean stuetz hocksitz lsit1 lsit wandstand wandfrei handstand tucklever advlever lever1 lever halteoben wandsitz baer boot rueckstuetz'.split(' '));
const perSide = e => e.cue.includes('Nach der Hälfte: Seite');
// Beanspruchte Muskeln je Bereich und die Körperteile, die an der Figur farbig werden.
const MUSC = { push: ['Brust, Trizeps, vordere Schulter', 'chest uarm'], press: ['Schultern, Trizeps', 'delt uarm'], tri: ['Trizeps', 'uarm'], raise: ['Seitliche Schulter', 'delt'], pike: ['Schultern, Trizeps, oberer Rücken', 'delt uarm'], xpush: ['Schultern, Brust, Rumpf', 'delt chest'], pull: ['Rücken, Bizeps, Griffkraft', 'chest uarm farm'], row: ['Oberer Rücken, Bizeps', 'chest uarm'], bi: ['Bizeps', 'uarm'], rear: ['Oberer Rücken, hintere Schulter', 'chest delt'], squat: ['Oberschenkel, Po', 'thigh hip'], hinge: ['Po, hintere Oberschenkel, Rückenstrecker', 'hip thigh'], lunge: ['Oberschenkel, Po', 'thigh hip'], calf: ['Waden', 'calf'], coref: ['Bauch, Hüftbeuger', 'abs'], side: ['Seitlicher Bauch', 'abs'], coreb: ['Rückenstrecker, Po', 'abs hip'], sit: ['Bauch, Hüftbeuger, Trizeps', 'abs thigh uarm'], xhand: ['Schultern, Rumpf', 'delt uarm abs'], xpist: ['Oberschenkel, Po, Rumpf', 'thigh hip'], xlever: ['Breiter Rücken, Bauch', 'chest abs'], cardio: ['Ganzer Körper, Herz-Kreislauf', 'thigh'], mob: ['Beweglichkeit', ''] };

// Skill-Pfade: Stufen als [Übung, Ziel]. Ziel in Sekunden oder sauberen Wiederholungen am Stück.
const PATHS = {
  pull: { name: 'Klimmzug', help: ['rudern1', 'hollow', 'rueckziehen', 'deadbug'], st: [['aktivhang', 30], ['negativzug', 5], ['klimmzug', 3], ['klimmzug', 8], ['stoppzug', 6], ['bogenzug', 6]] },
  lsit: { name: 'L-Sit', help: ['kompression', 'deadbug', 'vogelhund'], st: [['stuetz', 30], ['hocksitz', 15], ['hocksitz', 30], ['lsit1', 10], ['lsit', 10], ['lsit', 20]] },
  hand: { name: 'Handstand', help: ['hollow', 'deadbug', 'vogelhund'], st: [['pikehalt', 30], ['pikeliege', 8], ['wandstand', 20], ['wandstand', 40], ['wandfrei', 10], ['handstand', 10]] },
  pistol: { name: 'Pistol Squat', help: ['wadendb', 'waden', 'bruecke1'], st: [['kniebeuge', 20], ['bulgarisch', 8], ['pistolstuhl', 6], ['pistolhalt', 6], ['pistol', 1], ['pistol', 5]] },
  lever: { name: 'Front Lever', help: ['hollow', 'deadbug', 'rudern1'], st: [['hangknie', 10], ['hangbein', 6], ['tucklever', 10], ['advlever', 10], ['lever1', 8], ['lever', 5]] },
  push: { name: 'Planche-Liegestütz', help: ['plank', 'hollow', 'deadbug'], st: [['knieliege', 12], ['liege', 12], ['tiefliege', 10], ['hochliege', 12], ['lean', 15], ['pseudo', 6]] }
};
const goalText = (id, n) => HOLD.has(id) ? n + ' s halten' : n + (n === 1 ? ' Wiederholung' : ' Wiederholungen') + (perSide(EX[id]) ? ' je Seite' : '');
// Mehr Gewicht zählt vor mehr Wiederholungen.
const better = (n, kg, b) => (kg || 0) > (b.kg || 0) || ((kg || 0) === (b.kg || 0) && n > b.n);
// Bestwerte aus allen eingetragenen Sätzen und Tests vor einem Tag.
function bests(days, before = '9') {
  const o = {};
  const see = (id, n, d, kg = 0) => { if (!EX[id] || !(n > 0)) return; const b = o[id] ||= { n: 0, kg: 0, d, last: 0 }; if (better(n, kg, b)) { b.n = n; b.kg = kg; b.d = d; } if (b.ld !== d) b.last = 0; b.ld = d; b.last = Math.max(b.last, n); (b.by ||= {})[d] = Math.max(b.by[d] || 0, n); };
  Object.keys(days).sort().forEach(d => { if (d >= before) return; const x = days[d]; ['am', 'pm'].forEach(q => (x[q]?.sets || []).forEach(s => see(s.e, +s.n, d, +s.kg || 0))); if (x.test) Object.entries(x.test).forEach(([id, n]) => see(id, +n, d)); });
  return o;
}
const PGROUP = { pull: 'pull', lever: 'pull', push: 'push', hand: 'push', pistol: 'legs', lsit: 'core' };
// An wie vielen Tagen wurde das Ziel einer Stufe erreicht, und wie viele braucht es?
const hits = (b, [id, n]) => Object.values(b[id]?.by || {}).filter(x => x >= n).length, need = p => care(p) ? 2 : 1;
const usable = (p, k) => !(p.sore || '').includes(PGROUP[k]) && PATHS[k].st.every(([id]) => allowed(p, EX[id]));
function stageOf(p, k, b) {
  const init = { pull: +p.pull || 1, push: Math.max(1, (+p.push || 1) - 1), lsit: 1, hand: 1, pistol: (+p.exp || 1) > 2 ? 2 : 1, lever: 1 }[k];
  let s = clamp(+(p.stage || {})[k] || init, 1, 6) - 1;
  PATHS[k].st.forEach((x, i) => { if (hits(b, x) >= need(p)) s = Math.max(s, i + 1); }); // eine geschaffte höhere Stufe zählt für alle darunter
  return s; // 0 bis 5 = aktuelle Stufe, 6 = Pfad geschafft
}
const skillsOf = p => { const ok = Object.keys(PATHS).filter(k => usable(p, k)), c = (Array.isArray(p.skills) ? p.skills : ['pull', 'lsit']).filter(k => ok.includes(k)); return c.length ? c : ok.slice(0, 1); };
// Dienstag und Samstag ist Skill-Abend. Bein-Skills liegen am Samstag, damit der Mittwoch frisch bleibt.
function skillFor(p, date) {
  let c = skillsOf(p); if (!c.length) return null;
  const tue = wd(date) === 1;
  // Mit Gelenkschutz liegen Zug- und Bein-Skills nur am Samstag, dann haben Zug- und Beintage genug Abstand.
  if (care(p)) { const late = c.filter(k => PGROUP[k] === 'pull' || PGROUP[k] === 'legs'), early = c.filter(k => !late.includes(k)); return tue ? early[0] || null : late.length ? late[programWeek(p, date) % late.length] : early.at(-1); }
  if (c.length > 1 && c[0] === 'pistol') c = [c[1], c[0]];
  return tue ? c[0] : c[1] || c[0];
}
// Montag bis Sonntag, je [Morgen, Abend]. Zug, Druck und Beine kommen zweimal pro Woche, nie an zwei Tagen hintereinander.
const WEEK = {
  muskel: [['pull', 'core'], ['push', 'skill'], ['legs', 'mob'], ['pull', 'core'], ['push', 'mob'], ['legs', 'skill'], ['mob', 'mob']],
  abnehmen: [['pull', 'cardio'], ['push', 'skill'], ['legs', 'mob'], ['pull', 'cardio'], ['push', 'core'], ['legs', 'skill'], ['mob', 'mob']],
  fit: [['pull', 'mob'], ['push', 'skill'], ['legs', 'core'], ['pull', 'mob'], ['push', 'cardio'], ['legs', 'skill'], ['mob', 'mob']]
};
const GOAL = { abnehmen: 'Abnehmen', muskel: 'Muskeln aufbauen', fit: 'Fitter werden' };
const WORK = [0, 30, 35, 40, 45, 50];
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const day = s => { const [y, m, d] = s.split('-'); return new Date(+y, m - 1, +d, 12); };
const add = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
const diff = (a, b) => Math.round((day(b) - day(a)) / 864e5);
const wd = s => (day(s).getDay() + 6) % 7;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const programWeek = (p, date) => Math.max(1, Math.floor(diff(add(p.start, -wd(p.start)), date) / 7) + 1);
const focusOf = (p, date, part) => { const f = (WEEK[p.goal] || WEEK.fit)[wd(date)][part === 'am' ? 0 : 1]; if (f === 'pull' && p.nogear) return part === 'am' ? 'core' : 'mob'; return (f === 'skill' && !skillFor(p, date)) || (p.sore || '').includes(f) ? 'mob' : f; };
const focusName = (p, date, part) => { const f = focusOf(p, date, part); return f === 'skill' ? 'Skill: ' + PATHS[skillFor(p, date)].name : FOCUS[f].name; };
// Tagesanpassung: müde, leise, ohne Geräte oder Muskelkater gilt nur für diesen einen Tag.
// Ab 45 Jahren: längeres Gelenk-Warm-up, langsamere Steigerung, mehr Abstand zwischen Zugtagen, Sprünge nur auf Wunsch.
const care = p => +p.born > 1900 && new Date().getFullYear() - p.born >= 45;
const noJump = p => p.jumps === true ? false : !!p.quiet || care(p);
const eff = (p, d) => { const a = d?.adapt; return a ? { ...p, quiet: p.quiet || !!a.quiet, jumps: a.quiet ? false : p.jumps, nogear: !!a.nogear, sore: String(a.sore || '') } : p; };
const allowed = (p, e) => !(p.nogear && 'DKR'.includes(e.eq || '-')) && !(e.eq === 'R' && p.pack !== true) && ![...e.no].some(c => (c === 'j' ? noJump(p) : (p.limits || '').includes(c)));

// Stufe je Bereich: Startwert aus den Angaben, danach verschiebt jede Rückmeldung den Wert.
function levels(p, days, before) {
  const x = +p.exp || 1, L = { push: +p.push || 1, pull: +p.pull || 1, legs: +p.legs || x, core: +p.core || x, cardio: x };
  Object.keys(days).sort().forEach(d => {
    if (d >= before || d < (p.baseFrom || '')) return;
    for (const part of ['am', 'pm']) {
      const s = days[d][part]; if (!s || !s.done || !s.fb || !FOCUS[s.focus]?.slots.length) continue;
      const g = [...new Set(FOCUS[s.focus].slots.map(k => GROUP[k]))], step = ({ leicht: .34, passt: .1, hart: -.5 }[s.fb] || 0);
      g.forEach(k => L[k] = clamp(L[k] + step * (step > 0 && care(p) ? (k === 'pull' ? .5 : .75) : 1) * (g.length > 1 ? .5 : 1), 1, 5));
    }
  });
  return L;
}
const FALL = { push: ['bodendruck', 'trizeps', 'knieliege', 'wand', 'bizeps', 'armkreis', 'stepjack', 'deadbug', 'rotation'], pull: ['rudern1', 'bizeps', 'rueckziehen', 'hammer', 'vogelhund', 'rotation'], legs: ['bruecke', 'stuhlbeuge', 'beinseit', 'waden'], core: ['deadbug', 'vogelhund', 'bruecke', 'rueckziehen', 'beinseit'], cardio: ['marsch', 'stepjack', 'boxen'] };
// Feste Zufallsfolge: gleicher Tag, gleiches Ergebnis. So ändert sich ein Training nicht beim Neuladen.
const hash = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; };
const shuffle = (a, seed) => a.map((x, i) => [hash(seed + '|' + (x.id || x) + i), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const at = (a, i) => a[((i % a.length) + a.length) % a.length];
// Dreht eine Liste weiter und verschiebt jede Runde um eins, damit Listen gleicher Länge nicht im Gleichtakt laufen.
const spin = (a, o) => at(a, o + Math.floor(o / a.length));
// Ab welchem Hantelgewicht (kg je Hantel) eine Übung ab Stufe 2 noch fordert. Leichtere Hanteln: andere Varianten zuerst.
const NEED = { goblet: 12, frontbeuge: 10, sumo: 10, kreuzheben: 12, kreuzheben1: 8, schwung: 12, brueckedb: 10, rudern: 10, rudern1: 12, rudernhalt: 10, wechselrudern: 10, bodendruck: 10, druckpresse: 8, schulterdruck: 8, wechseldruck: 8, arnold: 7, stossdruck: 10, wadendb: 10, koffer: 12, seitneige: 10 };
const weak = (p, e) => e.eq === 'D' && p.maxkg > 0 && NEED[e.id] > p.maxkg;
function options(p, slot, lv) { const all = SLOT[slot].filter(e => e.lvl <= lv && allowed(p, e)), good = lv >= 2 ? all.filter(e => !weak(p, e)) : all; return good.length ? good : all; }
// Auswahl nahe am eigenen Niveau. Erst wenn der Vorrat eines Bereichs durch ist, kommt eine Übung wieder.
function pick(p, slot, lv, o, used, quick, top1) {
  const c = options(p, slot, lv).filter(e => !used.includes(e.id) && !(quick && (perSide(e) || e.eq === 'K')) && !(top1 && HOLD.has(e.id))), sore = p.sore || '';
  if (c.length) { const top = Math.max(...c.map(e => e.lvl)), t = slot === 'cardio' ? c : c.filter(e => e.lvl >= top - (top1 ? 0 : /^(push|pull|squat|pike)$/.test(slot) ? 1 : 2)); const bag = top1 ? c.filter(e => e.eq === 'R' && e.lvl >= top - 1) : []; return at(shuffle(bag.length ? bag : t, slot), o); }
  const free = e => !used.includes(e.id) && allowed(p, e) && !sore.includes(GROUP[e.slot]) && !(quick && perSide(e));
  return FALL[GROUP[slot]].map(i => EX[i]).find(free) || Object.values(EX).find(e => e.lvl === 1 && e.slot !== 'mob' && free(e));
}
// Fester Kern: zwei Grundübungen je Bereich bleiben vier Wochen gleich. Der Rest wechselt jedes Mal.
const CORE = { push: ['push', 'press'], pull: ['pull', 'row'], legs: ['squat', 'hinge'] };
const WILD = {
  push: [['tri', 'pike', 'raise', 'cardio'], ['push', 'tri', 'coref', 'press'], ['push', 'raise', 'side', 'tri']],
  pull: [['rear', 'bi', 'row', 'cardio'], ['bi', 'rear', 'coreb', 'row'], ['row', 'rear', 'bi', 'side']],
  legs: [['calf', 'lunge', 'hinge', 'cardio'], ['hinge', 'calf', 'squat', 'coref'], ['calf', 'lunge', 'squat', 'cardio']],
  core: [['coref', 'calf', 'side', 'sit'], ['calf', 'coreb', 'coref', 'side'], ['side', 'coref', 'calf', 'coreb']],
  cardio: [['cardio', 'calf', 'cardio', 'cardio'], ['cardio', 'side', 'cardio', 'calf'], ['cardio', 'cardio', 'calf', 'coref']]
};
const FMT = {
  duo: ['Doppelpack', '2 Übungen im Wechsel, 2 Runden'], kette: ['Kette', 'Jede Übung nur einmal'], zirkel: ['Zirkel', '4 Übungen, 2 Runden'], paare: ['Paare', 'Je 2 Übungen im Wechsel'],
  tabata: ['Intervalle', '20 s Arbeit, 10 s Pause'], pyramide: ['Pyramide', 'Die Arbeitszeit wächst von 20 auf 50 s'], karten: ['Kartenspiel', '12 Karten zu je 30 s, die Reihenfolge ist gemischt'], halt: ['Haltezeit', 'Jede Übung nur einmal']
};
// Überraschungen ersetzen einmal pro Woche eine Abendeinheit. Zugübungen kommen nie vor.
const SURPRISE = [
  ['Tierpfad', 'Kriechen, laufen, stützen wie im Zoo.', 'karten', 'baergang krabbe raupe baer kosak eselkick tiefhocke vogelhund schwimmer'],
  ['Boxring', 'Runde für Runde schlagen, ducken, drehen.', 'tabata', 'boxen beugeschlag drehknie russian marsch stepjack radcrunch'],
  ['Kartenspiel', 'Die Karten entscheiden, was als Nächstes kommt.', 'karten', 'boxen skater tippstuetz marschbruecke radcrunch raupe drehknie schwimmer hampel deadbug climber'],
  ['Bodenhaftung', 'Du stehst kein einziges Mal auf.', 'kette', 'radcrunch schwimmer beinsenken marschbruecke crunch rueckstuetz superman deadbug boot klappmesser bruecke hollow'],
  ['Hantelparcours', 'Acht Stationen, jede nur einmal.', 'kette', 'koffer schwung holzhacker thruster umsetzen russian seitneige brueckedb frontbeuge sumo'],
  ['Aerobic wie früher', 'Stirnband auf, Musik an.', 'tabata', 'stepjack skater drehknie marsch hampel boxen beugeschlag seil'],
  ['Standhaft', 'Nur halten. Klingt leicht, ist es nicht.', 'kette', 'wandsitz baer plank boot rueckstuetz stuetz hollow seitstuetz seitknie hocksitz pikehalt']
];
const block = (p, date) => Math.floor((programWeek(p, date) - 1) / 4);
const flat = p => (WEEK[p.goal] || WEEK.fit).flat();
// Wie oft kam dieser Bereich seit Programmstart schon dran?
function occ(p, date, part, f) { const w = flat(p), i = wd(date) * 2 + (part === 'pm' ? 1 : 0); return (programWeek(p, date) - 1) * w.filter(x => x === f).length + w.slice(0, i).filter(x => x === f).length; }
function coreList(p, days, date, focus, L, easy) {
  const b = block(p, date), first = add(add(p.start, -wd(p.start)), b * 28), L0 = levels(p, days, first), out = [];
  CORE[focus].forEach(s0 => {
    // Mit leichten Hanteln trainiert der Pike-Liegestütz die Schultern besser als das Drücken.
    const slot = s0 === 'press' && p.maxkg > 0 && p.maxkg < 8 && Math.floor(L.push) >= 2 && options(p, 'pike', Math.floor(L.push)).some(e => !HOLD.has(e.id)) ? 'pike' : s0;
    const g = GROUP[slot], now = Math.max(1, Math.floor(L[g] - (easy ? 1 : 0)));
    let e = null;
    // Beim Ziehen führt der Klimmzug-Pfad: Der Kern folgt der aktuellen Stufe.
    if (slot === 'pull' && usable(p, 'pull')) e = EX[PATHS.pull.st[Math.max(0, Math.min(5, stageOf(p, 'pull', bests(days, date))) - (easy ? 1 : 0))][0]];
    if (!e) { e = pick(p, slot, Math.max(1, Math.floor(L0[g])), b, out.map(x => x.id), false, true); if (e.lvl > now) e = pick(p, slot, now, b, out.map(x => x.id), false, true); }
    // Ausgereizt trotz langsamer Ausführung: Es kommt die nächstschwerere Variante, bei Beinen meist einbeinig.
    if (slot !== 'pull' && !easy) for (let k = 0; k < 4 && mastered(p, days, e.id, date); k++) { const x = SLOT[slot].filter(y => y.lvl > e.lvl && allowed(p, y) && !HOLD.has(y.id) && !weak(p, y)).sort((a, b) => a.lvl - b.lvl)[0]; if (!x) break; e = x; }
    out.push(e);
  });
  return out;
}
// Einmal pro Woche, an einem wechselnden Tag. Müdigkeit und Muskelkater gehen vor.
function surpriseFor(p, days, date, part, L, mix) {
  if (part !== 'pm' || p.sore || days[date]?.easy) return null;
  const w = WEEK[p.goal] || WEEK.fit, wk = programWeek(p, date), c = [0, 1, 2, 3, 4].filter(i => 'core cardio mob'.includes(w[i][1]));
  if (c[hash('w' + wk + p.goal) % c.length] !== wd(date) || date < p.start) return null;
  const next = w[(wd(date) + 1) % 7][0], today = w[wd(date)][0], light = wk % 4 === 0;
  for (let i = 0; i < SURPRISE.length; i++) {
    const n = (wk + mix + i) % SURPRISE.length, [name, txt, f, ids] = SURPRISE[n], len = { karten: 6, tabata: 4, kette: 8 }[f], quick = f !== 'kette';
    const l = shuffle(ids.split(' ').map(i => EX[i]).filter(e => { const g = GROUP[e.slot]; return allowed(p, e) && e.lvl <= (g === 'mob' ? 1 : Math.floor(L[g])) && g !== next && !(g === 'legs' && today === 'legs') && !(quick && perSide(e)); }), 'x' + wk + mix).slice(0, len);
    if (l.length === len) return { name, txt, f: light && f === 'tabata' ? 'zirkel' : f, list: l };
  }
  return null;
}
// Pause: mindestens zwei ganze Tage ohne Training seit der letzten Einheit.
const lastTrained = (days, date) => Object.keys(days).filter(d => d < date && trained(days[d])).sort().pop();
// Ab dem Starttag zählt für Serie, Comeback und Kopf-Minuten nur, was seit dem Start eingetragen wurde.
const since = (p, days, date) => p.start && date >= p.start ? Object.fromEntries(Object.entries(days).filter(([d]) => d >= p.start)) : days;
const comeback = (days, date) => { const l = lastTrained(days, date); return !!l && diff(l, date) >= 3; };
// Eine Einheit dauert genau 600 Sekunden: Aufwärmen, 8 Minuten Training, Ausklang. Nur der Comeback-Tag ist mit 300 Sekunden kürzer.
// opt.plan: Vorschau in der Wochenansicht, ohne die Überraschung zu verraten.
function session(p, days, date, part, opt = {}) {
  p = eff(p, days[date]);
  const d = days[date] || {}, week = programWeek(p, date), light = week % 4 === 0, easy = !!d.easy, swaps = d.swaps || {}, mix = opt.plan ? 0 : +(d.mix || {})[part] || 0;
  const L = levels(p, days, date), back = !opt.plan && comeback(since(p, days, date), date), other = d[part === 'am' ? 'pm' : 'am'];
  let focus = focusOf(p, date, part), fmt = null, list = [], skill = null, sur = null, ncore = 0, work = 40, main = [], name = focusName(p, date, part);
  const long28 = !opt.plan && !back && part === 'am' && !!d.long?.am && !easy && !light && !!CORE[focus];
  if (!back && part === 'pm' && d.long?.am && !light && !easy && CORE[focusOf(p, date, 'am')] && focus !== 'skill') focus = 'mob';
  else if (back) focus = other?.done ? 'mob' : 'comeback';
  else if (!opt.plan && (sur = surpriseFor(p, days, date, part, L, mix))) focus = 'extra';
  const lv = s => Math.max(1, Math.floor(L[GROUP[s]] - (easy ? 1 : 0)));
  const put = (i, t, w, lab, o = {}) => main.push({ i, t, w, lab, ...o });
  const o = occ(p, date, part, focus) + mix * 5;
  // Verteilt die Übungen einer Liste ab Position a auf die Sekunden eines Formats.
  const lay = (f, a, full, w) => {
    const n = list.length - a;
    if (f === 'duo') [0, 1, 0, 1].forEach((i, k) => put(a + i, 60, w, `Runde ${(k >> 1) + 1} von 2`, { round: (k >> 1) + 1, log: 1 }));
    if (f === 'kette') for (let i = 0; i < (full ? 8 : 4); i++) put(a + i, 60, w, `Station ${i + 1} von ${full ? 8 : 4}`, { round: 1, log: 1 });
    if (f === 'zirkel') for (let k = 0; k < 8; k++) put(a + k % 4, 60, w, `Runde ${(k >> 2) + 1} von 2`, { round: (k >> 2) + 1, log: 1 });
    if (f === 'paare') [0, 1, 0, 1, 2, 3, 2, 3].forEach((i, k) => put(a + i, 60, w, `Paar ${(k >> 2) + 1}, Runde ${((k >> 1) & 1) + 1} von 2`, { round: ((k >> 1) & 1) + 1, log: 1 }));
    if (f === 'tabata') { const r = full ? 4 : 2; for (let k = 0; k < r * 4; k++) put(a + k % 4, 30, 20, `Runde ${(k >> 2) + 1} von ${r}`, { round: (k >> 2) + 1 }); }
    if (f === 'pyramide') (full ? [20, 30, 40, 50, 50, 40, 30, 20] : [20, 30, 40, 50]).forEach((x, k) => put(a + (k < 4 ? k : 7 - k), x + 25, x, `Stufe ${k + 1} von ${full ? 8 : 4}, ${x} s`, { round: k < 4 ? 1 : 2 }));
    if (f === 'karten') { let last = -1; for (let k = 0; k < 12; k++) { let i = hash(date + mix + 'k' + k) % n; if (i === last) i = (i + 1) % n; last = i; put(a + i, 40, 30, `Karte ${k + 1} von 12`, { round: 1 }); } }
  };
  // Füllt die Liste mit n Übungen aus den Bereichen, ohne Dopplungen.
  const fill = (slots, quick) => { const l = [...list]; slots.forEach((s0, i) => { const s = (p.sore || '').includes(GROUP[s0]) ? 'coreb' : s0, e = pick(p, s, lv(s), o + i * 3, l.map(x => x.id), quick); if (e) l.push(e); }); return l; };
  const mean = FOCUS[focus].slots.length ? FOCUS[focus].slots.reduce((a, s) => a + L[GROUP[s]], 0) / FOCUS[focus].slots.length : 1;
  const base = WORK[clamp(Math.floor(mean) - (light ? 1 : 0) - (easy ? 1 : 0), 1, 5)], brisk = Math.floor(mean) >= 2 && !light && !easy;
  const swapIn = () => { list = list.map((e, i) => { const x = EX[swaps[part + i]]; return x && allowed(p, x) && !list.includes(x) ? x : e; }); };
  if (focus === 'comeback') {
    fmt = 'comeback'; work = 20; ['squat', 'push', 'coref'].forEach((s, i) => { const g = GROUP[s], q = (p.sore || '').includes(g) ? 'coreb' : s; const e = pick(p, q, Math.max(1, Math.floor(L[GROUP[q]]) - 1), i, list.map(x => x.id), true); if (e) list.push(e); });
    swapIn(); for (let k = 0; k < 6; k++) put(k % 3, 30, 20, `Runde ${k < 3 ? 1 : 2} von 2`, { round: k < 3 ? 1 : 2 });
  } else if (focus === 'mob') {
    const all = SLOT.mob.filter(e => allowed(p, e)), n = o, m = shuffle(all, 'mob'), half = m.filter((_, i) => i % 2 === n % 2);
    list = shuffle(half.length >= 8 ? half : all, 'm' + date + part + mix).slice(0, 8).sort((a, b) => MOBORD.indexOf(a.id) - MOBORD.indexOf(b.id));
    fmt = 'mob'; work = 50; swapIn(); for (let i = 0; i < 8; i++) put(i, 60, 50, `Übung ${i + 1} von 8`, { round: 1 });
  } else if (focus === 'skill') {
    const k = skillFor(p, date), b = bests(days, date), st = Math.min(5, Math.max(0, stageOf(p, k, b) - (easy ? 1 : 0)));
    skill = { k, st }; fmt = 'skill'; list = [EX[PATHS[k].st[st][0]]];
    const h = PATHS[k].help.map(i => EX[i]).filter(e => e !== list[0] && allowed(p, e)); list.push(h.length ? at(h, week) : EX.bruecke);
    swapIn(); for (let i = 0; i < 8; i++) put(i % 2, 60, 40, `Runde ${(i >> 1) + 1} von 4`, { round: (i >> 1) + 1, log: 1 });
  } else if (focus === 'extra') {
    list = sur.list; fmt = sur.f; name = sur.name; work = base; swapIn(); lay(fmt, 0, true, base);
  } else if (long28) {
    list = coreList(p, days, date, focus, L, easy); ncore = 2; work = 45; fmt = 'lang';
    list = fill({ push: ['push', 'tri', 'raise', 'push'], pull: ['bi', 'rear', 'row', 'rear'], legs: ['calf', 'squat', 'lunge', 'calf'] }[focus], false);
    list = fill(['coref', 'side'], false); swapIn(); const n = list.length;
    for (let i = 0; i < 8; i++) put(i % 2, 90, 45, `Runde ${(i >> 1) + 1} von 4`, { round: (i >> 1) + 1, log: 1, core: 1 });
    for (let i = 0; i < 8; i++) put((2 + (i >> 2) * 2 + i % 2) % n, 75, 40, `Zusatz, Runde ${((i >> 1) & 1) + 1} von 2`, { round: ((i >> 1) & 1) + 1, log: 1 });
    for (let i = 0; i < 4; i++) put((6 + i % 2) % n, 45, 30, `Rumpf, Runde ${(i >> 1) + 1} von 2`, { round: (i >> 1) + 1, log: 1 });
  } else if (CORE[focus]) {
    list = coreList(p, days, date, focus, L, easy); ncore = 2; work = base;
    const slots = spin(WILD[focus], o); fmt = spin(brisk ? ['kette', 'tabata', 'duo', 'pyramide'] : ['kette', 'duo'], o + { push: 0, pull: 1, legs: 2 }[focus]);
    if (fmt === 'tabata' && focus === 'pull') fmt = 'pyramide';
    list = fill(fmt === 'duo' ? slots.slice(0, 2) : slots, fmt === 'tabata' || fmt === 'pyramide');
    if (list.length < 6) { fmt = 'duo'; list = list.slice(0, 4); }
    swapIn(); lay('duo', 0, false, base); main.forEach(x => { x.core = 1; }); lay(fmt, 2, false, base);
  } else {
    work = base; const v = WILD[focus]; fmt = spin(brisk ? ['tabata', 'kette', 'karten', 'zirkel', 'pyramide', 'paare'] : ['zirkel', 'kette', 'paare'], o);
    const quick = /tabata|pyramide|karten/.test(fmt), sl = spin(v, o), more = at(v, o + 1);
    list = fill(fmt === 'kette' ? [...sl, ...more] : fmt === 'karten' ? [...sl, ...more.slice(0, 2)] : sl, quick);
    if (list.length < { kette: 8, karten: 6 }[fmt]) { fmt = 'zirkel'; list = list.slice(0, 4); }
    swapIn(); lay(fmt, 0, true, base);
  }
  const mainG = focus === 'skill' ? PGROUP[skill.k] : focus, first = (...a) => a.map(i => EX[i]).find(e => allowed(p, e));
  // Aufwärmen passend zu den Gelenken, die gleich arbeiten.
  const prep = { push: [EX.armkreis, first('handgelenk', 'rotation')], pull: [EX.armkreis, EX.rotation], legs: [EX.sanftbruecke, first('tiefhocke', 'vierer')], core: [EX.katze, first('handgelenk', 'rotation')], comeback: [EX.armkreis, EX.katze] }[mainG] || [EX.armkreis, EX.katze];
  const long = care(p) || focus === 'comeback' || long28, warm = long ? [EX.sanftmarsch, ...prep] : [EX.sanftmarsch, prep[0]], down = allowed(p, EX.kind) ? EX.kind : EX.katze, seg = [];
  const cool = long28 ? [EX.brustauf, EX.vierer, down] : focus === 'comeback' || long ? [down] : [EX.brustauf, down];
  warm.forEach(e => seg.push({ k: 'warm', e, t: 30 }));
  main.forEach(({ i, t, w, ...x }) => { seg.push({ k: 'work', e: list[i], t: w, i, ...x }); seg.push({ k: 'rest', t: t - w }); });
  cool.forEach(e => seg.push({ k: 'cool', e, t: 30 }));
  const total = seg.reduce((a, x) => a + x.t, 0), secs = `${work} s Arbeit, ${60 - work} s Pause`, F = FMT[fmt];
  const txt = { comeback: '3 leichte Übungen, 2 Runden. Zählt doppelt für deine Serie.', mob: '8 ruhige Übungen, je 50 Sekunden', skill: '2 Übungen, 4 Runden, 40 s Arbeit und 20 s Pause', lang: 'Kern mit 4 Runden, 4 Zusatzübungen mit je 2 Runden, Rumpf zum Schluss. Längere Pausen, damit du schwerer arbeiten kannst.' }[fmt]
    || (ncore ? `Fester Kern: 2 Übungen, 2 Runden, ${secs}. Dann ${F[0]}: ${F[1]}.` : `${sur ? sur.txt + ' ' : F[0] + ': '}${F[1]}${/zirkel|kette|paare/.test(fmt) ? ', ' + secs : ''}.`);
  return { focus, skill, name: focus === 'mob' ? FOCUS.mob.name : focus === 'comeback' ? 'Comeback' : name, list, work, rest: 60 - work, sets: countSets(seg.map(x => ({ ...x, e: x.e?.id }))), long: long28, seg, week, light, easy, ncore, fmt, txt, surprise: !!sur, total, quick: /tabata|pyramide|karten|comeback/.test(fmt) };
}
// Reihenfolge der Beweglichkeit: erst stehen, dann knien, dann liegen.
const MOBORD = 'sanftmarsch nacken armkreis brustauf seitbeuge hueftkreis beinpendel aushang tiefhocke weltdehnung hueftbeuger hund handgelenk katze faden rotation kobra kind vorbeuge sanftbug sanftbruecke vierer knieran'.split(' ');
// Letzte eingetragene Sätze einer Übung vor einem Tag.
function lastSets(days, id, before) {
  for (const d of Object.keys(days).filter(d => d < before).sort().reverse()) for (const q of ['pm', 'am']) { const x = days[d][q], s = (x?.sets || []).filter(y => y.e === id && y.n > 0); if (x?.done && s.length) return { d, fb: x.fb, sets: s.map(y => ({ r: y.r, n: +y.n, kg: +y.kg || 0, m: +y.m || 0 })) }; }
  return null;
}
// Steigerung ohne schwerere Hantel: erst langsamer senken, dann zusätzlich unten halten, dann eine schwerere Variante.
const TEMPO = ['', '3 Sekunden senken', '3 Sekunden senken und 2 Sekunden halten'];
const PGOAL = {}; Object.values(PATHS).forEach(P => P.st.forEach(([id, n]) => { if (!HOLD.has(id)) PGOAL[id] = Math.max(PGOAL[id] || 0, n); }));
// Ab wie vielen Wiederholungen gilt eine Übung als zu leicht? Langsame Sätze passen seltener in die Zeit.
function topReps(p, id, m, work) {
  const max = perSide(EX[id]) ? work / 2 : work, t = Math.min(care(p) ? 15 : 12, Math.floor(max / [2.5, 4.5, 6.5][m]));
  return Math.max(3, m ? t : Math.max(t, PGOAL[id] || 0));
}
const mastered = (p, days, id, before) => { const l = lastSets(days, id, before); return !!l && l.fb !== 'hart' && l.sets.some(x => x.m === 2 && x.n >= topReps(p, id, 2, 40)); };
// Vorhandene Hanteln, aufsteigend. Kleine Muskeln und lange Hebel beginnen eine Größe leichter.
const dbs = p => Array.isArray(p.db) ? p.db.filter(x => x > 0).sort((a, b) => a - b) : [];
const startKg = (p, id) => { const w = dbs(p); return w.length ? w.at(/^(raise|rear)$/.test(EX[id].slot) || /^(kickback|trizepsueber|arnold|zottman)$/.test(id) || (EX[id].slot === 'press' && (+p.push || 1) < 2) ? -2 : -1) ?? w[0] : p.maxkg || 0; };
const kgText = k => String(k).replace('.', ',') + ' kg';
// Vorgabe für einen Satz: ein kleiner Schritt mehr als beim letzten Mal, nach „zu hart“ gleich viel, in leichten Phasen weniger.
function target(p, days, date, id, round, work, soft) {
  const e = EX[id], h = HOLD.has(id), l = lastSets(days, id, date), side = perSide(e) ? ' je Seite' : '', max = perSide(e) ? Math.floor(work / 2) : work;
  if (!l) return { m: 0, first: true, text: h ? `Heute: so lange sauber halten wie möglich, höchstens ${max} s${side}` : e.eq === 'R' ? `Heute: Rucksack so packen, dass du etwa 8 bis 12 schaffst${side && ',' + side}` : e.eq === 'D' && startKg(p, id) ? `Heute mit ${kgText(startKg(p, id))}: saubere Wiederholungen, hör ein bis zwei vor dem Limit auf${side && ',' + side}` : e.eq === 'D' ? `Heute: ein Gewicht wählen, mit dem du etwa 8 bis 12 schaffst${side && ',' + side}` : `Heute: saubere Wiederholungen, hör ein bis zwei vor dem Limit auf${side && ',' + side}` };
  const s = l.sets.find(x => x.r === round) || l.sets.at(-1), kg = s.kg, was = `Letztes Mal ${s.n}${h ? ' s' : ''}${kg ? ` mit ${String(kg).replace('.', ',')} kg` : ''}`;
  let n = s.n, m = s.m || 0, extra = '';
  const next = e.eq === 'D' ? dbs(p).find(x => x > kg) : 0, jump = kg && next && next / kg >= 1.4;
  // Vor einem großen Gewichtssprung sind fünf Wiederholungen mehr gefragt.
  const top = h ? 0 : topReps(p, id, m, work) + (jump && !m ? 5 : 0), begin = k => Math.max(3, Math.min(8, Math.ceil(topReps(p, id, k, work) * .7)));
  if (soft) { n = Math.max(1, Math.round(s.n * .8)); extra = ', bewusst leichter'; }
  else if (l.fb === 'hart') extra = ', erst sauber wiederholen';
  else if (h) { if (s.n >= max) { n = max; extra = ', ruhiger atmen'; } else n = Math.min(max, s.n + (s.n < 10 ? 1 : 2)); }
  else if (s.n >= top) {
    if (e.eq === 'R' && kg && kg < 25) { n = begin(0); return { n, kg, m: 0, up: true, alt: Math.min(2, m + 1), text: `${was}, heute ${n}${side} mit 1 bis 2 kg mehr im Rucksack` }; }
    if (e.eq === 'D' && kg && next) { n = jump ? 5 : begin(0); return { n, kg, m: 0, up: true, alt: m, text: `${was}, heute ${n}${side} mit ${kgText(next)}. Klappt das nicht sauber, bleib bei ${kgText(kg)}` }; }
    if (e.eq === 'D' && kg && !dbs(p).length && !(p.maxkg > 0 && kg >= p.maxkg)) { n = begin(0); return { n, kg, m: 0, up: true, alt: Math.min(2, m + 1), text: `${was}, heute ${n}${side} mit der nächstschwereren Hantel${p.maxkg > 0 ? '' : `. Hast du keine: gleiches Gewicht, ${TEMPO[Math.min(2, m + 1)]}`}` }; }
    if (m < 2) { m++; n = begin(m); return { n, kg, m, text: `${was}, heute ${n}${side}, dafür ${TEMPO[m]}` }; }
    extra = ', das Limit dieser Übung';
  } else n = s.n + 1;
  return { n, kg, m, text: `${was}, heute ${n}${h ? ' s' : ''}${side}${m ? ', ' + TEMPO[m] : ''}${extra}` };
}
// ---------- Wochenbilanz ----------
// Sätze je Muskelgruppe. Hauptmuskeln zählen ganz, mithelfende halb. Sätze unter 30 Sekunden zählen halb.
const MG = { brust: 'Brust', ruecken: 'Rücken', schulter: 'Schultern', bizeps: 'Bizeps', trizeps: 'Trizeps', quad: 'Oberschenkel', po: 'Po und Beinrückseite', wade: 'Waden', rumpf: 'Rumpf' };
const MGFOCUS = { brust: 'push', schulter: 'push', trizeps: 'push', ruecken: 'pull', bizeps: 'pull', quad: 'legs', po: 'legs', wade: 'legs' };
const MSLOT = { push: { brust: 1, trizeps: .5, schulter: .5 }, press: { schulter: 1, trizeps: .5 }, tri: { trizeps: 1 }, raise: { schulter: 1 }, pike: { schulter: 1, trizeps: .5 }, xpush: { schulter: 1, brust: .5 }, xhand: { schulter: 1 }, pull: { ruecken: 1, bizeps: .5 }, row: { ruecken: 1, bizeps: .5 }, bi: { bizeps: 1 }, rear: { ruecken: .5, schulter: .5 }, xlever: { ruecken: 1, rumpf: 1 }, squat: { quad: 1, po: .5 }, lunge: { quad: 1, po: .5 }, xpist: { quad: 1, po: .5 }, hinge: { po: 1 }, calf: { wade: 1 }, coref: { rumpf: 1 }, side: { rumpf: 1 }, coreb: { rumpf: 1 }, sit: { rumpf: 1 } };
const MEX = { bodendruck: MSLOT.push, druckpresse: MSLOT.push, engliege: { trizeps: 1, brust: .5 }, beinseit: { po: 1 }, eselkick: { po: 1 }, thruster: { quad: .5, schulter: .5 }, umsetzen: { po: .5 }, curldruck: { bizeps: 1, schulter: .5 }, renegade: { ruecken: 1, rumpf: .5, bizeps: .5 } };
const countSets = seg => { const o = {}; seg.forEach(x => { if (x.k === 'work' && x.e && EX[x.e].slot !== 'mob') o[x.e] = (o[x.e] || 0) + (x.t >= 30 ? 1 : .5); }); return o; };
// Was wurde in einer erledigten Einheit gearbeitet? Ältere Einträge ohne Zählung werden mit zwei Runden geschätzt.
const doneSets = x => !x?.done || x.focus === 'mob' ? {} : x.work || Object.fromEntries((x.ex || []).filter(i => EX[i] && EX[i].slot !== 'mob').map(i => [i, x.focus === 'skill' ? 4 : 2]));
function balance(p, days, mon, today) {
  const done = {}, plan = {}, sum = (o, sets) => Object.entries(sets).forEach(([id, n]) => { if (EX[id]) Object.entries(MEX[id] || MSLOT[EX[id].slot] || {}).forEach(([g, w]) => { o[g] = (o[g] || 0) + n * w; }); });
  let cardio = 0, stepDays = 0;
  for (let i = 0; i < 7; i++) {
    const d = add(mon, i), x = days[d] || {};
    if (d <= today) { cardio += (+x.bikeMin || 0) + (+x.walkMin || 0); if (+x.steps >= p.steps) stepDays++; }
    for (const q of ['am', 'pm']) {
      if (x[q]?.done) { sum(done, doneSets(x[q])); if (/^(cardio|extra)$/.test(x[q].focus)) cardio += 10; }
      else if (d >= today) sum(plan, session(p, days, d, q, { plan: d > today }).sets);
    }
  }
  return { rows: Object.keys(MG).map(g => ({ g, name: MG[g], done: done[g] || 0, plan: plan[g] || 0 })), cardio, stepDays };
}
// Höchstens zwei lange Einheiten je Woche, nie in der leichten Woche oder am Comeback-Tag.
const longDone = (days, date) => { const m = add(date, -wd(date)); let n = 0; for (let i = 0; i < 7; i++) { const d = add(m, i); if (d !== date && days[d] && (days[d].am?.long || (days[d].long?.am && !days[d].am))) n++; } return n; };
const longOk = (p, days, date) => !days[date]?.easy && programWeek(p, date) % 4 !== 0 && !comeback(since(p, days, date), date) && !!CORE[focusOf(eff(p, days[date]), date, 'am')] && longDone(days, date) < 2;
// Klimmzug-Fahrplan: nächster Schritt und eine Schätzung aus den eigenen Werten.
function roadmap(p, days, k, date) {
  const b = bests(days), s = stageOf(p, k, b); if (s > 5) return { done: true, s };
  const [id, goal] = PATHS[k].st[s], by = b[id]?.by || {}, D = Object.keys(by).sort().filter(d => diff(d, date) <= 56), best = b[id]?.n || 0, hit = hits(b, [id, goal]), out = { s, id, goal, best, hit, days: D.length };
  if (best >= goal) return { ...out, state: 'confirm' };
  if (D.length < 3 || diff(D[0], D.at(-1)) < 14) return { ...out, state: 'data' };
  const X = D.map(d => diff(D[0], d) / 7), Y = D.map(d => by[d]), mx = X.reduce((a, x) => a + x, 0) / X.length, my = Y.reduce((a, x) => a + x, 0) / Y.length;
  const m = X.reduce((a, x, i) => a + (x - mx) * (Y[i] - my), 0) / X.reduce((a, x) => a + (x - mx) ** 2, 0);
  if (!(m > .05)) return { ...out, state: 'flat' };
  const now = Math.min(best, my + m * (X.at(-1) - mx)), w = Math.max(1, (goal - now) / m);
  return w > 26 ? { ...out, state: 'far', rate: m } : { ...out, state: 'est', rate: m, from: Math.max(1, Math.ceil(w)), to: Math.ceil(w * 1.6) + 1 };
}
function nextSwap(p, days, date, part, i) {
  const s = session(p, days, date, part); p = eff(p, days[date]); const cur = s.list[i], ids = s.list.map(e => e.id);
  const m = cur.slot === 'mob', pool = m ? SLOT.mob : Object.values(EX).filter(e => GROUP[e.slot] === GROUP[cur.slot]);
  const lv = m ? 0 : Math.floor(levels(p, days, date)[GROUP[cur.slot]]) - (s.focus === 'comeback' ? 1 : 0);
  const c = pool.filter(e => allowed(p, e) && e.lvl <= lv + 1 && (!s.quick || e.id === cur.id || !perSide(e)) && (e.id === cur.id || !ids.includes(e.id)));
  return c[(c.findIndex(e => e.id === cur.id) + 1) % c.length] || cur;
}
const trained = d => !!(d && ((d.am && d.am.done) || (d.pm && d.pm.done)));
// Serie: zählt Trainingstage. Ein freier Tag ist erlaubt, eine längere Pause überbrückt der Comeback-Tag und zählt doppelt.
const isBack = d => !!(d?.am?.cb || d?.pm?.cb);
function streak(days, today) {
  const T = Object.keys(days).filter(d => d <= today && trained(days[d])).sort().reverse(); let n = 0;
  if (!T.length) return 0;
  for (let i = 0; i < T.length; i++) { n += isBack(days[T[i]]) ? 2 : 1; if (T[i + 1] && diff(T[i + 1], T[i]) > 2 && !isBack(days[T[i]])) break; }
  return n;
}
const waiting = (days, today) => comeback(days, today) && !trained(days[today]);
if (typeof module !== 'undefined') module.exports = { isBack, since, diff, trained, startKg, dbs, weak, options, balance, longOk, longDone, topReps, mastered, doneSets, MG, coreList, lastSets, target, roadmap, comeback, waiting, better, surpriseFor, perSide, SURPRISE, CORE, eff, care, skillFor, PGROUP, PATHS, HOLD, MUSC, bests, stageOf, skillsOf, FOCUS, GROUP, EX, SLOT, WEEK, session, levels, nextSwap, streak, add, allowed, iso, programWeek, wd };
