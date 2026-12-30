# Changelog

Formato: [Keep a Changelog](https://keepachangelog.com/it/1.1.0/). Versioni: [SemVer](https://semver.org/lang/it/).

## [1.0.3] - 2026-12-30

### Corretto
- Stesso file aperto in due finestre o su due computer: chi salva per secondo non cancella più le modifiche dell'altro. L'app se ne accorge, chiede quale versione tenere e scarica una copia dell'altra. Se da una parte non ci sono modifiche, carica da sola la versione più recente.
- File incompleto o rovinato: niente più schermo bianco. L'app completa ciò che può, elenca che cosa ricontrollare e permette di scaricare l'originale; se il file non è utilizzabile lo dice e non lo modifica.
- Se una scheda non si può mostrare compare una spiegazione, con il pulsante per scaricare i dati.
- I testi letti dal file (nomi dei servizi, competenze, codici dei turni) non vengono mai interpretati come HTML.

## [1.0.2] - 2026-12-28

### Aggiunto
- Pulsante **Installa l'app** nella prima schermata del sito e video di installazione.
- **Guida** con immagini dentro l'app (pulsante **? Guida**), leggibile anche senza rete, con il percorso per preparare il primo mese.
- Nome del file aperto, sempre visibile in alto.
- Pulsante **Feedback**: apre nel browser un breve modulo Google che si compila e si invia a mano. L'app compila solo versione, browser e scheda aperta; non invia dati del reparto.

### Cambiato
- Postazioni del giorno: nuova vista **Schema**, a schermo e in stampa, con una barra per persona nel colore del turno, chi si dà il cambio sulla stessa riga, la postazione e il cognome. Sostituisce la stampa a barre orarie. Tabellone ed Elenco restano.
- Un clic su una barra dello schema cambia la postazione e aggiunge i lavori assegnati del giorno (es. «8-10 farmacia»).
- Impostazioni: le postazioni si possono riordinare; l'ordine è quello delle righe dello schema.
- Un turno che finisce entro due ore dal cambio di postazione tiene la stessa postazione fino alla fine.

### Corretto
- Tolti dai testi i riferimenti al pronto soccorso che comparivano in ogni reparto (es. «Presenze PS del giorno»).
- Servizi: nei reparti senza postazioni, «Chi è dove» mostra di nuovo chi è in turno.

## [1.0.1] - 2026-12-25

### Aggiunto
- Assenze ed esigenze: filtri per persona, tipo, periodo e stato; ordinamento con un clic sull'intestazione.
- Copertura: cella gialla quando ci sono più persone del necessario (Mese e Servizi).
- Tipo di assenza «Congedo di paternità» (PAT), presente anche in Anno ed equità.

### Corretto
- Mese: dopo una modifica la tabella resta nella posizione in cui era.
- Mese, colonna Fest: tra i giorni «a casa» contano anche ferie e altre assenze, quindi a mese completo il totale è uguale per tutti.

## [1.0.0] - 2026-12-25

Prima versione pubblica, derivata dalla versione desktop usata in prova in un pronto soccorso (novembre-dicembre 2026).

### Aggiunto
- App installabile (PWA) su https://turni.datathread.org, funziona senza rete.
- Versione visibile nell'intestazione e salvata nel file (`appVersione`).
- Avviso «È disponibile una nuova versione» con **Aggiorna ora** (salva prima nel file) o aggiornamento alla prossima apertura.
- Un file salvato da una versione più nuova dell'app non viene aperto (protezione contro la perdita di dati).

### Cambiato
- Nome dell'app: «Piano Turni».
- Nessun santo patrono predefinito: si imposta in Impostazioni → Festivi.
