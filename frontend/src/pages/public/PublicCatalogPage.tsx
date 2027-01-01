import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  LogIn,
  MapPin,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { getApiErrorMessage } from '@/services/api';
import { publicService, resolvePublicAssetUrl } from '@/services/publicService';
import { useAuthStore } from '@/store/authStore';
import type {
  PaginationMeta,
  PublicBook,
  PublicBookSort,
  PublicBookStatusFilter,
  PublicCatalogFilterCounts,
  PublicCatalogSummary,
  PublicCategory,
} from '@/types';
import { cn } from '@/utils/cn';
import { getBookCoverPalette } from '@/utils/bookDisplay';
import { PublicBookDetailModal } from './PublicBookDetailModal';

const PAGE_LIMIT = 6;
const VALID_STATUS: PublicBookStatusFilter[] = ['all', 'available', 'out_of_stock'];
const VALID_SORT: PublicBookSort[] = ['title_asc', 'title_desc', 'newest', 'available_desc'];

const EMPTY_SUMMARY: PublicCatalogSummary = {
  totalBooks: 0,
  totalCopies: 0,
  availableCopies: 0,
  availableTitles: 0,
  outOfStockTitles: 0,
  totalCategories: 0,
};

const EMPTY_FILTER_COUNTS: PublicCatalogFilterCounts = {
  all: 0,
  available: 0,
  outOfStock: 0,
};

const EMPTY_PAGINATION: PaginationMeta = {
  page: 1,
  limit: PAGE_LIMIT,
  total: 0,
  totalPages: 0,
};

function parseStatusParam(value: string | null): PublicBookStatusFilter {
  if (value && VALID_STATUS.includes(value as PublicBookStatusFilter)) {
    return value as PublicBookStatusFilter;
  }
  return 'all';
}

function parseSortParam(value: string | null): PublicBookSort {
  if (value && VALID_SORT.includes(value as PublicBookSort)) {
    return value as PublicBookSort;
  }
  return 'title_asc';
}

function parsePageParam(value: string | null): number {
  const num = Number(value);
  return Number.isInteger(num) && num >= 1 ? num : 1;
}

function buildPageNumbers(current: number, totalPages: number): number[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }
  const start = Math.max(1, Math.min(current - 2, totalPages - 4));
  return Array.from({ length: 5 }, (_, idx) => start + idx);
}

interface FilterOption {
  value: string;
  label: string;
}

interface FilterSelectProps {
  value: string;
  options: FilterOption[];
  ariaLabel: string;
  onChange: (value: string) => void;
  leadingIcon?: 'sort';
  className?: string;
}

function FilterSelect({
  value,
  options,
  ariaLabel,
  onChange,
  leadingIcon,
  className,
}: FilterSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const selectedOption = options.find((opt) => opt.value === value) ?? options[0];

  return (
    <div ref={containerRef} className={cn('relative shrink-0', className)}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          'flex h-10 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 text-xs font-medium text-[#171717] transition-colors',
          isOpen ? 'border-[#171717]' : 'border-[#E5E7EB] hover:border-[#D4D4D4]',
        )}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          {leadingIcon === 'sort' && (
            <ArrowUpDown className="h-[13px] w-[13px] shrink-0 text-[#737373]" aria-hidden="true" />
          )}
          <span className="truncate">{selectedOption?.label}</span>
        </span>
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 shrink-0 text-[#737373] transition-transform',
            isOpen && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className="absolute right-0 left-0 z-40 mt-1.5 max-h-64 overflow-y-auto rounded-lg border border-[#E5E7EB] bg-white p-1 shadow-lg sm:min-w-[200px] sm:left-auto"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-xs transition-colors',
                    isSelected
                      ? 'bg-[#F5F5F5] font-semibold text-[#171717]'
                      : 'font-medium text-[#525252] hover:bg-[#FAFAFA] hover:text-[#171717]',
                  )}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#171717]" aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/**
 * Trang Tra cứu Sách công khai (/catalog) — bám sát thiết kế Figma Frame 26.
 * Hỗ trợ 2 chế độ: Độc giả (chưa đăng nhập) và Xem trước quản trị (ADMIN / NHANVIEN).
 */
export function PublicCatalogPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const isStaffPreview = Boolean(isAuthenticated && token && user);

  const urlQuery = searchParams.get('q') ?? '';
  const urlCategory = searchParams.get('category') ?? '';
  const urlStatus = parseStatusParam(searchParams.get('status'));
  const urlSort = parseSortParam(searchParams.get('sort'));
  const urlPage = parsePageParam(searchParams.get('page'));

  const [searchInput, setSearchInput] = useState(urlQuery);
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [books, setBooks] = useState<PublicBook[]>([]);
  const [summary, setSummary] = useState<PublicCatalogSummary>(EMPTY_SUMMARY);
  const [filterCounts, setFilterCounts] = useState<PublicCatalogFilterCounts>(EMPTY_FILTER_COUNTS);
  const [pagination, setPagination] = useState<PaginationMeta>(EMPTY_PAGINATION);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedBook, setSelectedBook] = useState<PublicBook | null>(null);
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});
  const requestSeqRef = useRef(0);

  // Đồng bộ ô tìm kiếm khi URL thay đổi từ bên ngoài (Back/Forward hoặc Xóa bộ lọc)
  useEffect(() => {
    setSearchInput(urlQuery);
  }, [urlQuery]);

  const updateParams = useCallback(
    (updates: {
      q?: string;
      category?: string;
      status?: PublicBookStatusFilter;
      sort?: PublicBookSort;
      page?: number;
    }) => {
      const next = new URLSearchParams(searchParams);

      if (updates.q !== undefined) {
        const trimmed = updates.q.trim();
        if (trimmed) next.set('q', trimmed);
        else next.delete('q');
      }
      if (updates.category !== undefined) {
        if (updates.category) next.set('category', updates.category);
        else next.delete('category');
      }
      if (updates.status !== undefined) {
        if (updates.status !== 'all') next.set('status', updates.status);
        else next.delete('status');
      }
      if (updates.sort !== undefined) {
        if (updates.sort !== 'title_asc') next.set('sort', updates.sort);
        else next.delete('sort');
      }
      if (updates.page !== undefined) {
        if (updates.page > 1) next.set('page', String(updates.page));
        else next.delete('page');
      }

      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  // Debounce 350ms cho ô tìm kiếm duy nhất
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === urlQuery) return;

    const timer = window.setTimeout(() => {
      updateParams({ q: trimmed, page: 1 });
    }, 350);

    return () => window.clearTimeout(timer);
  }, [searchInput, urlQuery, updateParams]);

  // Tải danh sách thể loại công khai
  useEffect(() => {
    const controller = new AbortController();
    publicService
      .getCategories(controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        if (res.success && Array.isArray(res.data)) {
          setCategories(res.data);
        }
      })
      .catch(() => {
        // Bỏ qua lỗi phụ tải thể loại — vẫn giữ danh sách sách hoạt động
      });
    return () => controller.abort();
  }, [reloadKey]);

  // Tải danh sách đầu sách công khai kèm KPI & bộ đếm bộ lọc
  useEffect(() => {
    const controller = new AbortController();
    const seq = ++requestSeqRef.current;

    setIsLoading(true);
    setError(null);

    publicService
      .getBooks(
        {
          search: urlQuery,
          MaTheLoai: urlCategory,
          status: urlStatus,
          sort: urlSort,
          page: urlPage,
          limit: PAGE_LIMIT,
        },
        controller.signal,
      )
      .then((res) => {
        if (controller.signal.aborted || seq !== requestSeqRef.current) return;
        setBooks(res.data ?? []);
        setPagination(res.pagination ?? EMPTY_PAGINATION);
        setSummary(res.summary ?? EMPTY_SUMMARY);
        setFilterCounts(res.filterCounts ?? EMPTY_FILTER_COUNTS);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || seq !== requestSeqRef.current) return;
        setError(getApiErrorMessage(err, 'Không thể tải danh mục sách công khai.'));
      })
      .finally(() => {
        if (!controller.signal.aborted && seq === requestSeqRef.current) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [urlQuery, urlCategory, urlStatus, urlSort, urlPage, reloadKey]);

  const hasActiveFilters = Boolean(urlQuery || urlCategory || urlStatus !== 'all');

  const handleResetFilters = () => {
    setSearchInput('');
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const rangeStart = pagination.total > 0 ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const rangeEnd = Math.min(pagination.total, pagination.page * pagination.limit);
  const pageNumbers = buildPageNumbers(pagination.page, pagination.totalPages);

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#171717]">
      {/* Thanh Preview quản trị siêu gọn — chỉ hiển thị khi đã đăng nhập */}
      {isStaffPreview && (
        <div className="sticky top-0 z-30 flex h-10 w-full items-center justify-between gap-3 bg-[#171717] px-4 text-white sm:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#43A047]" aria-hidden="true" />
            <span className="truncate text-xs font-medium text-[#E5E5E5]">
              Đang xem chế độ Cổng Độc giả
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-white px-3 py-1 text-xs font-semibold text-[#171717] transition-colors hover:bg-[#F5F5F5]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Quay lại quản trị
          </button>
        </div>
      )}

      {/* Vùng nội dung chính */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-3.5 px-4 py-5 sm:px-8">
        {/* Page Header đồng bộ Frames 03–11 (không badge PUBLIC · Chỉ đọc) */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[10px] bg-[#171717] text-white">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="text-[#737373]">BookHub</span>
                <span className="text-[#A3A3A3]">/</span>
                <span className="font-medium text-[#171717]">Tra cứu công khai</span>
              </div>
              <h1 className="text-[22px] font-bold leading-7 tracking-tight text-[#171717]">
                Tra cứu Sách
              </h1>
              <p className="text-xs text-[#737373]">
                Tra cứu danh mục đầu sách, số lượng bản sao sẵn sàng và vị trí kệ tại thư viện.
              </p>
            </div>
          </div>

          {!isStaffPreview && (
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-[13px] font-medium text-[#171717] shadow-xs transition-colors hover:bg-[#FAFAFA]"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              Đăng nhập nội bộ
            </button>
          )}
        </header>

        {/* 3 thẻ KPI chuẩn format Frame 03 & 11 */}
        <section
          aria-label="Thống kê danh mục sách"
          className="grid grid-cols-1 gap-3.5 sm:grid-cols-3"
        >
          <button
            type="button"
            onClick={() => updateParams({ status: 'all', page: 1 })}
            className="bookhub-card flex h-[86px] w-full items-center justify-between gap-3 px-[18px] py-3.5 text-left transition-colors hover:border-[#D4D4D4]"
          >
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#737373]">Tổng đầu sách</p>
              <p className="mt-0.5 text-2xl font-bold leading-7 text-[#171717]">
                {isLoading && summary.totalBooks === 0 ? '—' : summary.totalBooks}
              </p>
              <p className="mt-0.5 truncate text-[11px] font-medium text-[#525252]">
                {summary.totalCategories} thể loại đang lưu hành
              </p>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#171717] text-white">
              <BookOpen className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => updateParams({ status: 'available', page: 1 })}
            className="bookhub-card flex h-[86px] w-full items-center justify-between gap-3 px-[18px] py-3.5 text-left transition-colors hover:border-[#D4D4D4]"
          >
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#737373]">Bản sao sẵn sàng</p>
              <p className="mt-0.5 text-2xl font-bold leading-7 text-[#171717]">
                {isLoading && summary.totalBooks === 0 ? '—' : summary.availableCopies}
              </p>
              <p className="mt-0.5 truncate text-[11px] font-medium text-[#15803D]">
                {summary.availableTitles}/{summary.totalBooks} đầu sách còn trên kệ
              </p>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#171717] text-white">
              <CheckCircle2 className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => updateParams({ status: 'out_of_stock', page: 1 })}
            className="bookhub-card flex h-[86px] w-full items-center justify-between gap-3 px-[18px] py-3.5 text-left transition-colors hover:border-[#D4D4D4]"
          >
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#737373]">Tạm hết trên kệ</p>
              <p className="mt-0.5 text-2xl font-bold leading-7 text-[#171717]">
                {isLoading && summary.totalBooks === 0 ? '—' : summary.outOfStockTitles}
              </p>
              <p
                className={cn(
                  'mt-0.5 truncate text-[11px] font-medium',
                  summary.outOfStockTitles > 0 ? 'text-[#DC2626]' : 'text-[#15803D]',
                )}
              >
                {summary.outOfStockTitles > 0
                  ? 'Đang được độc giả mượn hết'
                  : 'Tất cả đầu sách đều sẵn sàng'}
              </p>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#171717] text-white">
              <Clock className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
          </button>
        </section>

        {/* Thanh Tìm kiếm & Bộ lọc hợp nhất (1 ô tìm kiếm duy nhất) */}
        <section
          aria-label="Tìm kiếm và bộ lọc sách"
          className="bookhub-card flex flex-col gap-2.5 px-3.5 py-2.5 lg:flex-row lg:items-center"
        >
          <div className="relative flex h-10 w-full shrink-0 items-center rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] transition-colors focus-within:border-[#171717] focus-within:bg-white lg:w-auto lg:min-w-0 lg:flex-1">
            <Search
              className="pointer-events-none ml-3 h-[15px] w-[15px] shrink-0 text-[#737373]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  updateParams({ q: searchInput, page: 1 });
                } else if (event.key === 'Escape' && searchInput !== '') {
                  setSearchInput('');
                  updateParams({ q: '', page: 1 });
                }
              }}
              placeholder="Tìm theo tên sách, tác giả, mã đầu sách, NXB..."
              aria-label="Tìm kiếm sách"
              className="h-full w-full bg-transparent px-2.5 text-[13px] text-[#171717] placeholder:text-[#9CA3AF] focus:outline-none"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  updateParams({ q: '', page: 1 });
                }}
                aria-label="Xóa từ khóa tìm kiếm"
                className="mr-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#737373] transition-colors hover:bg-[#E5E7EB] hover:text-[#171717]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center lg:flex-nowrap">
            {/* Segmented Control tích hợp trạng thái Còn sẵn / Tạm hết */}
            <div
              role="group"
              aria-label="Lọc theo tình trạng sách"
              className="flex h-10 w-full shrink-0 items-center gap-0.5 rounded-lg border border-[#E5E7EB] bg-[#F5F5F5] p-[3px] sm:inline-flex sm:w-auto"
            >
              {(
                [
                  { key: 'all', label: `Tất cả (${filterCounts.all})` },
                  { key: 'available', label: `Còn sẵn (${filterCounts.available})` },
                  { key: 'out_of_stock', label: `Tạm hết (${filterCounts.outOfStock})` },
                ] as const
              ).map((seg) => {
                const active = urlStatus === seg.key;
                return (
                  <button
                    key={seg.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateParams({ status: seg.key, page: 1 })}
                    className={cn(
                      'flex h-8 flex-1 items-center justify-center whitespace-nowrap rounded-md px-2.5 text-xs transition-colors sm:flex-none sm:px-3',
                      active
                        ? 'bg-[#171717] font-semibold text-white'
                        : 'font-medium text-[#525252] hover:text-[#171717]',
                    )}
                  >
                    {seg.label}
                  </button>
                );
              })}
            </div>

            {/* Dropdown Thể loại */}
            <FilterSelect
              value={urlCategory}
              ariaLabel="Lọc theo thể loại"
              onChange={(val) => updateParams({ category: val, page: 1 })}
              className="w-full sm:w-[176px]"
              options={[
                { value: '', label: 'Tất cả thể loại' },
                ...categories.map((cat) => ({
                  value: cat.MaTheLoai,
                  label: `${cat.TenTheLoai} (${cat.SoDauSach})`,
                })),
              ]}
            />

            {/* Dropdown Sắp xếp */}
            <FilterSelect
              value={urlSort}
              ariaLabel="Sắp xếp danh sách sách"
              leadingIcon="sort"
              onChange={(val) => updateParams({ sort: val as PublicBookSort, page: 1 })}
              className="w-full sm:w-[162px]"
              options={[
                { value: 'title_asc', label: 'Tên sách A–Z' },
                { value: 'title_desc', label: 'Tên sách Z–A' },
                { value: 'newest', label: 'Mới xuất bản' },
                { value: 'available_desc', label: 'Còn nhiều nhất' },
              ]}
            />
          </div>
        </section>

        {/* Lưới thẻ sách 3×2 */}
        {error ? (
          <section className="bookhub-card flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#DC2626]">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-3 text-base font-bold text-[#171717]">Không thể tải danh mục sách</h2>
            <p className="mt-1 max-w-md text-sm text-[#737373]">{error}</p>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#171717] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#262626]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Thử lại
            </button>
          </section>
        ) : isLoading ? (
          <section
            aria-label="Đang tải danh sách sách"
            className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3"
          >
            {Array.from({ length: PAGE_LIMIT }).map((_, idx) => (
              <div
                key={idx}
                className="bookhub-card flex h-[228px] flex-col justify-between p-4 sm:px-[18px] sm:py-4"
              >
                <div className="flex gap-4">
                  <div className="h-[134px] w-[92px] shrink-0 animate-pulse rounded-lg bg-neutral-200" />
                  <div className="flex-1 space-y-2.5 pt-1">
                    <div className="flex justify-between gap-2">
                      <div className="h-5 w-14 animate-pulse rounded bg-neutral-200" />
                      <div className="h-5 w-20 animate-pulse rounded-full bg-neutral-200" />
                    </div>
                    <div className="h-4 w-5/6 animate-pulse rounded bg-neutral-200" />
                    <div className="h-3 w-2/3 animate-pulse rounded bg-neutral-200" />
                    <div className="h-3 w-full animate-pulse rounded bg-neutral-200" />
                  </div>
                </div>
                <div className="border-t border-[#F3F4F6] pt-3">
                  <div className="h-3.5 w-full animate-pulse rounded bg-neutral-200" />
                </div>
              </div>
            ))}
          </section>
        ) : books.length === 0 ? (
          <section className="bookhub-card flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5F5F5] text-[#737373]">
              <BookOpen className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-3 text-base font-bold text-[#171717]">Không tìm thấy đầu sách phù hợp</h2>
            <p className="mt-1 max-w-md text-sm text-[#737373]">
              Hãy thử đổi từ khóa tìm kiếm, chọn thể loại khác hoặc đặt lại bộ lọc trạng thái.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#171717] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#262626]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Xóa bộ lọc
              </button>
            )}
          </section>
        ) : (
          <section
            aria-label="Danh sách đầu sách"
            className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3"
          >
            {books.map((book) => {
              const isOut = book.SoLuongCon === 0;
              const palette = getBookCoverPalette(book.MaTheLoai);
              const coverUrl = resolvePublicAssetUrl(book.AnhBia);
              const showCoverImage = Boolean(coverUrl && !failedCovers[coverUrl]);
              const primaryShelf = book.ViTriKe?.[0] ?? 'Chưa xếp kệ';
              const extraShelfCount = Math.max(0, (book.ViTriKe?.length ?? 0) - 1);

              return (
                <article
                  key={book.MaDauSach}
                  onClick={() => setSelectedBook(book)}
                  className={cn(
                    'group flex cursor-pointer flex-col justify-between gap-3 rounded-xl border bg-white px-[18px] pt-[18px] pb-3.5 shadow-[0_1px_2px_0_rgb(0_0_0/0.04)] transition-all hover:shadow-md',
                    isOut ? 'border-[#FECACA]' : 'border-[#E5E7EB] hover:border-[#D4D4D4]',
                  )}
                >
                  {/* Phần trên: bìa 2:3 + thông tin */}
                  <div className="flex items-start gap-4">
                    {/* Bìa sách tỉ lệ 2:3 */}
                    {showCoverImage && coverUrl ? (
                      <div className="h-[134px] w-[92px] shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#FAFAFA]">
                        <img
                          src={coverUrl}
                          alt={book.TenSach}
                          loading="lazy"
                          onError={() =>
                            setFailedCovers((prev) => ({ ...prev, [coverUrl]: true }))
                          }
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div
                        style={{
                          backgroundColor: palette.bg,
                          borderColor: palette.spine,
                        }}
                        className="flex h-[134px] w-[92px] shrink-0 overflow-hidden rounded-lg border"
                      >
                        <span
                          style={{ backgroundColor: palette.spine }}
                          className="w-[5px] shrink-0"
                          aria-hidden="true"
                        />
                        <div className="flex flex-1 flex-col items-center justify-between px-2 py-3">
                          <span
                            style={{ color: palette.fg }}
                            className="font-mono text-[10px] font-bold"
                          >
                            {book.MaDauSach}
                          </span>
                          <BookOpen
                            style={{ color: palette.fg }}
                            className="h-[26px] w-[26px]"
                            aria-hidden="true"
                          />
                          <div className="flex flex-col items-center gap-1">
                            <span
                              style={{ backgroundColor: palette.spine }}
                              className="h-[3px] w-[46px] rounded-full"
                            />
                            <span
                              style={{ backgroundColor: palette.spine }}
                              className="h-[3px] w-[30px] rounded-full opacity-70"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Nội dung bên phải */}
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate rounded-md border border-[#E5E7EB] bg-[#F5F5F5] px-2 py-0.5 text-[10px] font-medium text-[#525252]">
                          {book.TenTheLoai || 'Khác'}
                        </span>
                        <span
                          className={cn(
                            'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                            isOut
                              ? 'border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]'
                              : 'border-[#BBF7D0] bg-[#ECFDF5] text-[#15803D]',
                          )}
                        >
                          <span
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              isOut ? 'bg-[#DC2626]' : 'bg-[#43A047]',
                            )}
                          />
                          {isOut
                            ? `Tạm hết (0/${book.TongSoLuong})`
                            : `Còn ${book.SoLuongCon}/${book.TongSoLuong}`}
                        </span>
                      </div>

                      <h2 className="line-clamp-2 text-[15px] font-bold leading-5 text-[#171717] transition-colors group-hover:text-black">
                        {book.TenSach}
                      </h2>

                      <div className="space-y-0.5">
                        <p className="truncate text-xs text-[#525252]">
                          {book.TacGia || 'Chưa rõ tác giả'}
                          {book.NamXuatBan ? ` · ${book.NamXuatBan}` : ''}
                        </p>
                        <p className="truncate text-[11px] text-[#9CA3AF]">
                          {book.NhaXuatBan || 'Nhà xuất bản đang cập nhật'}
                        </p>
                      </div>

                      <p className="line-clamp-2 text-xs leading-[17px] text-[#737373]">
                        {book.MoTaNgan || 'Chưa có mô tả cho đầu sách này.'}
                      </p>
                    </div>
                  </div>

                  {/* Chân thẻ: vị trí kệ + nút xem chi tiết */}
                  <div className="flex items-center justify-between gap-2 border-t border-[#F3F4F6] pt-3">
                    <div className="flex min-w-0 items-center gap-1.5 text-[#525252]">
                      <MapPin
                        className="h-[13px] w-[13px] shrink-0 text-[#737373]"
                        aria-hidden="true"
                      />
                      <span className="truncate font-mono text-[11px]">{primaryShelf}</span>
                      {extraShelfCount > 0 && (
                        <span className="shrink-0 rounded bg-[#F5F5F5] px-1.5 py-0.5 font-mono text-[10px] text-[#737373]">
                          +{extraShelfCount} kệ
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        setSelectedBook(book);
                      }}
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#171717] transition-transform group-hover:translate-x-0.5"
                    >
                      Xem chi tiết
                      <ArrowRight className="h-[13px] w-[13px]" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {/* Thanh phân trang duy nhất ở chân trang */}
        {!error && pagination.total > 0 && (
          <nav
            aria-label="Phân trang danh sách sách"
            className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#E5E7EB] bg-white px-4 py-2.5 shadow-[0_1px_2px_0_rgb(0_0_0/0.04)]"
          >
            <p className="text-xs text-[#525252]">
              Hiển thị <span className="font-medium text-[#171717]">{rangeStart}–{rangeEnd}</span>{' '}
              trên <span className="font-medium text-[#171717]">{pagination.total}</span> đầu sách
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => updateParams({ page: pagination.page - 1 })}
                aria-label="Trang trước"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#171717] transition-colors hover:bg-[#F5F5F5] disabled:cursor-not-allowed disabled:bg-[#FAFAFA] disabled:text-[#A3A3A3]"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              {pageNumbers.map((pageNum) => {
                const active = pageNum === pagination.page;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => updateParams({ page: pageNum })}
                    className={cn(
                      'flex h-8 min-w-8 items-center justify-center rounded-md border px-2 text-xs transition-colors',
                      active
                        ? 'border-[#171717] bg-[#171717] font-semibold text-white'
                        : 'border-[#E5E7EB] bg-white font-medium text-[#171717] hover:bg-[#F5F5F5]',
                    )}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => updateParams({ page: pagination.page + 1 })}
                aria-label="Trang sau"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#171717] transition-colors hover:bg-[#F5F5F5] disabled:cursor-not-allowed disabled:bg-[#FAFAFA] disabled:text-[#A3A3A3]"
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </nav>
        )}
      </div>

      {/* Modal chi tiết đầu sách chỉ đọc */}
      <PublicBookDetailModal bookPreview={selectedBook} onClose={() => setSelectedBook(null)} />
    </div>
  );
}

export default PublicCatalogPage;
