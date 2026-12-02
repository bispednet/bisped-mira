# Bisp&d MIRA — Comparatore Energetico Multibrand & Sistema Cloudflare Tunnel

> **MIRA by Bisp&d s.r.l.** — *“Metti a fuoco le tue spese. Scopri, confronta, scegli.”*  
> Piattaforma enterprise di consulenza energetica multibrand con sincronizzazione in tempo reale degli indici di mercato (PUN GME e parametri regolati ARERA), ospitata on-premise ed esposta in alta sicurezza tramite Cloudflare Tunnel.

---

## 📌 Indice dei Contenuti
1. [Architettura di Sistema](#architettura-di-sistema)
2. [Configurazione Cloudflare Tunnel & SaaS](#configurazione-cloudflare-tunnel--saas)
3. [Funzionalità Applicative](#funzionalità-applicative)
4. [Sincronizzazione Automatica Indici di Mercato](#sincronizzazione-automatica-indici-di-mercato)
5. [Specifiche API REST](#specifiche-api-rest)
6. [Resilienza al Riavvio (Systemd & Linger)](#resilienza-al-riavvio-systemd--linger)
7. [Dati Societari & Conformità GDPR](#dati-societari--conformità-gdpr)

---

## 1. Architettura di Sistema

L'infrastruttura risolve in modo elegante e gratuito la limitazione degli hosting condivisi tradizionali (che non consentono la modifica dei Nameserver dell'intero dominio principale):

```
                        [ Utente / Consulente ]
                                   │
                                   ▼
                 https://mira.bisped.net (Dominio Aziendale)
                                   │
              DNS CNAME su Host.it ─► ingress.<dominio-tunnel>
                                   │
                                   ▼
              ┌─────────────────────────────────────────┐
              │    Cloudflare Edge Anycast Network     │
              │  - Cloudflare for SaaS (Custom Hostname)│
              │  - Terminazione SSL/TLS 1.3 Gratuita    │
              │  - WAF, Anti-DDoS e Protezione Bot      │
              └────────────────────┬────────────────────┘
                                   │ Connessioni QUIC criptate (Porta 7844)
                                   ▼
              ┌─────────────────────────────────────────┐
              │     Server Bare-Metal On-Premise        │
              │                                         │
              │  [mira-cloudflared.service]             │
              │  └─ Connettore Tunnel (<TUNNEL_UUID>)   │
              │          │                              │
              │          ▼ HTTP loopback                │
              │  [bisped-mira.service (Porta 7350)]    │
              │  ├─ Web Server Node.js Nativo           │
              │  ├─ Engine Sincronizzazione PUN/ARERA   │
              │  ├─ Database Centralizzato CTE / Offerte│
              │  └─ Frontend MIRA Enterprise SPA        │
              └─────────────────────────────────────────┘
```

---

## 2. Configurazione Cloudflare Tunnel & SaaS

### 2.1 Identificativi del Tunnel
- **Nome Tunnel:** `mira-bisped`
- **Tunnel UUID:** `<TUNNEL_UUID>`
- **Certificato Origine:** `~/.cloudflared/cert.pem`
- **File di Configurazione:** `~/.cloudflared/config-mira.yml`

### 2.2 Record DNS Configurati
| Tipo | Nome | Destinazione | Gestore DNS | Finalità |
| :--- | :--- | :--- | :--- | :--- |
| **CNAME** | `mira.bisped.net.` | `ingress.<dominio-tunnel>.` | Host.it | Puntamento del 3° livello verso Cloudflare |
| **CNAME** | `ingress.<dominio-tunnel>.` | `<TUNNEL_UUID>.cfargotunnel.com.` | Cloudflare | Ingress proxy per il tunnel |
| **CNAME** | `origin.<dominio-tunnel>.` | `<TUNNEL_UUID>.cfargotunnel.com.` | Cloudflare | Fallback origin Cloudflare for SaaS |
| **TXT** | `_acme-challenge.mira` | *(Token generato da Cloudflare)* | Host.it | Validazione emissione certificato SSL/TLS |

---

## 3. Funzionalità Applicative

- **Interfaccia Utente Enterprise:**
  - Design system ispirato alla nuova brand identity **MIRA** di Bisp&d (verde smeraldo, ciano brillante, glassmorphism e dark surface).
  - **Dark / Light Mode Toggle:** Con rilevamento automatico delle preferenze di sistema e memorizzazione locale (`localStorage`).
  - **Tooltips Contestuali:** Spiegazione chiara di tutti i termini tecnici (PUN, PCV, CDISPD, Quota Potenza, ASOS, ARIM, Fasce F1/F23).
  - **Ecosistema MIRA:** 8 card tematiche (Energia, Internet, TV Streaming, Mobilità Telepass, Consumi Casa, Archivio CTE, MIRA Challenge, Assistenza).
- **Motore di Calcolo Comparativo:**
  - Confronto reale tra prezzo fisso e indicizzato (PUN).
  - Proiezione di sensibilità di mercato (&plusmn;15% del PUN).
  - Ricostruzione analitica della spesa annua da singola bolletta bimestrale tramite separazione della quota fissa.
  - Esclusione trasparente del canone RAI dal calcolo del risparmio (aggiunto in modo speculare su entrambi i lati).
- **Archivio Centralizzato CTE:**
  - Modifica e aggiunta di nuove offerte direttamente dall'interfaccia con salvataggio immediato sul database server condiviso.

---

## 4. Sincronizzazione Automatica Indici di Mercato

Il server esegue un demone in background che:
1. All'avvio e **ogni 6 ore** controlla la freschezza dei dati di mercato.
2. Mantiene aggiornata la serie storica mensile del PUN (anni 2025 e 2026).
3. Espone la data e la fonte di verifica ufficiale (GME / ARERA).
4. Permette l'aggiornamento manuale immediato tramite endpoint `POST /api/market-data/refresh`.

---

## 5. Specifiche API REST

Il server ascolta su `http://127.0.0.1:7350` ed espone le seguenti rotte JSON:

### `GET /api/health`
Verifica lo stato di salute del server e il tempo di uptime.
```json
{
  "status": "ok",
  "uptime": 1420.5,
  "timestamp": "2026-10-15T02:20:00.000Z"
}
```

### `GET /api/market-data`
Restituisce i parametri ARERA vigenti, l'ultimo PUN mensile ufficiale e lo storico.
```json
{
  "updatedAt": "2026-10-15T02:00:00Z",
  "source": "GME / ARERA (Dati Ufficiali Mercato Elettrico)",
  "referenceMonth": "Settembre 2026 · Dato Ufficiale Definitivo",
  "parameters": {
    "pun": 0.207542,
    "disp": 0.015068,
    "rete": 0.01473,
    "retef": 23.04,
    "retep": 23.52,
    "asos": 0.031515,
    "arim": 0.001638,
    "onerif": 95.0916,
    "rai": 90,
    "accisa": 0.0227,
    "iva": 10
  }
}
```

### `POST /api/market-data`
Aggiorna manualmente i parametri nel file `data/parameters.json`.

### `GET /api/offers`
Restituisce l'elenco completo delle offerte caricate nel database.

### `POST /api/offers`
Aggiorna o sovrascrive l'archivio offerte nel file `data/offers.json`.

---

## 6. Resilienza al Riavvio (Systemd & Linger)

L'intera piattaforma è configurata per ripartire in autonomia al boot della macchina fisica:

### Servizio Web Server
File: `~/.config/systemd/user/bisped-mira.service`
```bash
systemctl --user status bisped-mira.service
systemctl --user restart bisped-mira.service
```

### Servizio Tunnel Cloudflare
File: `~/.config/systemd/user/mira-cloudflared.service`
```bash
systemctl --user status mira-cloudflared.service
systemctl --user restart mira-cloudflared.service
```

### Linger Utente (Avvio automatico senza sessione utente attiva)
Verifica abilitazione linger:
```bash
loginctl show-user "$USER" --property=Linger
# Output: Linger=yes
```

---

## 7. Dati Societari & Conformità GDPR

Tutti i documenti legali (Privacy Policy, Cookie Policy, Informativa Trasparenza) integrati nell'applicazione fanno capo all'entità aziendale:

- **Ragione Sociale:** bisp&amp;d s.r.l.
- **Sede Legale:** Piazza della Costituzione, 68 - 57025 Piombino (LI), Italia
- **P.IVA / Codice Fiscale:** IT0156025048
- **R.E.A. Livorno:** LI-138175
- **PEC:** bisped@pec.it &nbsp;|&nbsp; **Email:** negozio@bisped.net
- **Telefono Punto Vendita:** +39 0565 31136
- **Trattamento Dati:** Conforme al Regolamento UE 2016/679 (GDPR). Nessuna cessione a terzi a scopo commerciale; memorizzazione locale su client e crittografia TLS 1.3 sul transito.

---

## 8. Licenza

Distribuito sotto licenza proprietaria **Bisp&d s.r.l.** — vedi [LICENSE.md](LICENSE.md).
