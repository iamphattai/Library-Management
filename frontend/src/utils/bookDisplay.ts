import type { BookCopyCondition, BookCopyStatus } from '@/types';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '');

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

/**
 * Lấy bảng màu bìa sách tối giản theo mã thể loại (dùng chung Public Catalog & Modal 13).
 */
export function getBookCoverPalette(maTheLoai?: string | null): CoverPalette {
  if (!maTheLoai) return DEFAULT_PALETTE;
  return CATEGORY_PALETTES[maTheLoai] ?? DEFAULT_PALETTE;
}

/**
 * Chuẩn hóa đường dẫn ảnh tĩnh (/uploads/...) thành URL đầy đủ trỏ tới Backend API.
 */
export function resolveBookAssetUrl(path?: string | null): string | null {
  if (!path || path.trim() === '') return null;
  const trimmed = path.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `${API_BASE_URL}${trimmed.startsWith('/') ? trimmed : `/${trimmed}`}`;
}

const SAFE_HTML_TAGS = new Set([
  'P',
  'BR',
  'UL',
  'OL',
  'LI',
  'STRONG',
  'B',
  'EM',
  'I',
  'U',
  'H3',
  'H4',
  'BLOCKQUOTE',
]);

const DANGEROUS_TAGS = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH']);

/**
 * Làm sạch HTML mô tả sách tầng 2 ở client theo allowlist thẻ định dạng, loại bỏ mọi thuộc tính chống XSS.
 */
export function sanitizeBookHtml(rawHtml?: string | null): string | null {
  if (!rawHtml || rawHtml.trim() === '') return null;
  if (typeof DOMParser === 'undefined') return null;

  const doc = new DOMParser().parseFromString(rawHtml, 'text/html');
  const sanitizeNode = (node: Node): Node | null => {
    if (node.nodeType === Node.TEXT_NODE) {
      return document.createTextNode(node.textContent ?? '');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return null;
    }

    const el = node as Element;
    const tag = el.tagName.toUpperCase();
    if (DANGEROUS_TAGS.has(tag)) {
      return null;
    }

    if (!SAFE_HTML_TAGS.has(tag)) {
      const frag = document.createDocumentFragment();
      el.childNodes.forEach((child) => {
        const cleaned = sanitizeNode(child);
        if (cleaned) frag.appendChild(cleaned);
      });
      return frag;
    }

    const cleanEl = document.createElement(tag.toLowerCase());
    el.childNodes.forEach((child) => {
      const cleaned = sanitizeNode(child);
      if (cleaned) cleanEl.appendChild(cleaned);
    });
    return cleanEl;
  };

  const container = document.createElement('div');
  doc.body.childNodes.forEach((child) => {
    const cleaned = sanitizeNode(child);
    if (cleaned) container.appendChild(cleaned);
  });

  const html = container.innerHTML.trim();
  return html !== '' ? html : null;
}

export interface BookCopyLike {
  TrangThai: BookCopyStatus;
  TinhTrang: BookCopyCondition;
  ViTriKe?: string;
}

export interface BookCopyStatusMeta {
  key: 'available' | 'borrowed' | 'damaged';
  label: string;
  className: string;
}

/**
 * Chuẩn hóa nhãn và style badge trạng thái bản sao cuốn sách (dùng chung Catalog & Modal 13).
 */
export function getBookCopyStatusMeta(copy: BookCopyLike): BookCopyStatusMeta {
  if (copy.TinhTrang === 'Bị Hỏng') {
    return {
      key: 'damaged',
      label: 'Bị hỏng',
      className: 'border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]',
    };
  }
  if (copy.TrangThai === 'Sẵn sàng') {
    return {
      key: 'available',
      label: 'Sẵn sàng',
      className: 'border-[#BBF7D0] bg-[#ECFDF5] text-[#15803D]',
    };
  }
  return {
    key: 'borrowed',
    label: 'Đang mượn',
    className: 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
  };
}

/**
 * Đếm số bản sao thực sự sẵn sàng cho mượn (TrangThai = 'Sẵn sàng' & TinhTrang = 'Bình Thường').
 */
export function countAvailableCopies(copies: readonly BookCopyLike[]): number {
  return copies.filter(
    (copy) => copy.TrangThai === 'Sẵn sàng' && copy.TinhTrang === 'Bình Thường',
  ).length;
}

/**
 * Trích danh sách vị trí kệ duy nhất, ưu tiên kệ còn bản sao sẵn sàng lên trước.
 */
export function extractUniqueShelves(copies: readonly BookCopyLike[]): string[] {
  const shelfState = new Map<string, boolean>();
  for (const copy of copies) {
    const shelf = copy.ViTriKe?.trim();
    if (!shelf) continue;
    const isAvail = copy.TrangThai === 'Sẵn sàng' && copy.TinhTrang === 'Bình Thường';
    shelfState.set(shelf, (shelfState.get(shelf) ?? false) || isAvail);
  }

  return Array.from(shelfState.entries())
    .sort((a, b) => {
      if (a[1] !== b[1]) return a[1] ? -1 : 1;
      return a[0].localeCompare(b[0], 'vi');
    })
    .map(([shelf]) => shelf);
}
