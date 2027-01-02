// ============================================================
// BookHub — Shared TypeScript Domain Types (SCRUM-88)
// Khớp schema bookhub_db + migration_bookhub_v2.sql & PHP API
// ============================================================

export type UserRole = 'ADMIN' | 'NHANVIEN';
export type StaffStatus = 'HOAT_DONG' | 'TAM_KHOA';

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiPaginatedResponse<T> {
  success: true;
  data: T[];
  pagination: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: Record<string, string>;
}

// ------------------------------------------------------------
// Module 1: Xác thực & Hồ sơ nhân viên (Auth)
// ------------------------------------------------------------

export interface AuthUser {
  id: number;
  MaNV: string;
  HoTen: string;
  Email: string | null;
  DienThoai: string | null;
  DiaChi: string | null;
  NgayThamGia: string | null;
  TrangThai: StaffStatus;
  role: UserRole;
}

export interface LoginRequest {
  identifier: string;
  password: string;
}

export interface LoginResponseData {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: AuthUser;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponseData {
  expiresInMinutes: number;
  deliveryMode?: 'smtp' | 'log';
  devOtp?: string;
}

export interface ResetPasswordRequest {
  email: string;
  otp: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// ------------------------------------------------------------
// Module 2: Trang chủ / Dashboard
// ------------------------------------------------------------

export interface DashboardKpi {
  key: string;
  label: string;
  value: number;
  changePercent?: number;
  changeLabel?: string;
}

export interface ChartPoint {
  label: string;
  value: number;
}

export interface TopBookItem {
  MaDauSach: string;
  TenSach: string;
  TacGia: string | null;
  TenTheLoai: string | null;
  SoLuotMuon: number;
  SoLuongCon: number;
  TongSoLuong: number;
}

export interface DashboardMeta {
  year: number;
  topLimit: number;
  totalCopies: number;
  availableCopies: number;
  totalReaders: number;
  lockedReaders: number;
  overdueBooks: number;
  monthlyGrowthPercent: number | null;
  overallOnTimeRate: number;
  generatedAt: string;
}

export interface DashboardSummary {
  kpis: DashboardKpi[];
  charts: {
    dailyBorrows: ChartPoint[];
    monthlyTrend: ChartPoint[];
    onTimeReturnRate: ChartPoint[];
  };
  topBooks: TopBookItem[];
  meta?: DashboardMeta;
}

// ------------------------------------------------------------
// Module 3: Thể loại, Đầu sách & Cuốn sách
// ------------------------------------------------------------

export interface Category {
  MaTheLoai: string;
  TenTheLoai: string;
  MoTa: string | null;
  SoDauSach?: number;
}

export interface BookImage {
  Id: number;
  MaDauSach: string;
  DuongDan: string;
  LaAnhBia: boolean | number;
  ThuTu: number;
  NgayTao: string;
}

export type BookCopyStatus = 'Sẵn sàng' | 'Đang mượn';
export type BookCopyCondition = 'Bình Thường' | 'Bị Hỏng';

export interface BookCopy {
  MaCuonSach: string;
  MaDauSach: string;
  ViTriKe: string;
  TrangThai: BookCopyStatus;
  TinhTrang: BookCopyCondition;
}

export interface Book {
  MaDauSach: string;
  TenSach: string;
  TacGia: string | null;
  NhaXuatBan: string | null;
  NamXuatBan: number | null;
  MaTheLoai: string | null;
  TenTheLoai?: string | null;
  MoTa: string | null;
  TongSoLuong?: number;
  SoLuongCon?: number;
  AnhBia?: string | null;
  HinhAnh?: BookImage[];
  CuonSach?: BookCopy[];
}

// ------------------------------------------------------------
// Module 4: Độc giả & Mượn–Trả sách
// ------------------------------------------------------------

export type ReaderStatus = 'Hoạt Động' | 'Bị Khóa';

export interface Reader {
  MaDocGia: string;
  HoTen: string;
  NgaySinh: string | null;
  DiaChi: string | null;
  DienThoai: string | null;
  Email: string | null;
  HanThe: string | null;
  TrangThai: ReaderStatus;
  SoSachDangMuon?: number;
}

export interface BorrowItem {
  MaPM: string;
  MaCuonSach: string;
  MaDauSach?: string;
  TenSach?: string;
  ViTriKe?: string;
  NgayTraThucTe: string | null;
  TrangThai: string;
}

export interface BorrowTicket {
  MaPM: string;
  MaDocGia: string;
  TenDocGia?: string;
  MaNV: string;
  TenNV?: string;
  NgayMuon: string;
  NgayTraDuKien: string;
  TrangThaiTongThe: string;
  SoCuon?: number;
  SoCuonChuaTra?: number;
  ChiTiet?: BorrowItem[];
}

// ------------------------------------------------------------
// Module 5: Phiếu phạt & Báo cáo
// ------------------------------------------------------------

export type FineStatus = 'Chưa thanh toán' | 'Đã thanh toán';

export interface Fine {
  MaPhieuPhat: number;
  MaDocGia: string;
  TenDocGia?: string;
  MaNV: string;
  TenNV?: string;
  MaPM: string | null;
  SoTien: number;
  LyDo: string;
  TrangThai: FineStatus;
  NgayTao: string;
  NgayThanhToan: string | null;
}

// ------------------------------------------------------------
// Module 6: Nhân sự, Tìm kiếm nhanh & Thông báo
// ------------------------------------------------------------

export interface StaffMember extends AuthUser {
  SoPhieuMuonXuLy?: number;
  SoPhieuPhatXuLy?: number;
}

export interface QuickSearchResult {
  books: Pick<Book, 'MaDauSach' | 'TenSach' | 'TacGia' | 'SoLuongCon' | 'TongSoLuong'>[];
  readers: Pick<Reader, 'MaDocGia' | 'HoTen' | 'DienThoai' | 'TrangThai'>[];
  borrowTickets: Pick<BorrowTicket, 'MaPM' | 'MaDocGia' | 'TenDocGia' | 'TrangThaiTongThe' | 'NgayTraDuKien'>[];
}

export type NotificationType = 'QUA_HAN' | 'HET_KHO' | 'PHIEU_PHAT' | 'HE_THONG';

export interface AppNotification {
  Id: number;
  Loai: NotificationType;
  TieuDe: string;
  NoiDung: string;
  LienKet: string | null;
  DaDoc: boolean | number;
  NgayTao: string;
}

// ------------------------------------------------------------
// Module 7: Tra cứu công khai (Độc giả)
// ------------------------------------------------------------

export type PublicBookStatusFilter = 'all' | 'available' | 'out_of_stock';
export type PublicBookSort = 'title_asc' | 'title_desc' | 'newest' | 'available_desc';

export interface PublicCategory {
  MaTheLoai: string;
  TenTheLoai: string;
  MoTa: string | null;
  SoDauSach: number;
  SoDauSachSanSang: number;
}

export interface PublicBookCopy {
  MaCuonSach: string;
  ViTriKe: string;
  TrangThai: BookCopyStatus;
  TinhTrang: BookCopyCondition;
}

export interface PublicBook {
  MaDauSach: string;
  TenSach: string;
  TacGia: string | null;
  NhaXuatBan: string | null;
  NamXuatBan: number | null;
  MaTheLoai?: string | null;
  TenTheLoai: string | null;
  MoTa: string | null;
  MoTaNgan?: string | null;
  AnhBia: string | null;
  SoLuongCon: number;
  TongSoLuong: number;
  ViTriKe?: string[];
}

export interface PublicBookDetail extends PublicBook {
  HinhAnh: BookImage[];
  CuonSach: PublicBookCopy[];
}

export interface PublicCatalogSummary {
  totalBooks: number;
  totalCopies: number;
  availableCopies: number;
  availableTitles: number;
  outOfStockTitles: number;
  totalCategories: number;
}

export interface PublicCatalogFilterCounts {
  all: number;
  available: number;
  outOfStock: number;
}

export interface PublicBooksResponse extends ApiPaginatedResponse<PublicBook> {
  summary: PublicCatalogSummary;
  filterCounts: PublicCatalogFilterCounts;
}
