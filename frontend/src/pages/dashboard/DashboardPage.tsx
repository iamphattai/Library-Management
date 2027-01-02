import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeftRight,
  BookOpen,
  Clock,
  RefreshCw,
  Users,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardSkeleton } from '@/components/ui/Skeleton';
import { getApiErrorMessage } from '@/services/api';
import { dashboardService } from '@/services/dashboardService';
import type { DashboardKpi, DashboardSummary } from '@/types';
import { cn } from '@/utils/cn';

const LINE_COLOR = '#43A047';

interface KpiVisualMeta {
  icon: ReactNode;
  to: string;
  isDanger?: boolean;
}

function getKpiVisual(kpi: DashboardKpi): KpiVisualMeta {
  switch (kpi.key) {
    case 'totalBooks':
      return { icon: <BookOpen className="h-5 w-5" aria-hidden="true" />, to: '/books' };
    case 'activeReaders':
      return { icon: <Users className="h-5 w-5" aria-hidden="true" />, to: '/readers' };
    case 'currentlyBorrowed':
      return {
        icon: <ArrowLeftRight className="h-5 w-5" aria-hidden="true" />,
        to: '/borrow-tickets',
      };
    case 'overdueTickets':
      return {
        icon: <Clock className="h-5 w-5" aria-hidden="true" />,
        to: '/borrow-tickets',
        isDanger: kpi.value > 0,
      };
    default:
      return { icon: <BookOpen className="h-5 w-5" aria-hidden="true" />, to: '/' };
  }
}

function getCategoryBadgeStyle(category?: string | null): string {
  switch (category) {
    case 'CNTT':
      return 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]';
    case 'Văn học':
    case 'Tiểu thuyết':
      return 'border-[#BBF7D0] bg-[#ECFDF5] text-[#15803D]';
    case 'Kỹ năng':
      return 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]';
    case 'Lịch sử':
      return 'border-[#E9D5FF] bg-[#FAF5FF] text-[#7E22CE]';
    case 'Tâm lý học':
      return 'border-[#A5F3FC] bg-[#ECFEFF] text-[#0E7490]';
    default:
      return 'border-[#E5E7EB] bg-[#F5F5F5] text-[#525252]';
  }
}

function formatRelativeUpdated(fetchedAtMs: number | null, nowMs: number): string {
  if (fetchedAtMs === null) return 'vừa cập nhật';
  const diffSec = Math.max(0, Math.floor((nowMs - fetchedAtMs) / 1000));
  if (diffSec < 60) {
    return 'vừa cập nhật';
  }
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return `cập nhật ${diffMin} phút trước`;
  }
  const timeText = new Date(fetchedAtMs).toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `cập nhật lúc ${timeText}`;
}

function formatExactTimestamp(iso?: string, fallbackMs?: number | null): string | undefined {
  const parsed = iso ? new Date(iso) : fallbackMs ? new Date(fallbackMs) : null;
  if (!parsed || Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value?: number }>;
  label?: string;
  unit: string;
}

function ChartTooltip({ active, payload, label, unit }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const val = payload[0]?.value ?? 0;
  return (
    <div className="rounded-lg border border-[#E5E7EB] bg-[#171717] px-3 py-2 text-xs text-white shadow-lg">
      <p className="font-mono text-[11px] text-neutral-400">{label}</p>
      <p className="mt-0.5 font-semibold">
        {val.toLocaleString('vi-VN')}
        {unit}
      </p>
    </div>
  );
}

/**
 * Màn hình Trang chủ / Dashboard (Figma Frame 03 — SCRUM-90).
 */
export function DashboardPage() {
  const navigate = useNavigate();

  const [data, setData] = useState<DashboardSummary | null>(null);
  const [selectedYear, setSelectedYear] = useState<number>(() => new Date().getFullYear());
  const [anchorYear, setAnchorYear] = useState<number>(() => new Date().getFullYear());
  const [fetchedAtMs, setFetchedAtMs] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const requestSeqRef = useRef(0);
  const lastFetchedRef = useRef<number>(0);

  const yearOptions = useMemo(
    () => [anchorYear, anchorYear - 1, anchorYear - 2],
    [anchorYear],
  );

  const loadDashboard = useCallback(
    async (yearParam: number, signal: AbortSignal, isManualRefresh: boolean) => {
      const seq = ++requestSeqRef.current;
      if (isManualRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const res = await dashboardService.getSummary(
          {
            year: yearParam,
            topLimit: 5,
          },
          signal,
        );
        if (signal.aborted || seq !== requestSeqRef.current) return;

        if (!res.success || !res.data) {
          setError('Phản hồi dữ liệu Trang chủ không hợp lệ.');
          return;
        }

        const payload = res.data;
        const serverNowMs = payload.meta?.generatedAt
          ? Date.parse(payload.meta.generatedAt)
          : NaN;
        const stamp = Number.isFinite(serverNowMs) ? serverNowMs : Date.now();

        setData(payload);
        setFetchedAtMs(stamp);
        setNowMs(Date.now());
        lastFetchedRef.current = Date.now();

        if (payload.meta?.year && payload.meta.year > anchorYear) {
          setAnchorYear(payload.meta.year);
        }
      } catch (err: unknown) {
        if (signal.aborted || seq !== requestSeqRef.current) return;
        setError(getApiErrorMessage(err, 'Không thể tải dữ liệu Trang chủ.'));
      } finally {
        if (!signal.aborted && seq === requestSeqRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [anchorYear],
  );

  useEffect(() => {
    const controller = new AbortController();
    const isRefresh = data !== null;
    void loadDashboard(selectedYear, controller.signal, isRefresh);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedYear, reloadKey, loadDashboard]);

  // Cập nhật nhãn thời gian tương đối mỗi 30 giây
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  // Tự làm mới dữ liệu khi quay lại tab (throttle tối thiểu 15 giây)
  useEffect(() => {
    const triggerRefresh = () => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastFetchedRef.current < 15000) return;
      setReloadKey((k) => k + 1);
    };
    window.addEventListener('focus', triggerRefresh);
    document.addEventListener('visibilitychange', triggerRefresh);
    return () => {
      window.removeEventListener('focus', triggerRefresh);
      document.removeEventListener('visibilitychange', triggerRefresh);
    };
  }, []);

  const handleYearChange = (year: number) => {
    if (year === selectedYear) return;
    setSelectedYear(year);
  };

  const handleRefresh = () => {
    setReloadKey((k) => k + 1);
  };

  if (isLoading && !data) {
    return <DashboardSkeleton />;
  }

  if (error && !data) {
    return (
      <div className="bookhub-card flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#DC2626]">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-3 text-base font-bold text-[#171717]">Không thể tải dữ liệu Trang chủ</h2>
        <p className="mt-1 max-w-md text-sm text-[#737373]">{error}</p>
        <button
          type="button"
          onClick={handleRefresh}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#171717] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#262626]"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Thử lại
        </button>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const activeYear = data.meta?.year ?? selectedYear;
  const growth = data.meta?.monthlyGrowthPercent ?? null;
  const overallOnTimeRate = data.meta?.overallOnTimeRate ?? 0;
  const updatedLabel = formatRelativeUpdated(fetchedAtMs, nowMs);
  const updatedTooltip = formatExactTimestamp(data.meta?.generatedAt, fetchedAtMs);

  const monthlyData = data.charts.monthlyTrend ?? [];
  const onTimeData = data.charts.onTimeReturnRate ?? [];
  const dailyData = data.charts.dailyBorrows ?? [];
  const topBooks = data.topBooks ?? [];

  const monthlyTotalYear = monthlyData.reduce((sum, pt) => sum + pt.value, 0);

  const monthlySubtitle = (() => {
    if (growth !== null) {
      const sign = growth > 0 ? '+' : '';
      return `(${sign}${growth}%) so với tháng trước`;
    }
    return `Tổng ${monthlyTotalYear.toLocaleString('vi-VN')} lượt mượn năm ${activeYear}`;
  })();

  return (
    <div className="animate-fade-in space-y-5">
      {/* Banner lỗi nhẹ khi refresh thất bại nhưng vẫn giữ dữ liệu cũ */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-xs text-[#991B1B]"
        >
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
            <span>{error}</span>
          </span>
          <button
            type="button"
            onClick={handleRefresh}
            className="font-semibold text-[#DC2626] underline-offset-2 hover:underline"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* Hàng 1: 4 thẻ KPI chuẩn Frame 03 */}
      <section
        aria-label="Chỉ số tổng quan thư viện"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {data.kpis.map((kpi) => {
          const visual = getKpiVisual(kpi);
          return (
            <button
              key={kpi.key}
              type="button"
              onClick={() => navigate(visual.to)}
              className="bookhub-card group flex min-h-[124px] w-full items-center justify-between gap-4 p-5 text-left transition-all hover:border-[#D4D4D4] hover:shadow-sm"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-[#737373]">{kpi.label}</p>
                <p className="mt-1.5 text-[28px] font-bold leading-8 tracking-tight text-[#171717]">
                  {kpi.value.toLocaleString('vi-VN')}
                </p>
                {kpi.changeLabel && (
                  <p
                    className={cn(
                      'mt-2 truncate text-xs font-medium',
                      visual.isDanger ? 'text-[#DC2626]' : 'text-[#15803D]',
                    )}
                  >
                    {kpi.changeLabel}
                  </p>
                )}
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[#171717] text-white transition-transform group-hover:scale-105">
                {visual.icon}
              </span>
            </button>
          );
        })}
      </section>

      {/* Thanh điều khiển năm biểu đồ & làm mới */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold text-[#171717]">Biểu đồ vận hành</h2>
          <span className="text-xs text-[#737373]">
            · Năm <span className="font-mono font-medium text-[#171717]">{activeYear}</span>
            {monthlyTotalYear === 0 && ' (chưa phát sinh lượt mượn)'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Chọn năm thống kê"
            className="inline-flex items-center gap-0.5 rounded-lg border border-[#E5E7EB] bg-white p-0.5"
          >
            {yearOptions.map((year) => {
              const active = activeYear === year;
              return (
                <button
                  key={year}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleYearChange(year)}
                  className={cn(
                    'rounded-md px-2.5 py-1 font-mono text-xs transition-colors',
                    active
                      ? 'bg-[#171717] font-semibold text-white'
                      : 'font-medium text-[#525252] hover:text-[#171717]',
                  )}
                >
                  {year}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#525252] transition-colors hover:bg-[#FAFAFA] hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={cn('h-3.5 w-3.5', isRefreshing && 'animate-spin')}
              aria-hidden="true"
            />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* Hàng 2: 3 Biểu đồ đường Recharts (#43A047) */}
      <section
        aria-label="Biểu đồ thống kê mượn trả"
        className="grid grid-cols-1 gap-4 lg:grid-cols-3"
      >
        {/* Biểu đồ 1: Lượt mượn theo ngày */}
        <article className="bookhub-card flex min-w-0 flex-col p-5">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-[#171717]">Lượt mượn theo ngày</h3>
            <p className="mt-0.5 text-xs text-[#737373]">Hoạt động 7 ngày gần nhất</p>
          </div>
          <div className="h-[208px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyData} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#737373', fontSize: 11 }}
                  dy={6}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#737373', fontSize: 11 }}
                />
                <Tooltip content={<ChartTooltip unit=" lượt mượn" />} />
                <Line
                  type="linear"
                  dataKey="value"
                  stroke={LINE_COLOR}
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: LINE_COLOR, stroke: '#FFFFFF', strokeWidth: 1.5 }}
                  activeDot={{ r: 5, fill: LINE_COLOR, stroke: '#FFFFFF', strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div
            title={updatedTooltip}
            className="mt-3 flex items-center gap-1.5 border-t border-[#F3F4F6] pt-2.5 text-[11px] text-[#737373]"
          >
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{updatedLabel}</span>
          </div>
        </article>

        {/* Biểu đồ 2: Xu hướng theo tháng */}
        <article className="bookhub-card flex min-w-0 flex-col p-5">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-[#171717]">Xu hướng theo tháng</h3>
            <p
              className={cn(
                'mt-0.5 text-xs',
                growth !== null && growth > 0
                  ? 'font-medium text-[#15803D]'
                  : growth !== null && growth < 0
                    ? 'font-medium text-[#DC2626]'
                    : 'text-[#737373]',
              )}
            >
              {monthlySubtitle}
            </p>
          </div>
          <div className="h-[208px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  interval={1}
                  tick={{ fill: '#737373', fontSize: 11 }}
                  dy={6}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#737373', fontSize: 11 }}
                />
                <Tooltip content={<ChartTooltip unit=" lượt mượn" />} />
                <Line
                  type="linear"
                  dataKey="value"
                  stroke={LINE_COLOR}
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: LINE_COLOR, stroke: '#FFFFFF', strokeWidth: 1.5 }}
                  activeDot={{ r: 5, fill: LINE_COLOR, stroke: '#FFFFFF', strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div
            title={updatedTooltip}
            className="mt-3 flex items-center gap-1.5 border-t border-[#F3F4F6] pt-2.5 text-[11px] text-[#737373]"
          >
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{updatedLabel}</span>
          </div>
        </article>

        {/* Biểu đồ 3: Sách trả đúng hạn (%) */}
        <article className="bookhub-card flex min-w-0 flex-col p-5">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-[#171717]">Sách trả đúng hạn (%)</h3>
            <p className="mt-0.5 text-xs text-[#737373]">
              Hiệu suất hoàn trả năm {activeYear}
              {overallOnTimeRate > 0 ? ` · TB ${overallOnTimeRate}%` : ''}
            </p>
          </div>
          <div className="h-[208px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={onTimeData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  interval={1}
                  tick={{ fill: '#737373', fontSize: 11 }}
                  dy={6}
                />
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#737373', fontSize: 11 }}
                />
                <Tooltip content={<ChartTooltip unit="% đúng hạn" />} />
                <Line
                  type="linear"
                  dataKey="value"
                  stroke={LINE_COLOR}
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: LINE_COLOR, stroke: '#FFFFFF', strokeWidth: 1.5 }}
                  activeDot={{ r: 5, fill: LINE_COLOR, stroke: '#FFFFFF', strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div
            title={updatedTooltip}
            className="mt-3 flex items-center gap-1.5 border-t border-[#F3F4F6] pt-2.5 text-[11px] text-[#737373]"
          >
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{updatedLabel}</span>
          </div>
        </article>
      </section>

      {/* Hàng 3: Bảng Đầu sách mượn nhiều nhất */}
      <section className="bookhub-card p-5">
        <div className="mb-4">
          <h2 className="text-base font-bold text-[#171717]">Đầu sách mượn nhiều nhất</h2>
          <p className="mt-0.5 text-xs text-[#737373]">
            Top {topBooks.length} đầu sách có lượt mượn cao nhất trong hệ thống
          </p>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[#E5E7EB]">
          <table className="w-full min-w-[640px] table-fixed border-collapse text-left text-sm">
            <thead>
              <tr className="bookhub-table-header">
                <th className="px-4 py-3">Tên đầu sách</th>
                <th className="w-[156px] px-4 py-3 text-center">Thể loại</th>
                <th className="w-[116px] px-4 py-3 text-center">Lượt mượn</th>
                <th className="w-[156px] px-4 py-3 text-center">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6] bg-white">
              {topBooks.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-sm text-[#737373]">
                    Chưa có dữ liệu lượt mượn để thống kê đầu sách phổ biến.
                  </td>
                </tr>
              ) : (
                topBooks.map((book) => {
                  const isOut = book.SoLuongCon === 0;
                  return (
                    <tr
                      key={book.MaDauSach}
                      className="transition-colors hover:bg-[#FAFAFA]"
                    >
                      <td className="px-4 py-3.5">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#171717]">
                            {book.TenSach}
                            {book.TacGia ? (
                              <span className="font-normal text-[#525252]"> — {book.TacGia}</span>
                            ) : null}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-[#737373]">
                            {book.MaDauSach}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span
                          className={cn(
                            'inline-flex max-w-full truncate rounded-md border px-2.5 py-0.5 text-xs font-medium',
                            getCategoryBadgeStyle(book.TenTheLoai),
                          )}
                        >
                          {book.TenTheLoai || 'Khác'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-center font-mono text-sm font-bold text-[#171717]">
                        {book.SoLuotMuon.toLocaleString('vi-VN')}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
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
                            : `Còn ${book.SoLuongCon}/${book.TongSoLuong} cuốn`}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;
