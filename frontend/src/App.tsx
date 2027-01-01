import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import {
  ArrowLeftRight,
  BookOpen,
  FileQuestion,
  LayoutDashboard,
  Receipt,
  Tags,
  TrendingUp,
  User,
  UserCog,
  Users,
} from 'lucide-react';
import { ModulePlaceholder } from '@/components/common/ModulePlaceholder';
import { GuestOnlyRoute, ProtectedRoute } from '@/components/common/ProtectedRoute';
import { AuthLayout } from '@/layouts/AuthLayout';
import { MainLayout } from '@/layouts/MainLayout';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { PublicCatalogPage } from '@/pages/public/PublicCatalogPage';
import { useAuthStore } from '@/store/authStore';

export function App() {
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const token = useAuthStore((state) => state.token);
  const syncSession = useAuthStore((state) => state.syncSession);

  // Kiểm tra lại JWT với /auth/me khi tải lại trang (F5)
  useEffect(() => {
    if (isHydrated && token) {
      void syncSession();
    }
  }, [isHydrated, token, syncSession]);

  return (
    <Routes>
      {/* Trang tra cứu công khai cho Độc giả (luồng mặc định khi chưa đăng nhập) */}
      <Route path="/catalog" element={<PublicCatalogPage />} />

      {/* Các route xác thực dành cho người dùng chưa đăng nhập */}
      <Route element={<GuestOnlyRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>
      </Route>

      {/* Route gốc (/): chưa đăng nhập -> /catalog; đã đăng nhập -> Trang chủ quản trị */}
      <Route element={<ProtectedRoute redirectTo="/catalog" />}>
        <Route element={<MainLayout />}>
          <Route
            path="/"
            element={
              <ModulePlaceholder
                icon={LayoutDashboard}
                taskKey="SCRUM-90"
                title="Trang chủ"
                description="Tổng quan 4 thẻ KPI, 3 biểu đồ đường (#43A047) và bảng Đầu sách mượn nhiều nhất sẽ được triển khai ở SCRUM-90."
              />
            }
          />
        </Route>
      </Route>

      {/* Các route nội bộ khác yêu cầu đăng nhập JWT (chưa đăng nhập -> /login) */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Navigate to="/" replace />} />
          <Route
            path="/books"
            element={
              <ModulePlaceholder
                icon={BookOpen}
                taskKey="SCRUM-97"
                title="Quản lý Sách"
                description="Danh sách đầu sách phân trang, lọc đa tiêu chí, Rich Text Editor, upload nhiều ảnh và quản lý vị trí kệ sẽ được triển khai ở SCRUM-97."
              />
            }
          />
          <Route
            path="/categories"
            element={
              <ModulePlaceholder
                icon={Tags}
                taskKey="SCRUM-99"
                title="Quản lý Thể loại"
                description="Quản lý danh mục thể loại sách, thống kê đầu sách và chặn xóa thể loại đang có sách sẽ được triển khai ở SCRUM-99."
              />
            }
          />
          <Route
            path="/readers"
            element={
              <ModulePlaceholder
                icon={Users}
                taskKey="SCRUM-108"
                title="Quản lý Độc giả"
                description="Quản lý hồ sơ bạn đọc, hạn thẻ thư viện và khóa/mở khóa thẻ vi phạm sẽ được triển khai ở SCRUM-107 & SCRUM-108."
              />
            }
          />
          <Route
            path="/borrow-tickets"
            element={
              <ModulePlaceholder
                icon={ArrowLeftRight}
                taskKey="SCRUM-104"
                title="Mượn & Trả sách"
                description="Lập phiếu mượn nhiều cuốn, trả lẻ từng cuốn (checklist), trả tất cả và gia hạn hạn trả sẽ được triển khai ở Sprint 4."
              />
            }
          />
          <Route
            path="/fines"
            element={
              <ModulePlaceholder
                icon={Receipt}
                taskKey="SCRUM-112"
                title="Quản lý Phiếu phạt"
                description="Lập phiếu phạt, thu tiền qua Stored Procedure và in biên nhận thu phạt sẽ được triển khai ở Sprint 5."
              />
            }
          />
          <Route
            path="/reports"
            element={
              <ModulePlaceholder
                icon={TrendingUp}
                taskKey="SCRUM-113"
                title="Báo cáo & Thống kê"
                description="Biểu đồ đường cả năm (T1–T12), bảng tỷ lệ khai thác, lọc ngày, Phantom Read Demo và xuất CSV UTF-8 BOM sẽ được triển khai ở Sprint 5."
              />
            }
          />
          <Route
            path="/profile"
            element={
              <ModulePlaceholder
                icon={User}
                taskKey="SCRUM-121"
                title="Hồ sơ cá nhân"
                description="Thông tin cá nhân dạng dọc, thống kê hoạt động, cập nhật hồ sơ và đổi mật khẩu sẽ được triển khai ở SCRUM-121."
              />
            }
          />

          {/* Khu vực chỉ dành riêng cho Quản trị viên (ADMIN) */}
          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route
              path="/staffs"
              element={
                <ModulePlaceholder
                  icon={UserCog}
                  taskKey="SCRUM-121"
                  title="Hồ sơ & Quản trị Nhân sự"
                  description="Khu vực chỉ dành cho Quản trị viên: hồ sơ cá nhân, cấp tài khoản nhân viên gửi Email, phân quyền và khóa/mở khóa tài khoản."
                />
              }
            />
          </Route>
        </Route>
      </Route>

      {/* Fallback 404 */}
      <Route
        path="*"
        element={
          <ModulePlaceholder
            fullPage
            icon={FileQuestion}
            taskKey="HTTP 404"
            title="Không tìm thấy trang"
            description="Đường dẫn bạn truy cập không tồn tại hoặc đã được thay đổi."
            backTo="/"
          />
        }
      />
    </Routes>
  );
}

export default App;
