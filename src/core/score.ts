export function validateRiceValues(reach: number, impact: number, confidence: number, effort: number): void {
  const values = [reach, impact, confidence, effort];
  for (const v of values) {
    if (!Number.isInteger(v) || v < 1 || v > 5) {
      throw new Error("RICE values must be integers between 1 and 5");
    }
  }
}

export function calculateRice(reach: number, impact: number, confidence: number, effort: number): number {
  validateRiceValues(reach, impact, confidence, effort);
  const score = (reach * impact * confidence) / effort;
  return Number(score.toFixed(2));
}
