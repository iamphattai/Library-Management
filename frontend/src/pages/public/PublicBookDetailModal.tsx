import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calendar,
  MapPin,
  RefreshCw,
  Tag,
  X,
  ZoomIn,
} from 'lucide-react';
import { getApiErrorMessage } from '@/services/api';
import { publicService, resolvePublicAssetUrl } from '@/services/publicService';
import type { PublicBook, PublicBookCopy, PublicBookDetail } from '@/types';
import { cn } from '@/utils/cn';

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

/**
 * Làm sạch HTML mô tả sách tầng 2 ở client theo allowlist thẻ định dạng, loại bỏ mọi thuộc tính.
 */
function sanitizeDescriptionHtml(rawHtml?: string | null): string | null {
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
    if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH'].includes(tag)) {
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

function getCopyBadge(copy: PublicBookCopy): { label: string; className: string } {
  if (copy.TinhTrang === 'Bị Hỏng') {
    return {
      label: 'Bị hỏng',
      className: 'border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]',
    };
  }
  if (copy.TrangThai === 'Sẵn sàng') {
    return {
      label: 'Sẵn sàng',
      className: 'border-[#BBF7D0] bg-[#ECFDF5] text-[#15803D]',
    };
  }
  return {
    label: 'Đang mượn',
    className: 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
  };
}

interface PublicBookDetailModalProps {
  bookPreview: PublicBook | null;
  onClose: () => void;
}

/**
 * Modal Chi tiết Đầu sách công khai (chỉ đọc) trên cổng /catalog.
 */
export function PublicBookDetailModal({ bookPreview, onClose }: PublicBookDetailModalProps) {
  const [detail, setDetail] = useState<PublicBookDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const maDauSach = bookPreview?.MaDauSach ?? null;

  useEffect(() => {
    if (!maDauSach) {
      setDetail(null);
      setError(null);
      setIsLightboxOpen(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    setActiveImageIdx(0);
    setFailedImages({});
    setIsLightboxOpen(false);

    publicService
      .getBookDetail(maDauSach, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        if (res.success && res.data) {
          setDetail(res.data);
        } else {
          setError('Không thể tải chi tiết đầu sách.');
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(getApiErrorMessage(err, 'Không thể tải chi tiết đầu sách.'));
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [maDauSach, reloadKey]);

  // Khóa cuộn nền & đóng bằng ESC (đóng Lightbox trước nếu đang mở)
  useEffect(() => {
    if (!maDauSach) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (isLightboxOpen) {
          setIsLightboxOpen(false);
        } else {
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [maDauSach, isLightboxOpen, onClose]);

  const currentBook = detail ?? bookPreview;
  const palette = getBookCoverPalette(currentBook?.MaTheLoai);

  const galleryUrls = useMemo(() => {
    if (!detail?.HinhAnh?.length) return [];
    return detail.HinhAnh.map((img) => ({
      id: String(img.Id),
      url: resolvePublicAssetUrl(img.DuongDan),
    })).filter((item): item is { id: string; url: string } => Boolean(item.url));
  }, [detail]);

  const activeImage = galleryUrls[activeImageIdx] ?? galleryUrls[0] ?? null;
  const safeDescriptionHtml = useMemo(
    () => sanitizeDescriptionHtml(detail?.MoTa ?? bookPreview?.MoTa ?? null),
    [detail?.MoTa, bookPreview?.MoTa],
  );

  if (!bookPreview) return null;

  const copies = detail?.CuonSach ?? [];
  const availableCount = currentBook?.SoLuongCon ?? 0;
  const totalCount = currentBook?.TongSoLuong ?? 0;
  const isOutOfStock = availableCount === 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="public-book-detail-title"
        className="flex max-h-[90vh] w-full max-w-[820px] flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xl"
      >
        {/* Header tối chuẩn BookHub */}
        <div className="flex items-start justify-between gap-4 bg-[#171717] px-5 py-4 text-white">
          <div className="min-w-0">
            <p className="font-mono text-[11px] font-medium tracking-wider text-neutral-400 uppercase">
              {bookPreview.MaDauSach}
            </p>
            <h2
              id="public-book-detail-title"
              className="mt-0.5 truncate text-base font-bold leading-snug sm:text-lg"
            >
              {currentBook?.TenSach}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chi tiết đầu sách"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-neutral-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Nội dung chính */}
        <div className="flex-1 overflow-y-auto p-5">
          {error ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-6 py-10 text-center">
              <AlertCircle className="h-8 w-8 text-[#DC2626]" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium text-[#991B1B]">{error}</p>
              <button
                type="button"
                onClick={() => setReloadKey((k) => k + 1)}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#171717] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#262626]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Thử lại
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Khối thông tin đầu sách */}
              <div className="flex flex-col gap-5 sm:flex-row">
                {/* Cột ảnh bìa 2:3 */}
                <div className="mx-auto w-[148px] shrink-0 sm:mx-0">
                  {activeImage && !failedImages[activeImage.url] ? (
                    <button
                      type="button"
                      onClick={() => setIsLightboxOpen(true)}
                      aria-label="Phóng to ảnh bìa"
                      className="group relative block h-[214px] w-full overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#FAFAFA]"
                    >
                      <img
                        src={activeImage.url}
                        alt={currentBook?.TenSach ?? 'Ảnh bìa sách'}
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [activeImage.url]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                      <span className="absolute right-2 bottom-2 flex h-7 w-7 items-center justify-center rounded-md bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100">
                        <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </button>
                  ) : (
                    <div
                      style={{
                        backgroundColor: palette.bg,
                        borderColor: palette.spine,
                      }}
                      className="flex h-[214px] w-full overflow-hidden rounded-lg border"
                    >
                      <span
                        style={{ backgroundColor: palette.spine }}
                        className="w-[7px] shrink-0"
                        aria-hidden="true"
                      />
                      <div className="flex flex-1 flex-col items-center justify-between px-3 py-4">
                        <span
                          style={{ color: palette.fg }}
                          className="font-mono text-[11px] font-bold"
                        >
                          {bookPreview.MaDauSach}
                        </span>
                        <BookOpen
                          style={{ color: palette.fg }}
                          className="h-9 w-9"
                          aria-hidden="true"
                        />
                        <div className="flex flex-col items-center gap-1.5">
                          <span
                            style={{ backgroundColor: palette.spine }}
                            className="h-1 w-14 rounded-full"
                          />
                          <span
                            style={{ backgroundColor: palette.spine }}
                            className="h-1 w-9 rounded-full opacity-70"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {galleryUrls.length > 1 && (
                    <div className="mt-2 grid grid-cols-4 gap-1.5">
                      {galleryUrls.map((img, idx) => (
                        <button
                          key={img.id}
                          type="button"
                          onClick={() => setActiveImageIdx(idx)}
                          aria-label={`Xem ảnh ${idx + 1}`}
                          className={cn(
                            'h-10 overflow-hidden rounded border transition-colors',
                            idx === activeImageIdx
                              ? 'border-[#171717]'
                              : 'border-[#E5E7EB] hover:border-[#A3A3A3]',
                          )}
                        >
                          <img src={img.url} alt="" className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Cột thông số & mô tả */}
                <div className="min-w-0 flex-1 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {currentBook?.TenTheLoai && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-[#F5F5F5] px-2.5 py-1 text-xs font-medium text-[#525252]">
                        <Tag className="h-3 w-3" aria-hidden="true" />
                        {currentBook.TenTheLoai}
                      </span>
                    )}
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold',
                        isOutOfStock
                          ? 'border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]'
                          : 'border-[#BBF7D0] bg-[#ECFDF5] text-[#15803D]',
                      )}
                    >
                      <span
                        className={cn(
                          'h-1.5 w-1.5 rounded-full',
                          isOutOfStock ? 'bg-[#DC2626]' : 'bg-[#43A047]',
                        )}
                      />
                      {isOutOfStock
                        ? `Tạm hết (0/${totalCount})`
                        : `Còn ${availableCount}/${totalCount} cuốn`}
                    </span>
                  </div>

                  {/* 4 ô thông số gọn */}
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    <div className="rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] px-3 py-2">
                      <p className="text-[11px] text-[#737373]">Mã đầu sách</p>
                      <p className="mt-0.5 font-mono text-xs font-bold text-[#171717]">
                        {bookPreview.MaDauSach}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] px-3 py-2">
                      <p className="text-[11px] text-[#737373]">Năm XB</p>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-bold text-[#171717]">
                        <Calendar className="h-3 w-3 text-[#737373]" aria-hidden="true" />
                        {currentBook?.NamXuatBan ?? '—'}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] px-3 py-2">
                      <p className="text-[11px] text-[#737373]">Tổng bản sao</p>
                      <p className="mt-0.5 font-mono text-xs font-bold text-[#171717]">
                        {totalCount} cuốn
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] px-3 py-2">
                      <p className="text-[11px] text-[#737373]">Sẵn sàng</p>
                      <p
                        className={cn(
                          'mt-0.5 font-mono text-xs font-bold',
                          isOutOfStock ? 'text-[#DC2626]' : 'text-[#15803D]',
                        )}
                      >
                        {availableCount} cuốn
                      </p>
                    </div>
                  </div>

                  {/* Tác giả & Nhà xuất bản */}
                  <div className="space-y-1 text-xs text-[#525252]">
                    <p>
                      <span className="font-medium text-[#737373]">Tác giả:</span>{' '}
                      <span className="font-medium text-[#171717]">
                        {currentBook?.TacGia || 'Đang cập nhật'}
                      </span>
                    </p>
                    <p>
                      <span className="font-medium text-[#737373]">Nhà xuất bản:</span>{' '}
                      <span className="text-[#171717]">
                        {currentBook?.NhaXuatBan || 'Đang cập nhật'}
                      </span>
                    </p>
                  </div>

                  {/* Mô tả đầu sách (đã sanitize 2 lớp BE + FE) */}
                  <div>
                    <h3 className="text-xs font-semibold tracking-wide text-[#737373] uppercase">
                      Giới thiệu nội dung
                    </h3>
                    {isLoading && !detail ? (
                      <div className="mt-2 space-y-2">
                        <div className="h-3.5 w-full animate-pulse rounded bg-neutral-200" />
                        <div className="h-3.5 w-5/6 animate-pulse rounded bg-neutral-200" />
                      </div>
                    ) : safeDescriptionHtml ? (
                      <div
                        className="mt-1.5 space-y-2 text-[13px] leading-relaxed text-[#404040] [&_li]:ml-5 [&_li]:list-disc [&_ol]:ml-5 [&_ol]:list-decimal [&_strong]:font-semibold [&_strong]:text-[#171717]"
                        dangerouslySetInnerHTML={{ __html: safeDescriptionHtml }}
                      />
                    ) : (
                      <p className="mt-1.5 text-[13px] italic text-[#737373]">
                        Chưa có mô tả cho đầu sách này.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Bảng danh sách bản sao & vị trí kệ */}
              <div>
                <h3 className="mb-2.5 text-sm font-bold text-[#171717]">
                  Vị trí kệ &amp; Tình trạng bản sao
                </h3>
                <div className="overflow-x-auto rounded-lg border border-[#E5E7EB]">
                  <table className="w-full min-w-[440px] table-fixed border-collapse text-left text-xs">
                    <thead>
                      <tr className="bg-[#171717] text-[11px] font-semibold tracking-wider text-white uppercase">
                        <th className="w-[120px] px-4 py-2.5">Mã cuốn</th>
                        <th className="px-4 py-2.5">Vị trí kệ</th>
                        <th className="w-[140px] px-4 py-2.5 text-center">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F3F4F6] bg-white">
                      {isLoading && !detail ? (
                        Array.from({ length: 3 }).map((_, idx) => (
                          <tr key={idx}>
                            <td className="px-4 py-3">
                              <div className="h-3.5 w-14 animate-pulse rounded bg-neutral-200" />
                            </td>
                            <td className="px-4 py-3">
                              <div className="h-3.5 w-36 animate-pulse rounded bg-neutral-200" />
                            </td>
                            <td className="px-4 py-3">
                              <div className="mx-auto h-5 w-20 animate-pulse rounded-full bg-neutral-200" />
                            </td>
                          </tr>
                        ))
                      ) : copies.length === 0 ? (
                        <tr>
                          <td colSpan={3} className="px-4 py-6 text-center text-[#737373]">
                            Hiện chưa có bản sao vật lý nào cho đầu sách này.
                          </td>
                        </tr>
                      ) : (
                        copies.map((copy) => {
                          const badge = getCopyBadge(copy);
                          return (
                            <tr key={copy.MaCuonSach} className="hover:bg-[#FAFAFA]">
                              <td className="px-4 py-2.5 font-mono font-semibold text-[#171717]">
                                {copy.MaCuonSach}
                              </td>
                              <td className="px-4 py-2.5 text-[#525252]">
                                <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                                  <MapPin
                                    className="h-3.5 w-3.5 shrink-0 text-[#737373]"
                                    aria-hidden="true"
                                  />
                                  <span>{copy.ViTriKe}</span>
                                </span>
                              </td>
                              <td className="px-4 py-2.5 text-center">
                                <span
                                  className={cn(
                                    'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                                    badge.className,
                                  )}
                                >
                                  {badge.label}
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer chỉ đọc */}
        <div className="flex items-center justify-end border-t border-[#E5E7EB] bg-[#FAFAFA] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#171717] transition-colors hover:bg-[#F5F5F5]"
          >
            Đóng
          </button>
        </div>
      </div>

      {/* Lightbox xem ảnh lớn */}
      {isLightboxOpen && activeImage && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setIsLightboxOpen(false);
            }
          }}
        >
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            aria-label="Đóng ảnh phóng to"
            className="fixed top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <img
            src={activeImage.url}
            alt={currentBook?.TenSach ?? 'Ảnh phóng to'}
            className="max-h-[88vh] max-w-[92vw] rounded-lg object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}

export default PublicBookDetailModal;
