STRATA M+ — anteprima statica offline
Estrarre tutto lo ZIP, aprire index.html nel browser. Nessun server o Internet richiesto.
Le immagini sono ritagli illustrativi del mockup approvato, non fotografie ufficiali. Schede tecniche e documenti da completare.
Per pubblicare, caricare tutti i file mantenendo la struttura.

Modulo contatti (contatti.html), inviato tramite il servizio Web3Forms (web3forms.com):
- Funziona su qualsiasi sito statico (anche GitHub Pages), serve solo la connessione Internet.
- Per attivarlo: su https://web3forms.com/#start inserire l'indirizzo che deve ricevere i messaggi
  (ora informatica@regamarmi.com, provvisorio); la "access key" arriva via email.
  Incollarla in contatti.html, nel campo <input type="hidden" name="access_key" value="...">.
- Per cambiare destinatario si genera una nuova access key con il nuovo indirizzo.
- La chiave è pubblica per design: Web3Forms invia solo all'indirizzo collegato alla chiave.
- privacy.html è l'informativa del modulo contatti (bozza): da far verificare a chi segue
  la privacy aziendale prima della pubblicazione definitiva.

Font e librerie inclusi localmente (nessuna richiesta esterna):
- fonts/  Montserrat (titoli) e Jost (testi), licenza SIL Open Font License (vedi OFL-*.txt)
- vendor/ anime.js v5.0.1, licenza MIT (vedi anime-LICENSE.md)
Le animazioni si disattivano automaticamente se il sistema richiede "riduci movimento".
