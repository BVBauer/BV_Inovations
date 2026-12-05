/** Shapes for the Quick Verdict box (see src/components/QuickVerdict.astro). */
export interface Pick { tool: string; reason: string }
export interface QuickVerdictPicks {
  overall: Pick;   // Best Overall
  free: Pick;      // Best Free / Starter Value
  teams: Pick;     // Best for Teams
  note?: { text: string; tool: string };   // optional "pick the other tool instead if…" line
}
