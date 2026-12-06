# Twinverse · Combattimento arcade a scorrimento

## Due regie distinte
- **Scontri di gruppo, indoor e outdoor:** movimento su due assi sul pavimento. La camera non orbita e avanza lungo X; l'obiettivo procede verso destra. Nel Caffè Aurora conserva altezza, inclinazione e campo visivo dell'inquadratura iniziale della Demo 6. Il quartiere top-down non diventa un'arena.
- **Demo 6 e boss:** mantengono la loro inquadratura da duello e le regole del duello. Non ereditano automaticamente lo scorrimento.
- **Aurora:** ingresso a sinistra; bancone di traverso all’estrema destra, rivolto verso il giocatore in arrivo. La parete di fondo resta scenografica. Quando appare la cassa la camera si ferma e la lascia sul lato destro; dopo il caffè segue il ritorno a sinistra. Gli incontri iniziano sporadici e crescono fino alla calca: alcuni clienti saltano o si scontrano tra loro. Non occorre abbatterli tutti. Tavoli e personale non sono bersagli.

## Comportamento giocabile
- A = pugno rapido; B = calcio più ampio; A+B = presa singola comica. L'intenzione viene letta prima di attivare i due pulsanti singoli. La portata non è un cerchio: contano direzione del personaggio, distanza e allineamento sul pavimento.
- Le comparse attive possono avvicinarsi davanti o da dietro. Gli spintoni sono annunciati da un segno a terra, hanno una breve ripresa e lasciano tempo per cambiare corsia. Un calcio può aprire spazio davanti a più comparse, con reazioni distinte e senza conseguenze grafiche.
- L'obiettivo è sempre leggibile. Alla cassa A cambia funzione per ordinare e ritirare; allontanarsi dopo l'ordine non riattiva le istruzioni della coda.
- Sei sagome umane originali: giacca e cravatta, tailleur, cappellino e zaino, codini e borsetta, casual con berretto al contrario, tuta sportiva. Le varianti cambiano colori, accessori e statura, senza cambiare la scala del mondo.

## Predisposizione co-op 2P contro CPU (non attiva)
- La logica di Aurora accetta più attori identificati per ID e tiene recupero, serie di colpi e immunità temporanea separati. I clienti possono prendere di mira ciascun giocatore; i colpi dei giocatori non si applicano ai compagni.
- Per attivare 2P servono ancora un secondo input indipendente, due avatar/HUD, regole di partecipazione e transizione, una camera condivisa che inquadri entrambi e test su controller separati. Nei corridoi, limitare l'anticipo del primo sul secondo invece di usare uno schermo diviso. Questa è una scelta di Twinverse, non una deduzione sul codice del gioco Capcom.

## Riferimenti studiati
- [Cadillacs and Dinosaurs, AL82, corridoio e cortile](https://youtu.be/6URmVK9knUQ?t=160): sfondo che scorre in orizzontale, cambi di profondità e nemici visibili da due lati.
- [Cadillacs and Dinosaurs, completamento cooperativo, ingresso](https://youtu.be/1XU83QQzyYI?t=100) e [passaggio indoor](https://youtu.be/1XU83QQzyYI?t=200): schermo condiviso, due indicatori e gestione indipendente dello spazio da parte dei due giocatori.
- [Manuale Capcom della scheda arcade](https://manualzz.com/doc/12397237/capcom-cadillacs-and-dinosaurs-arcade-game-board-manual): direzioni di movimento e ingressi indipendenti per giocatore.
- Campione: sette registrazioni distinte per 5 h 49 min complessive, con più di 300 fotogrammi confrontati a intervalli, incluse sequenze ravvicinate e partite 2P. Non è una visione continua. Altri riferimenti: [Mustapha solo](https://youtu.be/iH_0A8JdVxk), [3P](https://youtu.be/FGWX18zegpc), [co-op 2P](https://youtu.be/GcujhZPpFC4), [partita completa](https://youtu.be/cDD0GSx5oZE), [altra partita completa](https://youtu.be/LcPw2lIW0hA).

## Atlanti Aurora
Sei personaggi umani originali, con varianti di abiti e stature applicate nella scena. Le cel base usano 192 × 240 pixel, sei righe nell’ordine giacca, tailleur, cappellino e zaino, codini, berretto al contrario e tuta. Le colonne 0–7 sono viste indoor; 8–15 sono top-down, con angoli orientati dal disegno di ciascun personaggio visto in verticale. Il piede indoor è a (96,222), il centro top-down a (96,120). Le pose di combattimento disegnate sono per la vista a tre quarti laterale; nelle altre direzioni si riusa la sagoma corrispondente. L’atlante top-down è disponibile per scene successive, non cambia la regia del Caffè Aurora.

## Animazioni e calca (R25)
I clienti seduti usano cel disegnate con bacino e ginocchia piegate, non la sagoma in piedi ridotta. La camminata si aggiorna in base alla distanza percorsa: appoggio A, passaggio, appoggio B. Le viste frontali e posteriori tengono la sagoma orientata al giocatore e muovono separatamente gli appoggi. Un cliente colpito attraversa caduta, posa a terra e rialzata; alcuni tornano verso chi li ha colpiti.

La pressione aumenta a fasce, da una fino a quattro possibili preparazioni di attacco in contemporanea. La densità maggiore è davanti alla cassa. Ordinare non svuota la sala: il ritiro avvia la fuga dei clienti, anche di quelli ai tavoli, verso la porta a sinistra. Il boato all’esterno resta un evento separato.

## Continuità visiva (R26)
I pedoni e gli altri sprite dall’alto che appartengono alla strada seguono la visibilità del quartiere: non devono apparire nella sala. I sei personaggi hanno 36 nuovi fotogrammi frontali e posteriori per la camminata, oltre alle pose laterali e d’azione già esistenti. La cadenza segue la distanza e mantiene il passo nelle micro-interruzioni, senza cambiare orientamento a ogni piccolo movimento. Tavoli e sedie usano superfici dipinte in pixel art su forme tridimensionali. La seduta è arretrata per lasciare liberi ginocchia e piedi; telecamera, cassa, collisioni e ritmo dello scontro restano quelli del rilascio precedente.

## Comandi di guida e uscita (R27)
Nella strada in vista dall’alto, **A / Spazio** accelera, **B / X** spara un impulso arcade, **← / →** sterzano e **↓** frena. Tenere premuto il freno non innesta mai la retro: al termine della frenata rilascia **↓**, poi premilo di nuovo. La retromarcia è più rapida. **↑ / E** fa scendere Ignazio quando è fermo o al parcheggio. Le frecce continuano a muovere il personaggio a piedi. L’ambulanza pianifica prima un tragitto in avanti e riserva la retro alle manovre brevi.

Sulla via d’uscita dall’Aurora la camera conserva la stessa altezza e inclinazione ma inquadra l’intera porta, spostandosi a sinistra prima del punto in cui si attiva l’interazione. Il bancone a destra e l’inquadratura d’ingresso restano gli stessi.

## Comandi a piedi nel quartiere (R29)
La croce muove Ignazio. **A / E / Spazio** dà precedenza alle interazioni valide (auto e porte); fuori da un’interazione usa il pugno, o lo sparo in una scena con arma equipaggiata. In questo primo quartiere Ignazio parte disarmato. **B / X** provoca a voce un passante vicino; Audio/Pausa e P/Esc restano disponibili. Nessun pedone attacca prima di essere provocato o colpito. Al primo stimolo di un incontro, il 30% contrattacca con preavviso e il 70% scappa. Spostarsi fuori portata evita il contrattacco. La regola della strada non cambia Aurora, la guida o le reazioni dei conducenti alle auto sottratte.

## Tasti funzione (R30)
I tasti fisici **SELECT** e **START** sono al centro della console. SELECT apre la mappatura del contesto corrente; START apre il foglio A4 con il salvataggio e le ultime battute effettivamente pronunciate dai personaggi. Il menu mette in pausa senza spostare la console. Il singolo salvataggio locale conserva scena, posizione, salute, vite, avanzamento della colazione, condizioni dei veicoli del giocatore e cronologia dei dialoghi. Le azioni momentanee, come un inseguimento o uno scontro in corso, non ripartono. La scrittura di sfondo riprende un passaggio dettato per il risveglio, senza anticipazioni narrative.

Il carattere temporaneo del foglio è **Lekton**, basato sul tipo Olivetti *Notizia* e distribuito con SIL OFL 1.1; vedere `lekton-license.txt`. Non è il carattere Pica/Elite originale specifico della Lettera 22.

## Dopo il Caffè Aurora (R31)
Il boato apre un secondo tratto top-down, nel medesimo quartiere. La destinazione indicata dalla Bibbia dopo la caffetteria è l’ufficio: si arriva in Via Volta 8. La Beta si ferma all’ingresso, prima della scena indoor P01.07. Le macerie costringono a scegliere un varco, ma nessun avversario è obbligatorio per avanzare. Il danno al quartiere non identifica la causa e non anticipa aggressori o rivelazioni delle scene più avanti. Controlli, traffico, collisioni, auto interagibili e soccorsi sono gli stessi della prima strada; salute, vite e salvataggio non si azzerano nella transizione. Ignazio è ancora disarmato.

La seconda strada ha dieci passanti. Otto hanno profilo aggressivo; due fuggono. Gli aggressivi possono iniziare un confronto senza essere provocati, entro raggio e con preavviso; al massimo due si impegnano in contemporanea. Il primo quartiere conserva passanti passivi, attivi soltanto in risposta a un’azione di Ignazio, con la precedente probabilità del 30%.

## L’ufficio (R33 / variante P01.07 confermata in chiamata)
Dalla porta di Via Volta si passa all’ufficio con la camera indoor della Demo 6, senza combattimento. La croce muove, A interagisce e B mette in pausa o chiude un dettaglio. Apri la posta ordinaria, poi usa il computer. Poco dopo, un solo fulmine violetto e il colpo di tuono interrompono il lavoro; le comparse corrono fuori e l’uscita diventa la destinazione. Ignazio lascia l’ufficio e torna a casa in un breve raccordo, senza un salto alla sera. In questa versione non c’è telefonata che interrompe o dilata il passaggio. Non anticipare l’e-mail anonima di P03.04 né mostrare quale sia la causa. Salute, vite e progressione del foglio START si conservano; un salvataggio fatto dopo il fulmine non ripete l’evento.

## Office reading and Via Volta (R34)
Il PC ora si usa da seduti: A legge la posta e il fulmine avviene mantenendo la lettura aperta. Alzarsi abilita l’evacuazione visibile. Fuori torna il controllo top-down; verso destra parte il dialogo dei due teppisti, poi la camera di Aurora scorre lungo la stessa Via Volta. A pugno, B calcio, A+B presa, due nemici da battere. Non è co-op attivo e non è un duello da boss. Eliminati i due ostacoli, torna la visuale dall’alto e il GO indica casa; A entra solo alla porta. Nessuna rivelazione su chi siano o perché cerchino Ignazio. I normali pedoni top-down hanno salute e KO visibili, persistenti e separati dall’ambulanza. Il confronto non modifica le percentuali delle due strade già approvate.
