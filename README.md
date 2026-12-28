# Piano Turni

App per la caposala che prepara il piano turni del reparto: generatore della bozza, controlli (riposi, notti, ore, competenze), postazioni del giorno, equità nell'anno ed export Excel per il reparto.

**I dati restano sul computer.** L'app salva tutto in un file `.json` scelto dalla caposala, con salvataggio automatico e una copia al giorno in una cartella a scelta. Non c'è un server, non ci sono account e l'app non invia dati né statistiche d'uso.

> *English:* Piano Turni is a free, open-source (EUPL-1.2) staff-rostering app for ward nurse managers. It runs entirely in the browser as an installable PWA; all data stays in a local `.json` file. Interface currently in Italian.

## Installazione

**Video (1 minuto, senza audio):** https://turni.datathread.org/video/installare_piano_turni.mp4

[![Video: come installare Piano Turni](app/video/copertina.webp)](https://turni.datathread.org/video/installare_piano_turni.mp4)

1. Apri **https://turni.datathread.org** con **Microsoft Edge** o **Google Chrome**. Gli altri browser non possono salvare da soli su file.
2. Premi **Installa** nella barra degli indirizzi, oppure il pulsante **Installa l'app** nella pagina, e conferma.
3. Da quel momento apri Piano Turni dal menu Start o dall'icona sul desktop. Funziona anche senza rete.
4. Al primo avvio scegli **Apri il file dei turni** oppure **Crea un reparto nuovo**. L'app ricorda il file: le volte successive si riapre da sola.

**Aggiornamenti:** quando esce una versione nuova, l'app la scarica in background e mostra *«È disponibile una nuova versione»*. Si applica con **Aggiorna ora** (prima salva nel file) oppure da sola alla prossima apertura. Un file salvato da una versione più nuova non si apre con un'app più vecchia, così non si perdono dati.

**Se l'installazione è bloccata dal PC aziendale:** dalla pagina [Releases](https://github.com/DataThread-org/piano-turni/releases) scarica `piano-turni-<versione>.zip`, estrailo in una cartella fissa (es. `Documenti\Turni`) e apri `index.html` con doppio clic. Funziona allo stesso modo, ma il browser chiede di confermare l'accesso al file a ogni apertura.

**Guida per la caposala, con immagini:** https://turni.datathread.org/guida.html (anche nell'app, pulsante **? Guida**).

## Privacy

Il file del reparto contiene dati sulla salute del personale (malattie, L.104, maternità). Tienilo in una cartella aziendale protetta (OneDrive aziendale o cartella di rete), non su una chiavetta o su un cloud personale, e informa l'IT o il DPO dell'azienda che usi lo strumento. L'app non trasmette questi dati: dalla rete arriva solo la pagina dell'app, che non contiene dati.

## Sviluppo

```bash
npm install
npm test          # prove automatiche (jsdom)
npm run serve     # app su http://localhost:8080
```

- `app/`: l'app pubblicata (un solo `index.html` senza dipendenze, `manifest.webmanifest`, `sw.js`, icone).
- `test/`: prove automatiche con i dati di prova in `test/demo.json` (nomi di fantasia).
- La versione è scritta in tre posti: `package.json`, `APP_VERSION` in `app/index.html` e `VERSION` in `app/sw.js`. Il test `test/versione.mjs` controlla che coincidano.
- `FILE_FORMAT` in `app/index.html` si alza solo quando un file nuovo non sarebbe letto correttamente da un'app più vecchia. In quel caso serve una migrazione nel codice.

**Rilasci:** a ogni release pubblicata su GitHub (anche pre-release) il workflow esegue i test, pubblica `app/` su GitHub Pages e allega lo zip alla release. Numeri di versione [SemVer](https://semver.org/lang/it/); le modifiche sono descritte in [CHANGELOG.md](CHANGELOG.md).

**Contributi:** segnalazioni e proposte si inviano con il pulsante **✉ Feedback** dell'app o nelle [Issues](https://github.com/DataThread-org/piano-turni/issues) (pubbliche: niente nomi né dati del reparto). Per ora non accettiamo pull request di codice da esterni.

## Licenza

© 2026 DataThread. Distribuito con licenza [EUPL-1.2](LICENSE). Chi modifica e distribuisce l'app, o la offre come servizio online, deve pubblicare il codice con la stessa licenza (o con una compatibile). «Piano Turni» e il logo non sono coperti dalla licenza.
