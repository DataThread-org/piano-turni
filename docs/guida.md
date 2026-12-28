# Piano Turni: guida per la caposala

## Primo avvio

1. Apri Piano Turni con **Edge** o **Chrome**, meglio come app installata (vedi il [README](../README.md#installazione)).
2. L'app parte vuota e chiede:
   - **Apri il file dei turni…**: scegli il file `.json` del reparto. Da quel momento è il file di lavoro e l'app lo riapre da sola.
   - **Crea un reparto nuovo**: si parte da impostazioni generiche (un servizio con mattino, pomeriggio e notte; nessuna competenza né postazione; regole di legge e festivi nazionali) e si sceglie dove salvare il file.
3. Tutte le impostazioni del reparto stanno nel file, non nell'app: servizi, turni, fabbisogno, competenze, postazioni, controlli, assenze e festivi. Il santo patrono si imposta in Impostazioni → Festivi.

## Personalizzazione (Impostazioni)

- **Competenze:** si aggiungono, si rinominano (il nome cambia anche nelle persone, nei servizi e nelle postazioni), si scrive il requisito e si eliminano (si tolgono anche da persone, servizi e postazioni).
- **Foglio del mese (Excel e Stampa):** "Esporta Excel" scarica un vero .xlsx con l'aspetto del foglio della caposala: intestazione e mese, ore dovute per percentuale, giorni con iniziali, colonne di sabato/domenica/festivi in grassetto e colorate, primi giorni del mese dopo, conteggi per persona con formule COUNTIF, firme, legenda, colori e righe di conteggio per giorno; i colori sono gli stessi della griglia dell'app (turni, assenze, voci, esigenze, colonne festive), niente colori fissi; riquadri bloccati e stampa A4 orizzontale. "Stampa" stampa solo intestazione, nomi, % e i giorni dal primo all'ultimo del mese (senza conteggi, ore, legenda e firme). Tutti e due chiedono se "per il reparto" o "completo". Intestazione e firme si scrivono in Impostazioni → Struttura.
- **Postazioni del giorno (facoltative):** si attivano in Impostazioni, con nome della scheda (es. "Sale del giorno", "Settori"), servizio a cui si applicano, divisione dei turni lunghi in due metà con l'ora del cambio, e l'elenco delle postazioni con competenze e numero di persone. Spente, la scheda e i relativi avvisi spariscono. Un reparto nuovo parte con le postazioni spente.
- **Colori e voci della griglia:** le voci che si aggiungono al turno o al riposo (reperibilità, disponibilità, notte RX, corso…) non sono fisse. Si aggiungono con "+ Voce" (nome e sigla), si rinominano, si colorano (la cella prende quel colore) e si eliminano. Un reparto nuovo parte senza voci. Si contano per persona in Anno ed equità. Restano a parte i colori dei giorni con un'esigenza e delle colonne festive.
- **Turni in altri reparti (a richiesta):** reparti a cui il personale dà turni su richiesta (per esempio osservazione breve o pediatria). Si aggiungono con "+ Reparto" (con un turno di giorno e uno di notte da adattare) e si eliminano. Per ognuno si impostano turni, colore, competenza richiesta e quota abituale al mese; la quota del singolo mese si cambia nella barra del Mese. Gli stessi reparti compaiono nelle rotazioni del mese (Servizi) e nei mesi fatti in Anno ed equità.
- **Controlli:** quelli standard si attivano o disattivano, si cambia la gravità e si possono eliminare (si ripristinano con un pulsante). Con **+ Controllo** se ne aggiungono di propri, di quattro tipi:
  - massimo N turni di fila (per esempio notti);
  - massimo N turni nel mese per persona;
  - turno vietato il giorno dopo (per esempio M dopo P);
  - almeno N persone con una competenza in certi turni ogni giorno.
  
  Quelli "da correggere" sui turni di una persona li rispetta anche il generatore.

## Leggere il mese

- **Copertura per servizio:** rosso = mancano persone, giallo = ce ne sono più del necessario. Il necessario è il fabbisogno scritto in Impostazioni.
- **Fest:** per esempio `3(4)` = 3 domeniche o festivi lavorati e 4 a casa (riposo, smonto, ferie o altra assenza). A mese completo la somma è uguale per tutti; cambia quanti ne lavora ciascuno.

## Postazioni del giorno

- **Schema:** una barra per persona nel colore del turno, dalle 7 alle 8 del giorno dopo. Chi dà il cambio sta sulla stessa riga di chi smonta. Un clic sulla barra cambia la postazione o aggiunge i lavori assegnati, che compaiono a sinistra. Si stampa una pagina per giorno.
- **Tabellone:** una riga per postazione; i nomi si spostano trascinandoli.
- L'ordine delle postazioni e l'ora del cambio si impostano in Impostazioni → Postazioni del giorno.

## Assenze ed esigenze

I due elenchi si filtrano per persona, tipo, periodo e stato. Un clic sull'intestazione di una colonna ordina l'elenco, un secondo clic inverte l'ordine.

## Salvataggio

| Cosa | Come funziona |
|---|---|
| File dei turni (.json) | L'app riscrive il file 1,5 secondi dopo ogni modifica. In alto compare «Salvato alle hh:mm». |
| Alla riapertura | Con l'app installata non chiede niente. Aperta con doppio clic dallo zip, chiede di confermare l'accesso al file a ogni apertura. |
| Copie giornaliere | Una al giorno, nella cartella delle copie scelta: `<nome del file>_AAAA-MM-GG.json`. Restano gli ultimi 60 giorni e poi una copia al mese. |
| Copia nel browser | Resta come riserva. Se il file non è raggiungibile (disco di rete non disponibile, permesso scaduto) il pulsante 💾 diventa rosso o giallo e non si perde niente. |
| Ripartire da zero | 💾 → **Cancella i dati da questo browser**: toglie la copia nel browser e il file ricordato; i file `.json` sul computer restano. |
| Firefox o altri browser | Niente salvataggio automatico su file: si usa 💾 → **Scarica una copia** / **Carica una copia**. |

Con circa 50 persone il file cresce di circa 1 MB all'anno.

Il nome del file aperto è sempre scritto in alto, accanto al reparto. Con un clic si apre la finestra 💾.

## Inviare un feedback

**✉ Feedback** apre nel browser un breve modulo Google: lo compili e lo invii tu, senza account. L'app compila da sola solo la versione, il browser e la schermata aperta. Non scrivere nomi di colleghi o dati sulla salute. Se il modulo non si apre, scrivi a info@datathread.org.

## Aggiornamenti

Quando esce una versione nuova compare «È disponibile una nuova versione di Piano Turni». **Aggiorna ora** salva nel file e ricarica l'app; **Più tardi** la lascia per la prossima apertura. La versione in uso è scritta accanto al nome, in alto a sinistra.

## Privacy

Il file contiene malattie, L.104 e maternità. Tienilo in una cartella aziendale protetta, non su una chiavetta o su un cloud personale, e informa l'IT o il DPO dell'azienda. L'Excel «per il reparto» mostra le ferie come F e tutte le altre assenze con un codice generico; quello «completo» è riservato.
