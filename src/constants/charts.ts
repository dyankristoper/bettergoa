const kapwa = (step: string) => `var(--color-kapwa-${step})`;

// Standardized BetterGoa chart theme, built on the maroon and gold Kapwa ramps
export const CHART_THEME = {
  grid: kapwa('gray-100'),
  text: kapwa('gray-700'),
  surface: kapwa('neutral-50'),
  fontSize: 12,
  fontWeight: 600,
};

/*
 * Categorical order, validated for lightness band, chroma, and adjacent-pair
 * colour-vision separation on white (dataviz validate_palette.js). Maroon and
 * gold lead; gold sits below 3:1 against white, so charts using it keep a
 * legend and tooltips. Assign in this order and do not reorder by rank.
 */
export const CHART_SERIES_COLORS = [
  kapwa('brand-500'),
  kapwa('orange-500'),
  kapwa('blue-700'),
  kapwa('green-600'),
  kapwa('purple-600'),
  kapwa('orange-600'),
  kapwa('blue-400'),
  kapwa('purple-800'),
] as const;

// Helper for Standard Axis Props
export const standardAxisProps = {
  axisLine: false,
  tickLine: false,
  tick: {
    fontSize: CHART_THEME.fontSize,
    fontWeight: CHART_THEME.fontWeight,
    fill: CHART_THEME.text,
  },
} as const;
