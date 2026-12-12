export const colors = {
  primary: '#0c2039', text: '#14263d', secondary: '#53677c', background: '#ffffff',
  surface: '#eef2f6', border: '#d9e1e9', accent: '#b09660', accentOnDark: '#c9ae76',
  onDark: '#f6f8fa', mutedOnDark: '#b6c6d6', darkSurface: '#19314d', focus: '#d69b37',
  evidence: '#176b60', evidenceSurface: '#eaf3f0',
  caution: '#a34d35', cautionSurface: '#fbefe9',
} as const;
export const fontFamily = '"Noto Sans JP", Arial, "Noto Sans CJK JP", Meiryo, sans-serif';
export const pptxFont = 'Noto Sans CJK JP';
export const cssVariables = Object.fromEntries(Object.entries(colors).map(([key, value]) => [
  `--color-${key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}`, value,
]));
