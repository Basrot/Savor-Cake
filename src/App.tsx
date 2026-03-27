/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { xacThuc } from './firebase';
import { LogOut, LayoutDashboard, Cake, Users, ShoppingBag, Home, LogIn, Phone, Mail, Briefcase, ExternalLink, ShieldCheck } from 'lucide-react';

import { AuthProvider, useAuth } from './context/AuthContext';
import { GioHangProvider, useGioHang } from './context/GioHangContext';
import { Toaster, toast } from 'sonner';
import ErrorBoundary from './components/ErrorBoundary';
import GioHang from './pages/GioHang';
import TrangChu from './pages/TrangChu';
import ChiTietSanPham from './pages/ChiTietSanPham';
import DangNhap from './pages/DangNhap';
import DangKy from './pages/DangKy';
import QuanTri from './pages/QuanTri';
import HoSo from './pages/HoSo';
import LichSuDonHang from './pages/LichSuDonHang';
import TongQuan from './pages/admin/TongQuan';
import QuanLySanPham from './pages/admin/QuanLySanPham';
import QuanLyNhanVien from './pages/admin/QuanLyNhanVien';
import QuanLyDonHang from './pages/admin/QuanLyDonHang';
import QuanLyDanhGia from './pages/admin/QuanLyDanhGia';
import ChinhSach from './pages/ChinhSach';
import TuyenDung from './pages/TuyenDung';

function AppContent() {
  const { nguoiDung, dangTai } = useAuth();
  const navigate = useNavigate();
  const { tongSoLuong } = useGioHang();

  const dangXuat = async () => {
    try {
      await signOut(xacThuc);
      toast.success('Đã đăng xuất thành công');
      navigate('/dang-nhap');
    } catch (error) {
      toast.error('Lỗi khi đăng xuất');
    }
  };

  if (dangTai) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-orange-50">
        <div className="text-orange-600 font-bold animate-pulse text-xl">Đang tải...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50 font-sans text-slate-900">
      {/* Thanh dieu huong */}
      <nav className="bg-white shadow-md border-b border-orange-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="flex items-center gap-2">
                <Cake className="h-8 w-8 text-orange-600" />
                <span className="text-2xl font-bold text-orange-700 tracking-tight">Savor Cake</span>
              </Link>
            </div>

            <div className="flex items-center gap-4">
              <Link to="/" className="text-slate-600 hover:text-orange-600 font-medium px-3 py-2 rounded-md transition-colors">
                Trang chủ
              </Link>
              
              {nguoiDung && (
                <Link to="/lich-su-don-hang" className="text-slate-600 hover:text-orange-600 font-medium px-3 py-2 rounded-md transition-colors">
                  Đơn hàng
                </Link>
              )}

              {nguoiDung?.vaiTro === 'admin' && (
                <Link to="/quan-tri" className="text-slate-600 hover:text-orange-600 font-medium px-3 py-2 rounded-md transition-colors flex items-center gap-1">
                  <LayoutDashboard size={18} />
                  Quản trị
                </Link>
              )}

              <Link to="/gio-hang" className="relative p-2 text-slate-600 hover:text-orange-600 transition-colors">
                <ShoppingBag size={24} />
                {tongSoLuong > 0 && (
                  <span className="absolute -top-1 -right-1 bg-orange-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                    {tongSoLuong}
                  </span>
                )}
              </Link>

              {nguoiDung ? (
                <div className="flex items-center gap-4 ml-4 pl-4 border-l border-orange-100">
                  <Link to="/ho-so" className="text-sm font-medium text-slate-700 hover:text-orange-600 transition-colors">
                    Chào, {nguoiDung.hoTen}
                  </Link>
                  <button 
                    onClick={dangXuat}
                    className="text-slate-500 hover:text-red-600 p-2 rounded-full hover:bg-red-50 transition-all"
                    title="Đăng xuất"
                  >
                    <LogOut size={20} />
                  </button>
                </div>
              ) : (
                <Link to="/dang-nhap" className="bg-orange-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-orange-700 transition-all flex items-center gap-2 shadow-lg shadow-orange-200">
                  <LogIn size={18} />
                  Đăng nhập
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Noi dung chinh */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Routes>
          <Route path="/" element={<TrangChu />} />
          <Route path="/san-pham/:id" element={<ChiTietSanPham />} />
          <Route path="/dang-nhap" element={<DangNhap />} />
          <Route path="/dang-ky" element={<DangKy />} />
          <Route path="/gio-hang" element={<GioHang />} />
          <Route path="/ho-so" element={nguoiDung ? <HoSo /> : <Navigate to="/dang-nhap" />} />
          <Route path="/lich-su-don-hang" element={nguoiDung ? <LichSuDonHang /> : <Navigate to="/dang-nhap" />} />
          <Route path="/chinh-sach" element={<ChinhSach />} />
          <Route path="/tuyen-dung" element={<TuyenDung />} />
          
          {/* Routes Quan Tri - Bao mat nghiem ngat */}
          <Route path="/quan-tri" element={
            nguoiDung?.vaiTro === 'admin' ? <QuanTri /> : <Navigate to="/dang-nhap" replace />
          }>
            <Route index element={<TongQuan />} />
            <Route path="tong-quan" element={<TongQuan />} />
            <Route path="san-pham" element={<QuanLySanPham />} />
            <Route path="nhan-vien" element={<QuanLyNhanVien />} />
            <Route path="don-hang" element={<QuanLyDonHang />} />
            <Route path="danh-gia" element={<QuanLyDanhGia />} />
          </Route>
        </Routes>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-orange-100 pt-16 pb-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
            {/* Cot 1: Lien he */}
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <Cake className="h-6 w-6 text-orange-600" />
                <span className="text-xl font-bold text-orange-700 tracking-tight">Savor Cake</span>
              </div>
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Thông tin liên hệ</h4>
                <ul className="space-y-3 text-sm text-slate-600">
                  <li className="flex items-start gap-3">
                    <Phone size={16} className="text-orange-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-slate-800">Hotline tư vấn:</p>
                      <a href="tel:1900779907" className="hover:text-orange-600 transition-colors">1900 779 907</a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Phone size={16} className="text-orange-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-slate-800">Hotline khiếu nại:</p>
                      <a href="tel:0364907773" className="hover:text-orange-600 transition-colors">0364 907 773</a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Phone size={16} className="text-orange-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-slate-800">Tài trợ thiện nguyện:</p>
                      <a href="tel:0336444523" className="hover:text-orange-600 transition-colors">0336 444 523</a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Mail size={16} className="text-orange-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-slate-800">Email:</p>
                      <a href="mailto:support@savor.vn" className="hover:text-orange-600 transition-colors">support@savor.vn</a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Briefcase size={16} className="text-orange-500 mt-0.5 shrink-0" />
                    <Link to="/tuyen-dung" className="font-medium text-slate-800 hover:text-orange-600 transition-colors">Tuyển dụng</Link>
                  </li>
                </ul>
              </div>
            </div>

            {/* Cot 2: Brands & Links */}
            <div className="space-y-8">
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Our Brands</h4>
                <div className="flex flex-wrap gap-4">
                  <div className="bg-slate-50 px-4 py-2 rounded-lg border border-slate-100 flex items-center justify-center grayscale hover:grayscale-0 transition-all cursor-default">
                    <span className="font-black text-slate-400 italic">Abby</span>
                  </div>
                  <div className="bg-slate-50 px-4 py-2 rounded-lg border border-slate-100 flex items-center justify-center grayscale hover:grayscale-0 transition-all cursor-default">
                    <span className="font-serif font-bold text-slate-400">Savor Bread</span>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Liên kết</h4>
                <ul className="space-y-2 text-sm text-slate-600">
                  <li>
                    <Link to="/chinh-sach" className="hover:text-orange-600 transition-colors flex items-center gap-2">
                      <ShieldCheck size={14} />
                      Chính sách cửa hàng
                    </Link>
                  </li>
                  <li className="pt-2">
                    <div className="flex items-center gap-2 grayscale opacity-60">
                      <div className="w-24 h-8 bg-blue-600 rounded flex items-center justify-center text-[8px] text-white font-bold leading-tight px-1 text-center">
                        ĐÃ THÔNG BÁO BỘ CÔNG THƯƠNG
                      </div>
                    </div>
                  </li>
                </ul>
              </div>
            </div>

            {/* Cot 3: Press */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Báo chí nói gì về Savor Cake?</h4>
              <div className="grid grid-cols-2 gap-3">
                {['VTV', 'Báo Thanh Niên', 'Vietnamnet', 'Tiền Phong', 'CafeF', 'Vietnambiz', 'Báo Doanh Nhân'].map((press) => (
                  <a 
                    key={press} 
                    href="#" 
                    className="text-xs text-slate-500 hover:text-orange-600 transition-colors flex items-center gap-1 group"
                  >
                    <ExternalLink size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    {press}
                  </a>
                ))}
              </div>
            </div>

            {/* Cot 4: Khach hang tieu bieu */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Khách hàng tiêu biểu</h4>
              <div className="flex flex-wrap gap-2">
                {[
                  'Seabank', 'Giao hàng nhanh', 'Deloitte', 'Vinschool', 'Pizza 4P', 
                  'Đại học FPT', 'TopCV', 'Cốc cốc', 'IEG Toàn cầu', 'VNG', 'LG', 'VTC Online'
                ].map((client) => (
                  <span 
                    key={client} 
                    className="text-[10px] font-medium bg-slate-50 text-slate-400 px-2 py-1 rounded border border-slate-100 hover:text-slate-600 hover:border-slate-200 transition-colors cursor-default"
                  >
                    {client}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-orange-50 space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
              <div className="space-y-1">
                <p className="text-xs text-slate-500 font-medium">
                  Công ty TNHH Savor Việt Nam. Giấy phép ĐKKD số 0108299106 cấp ngày 30/05/2018 bởi SKH&ĐT TP Hà Nội.
                </p>
                <p className="text-[10px] text-slate-400">
                  © 2026 Savor Cake. Tất cả quyền được bảo lưu.
                </p>
              </div>
              <p className="text-orange-600 font-serif italic text-sm">Hương vị ngọt ngào từ trái tim</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <GioHangProvider>
          <AppContent />
          <Toaster position="top-right" richColors />
        </GioHangProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
