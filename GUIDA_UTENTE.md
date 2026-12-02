# MIRA by Bisp&d — Guida Operativa all'Uso al Banco

> **Manuale Operativo per i Consulenti del Punto Vendita di Piombino**  
> *“Il passato è passato. Insieme gestiamo il futuro!”*

---

## 🧭 Introduzione e Filosofia Bisp&d
La piattaforma **MIRA** non è un semplice calcolatore numerico: è uno strumento di tutela del consumatore, ideato per fare chiarezza nel mercato libero dell'energia elettrica.

Il compito del consulente Bisp&d **non è promettere risparmi miracolosi basati sui prezzi dell'anno scorso**, ma analizzare i consumi reali dell'utente e individuare con trasparenza la migliore offerta contrattuale per il futuro.

---

## 🔍 Guida alla Lettura della Bolletta

Quando il cliente si presenta al banco con la bolletta della luce, individua questi **4 dati fondamentali**:

### 1. Fornitore Attuale del Cliente
- **Dove trovarlo:** In prima pagina, in alto a sinistra o nell'intestazione della fattura.
- **Perché serve:** MIRA esclude automaticamente le offerte del fornitore attuale, poiché un cliente non può sottoscrivere un'offerta "nuova attivazione / switch" con il gestore con cui ha già il contratto attivo.

### 2. Potenza Impegnata (kW)
- **Dove trovarlo:** Nel box "Dati Fornitura" (solitamente a pagina 1 o 2).
- **Valori tipici:**
  - `3 kW`: Appartamenti standard, famiglie di 2-4 persone.
  - `4,5 kW` o `6 kW`: Abitazioni con piano a induzione, pompa di calore o climatizzazione estesa.
- **Impatto sul calcolo:** Determina la **Quota Potenza ARERA** (circa 23,52 €/kW/anno), che viene addebitata in misura fissa mensile.

### 3. Consumo Annuo in kWh
- **Dove trovarlo:** Nel box "Dati Storici e Consumi" in seconda pagina. Spesso indicato come *"Consumo annuo rilevato negli ultimi 12 mesi"*.
- **Attenzione:** Se il contratto è attivo da meno di 12 mesi, non troverai il consumo annuo, ma il consumo dal giorno di attivazione. In questo caso seleziona in MIRA: *“Ho i consumi di un periodo inferiore a 12 mesi”* e inserisci la data di inizio e fine.

### 4. Consumi per Fasce Orarie (F1, F2, F3)
- **Dove trovarlo:** Nel dettaglio letture dell'ultima bolletta.
- **Regola pratica:** Se il cliente non conosce la suddivisione, lascia il campo vuoto: MIRA calcolerà automaticamente la ripartizione standard statistica (1/3 in fascia F1, 2/3 in fascia F23).

---

## ⚡ Le 3 Modalità di Calcolo della Spesa di Partenza

### Modalità A: Spesa Annua Nota (Massima Precisione)
- **Quando usarla:** Il cliente porta tutte le bollette dell'anno o ha l'estratto conto annuale del portale fornitore.
- **Come procedere:**
  1. Clicca sul pulsante viola **“SÌ, LA CONOSCO”**.
  2. Somma gli importi di tutte le bollette dei 12 mesi.
  3. **Sottrai il canone RAI:** Se il cliente ha pagato il canone TV in bolletta (90 €/anno), inserisci il totale senza i 90 €.
  4. MIRA aggiungerà i 90 € su entrambi i lati del confronto.

### Modalità B: Spesa Annua Sconosciuta (Stima da Ultima Bolletta)
- **Quando usarla:** Il cliente ha con sé soltanto l'ultima bolletta bimestrale.
- **Come procedere:**
  1. Lascia selezionato **“NO, NON LA CONOSCO”**.
  2. Apri il riquadro **Step 4: Dati Ultima Bolletta**.
  3. Inserisci i kWh fatturati nell'ultima bolletta (es. `791 kWh`).
  4. Inserisci la spesa totale dell'ultima bolletta al netto del canone RAI (es. `233,67 €`).
  5. Inserisci le date del bimestre fatturato (es. `01/07/2026` &rarr; `31/08/2026`).
  6. **Come funziona l'algoritmo:** MIRA scorpora la quota fissa presunta (es. 25 €/mese), proietta il costo energetico variabile sui kWh annui reali e riapplica la quota fissa sui 12 mesi.
  7. **Nota importante:** Il risultato apparirà evidenziato in giallo (*Stima da ultima fattura*), ricordando sia al consulente che al cliente che si tratta di una stima indicativa e non di un risparmio certo al centesimo.

### Modalità C: Solo Costo delle Nuove Offerte (Senza Storico Spesa)
- **Quando usarla:** Il cliente non ricorda quanto ha speso e non ha bollette con sé, ma conosce solo i propri kWh annui (es. 2.700 kWh).
- **Come procedere:**
  - MIRA non inventerà risparmi fasulli: mostrerà la classifica delle nuove offerte ordinate dalla meno cara alla più cara, indicando il costo annuo previsto per ciascuna.

---

## 📊 Come Spiegare il Risultato al Cliente

### 1. Prezzo Fisso vs Prezzo Variabile (PUN)
- **Prezzo Fisso:** Il costo al kWh resta bloccato (solitamente per 12 o 24 mesi). È consigliato ai clienti che cercano sicurezza e desiderano una rata prevedibile senza temere tensioni internazionali o picchi stagionali estivi/invernali.
- **Prezzo Variabile:** Il costo segue l'andamento del PUN mensile del GME + un piccolo spread del fornitore. È conveniente quando i prezzi all'ingrosso sono in calo o per chi accetta una minima fluttuazione mensile a fronte di un prezzo base competitivo.

### 2. Analisi di Sensibilità (+15% / -15%)
MIRA include un grafico che mostra cosa succede se il PUN sale o scende del 15% nei 6 mesi successivi. Mostra questa simulazione al cliente per aiutarlo a fare una scelta consapevole.

---

## 🖨️ Stampa e Consegna del Report al Cliente

1. Clicca sulla scheda **“3 · Report di Stampa per Cliente”** oppure premi il pulsante **“Vai ai Report di Stampa”**.
2. Vedrai 3 schede separate:
   - **Proposta 1 (Prima Scelta):** La soluzione statisticamente più conveniente.
   - **Alternativa 2:** Seconda migliore opzione per tipologia o prezzo.
   - **Alternativa 3:** Soluzione alternativa (ad es. fisso se la prima scelta è variabile, o viceversa).
3. Premi **“Stampa questo report / Salva PDF”** sulla proposta concordata col cliente.
4. Verrà stampata esclusivamente la scheda del cliente in formato A4 pulito, senza menu, bottoni o note per il consulente.

---

## ⚙️ Gestione CTE e Parametri (Scheda 4)

### Aggiungere una Nuova Offerta sul Mercato
1. Apri la scheda **“4 · Gestione CTE & Parametri”**.
2. Premi **“+ Inserisci Nuova Offerta”**.
3. Compila i dati ricavati dalla Scheda di Confrontabilità (CTE):
   - Fornitore e Nome Offerta
   - Tipologia (Fisso, Variabile, Flat, ecc.)
   - Prezzo dell'energia (€/kWh)
   - PCV (Commercializzazione fissa in €/anno)
   - Formula PUN / Spread
   - Scadenza contrattuale
4. Clicca su **“Salva Offerta nel Database Server”**.
5. L'offerta sarà immediatamente disponibile su tutti i terminali del negozio.

### Aggiornare i Parametri di Mercato ARERA
MIRA scarica automaticamente i parametri dal server ogni 6 ore. Se desideri aggiornare manualmente il valore del PUN o di una componente di rete dopo la pubblicazione di una nuova delibera trimestrale di ARERA:
1. Inserisci il nuovo valore nella scheda 1 o nella sezione parametri della scheda 4.
2. Premi **“Salva Nuovi Parametri sul Server”**.
3. I nuovi parametri diventeranno la base di calcolo per tutti i confronti.
