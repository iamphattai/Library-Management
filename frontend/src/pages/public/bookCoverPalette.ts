export interface CoverPalette {
  bg: string;
  fg: string;
  spine: string;
}

const DEFAULT_PALETTE: CoverPalette = {
  bg: '#F5F5F5',
  fg: '#404040',
  spine: '#D4D4D4',
};

const CATEGORY_PALETTES: Record<string, CoverPalette> = {
  TL01: { bg: '#EFF6FF', fg: '#1D4ED8', spine: '#BFDBFE' },
  TL02: { bg: '#ECFDF5', fg: '#15803D', spine: '#A7F3D0' },
  TL03: { bg: '#F0FDFA', fg: '#0F766E', spine: '#99F6E4' },
  TL04: { bg: '#EEF2FF', fg: '#4338CA', spine: '#C7D2FE' },
  TL05: { bg: '#FFFBEB', fg: '#B45309', spine: '#FDE68A' },
  TL06: { bg: '#F0F9FF', fg: '#0369A1', spine: '#BAE6FD' },
  TL07: { bg: '#FDF2F8', fg: '#BE185D', spine: '#FBCFE8' },
  TL08: { bg: '#FFF7ED', fg: '#C2410C', spine: '#FED7AA' },
  TL09: { bg: '#F5F5F4', fg: '#44403C', spine: '#D6D3D1' },
  TL10: { bg: '#ECFEFF', fg: '#0E7490', spine: '#A5F3FC' },
  TL11: { bg: '#FAF5FF', fg: '#7E22CE', spine: '#E9D5FF' },
  TL12: { bg: '#FEF2F2', fg: '#B91C1C', spine: '#FECACA' },
};

export function getBookCoverPalette(maTheLoai?: string | null): CoverPalette {
  if (!maTheLoai) return DEFAULT_PALETTE;
  return CATEGORY_PALETTES[maTheLoai] ?? DEFAULT_PALETTE;
}
