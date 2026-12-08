/* ============================================================================================
   MOTORE INVICTUS — modulo separato dal motore HD/ZT (HDZTPlanner.jsx), come da decisione presa
   in sessione: stesso catalogo esercizi condiviso, motore di programmazione completamente
   distinto. Nessuna funzione qui importa o modifica nulla di HDZTPlanner.jsx.
   Riferimento: Invictus_Specifica_Tecnica_Motore.md — ogni costante/funzione è citata lì.
   ============================================================================================ */

/* ============================================================================================
   1. CADENZA — § 1 della specifica. Notazione ecc-fermo-conc-chiusura (ordine OPPOSTO a
   quello usato per HD/ZT nell'altro file — tenerli distinti in UI per non creare confusione).
   Fonte: sito ufficiale projectinvictus.it (non nel documento caricato, cercata su richiesta).
   ============================================================================================ */
const INV_CADENCE_OPTIONS = [
  { id: "inv_1_0_1_0", label: "1-0-1-0", detail: "1\" ecc · nessun fermo · 1\" conc · nessuna chiusura — standard veloce, default generale" },
  { id: "inv_2_0_2_0", label: "2-0-2-0", detail: "2\" ecc · nessun fermo · 2\" conc · nessuna chiusura — standard controllato" },
  { id: "inv_2_1_1_0", label: "2-1-1-0", detail: "2\" ecc · 1\" fermo · 1\" conc · nessuna chiusura — enfasi di contrazione di picco su isolamento" },
  { id: "inv_2_0_x_0",  label: "2-0-x-0", detail: "2\" ecc · nessun fermo · concentrica a massima velocità · nessuna chiusura — lavori di forza/potenza" },
];
const INV_CADENCE_DEFAULT_ID = "inv_1_0_1_0";

/* ============================================================================================
   2. RANGE DI RIPETIZIONI — § 3 della specifica. Tre framework DISTINTI, mai fusi in uno solo
   (il documento stesso segnala questa come tensione interna irrisolta, § 11.4 della sintesi).
   ============================================================================================ */
const INV_REPS_FRAMEWORKS = {
  ipertrofia: [
    { id: "inv_rep_1_4",  label: "1-4",   note: "possibile ma richiede volume molto alto" },
    { id: "inv_rep_4_6",  label: "4-6",   note: "forza-ipertrofico, transfer su 6-12" },
    // Range primario: la fonte ha una sezione dedicata "Aggiornamento numerico: 6-12
    // ripetizioni, non 8-12" (Parte IV, §4.4) — "8-12" viene esplicitamente chiamato "la
    // credenza comune" da correggere. ID tecnico invariato (inv_rep_8_12) per compatibilità
    // con le schede già esportate — solo il label mostrato riflette il numero corretto.
    { id: "inv_rep_8_12", label: "6-12",  note: "default primario — 50-70% del volume totale del mesociclo, carichi ~70-85% 1RM" },
    { id: "inv_rep_12_20", label: "12-20", note: "richiede cedimento vero per essere efficace" },
  ],
  perTipologia: [
    { id: "inv_tip_f",  label: "1-5",  note: "Fondamentali — contesto sensibilità insulinica, uso opzionale" },
    { id: "inv_tip_c1", label: "5-10", note: "Complementari — contesto sensibilità insulinica, uso opzionale" },
    { id: "inv_tip_c2", label: "10-20", note: "Isolamento — contesto sensibilità insulinica, uso opzionale" },
  ],
};

/* ============================================================================================
   3. BUFFER / RIR — § 2 della specifica. Sostituisce il concetto "cedimento sempre" di HD.
   ============================================================================================ */
const INV_BUFFER_OPTIONS = [
  { id: "inv_buffer_3", label: "3 RIR", targetRIR: 3 },
  { id: "inv_buffer_2", label: "2 RIR", targetRIR: 2 },
  { id: "inv_buffer_0", label: "Cedimento vero", targetRIR: 0, warning: "Non è il margine predefinito: meno sostenibile nel tempo. Usare con parsimonia." },
];
const INV_BUFFER_DEFAULT_ID = "inv_buffer_2"; // il documento usa "2-3", middle ground come default

/* ============================================================================================
   4. CLASSIFICAZIONE NEURALE F / C1 / C2 — § 5 della specifica.
   F = versione più "libera" (manubri/bilanciere/corpo libero) di uno dei pattern fondamentali
       esplicitamente nominati nel documento (squat, panca piana, trazioni, lento, rematore
       pesante) — 8 esercizi.
   C1 = stesso pattern ma su attrezzo guidato (Multipower/Panatta/Macchina), che riduce la
        componente di stabilizzazione neurale che definisce un F — 33 esercizi.
   C2 = tutto l'isolamento (movementType "isolamento" nel catalogo condiviso) — 75 esercizi.
   Verificato: 8 + 33 + 75 = 116, corrisponde esattamente al catalogo condiviso (16/10/2026).
   ============================================================================================ */
const INV_NEURAL_COMPLEXITY = {
  "addo_ab_crunch_machine": "C2",
  "addo_crunch_cavo_alto": "C2",
  "addo_crunch_panca_disco": "C2",
  "addo_side_bend_cavi": "C2",
  "addo_side_bend_man": "C2",
  "addo_side_crunch_decl": "C2",
  "addo_sollev_bacino_panca": "C2",
  "addo_sollev_bacino_sbarra": "C2",
  "addo_torsioni_man": "C2",
  "bici_alternate_three_angles": "C2",
  "bici_bayesian_curl": "C2",
  "bici_curl_alt_man": "C2",
  "bici_curl_bilanciere_ez": "C2",
  "bici_curl_cavi_larga": "C2",
  "bici_curl_cavo_prona": "C2",
  "bici_curl_concentrato": "C2",
  "bici_curl_incl_man": "C2",
  "bici_curl_machine": "C2",
  "bici_curl_reverse": "C2",
  "bici_curl_scott_cavo": "C2",
  "bici_curl_unilat_maniglia": "C2",
  "bici_hammer_curl": "C2",
  "bici_hammer_curl_corda": "C2",
  "bici_high_cable_curl": "C2",
  "bici_incline_hammer": "C2",
  "bici_wrist_curl": "C2",
  "bici_wrist_curl_inv": "C2",
  "gamb_abductor": "C2",
  "gamb_adductor": "C2",
  "gamb_affondi_inversi_mp": "C1",
  "gamb_affondi_manubri": "C1",
  "gamb_calf_press_orizz": "C2",
  "gamb_calf_raise_mono_mp": "C2",
  "gamb_calf_raise_piedi_mp": "C2",
  "gamb_calf_raise_seduto_machine": "C2",
  "gamb_calf_raise_seduto_mp": "C2",
  "gamb_hip_thrust_machine": "C2",
  "gamb_hip_thrust_mp": "C2",
  "gamb_hip_thrust_plate": "C2",
  "gamb_leg_curl_sdraiato": "C2",
  "gamb_leg_curl_seduto": "C2",
  "gamb_leg_extension": "C2",
  "gamb_leg_press_45": "C1",
  "gamb_leg_press_orizz": "C1",
  "gamb_hack_squat_impulse": "C1",
  "gamb_pendulum_squat": "C1",
  "gamb_power_squat": "C1",
  "gamb_squat_mp": "F",
  "gamb_stacco_rumeno_man": "F",
  "pett_chest_press": "C1",
  "pett_chest_press_conv": "C1",
  "pett_croci_alti": "C2",
  "pett_croci_bassi": "C2",
  "pett_croci_incl_man": "C2",
  "pett_croci_medi": "C2",
  "pett_croci_piana_man": "C2",
  "pett_dist_incl_mp": "C1",
  "pett_dist_piana_mp": "C1",
  "pett_pec_deck": "C2",
  "pett_power_smith_incl": "C1",
  "pett_spinte_decl_man": "C1",
  "pett_spinte_incl_man": "C1",
  "pett_spinte_piana_man": "F",
  "schi_chest_supported_row": "C1",
  "schi_iso_row_neutra": "C1",
  "schi_iso_row_prona": "C1",
  "schi_lat_machine": "C1",
  "schi_lat_machine_imp_stretta_inv": "C1",
  "schi_lat_machine_neutra": "C1",
  "schi_pulldown_braccia_tese": "C2",
  "schi_pulley_ombelico": "C1",
  "schi_pulley_petto": "C1",
  "schi_rematore_1man_piana": "C1",
  "schi_rematore_2man_incl": "C1",
  "schi_rematore_busto_flesso_mp": "C1",
  "schi_super_high_row": "C1",
  "schi_tbar_row": "F",
  "schi_trazioni_assistite": "C1",
  "schi_trazioni_neutra": "F",
  "schi_trazioni_prona": "F",
  "schi_trazioni_supina": "F",
  "spal_alzate_frontali_cavo": "C2",
  "spal_alzate_frontali_man": "C2",
  "spal_alzate_laterali": "C2",
  "spal_alzate_laterali_cavo": "C2",
  "spal_alzate_posteriori_incl": "C2",
  "spal_lateral_raise_machine": "C2",
  "spal_lento_avanti_mp": "C1",
  "spal_lento_man_seduto": "F",
  "spal_power_smith_vert": "C1",
  "spal_reverse_fly_pec_deck": "C2",
  "spal_shoulder_press_machine": "C1",
  "spal_shoulder_press_plate": "C1",
  "tric_chest_press_stretta": "C1",
  "tric_dip_due_panche": "C1",
  "tric_estensione_overhead_corda": "C2",
  "tric_estensione_overhead_medio": "C2",
  "tric_estensione_unilat": "C2",
  "tric_french_press_ez": "C2",
  "tric_french_press_man": "C2",
  "tric_kickback": "C2",
  "tric_panca_stretta_bil": "C1",
  "tric_panca_stretta_mp": "C1",
  "tric_pushdown_barra": "C2",
  "tric_pushdown_corda": "C2",
  "x1": "C2",
  "x11": "C2",
  "x12": "C2",
  "x13": "C2",
  "x14": "C2",
  "x15": "C2",
  "x16": "C2",
  "x17": "C2",
  "x2": "C2",
  "x3": "C2",
  "x5": "C2",
  "x7": "C2",
  "x8": "C2",
};

function neuralComplexityFor(exerciseId) {
  return INV_NEURAL_COMPLEXITY[exerciseId] || "C2"; // fallback prudente: se non classificato, tratta come isolamento
}

const INV_NEURAL_ORDER = { F: 0, C1: 1, C2: 2 };

// Ordina una lista di slot per complessità neurale (F→C1→C2), indipendentemente dal gruppo
// muscolare — § 5 della specifica: "è accettabile alternare tra gruppi muscolari diversi
// mantenendo l'ordine di complessità globale". A parità di complessità, ordine stabile
// (mantiene l'ordine relativo originale, utile per non rimescolare a caso esercizi dello
// stesso livello).
function orderByNeuralComplexity(slots) {
  return [...slots]
    .map((s, i) => ({ s, i, rank: INV_NEURAL_ORDER[neuralComplexityFor(s.exerciseId)] ?? 2 }))
    .sort((a, b) => a.rank - b.rank || a.i - b.i)
    .map((x) => x.s);
}


/* ============================================================================================
   5. RECUPERO — § 6 della specifica. Tre dimensioni distinte (HD/ZT ne gestisce solo una:
   giorni tra sessioni). Qui: minuti tra le serie, decrescente lungo la seduta per posizione
   F/C1/C2/tecnica-di-intensificazione.
   La fonte ha DUE tabelle complementari: una per posizione in seduta (§6.3) e una per tipologia
   di esercizio/obiettivo (§6.4.2) — quest'ultima è esplicita nel dire che "isolamento o range
   6-12 rip" merita 2-3 minuti, e che il valore basso (~1 minuto) è riservato al lavoro
   INTENZIONALE sulla densità/stress metabolico, non il default per ogni esercizio di isolamento.
   La fonte dichiara esplicitamente smentito, come mito superato, che 60-90" siano ottimali per
   l'ipertrofia in generale — quindi il 3° esercizio (C2) NON deve avere un recupero fisso basso
   di default: quello resta riservato alla 4ª posizione (tecnica di intensificazione), l'unico
   caso in cui il lavoro sulla densità è davvero l'obiettivo esplicito.
   ============================================================================================ */
const INV_RECOVERY_OPTIMAL_MIN_SEC = 90;  // 1,5 min
const INV_RECOVERY_OPTIMAL_MAX_SEC = 210; // 3,5 min

// Recupero per posizione nella seduta secondo l'ordine F→C1→C2 (§6.3) — non per gruppo
// muscolare/attrezzo come restSecondsFor() in HD/ZT, criterio completamente diverso.
const INV_RECOVERY_BY_POSITION = [
  { position: 1, label: "1° esercizio (F)", minSec: 120, maxSec: 180 },
  { position: 2, label: "2° esercizio (C1)", minSec: 60, maxSec: 120 },
  { position: 3, label: "3° esercizio (C2)", minSec: 120, maxSec: 180 },
  { position: 4, label: "Tecnica di intensificazione (opzionale)", minSec: 30, maxSec: 30 },
];

function restSecondsForInvictus(positionInSession) {
  const entry = INV_RECOVERY_BY_POSITION.find((r) => r.position === positionInSession)
    || INV_RECOVERY_BY_POSITION[INV_RECOVERY_BY_POSITION.length - 1];
  return entry;
}

function recoveryFeedback(actualSec) {
  if (actualSec < INV_RECOVERY_OPTIMAL_MIN_SEC) {
    return { level: "warning", message: `Recupero sotto ${INV_RECOVERY_OPTIMAL_MIN_SEC}s — rischia di compromettere la tensione meccanica sulla serie successiva.` };
  }
  if (actualSec > INV_RECOVERY_OPTIMAL_MAX_SEC) {
    return { level: "info", message: `Recupero oltre ${INV_RECOVERY_OPTIMAL_MAX_SEC}s — nessun beneficio aggiuntivo atteso, non è un errore.` };
  }
  return { level: "ok", message: "Recupero nella finestra ottimale (1,5-3,5 min)." };
}

/* ============================================================================================
   6-9 e 13. TOLTI (15/11/2026, scelta dell'utente). Stima 1RM con Epley, Trenino, Massimale×5,
   doppia progressione a fasi e risalita dopo lo stallo, con la loro orchestrazione per slot, non
   erano collegati all'app: l'utente ha deciso di non collegarli per non complicare app e motori.
   Il massimale si stima con un'unica curva (rmFactor in HDZTPlanner.jsx). La risalita dopo lo
   stallo (§5.5) resta come proposta di stallo del motore Volume (invGenericProgressionSuggestions).
   ============================================================================================ */

/* ============================================================================================
   10. TECNICHE DI INTENSITÀ — § 8 della specifica. Elenco ufficiale dal curriculum VT3:
   Superset, Stripping, Ripetizioni parziali, Rest-pause, Isometrie. Parametri NON riusati da
   HD/ZT (TECHNIQUE_CATALOG in HDZTPlanner.jsx) — riparametrizzati sulle fonti ufficiali
   Project inVictus, cercate su richiesta esplicita (assenti dal documento caricato).
   Fonti: projectinvictus.it — articoli "Rest pause: come e quando usarlo", "Stripping: come e
   quando usarlo", "Ipertrofia muscolare: la guida completa".
   ============================================================================================ */

const INV_TECHNIQUE_CATALOG = {
  inv_standard: {
    label: "Serie standard",
    desc: "Serie singola con buffer di 2-3 ripetizioni dal cedimento — il margine predefinito, non richiede tecniche aggiuntive.",
  },
  inv_rest_pause: {
    label: "Rest-Pause",
    desc: "Mini-serie ravvicinate con pause brevi (15-30\"), carico medio-alto (85-90% del massimale — più alto del 70-80% di una serie normale), fino a un totale di 20-30 ripetizioni complessive.",
    howTo: [
      "Scegli un carico più alto del solito — 85-90% del massimale, non 70-80% come una serie diretta. È questo il vantaggio della tecnica: più tensione meccanica a parità di volume.",
      "Prima mini-serie: alcune ripetizioni (tipicamente le più numerose della sequenza).",
      "Pausa 15-30\".",
      "Mini-serie successive: 2-3, fino a un massimo di 4-6 ripetizioni ciascuna — mai di più.",
      "Continua finché non raggiungi il totale di ripetizioni prefissato (20-30) o non riesci più a completare mini-serie utili.",
      "Esempio: 10+5+3+1 ogni 15-20\".",
    ],
    placementNote: "IMPORTANTE — a differenza dello Stripping, il Rest-Pause va usato preferibilmente come PRIMO esercizio del gruppo muscolare, non come finisher di chiusura.",
    equipmentNote: "Tipicamente su multiarticolari — bilanciere (panca piana, squat, lento in piedi) o macchine (chest press, pressa, lat machine).",
    generateExampleSeries: (totalTargetReps = 20) => {
      // Riproduce il pattern illustrativo della fonte (10+5+3+1), scalato proporzionalmente
      // al totale target — è un pattern di riferimento, non una formula prescritta dalla fonte.
      const base = [10, 5, 3, 1];
      const baseSum = base.reduce((a, b) => a + b, 0); // 19
      const scale = totalTargetReps / baseSum;
      return base.map((r) => Math.max(1, Math.round(r * scale)));
    },
  },
  inv_stripping: {
    label: "Stripping (Drop Set)",
    desc: "Al cedimento tecnico, riduci il carico e prosegui senza pausa, per 3-4 volte di fila.",
    howTo: [
      "Non è necessario partire da un carico submassimale — con questa tecnica il carico di partenza dev'essere medio-basso, non massimale.",
      "Esegui la serie fino al cedimento tecnico, poi scarica il peso (o fallo scaricare da un compagno) e prosegui immediatamente.",
      "Ripeti la riduzione di carico per 3-4 volte consecutive, sempre senza pausa tra una riduzione e l'altra.",
      "Se ti spingi davvero al limite, 1-2 serie di questo tipo per esercizio sono sufficienti — non serve ripeterlo su più esercizi dello stesso gruppo.",
    ],
    // Motore 77 (10/11/2026): tolto il confronto con l'altro metodo (nessun riferimento a metodi
    // nell'interfaccia). Collocazione: guida §6.3 (tecnica d'intensità come 4° esercizio opzionale,
    // in coda alla sequenza) e §9.1; il motivo "peggiora gli esercizi dopo" è un'INFERENZA dichiarata
    // dalla fatica oltre il cedimento descritta nel campo warning.
    placementNote: "Va usato sull'ultimo esercizio del muscolo, a fine sequenza: la fatica oltre il cedimento toglierebbe carico e ripetizioni agli esercizi successivi. Altrove funziona, ma non conviene.",
    warning: "Cautela: un allenamento protratto oltre il cedimento richiede recuperi lunghi, e negli atleti natural allenamenti meno intensi ma più frequenti sono generalmente più efficaci del \"distruggere\" un muscolo. Da usare con parsimonia, non a ogni seduta.",
    generateSubsets: (startLoadKg) => {
      // 3-4 riduzioni, non 2 come nella versione HD. La fonte specifica che ogni riduzione è
      // il 15-20% del carico APPENA USATO (non del carico originale) — una riduzione percentuale
      // composta, non passi assoluti fissi. Uso 17.5% (media del range) per ogni step.
      const RIDUZIONE = 0.175;
      const steps = [{ label: "Principale", loadPercent: 100 }];
      let pct = 100;
      for (let i = 1; i <= 3; i++) {
        pct = pct * (1 - RIDUZIONE);
        steps.push({ label: `Drop ${i}`, loadPercent: Math.round(pct) });
      }
      return steps.map((s) => ({
        ...s,
        kg: startLoadKg ? Math.round(startLoadKg * (s.loadPercent / 100) * 2) / 2 : 0,
        targetReps: "a cedimento tecnico",
      }));
    },
  },
  inv_ripetizioni_parziali: {
    label: "Ripetizioni parziali (\"brucianti\")",
    desc: "Una volta raggiunto il cedimento tecnico sul ROM completo, si continua con ripetizioni a ROM parziale fino all'esaurimento completo.",
    howTo: [
      "Esegui la serie normalmente, a ROM completo, fino al cedimento tecnico (non riesci più a completare una ripetizione intera con forma corretta).",
      "Senza pausa, continua con ripetizioni a range di movimento ridotto (parziali) nella porzione dell'arco in cui hai ancora forza sufficiente.",
      "Prosegui fino all'esaurimento completo — quando non riesci più a muovere il carico nemmeno parzialmente.",
    ],
    placementNote: "Come lo Stripping, tipicamente usata come finisher di fine gruppo muscolare.",
  },
  inv_cluster_set: {
    label: "Cluster Set",
    // Stesso principio della versione HD — fonte Muscle Law.
    desc: "Spezza una serie pesante in mini-serie con pause brevissime (10-30\"), permettendo di totalizzare più ripetizioni di quante ne faresti in un unico blocco continuo, allo stesso carico.",
    howTo: [
      "Scegli un carico e un numero di ripetizioni target totali (es. 3×8 diventa 4×2 con pause).",
      "Esegui mini-serie da 1-4 ripetizioni, con pause di 10-30\" tra una e l'altra.",
      "Esempi: Squat 4×6 → 4×2/20\"/2/20\"/2/20\"/2; Stacco 4×3 → 4×1/30\"/1/30\"/1; Panca 3×8 → 3×4/15\"/4.",
      "Non è a cedimento come Rest-Pause — le pause sono programmate in anticipo, non decise dalla fatica.",
    ],
    generateSubsets: (ct) => [
      { label: "Mini-serie 1", kg: ct || 0, targetReps: "2-4 rip" },
      { label: "Mini-serie 2 (pausa 15-20\")", kg: ct || 0, targetReps: "2-4 rip" },
      { label: "Mini-serie 3 (pausa 15-20\")", kg: ct || 0, targetReps: "2-4 rip" },
      { label: "Mini-serie 4 (pausa 15-20\")", kg: ct || 0, targetReps: "2-4 rip" },
    ],
  },
  inv_onde: {
    label: "Onde (carico a onda)",
    desc: "Blocchi ripetuti di serie piramidali (3-2-1 ripetizioni a percentuali crescenti), con l'intensità che sale ulteriormente tra un'onda e la successiva.",
    howTo: [
      "Serve un massimale stimato (1RM) per calcolare le percentuali — inseriscilo come CT.",
      "Onda 1: 3 rip all'85% → 2 rip all'87,5% → 1 rip al 90%.",
      "Onda 2: 3 rip all'87,5% → 2 rip al 90% → 1 rip al 92,5%.",
      "Onda 3: 3 rip al 90% → 2 rip al 92,5% → 1 rip al 95%.",
      "Recupero breve tra gli step di ogni onda, completo tra un'onda e l'altra.",
    ],
    generateSubsets: (ct) => {
      const onde = [[85, 87.5, 90], [87.5, 90, 92.5], [90, 92.5, 95]];
      const reps = [3, 2, 1];
      const result = [];
      onde.forEach((onda, oi) => {
        onda.forEach((pct, si) => {
          result.push({
            label: `Onda ${oi + 1} — ${reps[si]} rip (${pct}%)`,
            kg: ct ? Math.round(ct * (pct / 100) * 2) / 2 : 0,
            targetReps: `${reps[si]} rip`,
          });
        });
      });
      return result;
    },
  },
  inv_serie_21: {
    label: "Serie a 21",
    desc: "Tre blocchi da 7 ripetizioni sullo stesso esercizio, stesso carico, ma ROM diverso: prima metà inferiore, poi metà superiore, infine completo.",
    howTo: [
      "7 ripetizioni nella parte inferiore del movimento (dalla posizione di partenza a metà corsa).",
      "Senza pausa, 7 ripetizioni nella parte superiore (da metà corsa a fine movimento).",
      "Senza pausa, 7 ripetizioni a ROM completo.",
      "Stesso carico per tutti e 21 i movimenti — cambia solo l'ampiezza, non il peso.",
    ],
    generateSubsets: (ct) => [
      { label: "7 rip — metà inferiore", kg: ct || 0, targetReps: "7 rip" },
      { label: "7 rip — metà superiore", kg: ct || 0, targetReps: "7 rip" },
      { label: "7 rip — ROM completo", kg: ct || 0, targetReps: "7 rip" },
    ],
  },
  inv_myo_reps: {
    label: "Myo-reps",
    // Non presente in project knowledge — dichiarato come da letteratura scientifica generale.
    desc: "Una serie di attivazione vicino al cedimento, seguita da mini-serie molto brevi con pause minime.",
    howTo: [
      "Serie di attivazione: 12-15 ripetizioni, fino a un paio di ripetizioni dal cedimento (coerente col margine predefinito di 2-3 RIR).",
      "Pausa breve (15-20\").",
      "Mini-serie da 3-5 ripetizioni, stesso carico, pausa 15-20\" tra una e l'altra.",
      "Ripeti le mini-serie finché non riesci più a completare il minimo di ripetizioni (3), poi fermati.",
    ],
    generateSubsets: (ct) => [
      { label: "Serie di attivazione", kg: ct || 0, targetReps: "12-15 rip" },
      { label: "Mini-serie 1 (pausa 15-20\")", kg: ct || 0, targetReps: "3-5 rip" },
      { label: "Mini-serie 2 (pausa 15-20\")", kg: ct || 0, targetReps: "3-5 rip" },
      { label: "Mini-serie 3 (pausa 15-20\")", kg: ct || 0, targetReps: "3-5 rip" },
    ],
  },
  inv_superset: {
    label: "Superset",
    desc: "Due esercizi eseguiti in sequenza senza pausa tra loro, poi recupero standard prima della coppia successiva.",
    howTo: [
      "Scegli due esercizi — stesso gruppo muscolare (agonisti) per massimizzare il TUT complessivo, o gruppi antagonisti/lontani per mantenere carichi più alti pur affaticando dal punto di vista metabolico.",
      "Esegui il primo esercizio, passa immediatamente (senza pausa) al secondo.",
      "Recupera normalmente solo dopo aver completato entrambi.",
    ],
  },
  inv_isometria: {
    label: "Isometria",
    desc: "Mantenimento della contrazione in un punto specifico del ROM (tipicamente massima contrazione) per un tempo prolungato.",
    howTo: [
      "Esegui la serie normalmente fino al punto di massima contrazione sull'ultima ripetizione.",
      "Blocca il carico in quella posizione, mantenendo la contrazione attiva il più a lungo possibile.",
      "Rilascia con controllo nella fase finale.",
    ],
  },
};

function invTechniqueLabel(techniqueId) {
  const t = INV_TECHNIQUE_CATALOG[techniqueId];
  return t ? t.label : "?";
}

/* ============================================================================================
   11. CATALOGO ESERCIZI (duplicato minimo, SOLO per visualizzazione UI) — id/name/equipment/
   group/zone dei 114 esercizi condivisi con HD/ZT. Duplicato qui invece di importato da
   HDZTPlanner.jsx per una ragione precisa: quel file non esporta nulla oltre al componente App
   di default, e aggiungere un export lì significherebbe modificarlo — cosa evitata
   deliberatamente per tutta questa sessione (verificato via checksum a ogni passo).
   ATTENZIONE — implicazione pratica: se il catalogo esercizi in HDZTPlanner.jsx cambia (nuovo
   esercizio aggiunto, rinominato, ecc.), questa lista va risincronizzata manualmente. Non è
   collegata automaticamente. Usata SOLO per mostrare nome/attrezzo nella UI di selezione
   esercizio — la classificazione F/C1/C2 (INV_NEURAL_COMPLEXITY, sezione 4) resta la fonte di
   verità per la logica, questa è pura visualizzazione.
   ============================================================================================ */
const INV_EXERCISE_CATALOG = [
  { id: "pett_chest_press", name: "Chest Press a pacco pesi (seduto, presa larga)", equipment: "Macchina", group: "Petto", zone: "media" },
  { id: "pett_spinte_piana_man", name: "Spinte su panca piana con manubri", equipment: "Manubri", group: "Petto", zone: "media" },
  { id: "pett_spinte_incl_man", name: "Spinte su panca inclinata con manubri", equipment: "Manubri", group: "Petto", zone: "alta" },
  { id: "pett_spinte_decl_man", name: "Spinte su panca declinata con manubri", equipment: "Manubri", group: "Petto", zone: "bassa" },
  { id: "pett_croci_piana_man", name: "Croci su panca piana con manubri", equipment: "Manubri", group: "Petto", zone: "media" },
  { id: "pett_croci_incl_man", name: "Croci su panca inclinata con manubri", equipment: "Manubri", group: "Petto", zone: "alta" },
  { id: "pett_croci_alti", name: "Croci ai cavi alti (traiettoria dall'alto verso il basso)", equipment: "Cavi", group: "Petto", zone: "bassa" },
  { id: "pett_croci_bassi", name: "Croci ai cavi bassi (traiettoria dal basso verso l'alto)", equipment: "Cavi", group: "Petto", zone: "alta" },
  { id: "pett_croci_medi", name: "Croci ai cavi medi (altezza petto)", equipment: "Cavi", group: "Petto", zone: "media" },
  { id: "pett_chest_press_conv", name: "Chest Press a dischi con bracci indipendenti (convergente, anche monolaterale)", equipment: "Macchina", group: "Petto", zone: "media" },
  { id: "pett_power_smith_incl", name: "Inclined Chest Press alla Special Power Smith Machine Dual System Upper", equipment: "Panatta", group: "Petto", zone: "alta" },
  { id: "pett_pec_deck", name: "Pec Deck / Pectoral Machine / Fly Machine", equipment: "Macchina", group: "Petto", zone: "media" },
  { id: "pett_dist_piana_mp", name: "Distensioni su panca piana al Multipower", equipment: "Multipower", group: "Petto", zone: "media" },
  { id: "pett_dist_incl_mp", name: "Distensioni su panca inclinata al Multipower", equipment: "Multipower", group: "Petto", zone: "alta" },
  { id: "schi_rematore_2man_incl", name: "Rematore a due manubri su panca inclinata", equipment: "Manubri", group: "Schiena", zone: "spessore" },
  { id: "schi_trazioni_prona", name: "Trazioni a presa prona (ampia o standard)", equipment: "Corpo Libero", group: "Schiena", zone: "ampiezza" },
  { id: "schi_trazioni_supina", name: "Trazioni a presa supina (Chin-up)", equipment: "Corpo Libero", group: "Schiena", zone: "ampiezza" },
  { id: "schi_trazioni_neutra", name: "Trazioni a presa neutra", equipment: "Corpo Libero", group: "Schiena", zone: "ampiezza" },
  { id: "schi_tbar_row", name: "T-Bar Row con bilanciere", equipment: "Bilanciere", group: "Schiena", zone: "spessore" },
  { id: "schi_rematore_1man_piana", name: "Rematore con un manubrio su panca piana", equipment: "Manubri", group: "Schiena", zone: "spessore" },
  { id: "schi_lat_machine", name: "Lat Machine presa larga prona", equipment: "Macchina", group: "Schiena", zone: "ampiezza" },
  { id: "schi_lat_machine_imp_stretta_inv", name: "Lat Machine presa stretta supina (chin-up grip)", equipment: "Macchina", group: "Schiena", zone: "ampiezza" },
  { id: "schi_lat_machine_neutra", name: "Lat Machine presa neutra (maniglia a V dedicata)", equipment: "Macchina", group: "Schiena", zone: "ampiezza" },
  { id: "schi_trazioni_assistite", name: "Trazioni assistite", equipment: "Macchina", group: "Schiena", zone: "ampiezza" },
  { id: "schi_super_high_row", name: "High Row alla Special Super High Row", equipment: "Panatta", group: "Schiena", zone: "spessore" },
  { id: "schi_chest_supported_row", name: "Chest Supported Row (rematore con appoggio al petto)", equipment: "Macchina", group: "Schiena", zone: "spessore" },
  { id: "schi_iso_row_neutra", name: "Iso-Lateral Seated Row presa neutra (maniglie verticali)", equipment: "Macchina", group: "Schiena", zone: "spessore" },
  { id: "schi_iso_row_prona", name: "Iso-Lateral Seated Row presa prona (maniglie orizzontali)", equipment: "Macchina", group: "Schiena", zone: "spessore" },
  { id: "schi_pulley_ombelico", name: "Pulley tirata all'ombelico", equipment: "Cavi", group: "Schiena", zone: "spessore" },
  { id: "schi_pulley_petto", name: "Pulley tirata al petto", equipment: "Cavi", group: "Schiena", zone: "ampiezza" },
  { id: "schi_pulldown_braccia_tese", name: "Pulldown ai cavi alti braccia tese", equipment: "Cavi", group: "Schiena", zone: "ampiezza" },
  { id: "schi_rematore_busto_flesso_mp", name: "Rematore a busto flesso al Multipower", equipment: "Multipower", group: "Schiena", zone: "spessore" },
  { id: "x1", name: "Hyperextension alla panca 45°", equipment: "Corpo Libero", group: "Lombari", zone: "erettori" },
  { id: "x3", name: "Scrollate / Shrugs al Multipower", equipment: "Multipower", group: "Trapezio", zone: "superiore" },
  { id: "x15", name: "Y-Raise su panca inclinata", equipment: "Manubri", group: "Trapezio", zone: "medio-basso" },
  { id: "gamb_squat_mp", name: "Squat al Multipower", equipment: "Multipower", group: "Gambe", zone: "quadricipite" },
  { id: "gamb_leg_press_45", name: "Leg Press 45° (inclusa la Special Super Leg Press 45\" Dual System / Super Leg Press Bridge)", equipment: "Panatta", group: "Gambe", zone: "quadricipite" },
  { id: "gamb_leg_extension", name: "Leg Extension", equipment: "Macchina", group: "Gambe", zone: "quadricipite" },
  { id: "gamb_leg_curl_seduto", name: "Leg Curl da seduto (Seated Leg Curl)", equipment: "Macchina", group: "Gambe", zone: "femorali" },
  { id: "gamb_adductor", name: "Adductor Machine (per interno coscia)", equipment: "Macchina", group: "Gambe", zone: "adduttori" },
  { id: "gamb_abductor", name: "Abductor Machine (per glutei/medio gluteo)", equipment: "Macchina", group: "Gambe", zone: "abduttori" },
  { id: "gamb_calf_press_orizz", name: "Calf Press alla Leg Press orizzontale", equipment: "Macchina", group: "Gambe", zone: "polpacci" },
  { id: "gamb_affondi_manubri", name: "Affondi con manubri (sul posto, inversi o camminati)", equipment: "Manubri", group: "Gambe", zone: "quadricipite" },
  { id: "gamb_stacco_rumeno_man", name: "Stacco Rumeno con manubri a gambe semitese", equipment: "Manubri", group: "Gambe", zone: "femorali" },
  { id: "gamb_leg_press_orizz", name: "Leg Press orizzontale", equipment: "Macchina", group: "Gambe", zone: "quadricipite" },
  { id: "gamb_hack_squat_impulse", name: "Hack Squat (Impulse SL7021, plate-loaded)", equipment: "Macchina", group: "Gambe", zone: "quadricipite" },
  { id: "gamb_power_squat", name: "Power Squat alla Special Super Power Squat", equipment: "Panatta", group: "Gambe", zone: "quadricipite" },
  { id: "gamb_pendulum_squat", name: "Pendulum Squat alla Special Super Pendulum Squat", equipment: "Panatta", group: "Gambe", zone: "quadricipite" },
  { id: "gamb_leg_curl_sdraiato", name: "Leg Curl sdraiato (Lying Leg Curl)", equipment: "Macchina", group: "Gambe", zone: "femorali" },
  { id: "gamb_affondi_inversi_mp", name: "Affondi inversi al Multipower", equipment: "Multipower", group: "Gambe", zone: "quadricipite" },
  { id: "gamb_hip_thrust_mp", name: "Hip Thrust al Multipower", equipment: "Multipower", group: "Gambe", zone: "glutei" },
  { id: "gamb_hip_thrust_machine", name: "Hip Thrust Machine (pacco pesi)", equipment: "Macchina", group: "Gambe", zone: "glutei" },
  { id: "gamb_hip_thrust_plate", name: "Hip Thrust Machine a dischi", equipment: "Macchina", group: "Gambe", zone: "glutei" },
  { id: "gamb_calf_raise_piedi_mp", name: "Calf Raise in piedi al Multipower", equipment: "Multipower", group: "Gambe", zone: "polpacci" },
  { id: "gamb_calf_raise_seduto_mp", name: "Calf Raise da seduto al Multipower", equipment: "Multipower", group: "Gambe", zone: "polpacci" },
  { id: "gamb_calf_raise_seduto_machine", name: "Calf Raise da seduto alla macchina (Seated Calf Raise, pacco pesi)", equipment: "Macchina", group: "Gambe", zone: "polpacci" },
  { id: "gamb_calf_raise_mono_mp", name: "Calf Raise monopodalico in piedi al Multipower", equipment: "Multipower", group: "Gambe", zone: "polpacci" },
  { id: "x2", name: "Tibiale raise alla Leg press orizzontale", equipment: "Macchina", group: "Gambe", zone: "polpacci" },
  { id: "spal_lento_man_seduto", name: "Lento avanti con manubri (da seduto)", equipment: "Manubri", group: "Spalle", zone: "anteriore" },
  { id: "spal_alzate_laterali", name: "Alzate laterali", equipment: "Manubri", group: "Spalle", zone: "laterale" },
  { id: "spal_alzate_posteriori_incl", name: "Alzate posteriori su panca inclinata (petto appoggiato)", equipment: "Manubri", group: "Spalle", zone: "posteriore" },
  { id: "spal_alzate_frontali_man", name: "Alzate frontali con manubri", equipment: "Manubri", group: "Spalle", zone: "anteriore" },
  { id: "spal_alzate_frontali_cavo", name: "Alzate frontali al cavo basso con barra", equipment: "Cavi", group: "Spalle", zone: "anteriore" },
  { id: "spal_alzate_laterali_cavo", name: "Alzate laterali al cavo basso (unilaterale)", equipment: "Cavi", group: "Spalle", zone: "laterale" },
  { id: "spal_shoulder_press_machine", name: "Shoulder Press Machine (pacco pesi)", equipment: "Macchina", group: "Spalle", zone: "anteriore" },
  { id: "spal_shoulder_press_plate", name: "Super Shoulder Press Plate Loaded (a dischi / leva)", equipment: "Macchina", group: "Spalle", zone: "anteriore" },
  { id: "spal_power_smith_vert", name: "Shoulder Press alla Special Power Smith Machine Dual System Upper", equipment: "Panatta", group: "Spalle", zone: "anteriore" },
  { id: "spal_lateral_raise_machine", name: "Lateral Raise Machine", equipment: "Macchina", group: "Spalle", zone: "laterale" },
  { id: "spal_reverse_fly_pec_deck", name: "Reverse Fly / Pec Deck inverso", equipment: "Macchina", group: "Spalle", zone: "posteriore" },
  { id: "spal_lento_avanti_mp", name: "Lento avanti al Multipower", equipment: "Multipower", group: "Spalle", zone: "anteriore" },
  { id: "x5", name: "Face Pull al cavo alto con corda", equipment: "Cavi", group: "Spalle", zone: "posteriore" },
  { id: "x12", name: "Croci inverse ai cavi ad altezza petto", equipment: "Cavi", group: "Spalle", zone: "posteriore" },
  { id: "x7", name: "Extra-rotazione ai cavi bassi (gomito al fianco)", equipment: "Cavi", group: "Cuffia dei Rotatori", zone: "extra-rotazione" },
  { id: "x11", name: "Intra-rotazione al cavo con asciugamano sotto il gomito", equipment: "Cavi", group: "Cuffia dei Rotatori", zone: "intra-rotazione" },
  { id: "x8", name: "Scapolari ai cavi alti", equipment: "Cavi", group: "Cuffia dei Rotatori", zone: "scapolare" },
  { id: "x13", name: "Push-up Plus / Scapular Push-up", equipment: "Corpo Libero", group: "Core", zone: "serrato" },
  { id: "bici_curl_bilanciere_ez", name: "Curl con bilanciere EZ", equipment: "Bilanciere", group: "Bicipiti", zone: "breve" },
  { id: "bici_curl_cavi_larga", name: "Curl al cavo basso con barra dritta o sagomata (EZ)", equipment: "Cavi", group: "Bicipiti", zone: "breve" },
  { id: "bici_curl_alt_man", name: "Curl alternato / simultaneo con manubri (in piedi o da seduto)", equipment: "Manubri", group: "Bicipiti", zone: "breve" },
  { id: "bici_curl_concentrato", name: "Curl concentrato ad un braccio", equipment: "Manubri", group: "Bicipiti", zone: "lungo" },
  { id: "bici_hammer_curl", name: "Hammer Curl in piedi o da seduto", equipment: "Manubri", group: "Bicipiti", zone: "breve" },
  { id: "bici_curl_incl_man", name: "Curl con manubri su panca inclinata (45°-60°)", equipment: "Manubri", group: "Bicipiti", zone: "lungo" },
  { id: "bici_incline_hammer", name: "Incline Hammer Curl su panca inclinata", equipment: "Manubri", group: "Bicipiti", zone: "lungo" },
  { id: "bici_curl_reverse", name: "Curl con bilanciere presa prona (Reverse Curl)", equipment: "Bilanciere", group: "Bicipiti", zone: "breve" },
  { id: "bici_curl_unilat_maniglia", name: "Curl unilaterale al cavo basso con maniglia", equipment: "Cavi", group: "Bicipiti", zone: "breve" },
  { id: "bici_hammer_curl_corda", name: "Hammer Curl al cavo basso con corda", equipment: "Cavi", group: "Bicipiti", zone: "breve" },
  { id: "bici_curl_cavo_prona", name: "Curl al cavo basso con barra presa prona", equipment: "Cavi", group: "Bicipiti", zone: "breve" },
  { id: "bici_bayesian_curl", name: "Bayesian Curl (al cavo basso, di spalle alla carrucola)", equipment: "Cavi", group: "Bicipiti", zone: "lungo" },
  { id: "bici_high_cable_curl", name: "High Cable Curl (Curl ai cavi alti in posizione a T / crocifisso)", equipment: "Cavi", group: "Bicipiti", zone: "breve" },
  { id: "bici_curl_scott_cavo", name: "Curl alla panca Scott al cavo basso", equipment: "Cavi", group: "Bicipiti", zone: "breve" },
  { id: "bici_curl_machine", name: "Biceps Curl Machine (seduto con appoggio gomiti)", equipment: "Macchina", group: "Bicipiti", zone: "breve" },
  { id: "bici_alternate_three_angles", name: "Curl Bicipiti alla Special Alternate Curling Machine / Three Angles Biceps Machine", equipment: "Panatta", group: "Bicipiti", zone: "breve" },
  { id: "bici_wrist_curl", name: "Wrist curl (curl del polso)", equipment: "Bilanciere", group: "Avambraccio", zone: "flessori" },
  { id: "bici_wrist_curl_inv", name: "Wrist curl inverso (curl del polso)", equipment: "Bilanciere", group: "Avambraccio", zone: "estensori" },
  { id: "tric_panca_stretta_mp", name: "Panca piana a presa stretta al Multipower", equipment: "Multipower", group: "Tricipiti", zone: "laterale" },
  { id: "tric_pushdown_corda", name: "Pushdown al cavo alto con corda", equipment: "Cavi", group: "Tricipiti", zone: "laterale" },
  { id: "tric_estensione_overhead_corda", name: "Estensioni sopra la testa al cavo basso con corda (di spalle alla carrucola)", equipment: "Cavi", group: "Tricipiti", zone: "lungo" },
  { id: "tric_french_press_man", name: "French Press su panca piana con manubri", equipment: "Manubri", group: "Tricipiti", zone: "lungo" },
  { id: "tric_kickback", name: "Kickback con manubrio", equipment: "Manubri", group: "Tricipiti", zone: "laterale" },
  { id: "tric_dip_due_panche", name: "Dip tra due panche", equipment: "Manubri", group: "Tricipiti", zone: "laterale" },
  { id: "tric_panca_stretta_bil", name: "Panca piana a presa stretta con bilanciere", equipment: "Bilanciere", group: "Tricipiti", zone: "laterale" },
  { id: "tric_french_press_ez", name: "French Press con bilanciere EZ su panca piana", equipment: "Bilanciere", group: "Tricipiti", zone: "lungo" },
  { id: "tric_pushdown_barra", name: "Pushdown al cavo alto con barra dritta o a V", equipment: "Cavi", group: "Tricipiti", zone: "laterale" },
  { id: "tric_estensione_unilat", name: "Estensioni al cavo basso unilaterale", equipment: "Cavi", group: "Tricipiti", zone: "lungo" },
  { id: "tric_estensione_overhead_medio", name: "Estensioni sopra la testa al cavo medio con corda (di spalle alla carrucola)", equipment: "Cavi", group: "Tricipiti", zone: "lungo" },
  { id: "tric_chest_press_stretta", name: "Chest Press a pacco pesi, presa stretta (stessa macchina del petto)", equipment: "Macchina", group: "Tricipiti", zone: "laterale" },
  { id: "addo_crunch_cavo_alto", name: "Crunch al cavo alto (in ginocchio)", equipment: "Cavi", group: "Addome", zone: "retto" },
  { id: "addo_sollev_bacino_panca", name: "Sollevamento bacino/gambe su panca", equipment: "Panca", group: "Addome", zone: "retto" },
  { id: "addo_side_crunch_decl", name: "Side crunch su panca declinata con disco", equipment: "Panca", group: "Addome", zone: "obliqui" },
  { id: "addo_crunch_panca_disco", name: "Crunch su panca (piana/declinata) con disco", equipment: "Panca", group: "Addome", zone: "retto" },
  { id: "addo_sollev_bacino_sbarra", name: "Sollevamento bacino alla barra trazioni", equipment: "Corpo Libero", group: "Addome", zone: "retto" },
  { id: "addo_torsioni_man", name: "Torsioni con manubrio (Russian Twist)", equipment: "Manubri", group: "Addome", zone: "obliqui" },
  { id: "addo_side_bend_cavi", name: "Side bend ai cavi", equipment: "Cavi", group: "Addome", zone: "obliqui" },
  { id: "addo_side_bend_man", name: "Side bend con manubri", equipment: "Manubri", group: "Addome", zone: "obliqui" },
  { id: "addo_ab_crunch_machine", name: "Ab Crunch Machine", equipment: "Macchina", group: "Addome", zone: "retto" },
  { id: "x16", name: "Flessione del collo con disco (sdraiato)", equipment: "Panca", group: "Collo", zone: "flessori" },
  { id: "x17", name: "Estensione del collo con disco (prono)", equipment: "Panca", group: "Collo", zone: "estensori" },
  { id: "x14", name: "Plank isometrico a terra", equipment: "Corpo Libero", group: "Core", zone: "isometrico" },
];

/* ============================================================================================
   12. MODELLO DATI SCHEDA/SPLIT — stessa identica forma di HD/ZT (emptyScheda/emptyWorkout in
   HDZTPlanner.jsx), namespace "inv-" per evitare collisioni di ID se mai coesistessero nello
   stesso storage. La differenza tra i due sistemi vive SOLO dentro lo slot (prossimo passo:
   Split Builder), non nella struttura scheda→split→occorrenze, che è identica per costruzione —
   è esattamente questa la richiesta esplicita dell'utente: "deve solo cambiare motore, il resto
   deve restare uguale".
   ============================================================================================ */

function invEmptyWorkout(idSuffix, label) {
  return { id: "inv-w-" + idSuffix, label: label || "Nuovo Workout", muscleGroups: [], slots: [] };
}

function invEmptyScheda(idSuffix, label, splitCount) {
  const letters = ["A", "B", "C", "D", "E", "F", "G"];
  const splits = Array.from({ length: splitCount }, (_, i) => invEmptyWorkout(idSuffix + "-" + i, `Split ${letters[i] || i + 1}`));
  const occurrences = {};
  splits.forEach((s) => { occurrences[s.id] = 1; });
  return { id: "inv-sch-" + idSuffix, label: label || "Nuova Scheda", splits, occurrences };
}

/* ============================================================================================
   STATO (15/10/2026): questa tabella NON giudica più il volume delle schede Invictus — dal
   14/10 (notte, scelta dell'utente) il giudizio usa le fasce di Israetel (§15 qui sotto). Resta
   solo come ripiego del cancello delle zone per i gruppi senza fascia di Israetel (cuffia,
   avambraccio, lombari, collo, core: soglia 15). Il Simulatore parametri ha una copia propria
   della §13.9 come fonte "guida" accanto a Muscle Law.
   14. VOLUME SETTIMANALE — landmark differenziati per gruppo, fonte Parte XIII §13.9 della
   guida ("Tabella riepilogativa: volume, frequenza e range per gruppo muscolare"). Corregge una
   precedente semplificazione (range unico 15-25 per tutti i gruppi) — la fonte ha in realtà una
   tabella granulare, non troppo diversa nello spirito dai landmark MEV/MAV/MRV di HD/ZT, anche
   se con solo due soglie (min/max) invece di quattro.
   Le sotto-zone Gambe hanno landmark propri (non più aggregate come gruppo unico): questo era
   necessario nella versione precedente solo perché il range unico 15-25 applicato a ogni singola
   sotto-zona avrebbe prodotto assurdità (40+ serie di sole gambe) — con landmark differenziati
   per sotto-zona, l'aggregazione non serve più.
   Gruppi non coperti dalla tabella §13.9 (Trapezio, Collo, Avambraccio, Core, Lombari, Cuffia dei
   Rotatori, Adduttori, Abduttori) usano il fallback generale 15-25, l'unica indicazione
   disponibile per questi gruppi minori.
   Verifica con la letteratura più recente (14/10/2026, richiesta dell'utente) — fasce INVARIATE:
   • Pelland et al., Sports Med 2026;56(2):481-505 (meta-regressione dose-risposta su 67 studi,
     peer-reviewed; serie indirette = 0,5, il modo di contare che descrive meglio i dati):
     l'ipertrofia cresce con il volume settimanale con rendimenti decrescenti. Le serie della
     tabella §13.9 sono dedicate (dirette); l'indiretto è stimolo in più, mostrato a parte;
   • solo come contesto, non usati per decidere (criterio dell'utente, 14/10 notte: guida +
     studi validati e confermati): Remmert et al. 2025 (preprint SportRxiv, non ancora
     pubblicato): per seduta il beneficio si appiattisce intorno a ~11 serie frazionarie;
     Räntilä & Ahtiainen, J Sci Sport Exerc 2026 (singolo studio, atleti allenati, +50% di serie
     per 7 settimane): nessun guadagno aggiuntivo.
   I dati validati non danno una soglia oltre cui le serie diventano inutili né fasce per singolo
   muscolo: nessun elemento per cambiare i numeri della §13.9. Nessuno studio dà
   fasce diverse per singolo muscolo, quindi la differenziazione per gruppo resta quella della
   guida (indicazione pratica, non un dato sperimentale). Nessuna modifica giustificata.
   ============================================================================================ */
const INV_VOLUME_LANDMARKS = {
  "Petto": { min: 12, max: 20 },
  "Schiena": { min: 15, max: 25 },
  "Quadricipiti": { min: 12, max: 20 },
  "Femorali": { min: 8, max: 15 },
  "Glutei": { min: 10, max: 18 },
  "Spalle": { min: 12, max: 20 },
  "Bicipiti": { min: 10, max: 20 }, // fino 24-26 in fase di specializzazione dedicata (nota a parte)
  "Tricipiti": { min: 10, max: 18 },
  "Polpacci": { min: 8, max: 25 }, // 8-10 min per iniziare, fino 20-25+ per soggetti avanzati
  "Addome": { min: 6, max: 12 },
};
const INV_VOLUME_LANDMARK = { min: 15, max: 25 }; // fallback per gruppi non coperti dalla tabella specifica

function invVolumeLandmarkFor(group) {
  return INV_VOLUME_LANDMARKS[group] || INV_VOLUME_LANDMARK;
}

function invVolumeZone(weeklySeries, group) {
  const lm = invVolumeLandmarkFor(group);
  if (weeklySeries < lm.min) return "sotto";
  if (weeklySeries > lm.max) return "sopra";
  return "ottimale";
}

/* ============================================================================================
   15. FASCE DI VOLUME DI ISRAETEL (scelta dell'utente, 14/10/2026 notte) — sostituiscono la §13.9
   nel giudizio del volume delle schede Invictus.
   Fonti, verificate online il 14/10/2026:
   • Muscle Law, "Tabella dettagliata per distretto muscolare" (riprende le linee guida di Mike
     Israetel / Renaissance Periodization, 2017): MEV e MAV.
   • Articoli originali RP "Hypertrophy Training Tips" (petto, schiena, quadricipiti, deltoidi,
     trapezio): stessi valori della tabella del libro.
   • Pagine RP attuali (help.rpstrength.com, 2024-2025) per bicipiti, tricipiti, femorali, polpacci,
     glutei, addome: MRV che dipende dalle sedute settimanali (2 / 3 / 4 / 5+); MEV di glutei,
     addome e trapezio = 0 ("ZERO sets per week"), illeggibile nel PDF del libro.
   • Per glutei e addome la fascia MAV 4-12 di RP è PER SEDUTA (nel libro trascritta come
     settimanale): qui moltiplicata per le sedute, mai oltre il MRV.
   • Le cifre sono serie DIRETTE: RP dichiara di contare solo le serie in cui il muscolo è il
     motore principale, con l'indiretto delle spinte e delle tirate già scontato ("we've already
     factored in the indirect volume"; per bicipiti e tricipiti il MEV è "ON TOP OF" spinte e tirate).
   Sono stime pratiche di un esperto, non numeri ricavati da studi; coerenti con Pelland et al.
   2026 (nessuna differenza dimostrata tra muscoli piccoli e grandi; nessun plateau).
   ============================================================================================ */
const INV_ISRAETEL_LANDMARKS = {
  Petto:        { mev: [10, 12], mav: [12, 20], mrv: 22 },
  Schiena:      { mev: [12, 14], mav: [14, 22], mrv: 25 },
  Quadricipiti: { mev: [8, 12],  mav: [12, 18], mrv: 20 },
  Spalle:       { mev: [6, 8],   mav: [16, 22], mrv: 26 },
  Trapezio:     { mev: [0, 0],   mav: [12, 20], mrv: 26 },
  Bicipiti:     { mev: [8, 14],  mav: [14, 20], mrvBySessions: { 2: 20, 3: 25, 4: 30, 5: 35 } },
  Tricipiti:    { mev: [6, 10],  mav: [10, 14], mrvBySessions: { 2: 16, 3: 20, 4: 25, 5: 30 } },
  Femorali:     { mev: [6, 10],  mav: [10, 16], mrvBySessions: { 2: 12, 3: 16, 4: 18, 5: 18 } },
  Polpacci:     { mev: [8, 12],  mav: [12, 16], mrvBySessions: { 2: 16, 3: 20, 4: 25, 5: 30 } },
  Glutei:       { mev: [0, 0],   mavPerSession: [4, 12], mrvBySessions: { 2: 12, 3: 18, 4: 25, 5: 30 } },
  Addome:       { mev: [0, 0],   mavPerSession: [4, 12], mrv: 25 },
};
// Fasce effettive per un muscolo allenato `sessions` volte a settimana (1 seduta: valori da 2).
function invIsraetelFor(group, sessions = 2) {
  const t = INV_ISRAETEL_LANDMARKS[group];
  if (!t) return null;
  const n = Math.max(2, Math.min(5, Math.round(sessions || 2)));
  const mrv = t.mrvBySessions ? t.mrvBySessions[n] : t.mrv;
  let mav = t.mav ? [...t.mav] : [t.mavPerSession[0] * Math.max(1, Math.round(sessions || 1)), t.mavPerSession[1] * Math.max(1, Math.round(sessions || 1))];
  mav = [Math.min(mav[0], mrv), Math.min(mav[1], mrv)];
  return { mev: t.mev, mav, mrv, sessions: Math.round(sessions || 0) };
}
// Sotto = sotto la fascia MAV · Ottimale = nella fascia MAV · Alto = oltre il MAV fino al MRV
// (accettabile solo a fine accumulo) · Sopra = oltre il MRV. Su serie DIRETTE.
function invIsraetelStatus(direct, lm) {
  if (!lm) return "na";
  if (direct < lm.mav[0]) return "sotto";
  if (direct <= lm.mav[1]) return "ok";
  if (direct <= lm.mrv) return "alto";
  return "sopra";
}

export {
  INV_CADENCE_OPTIONS, INV_CADENCE_DEFAULT_ID,
  INV_REPS_FRAMEWORKS,
  INV_BUFFER_OPTIONS, INV_BUFFER_DEFAULT_ID,
  INV_NEURAL_COMPLEXITY, neuralComplexityFor, INV_NEURAL_ORDER, orderByNeuralComplexity,
  INV_RECOVERY_OPTIMAL_MIN_SEC, INV_RECOVERY_OPTIMAL_MAX_SEC, INV_RECOVERY_BY_POSITION,
  restSecondsForInvictus, recoveryFeedback,
  INV_TECHNIQUE_CATALOG, invTechniqueLabel,
  INV_EXERCISE_CATALOG,
  invEmptyWorkout, invEmptyScheda,
  INV_VOLUME_LANDMARK, INV_VOLUME_LANDMARKS, invVolumeLandmarkFor, invVolumeZone,
  INV_ISRAETEL_LANDMARKS, invIsraetelFor, invIsraetelStatus,
};
