# Twinverse · Combattimento arcade a scorrimento

## Due regie distinte
- **Scontri di gruppo, indoor e outdoor:** movimento su due assi sul pavimento. La camera non orbita e avanza lungo X; l'obiettivo procede verso destra. Nel Caffè Aurora conserva altezza, inclinazione e campo visivo dell'inquadratura iniziale della Demo 6. Il quartiere top-down non diventa un'arena.
- **Demo 6 e boss:** mantengono la loro inquadratura da duello e le regole del duello. Non ereditano automaticamente lo scorrimento.
- **Aurora:** ingresso a sinistra, bancone a destra, uscita di nuovo a sinistra dopo la colazione. Non occorre abbattere tutte le comparse. Tavoli e personale danno vita alla sala senza diventare bersagli.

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
