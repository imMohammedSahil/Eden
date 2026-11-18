/**
 * riskScoring.js — Unified mathematical risk scoring for Eden Intelligence
 * Ensures identical calculation across Dashboard, PrintReport, and ExportMenu.
 */

export const VERDICT_WEIGHTS = {
  false: 1.0,
  likely_false: 1.0,
  high_risk: 1.0,
  misleading: 0.85,
  misleading_context: 0.85,
  unverifiable: 0.4,
  unverified: 0.4,
  satire: 0.2,
  opinion_or_satire: 0.2,
  plausible: 0.15,
  verified: 0.0,
  true: 0.0,
  verified_likely_true: 0.0,
};

export function getClaimVerdictKey(claim = {}) {
  const raw = (
    claim.verdict ??
    claim.classification ??
    claim.classification_label ??
    claim.label ??
    'unverifiable'
  )
    .toString()
    .toLowerCase()
    .replace(/\s+/g, '_');
  return raw;
}

export function calcRiskScore(claims = [], fallbackScore = null) {
  if (!claims || !claims.length) {
    if (fallbackScore != null) {
      const num = Number(fallbackScore);
      const score = num <= 1 ? Math.round(num * 100) : Math.round(num);
      const level = score >= 65 ? 'high' : score >= 35 ? 'medium' : 'low';
      return { score, level };
    }
    return { score: 0, level: 'low' };
  }

  const total = claims.reduce((acc, c) => {
    const raw = getClaimVerdictKey(c);
    let weight = 0.4;
    if (raw in VERDICT_WEIGHTS) {
      weight = VERDICT_WEIGHTS[raw];
    } else if (raw.includes('true') || raw.includes('verified')) {
      weight = 0.0;
    } else if (raw.includes('plausible')) {
      weight = 0.15;
    } else if (raw.includes('mislead')) {
      weight = 0.85;
    } else if (raw.includes('false') || raw.includes('risk')) {
      weight = 1.0;
    }
    return acc + weight;
  }, 0);

  const score = Math.round((total / claims.length) * 100);
  const level = score >= 65 ? 'high' : score >= 35 ? 'medium' : 'low';
  return { score, level };
}
