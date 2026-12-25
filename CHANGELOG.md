# Changelog

Formato: [Keep a Changelog](https://keepachangelog.com/it/1.1.0/). Versioni: [SemVer](https://semver.org/lang/it/).

## [Non pubblicata]

### Aggiunto
- Nome del file aperto, sempre visibile in alto.
- Pulsante **Feedback**: prepara un'email che si rilegge e si spedisce dal proprio programma di posta. L'app continua a non inviare dati.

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
