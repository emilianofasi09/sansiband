import { Icon, type IconName } from '../components/Icon';
import { CardHead } from '../components/ui';

const MODULES: { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'chip',
    title: 'Unità centrale posteriore',
    text: 'ESP32-S3 con fusione dati, BLE/Wi-Fi, batteria 2.000 mAh e ricarica magnetica a scatto.',
  },
  {
    icon: 'camera',
    title: 'Telecamera frontale',
    text: 'Riconosce ostacoli, persone e fauna sul percorso e prepara l’avviso immediato.',
  },
  {
    icon: 'target',
    title: 'Sensori perimetrali',
    text: 'Quattro sensori ToF su avanti, sinistra, destra e dietro, con LED e zona termica abbinata.',
  },
  {
    icon: 'thermometer',
    title: 'Termico e ambientale',
    text: 'Temperatura acqua e aria, umidità e pressione per contestualizzare ogni avviso.',
  },
  {
    icon: 'gps',
    title: 'Barometro e GPS',
    text: 'Quota e dislivello in outdoor, distanza dalla riva e rientro sicuro in nuoto libero.',
  },
  {
    icon: 'flame',
    title: 'Pettorina riscaldata',
    text: 'Neoprene con quattro zone termiche: si scalda solo la zona del pericolo, con limite anti-surriscaldamento.',
  },
];

const BOM: { item: string; cost: number }[] = [
  { item: 'ESP32-S3 (Wi-Fi/BLE, camera-ready)', cost: 8 },
  { item: 'Telecamera frontale OV2640', cost: 6 },
  { item: '4× sensori ToF VL53L1X', cost: 16 },
  { item: 'Sensore termico MLX90614', cost: 12 },
  { item: 'Sensore ambientale BME280', cost: 4 },
  { item: 'Barometro BMP390', cost: 5 },
  { item: 'GPS NEO-6M', cost: 8 },
  { item: '4× attuatori di vibrazione', cost: 4 },
  { item: 'LED indirizzabili WS2812B', cost: 3 },
  { item: 'Batteria LiPo 2.000 mAh + ricarica magnetica', cost: 12 },
  { item: 'Pettorina neoprene + circuito riscaldante + sonda', cost: 15 },
  { item: 'PCB, cavi, minuteria, stampa 3D', cost: 6 },
];

const FLOW: { title: string; text: string; icon: IconName }[] = [
  { title: 'Acquisizione', text: 'ToF, telecamera, termico, GPS', icon: 'target' },
  { title: 'Fusione dati', text: 'ESP32-S3: priorità e filtro', icon: 'chip' },
  { title: 'Trasporto', text: 'BLE / Wi-Fi · frame JSON', icon: 'wifi' },
  { title: 'Esperienza', text: 'PWA: dashboard, agente, soglie', icon: 'dashboard' },
  { title: 'Feedback', text: 'Voce, vibrazione, LED', icon: 'volume' },
];

function DeviceScheme() {
  return (
    <svg
      viewBox="0 0 360 300"
      className="scheme"
      role="img"
      aria-label="Schema modulare SensiBand: unità centrale ESP32-S3, telecamera e sensore frontale, sensori laterali e posteriore, connessione alla pettorina riscaldata."
    >
      <defs>
        <linearGradient id="scheme-line" x1="60" y1="240" x2="300" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#C6FF4D" />
          <stop offset="1" stopColor="#4DE3FF" />
        </linearGradient>
      </defs>

      <ellipse
        cx="180"
        cy="150"
        rx="126"
        ry="104"
        fill="rgba(77,227,255,0.05)"
        stroke="rgba(77,227,255,0.2)"
        strokeDasharray="4 7"
      />
      <circle
        cx="180"
        cy="150"
        r="74"
        fill="none"
        stroke="rgba(198,255,77,0.24)"
        strokeDasharray="3 6"
      />

      <line x1="180" y1="150" x2="180" y2="58" stroke="url(#scheme-line)" strokeWidth="1.4" strokeDasharray="3 5" />
      <line x1="180" y1="150" x2="292" y2="150" stroke="url(#scheme-line)" strokeWidth="1.4" strokeDasharray="3 5" />
      <line x1="180" y1="150" x2="180" y2="242" stroke="url(#scheme-line)" strokeWidth="1.4" strokeDasharray="3 5" />
      <line x1="180" y1="150" x2="68" y2="150" stroke="url(#scheme-line)" strokeWidth="1.4" strokeDasharray="3 5" />

      <circle cx="180" cy="58" r="7" fill="#4DE3FF" />
      <circle cx="292" cy="150" r="6" fill="#C6FF4D" />
      <circle cx="180" cy="242" r="6" fill="#C6FF4D" />
      <circle cx="68" cy="150" r="6" fill="#C6FF4D" />

      <text x="180" y="36" textAnchor="middle" className="scheme__label scheme__label--cyan">
        AVANTI · CAM
      </text>
      <text x="302" y="154" className="scheme__label">
        DESTRA
      </text>
      <text x="58" y="154" textAnchor="end" className="scheme__label">
        SINISTRA
      </text>
      <text x="180" y="266" textAnchor="middle" className="scheme__label">
        DIETRO
      </text>

      <rect x="128" y="128" width="104" height="44" rx="14" fill="#0D1724" stroke="#C6FF4D" strokeWidth="1.4" />
      <text x="180" y="148" textAnchor="middle" className="scheme__label scheme__label--strong">
        UNITÀ CENTRALE
      </text>
      <text x="180" y="162" textAnchor="middle" className="scheme__label scheme__label--muted">
        ESP32-S3 · 2.000 mAh
      </text>
    </svg>
  );
}

export function ProjectPage() {
  const total = BOM.reduce((sum, row) => sum + row.cost, 0);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Samsung Solve For Tomorrow · Brief 1</p>
          <h1 className="page-title">Progetto e pitch</h1>
          <p className="page-sub">Inclusione nello sport: concept, architettura e stima del prototipo.</p>
        </div>
        <div className="page-meta">
          <span className="tag tag--accent">SensiBand</span>
        </div>
      </div>

      <section className="card pitch" aria-labelledby="pitch-title">
        <div className="pitch__copy">
          <p className="eyebrow">Il concept</p>
          <h2 id="pitch-title" className="pitch__title">
            Una fascia modulare che traduce lo spazio in sicurezza.
          </h2>
          <p className="pitch__lead">
            SensiBand è una fascia sportiva indossabile pensata per atleti ciechi, ipovedenti e
            sordi. Sensori perimetrali, telecamera frontale, termico e GPS alimentano una PWA che
            trasforma lo spazio intorno all’atleta in avvisi vocali, vibrazioni e LED direzionali.
          </p>
          <p className="pitch__lead">
            La pettorina in neoprene ha quattro zone termiche direzionali: si scalda solo quella del
            pericolo rilevato, come segnale tattile immediato per chi non vede. Si ricarica con un
            aggancio magnetico, senza connettori da infilare con le mani fredde o bagnate.
          </p>
          <ul className="pitch__stats">
            <li>
              <strong>99 €</strong>
              <span>stima prototipo (90–105 €)</span>
            </li>
            <li>
              <strong>14–55</strong>
              <span>età target del progetto</span>
            </li>
            <li>
              <strong>3</strong>
              <span>canali: voce, vibrazione, LED</span>
            </li>
            <li>
              <strong>2</strong>
              <span>modalità: outdoor e nuoto</span>
            </li>
          </ul>
        </div>
        <div className="pitch__visual">
          <DeviceScheme />
          <p className="pitch__caption">Schema dei moduli · unità centrale posteriore</p>
        </div>
      </section>

      <section className="card" aria-labelledby="modules-title">
        <CardHead
          icon="layers"
          title="Architettura modulare"
          sub="Moduli sostituibili, ciascuno con una funzione precisa"
        />
        <h2 id="modules-title" className="sr-only">
          Moduli del dispositivo
        </h2>
        <div className="module-grid">
          {MODULES.map((module) => (
            <article key={module.title} className="module">
              <span className="module__icon">
                <Icon name={module.icon} size={22} />
              </span>
              <h3 className="module__title">{module.title}</h3>
              <p className="module__text">{module.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="card" aria-labelledby="flow-title">
        <CardHead
          icon="wifi"
          title="Dal sensore all’avviso"
          sub="Pipeline pronta per un gateway ESP32-S3 o Raspberry Pi"
        />
        <h2 id="flow-title" className="sr-only">
          Flusso dei dati
        </h2>
        <ol className="arch-flow">
          {FLOW.map((step, index) => (
            <li key={step.title} className="arch-step">
              <span className="arch-step__num">{index + 1}</span>
              <span className="arch-step__icon">
                <Icon name={step.icon} size={20} />
              </span>
              <div>
                <h3 className="arch-step__title">{step.title}</h3>
                <p className="arch-step__text">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="hint">
          <Icon name="info" size={15} />
          La demo usa un simulatore a 1 Hz; l’adapter WebSocket JSON è già incluso nel codice ed è
          pronto per ricevere i frame del dispositivo reale.
        </p>
      </section>

      <div className="page-grid">
        <section className="card" aria-labelledby="target-title">
          <CardHead icon="accessibility" title="Target e contesti" sub="Per chi costruiamo SensiBand" />
          <h2 id="target-title" className="sr-only">
            Target del progetto
          </h2>
          <dl className="pitch-list">
            <div>
              <dt>Chi</dt>
              <dd>Atleti ciechi, ipovedenti e sordi tra 14 e 55 anni.</dd>
            </div>
            <div>
              <dt>Dove</dt>
              <dd>Trail e corsa outdoor, nuoto libero in acque aperte e piscina.</dd>
            </div>
            <div>
              <dt>Obiettivo</dt>
              <dd>
                Autonomia e sicurezza senza dipendere da un accompagnatore: informazioni semplici,
                immediate e ridondanti.
              </dd>
            </div>
            <div>
              <dt>Accessibilità</dt>
              <dd>
                Alto contrasto, comandi grandi, nessun avviso critico affidato al solo colore, TTS
                italiano e vibrazione reale su Android.
              </dd>
            </div>
          </dl>
        </section>

        <section className="card" aria-labelledby="bom-title">
          <CardHead
            icon="shield"
            title="Stima economica del prototipo"
            sub="Materiali singoli, prezzi indicativi"
          />
          <h2 id="bom-title" className="sr-only">
            Distinta base
          </h2>
          <table className="bom">
            <thead>
              <tr>
                <th scope="col">Componente</th>
                <th scope="col">Costo</th>
              </tr>
            </thead>
            <tbody>
              {BOM.map((row) => (
                <tr key={row.item}>
                  <td>{row.item}</td>
                  <td>{row.cost} €</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Totale prototipo</th>
                <td>{total} €</td>
              </tr>
            </tfoot>
          </table>
          <p className="hint">
            <Icon name="info" size={15} />
            Fascia 90–105 € con componenti equivalenti. La versione pre-serie riduce i costi
            integrando sensori e ricarica su un’unica PCB.
          </p>
        </section>
      </div>

      <section className="card callout" aria-label="Valore per la giuria">
        <Icon name="trophy" size={26} />
        <div>
          <h2 className="callout__title">Perché SensiBand</h2>
          <p className="callout__text">
            Unisce hardware accessibile, PWA installabile e un agente di avvisi che funziona
            offline: una risposta concreta al Brief 1, già dimostrabile dal vivo con scenari
            realistici.
          </p>
        </div>
      </section>
    </div>
  );
}
