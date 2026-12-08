/* ============================================================================================
   MOTORE FORZA — onda di 3 settimane sugli esercizi principali delle schede di tipo "Forza".
   Modulo separato, come invictus.js: non importa e non modifica nulla di HDZTPlanner.jsx.
   Gli accessori NON passano da qui: restano sul motore Volume così com'è.
   Riferimento: claude/Proposta_Powerbuilding_2026-11-13.md (§4), decisioni dell'utente del
   15/11/2026: onda di 3 settimane; ciclo di 7 settimane (2 onde + scarico); principali solo su
   Multipower, T-Bar, macchine a dischi (niente bilanciere libero); serie pesanti contate intere.

   CURVA DEL MASSIMALE: la stessa dell'app (rmFactor in HDZTPlanner.jsx, Motore 85-86): Brzycki
   fino a 10 ripetizioni, Epley oltre. Una sola curva in tutta l'app (Debug 12/11, B2).
   Con questa curva le percentuali dell'onda (80/85/90%) coincidono con la tabella carichi di
   Muscle Law ("L'Intensità": 80% = 8-9 RM, 85% = 6-7 RM, 90% = 4-5 RM): 8,2 · 6,4 · 4,6 RM.
   Con Epley puro le stesse percentuali sarebbero più pesanti (90% = 3,3 RM: il 3×3 finirebbe a
   cedimento). In kg le due scelte coincidono, purché massimale e percentuali usino la stessa curva.
   ============================================================================================ */

// Copia esatta di rmFactor (HDZTPlanner.jsx). Il test FORZA verifica che resti identica.
const forzaRmFactor = (reps) => { const r = Math.min(Math.max(1, reps || 1), 30); return r <= 1 ? 1 : r <= 10 ? 1 / (1.0278 - 0.0278 * r) : 1 + r / 30; };
const forzaE1RM = (weightKg, reps) => (weightKg > 0 && reps > 0 ? weightKg * forzaRmFactor(reps) : 0);
// Ripetizioni massime a una percentuale del massimale (inversa della curva)
function forzaRepsAtPct(pct) {
  if (!(pct > 0) || pct >= 1) return 1;
  const k = 1 / pct;
  const brz = (1.0278 - 1 / k) / 0.0278;
  return brz <= 10 ? brz : (k - 1) * 30;
}

/* L'onda (Proposta §4.3). Margine atteso = ripetizioni massime alla percentuale − ripetizioni
   prescritte: 3,2 · 2,4 · 1,6. Settimana 3: ultima serie "finché la ripetizione resta pulita",
   fermandosi almeno 1 prima del cedimento; da quella serie si ricalcola il massimale. */
const FORZA_WAVE = [
  { waveWeek: 1, sets: 4, reps: 5, pct: 0.80 },
  { waveWeek: 2, sets: 4, reps: 4, pct: 0.85 },
  { waveWeek: 3, sets: 3, reps: 3, pct: 0.90, lastSetOpen: true },
];
const forzaExpectedRir = (w) => Math.round((forzaRepsAtPct(w.pct) - w.reps) * 10) / 10;

// Scarico (Proposta §4.7; guida Volume §14.3: −40-60%): carico al 70%, metà serie, 5 ripetizioni.
const FORZA_DELOAD = { sets: 2, reps: 5, pct: 0.70 };
const FORZA_CYCLE_WEEKS = 7; // 2 onde + scarico (scelta dell'utente, 15/11/2026)

// Esercizio principale senza massimale stimato: 2 settimane di avvio a 5-6 ripetizioni con
// margine 3 (Muscle Law, "Quante ripetizioni": gesto nuovo = ripetizioni più alte), poi l'onda.
const FORZA_INTRO = { sets: 3, repsMin: 5, repsMax: 6, rir: 3, weeks: 2 };

// Tetto all'aumento del massimale per ciclo (Proposta §4.4, dai programmi a onda noti):
// +2,5 kg parte alta, +5 kg parte bassa.
const FORZA_CAP_UPPER_KG = 2.5, FORZA_CAP_LOWER_KG = 5;
const forzaIsLower = (group) => group === "Gambe" || group === "Quadricipiti" || group === "Femorali" || group === "Glutei";

const round25 = (kg) => Math.round(kg / 2.5) * 2.5;

/* Settimana dell'onda per una settimana del ciclo (1-based). Ultima settimana del ciclo = scarico.
   INFERENZA dichiarata: con cicli non multipli di 3 (+1) l'onda riparte da 1 ogni 3 settimane e
   l'ultima onda può restare incompleta; il ciclo consigliato è 7. */
function forzaWeekFor(cycleWeek, cycleLength = FORZA_CYCLE_WEEKS) {
  if (!(cycleWeek >= 1)) return null;
  if (cycleWeek >= cycleLength) return { deload: true };
  const waveWeek = ((cycleWeek - 1) % 3) + 1;
  return { deload: false, waveWeek, wave: Math.floor((cycleWeek - 1) / 3) + 1 };
}

/* Prescrizione di una seduta per un esercizio principale.
   e1rm: massimale stimato in kg (0/null = esercizio nuovo); roundFn: arrotondamento all'attrezzo
   dell'app (roundLoadFor); introSessions: sedute di avvio già fatte. */
function forzaPrescription({ e1rm, cycleWeek, cycleLength = FORZA_CYCLE_WEEKS, roundFn = round25, introSessions = 0 }) {
  const wk = forzaWeekFor(cycleWeek, cycleLength);
  if (!wk) return null;
  if (!(e1rm > 0) || introSessions < FORZA_INTRO.weeks) {
    if (wk.deload) return { mode: "deload", sets: FORZA_DELOAD.sets, reps: FORZA_DELOAD.reps, loadKg: e1rm > 0 ? roundFn(e1rm * FORZA_DELOAD.pct) : null, pct: FORZA_DELOAD.pct, rir: 3 };
    return { mode: "intro", sets: FORZA_INTRO.sets, repsMin: FORZA_INTRO.repsMin, repsMax: FORZA_INTRO.repsMax, rir: FORZA_INTRO.rir, loadKg: e1rm > 0 ? roundFn(e1rm / forzaRmFactor(FORZA_INTRO.repsMax + FORZA_INTRO.rir)) : null };
  }
  if (wk.deload) return { mode: "deload", sets: FORZA_DELOAD.sets, reps: FORZA_DELOAD.reps, pct: FORZA_DELOAD.pct, loadKg: roundFn(e1rm * FORZA_DELOAD.pct), rir: 3 };
  const w = FORZA_WAVE[wk.waveWeek - 1];
  return { mode: "wave", waveWeek: w.waveWeek, wave: wk.wave, sets: w.sets, reps: w.reps, pct: w.pct, loadKg: roundFn(e1rm * w.pct), expectedRir: forzaExpectedRir(w), lastSetOpen: !!w.lastSetOpen };
}

// Avviso attrezzo (Proposta §4.1): se un salto dell'attrezzo vale più del passo dell'onda (5%),
// le percentuali non sono rispettabili. L'app accetta l'esercizio ma avvisa.
function forzaStepTooCoarse(loadKg, stepKg) {
  return loadKg > 0 && stepKg > 0 && stepKg / loadKg > 0.05;
}

/* Massimale di partenza dallo storico: la stima migliore tra le serie da 3 a 10 ripetizioni
   delle ultime sedute (guida Volume §15.1: stima affidabile da serie di 3-8; la curva dell'app
   resta continua fino a 10). sets: [{ weightKg, reps }]. */
function forzaE1RMFromSets(sets) {
  const est = (sets || []).filter((s) => s.weightKg > 0 && s.reps >= 3 && s.reps <= 10).map((s) => forzaE1RM(s.weightKg, s.reps));
  return est.length ? Math.max(...est) : 0;
}

/* Autoregolazione (Proposta §4.4). Restituisce SOLO una proposta: la scheda non cambia mai da sola.
   sessions: sedute del principale nel ciclo in corso, dalla più vecchia alla più recente:
   [{ waveWeek, deload?, prescribed: { sets, reps, loadKg }, done: [{ weightKg, reps }], rirLast }]
   current: massimale in uso; cycleStartE1rm: massimale all'inizio del ciclo (per il tetto).
   INFERENZA dichiarata: "margine più alto del previsto di 2 o più" = margine dichiarato ≥ margine
   atteso arrotondato + 2 (atteso: 3 · 2 · 2). */
function forzaAutoregulate({ sessions, current, cycleStartE1rm, group }) {
  const list = (sessions || []).filter((s) => !s.deload);
  const last = list[list.length - 1];
  if (!last || !(current > 0)) return { action: "none" };
  const cap = forzaIsLower(group) ? FORZA_CAP_LOWER_KG : FORZA_CAP_UPPER_KG;
  const capUp = (v) => Math.min(v, (cycleStartE1rm > 0 ? cycleStartE1rm : current) + cap);
  const completed = (s) => s.done.length >= s.prescribed.sets && s.done.slice(0, s.prescribed.sets).every((d, i) => {
    const isOpenLast = s.waveWeek === 3 && i === s.prescribed.sets - 1;
    return d.reps >= (isOpenLast ? Math.min(3, s.prescribed.reps) : s.prescribed.reps);
  });
  const bestFromSession = (s) => forzaE1RMFromSets(s.done.map((d) => ({ weightKg: d.weightKg, reps: d.reps })));

  // Settimana 3: l'ultima serie decide il nuovo massimale
  if (last.waveWeek === 3 && last.done.length) {
    const lastSet = last.done[Math.min(last.done.length, last.prescribed.sets) - 1];
    if (lastSet && lastSet.reps >= 3) {
      const est = forzaE1RM(lastSet.weightKg, lastSet.reps);
      const next = round25(est > current ? capUp(est) : est);
      return { action: next > current ? "raise" : next < current ? "lower" : "keep", e1rm: next, reason: "settimana3" };
    }
    if (lastSet) return { action: "lower", e1rm: round25(bestFromSession(last) || current * 0.95), restartWave: true, reason: "settimana3_sotto3" };
  }
  // Due sedute di fila non completate → massimale ricalcolato dalla serie reale
  const prev = list[list.length - 2];
  if (prev && !completed(prev) && !completed(last)) {
    const est = Math.max(bestFromSession(prev), bestFromSession(last));
    if (est > 0 && est < current) return { action: "lower", e1rm: round25(est), reason: "due_non_completate" };
  }
  // Una seduta non completata → stesso carico, nessun aumento
  if (!completed(last)) return { action: "hold", e1rm: current, reason: "non_completata" };
  // Margine molto più alto del previsto per 2 sedute → +2,5% (entro il tetto del ciclo)
  const tooEasy = (s) => {
    const w = FORZA_WAVE[(s.waveWeek || 1) - 1];
    return completed(s) && s.rirLast != null && s.rirLast >= Math.round(forzaExpectedRir(w)) + 2;
  };
  if (prev && tooEasy(prev) && tooEasy(last)) {
    const next = round25(capUp(current * 1.025));
    if (next > current) return { action: "raise", e1rm: next, reason: "margine_alto" };
  }
  return { action: "none", e1rm: current };
}

export {
  forzaRmFactor, forzaE1RM, forzaRepsAtPct,
  FORZA_WAVE, FORZA_DELOAD, FORZA_INTRO, FORZA_CYCLE_WEEKS, FORZA_CAP_UPPER_KG, FORZA_CAP_LOWER_KG,
  forzaExpectedRir, forzaIsLower, forzaWeekFor, forzaPrescription, forzaStepTooCoarse,
  forzaE1RMFromSets, forzaAutoregulate,
};
