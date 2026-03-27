import { useAuth } from '../context/AuthContext';
import { User, Mail, Shield, Calendar, LayoutDashboard, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function HoSo() {
  const { nguoiDung, dangTai } = useAuth();

  if (dangTai) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-pulse text-orange-600 font-bold">Đang tải thông tin...</div>
      </div>
    );
  }

  if (!nguoiDung) return (
    <div className="text-center p-12">
      <p className="text-slate-500 italic">Vui lòng đăng nhập để xem hồ sơ.</p>
      <Link to="/dang-nhap" className="text-orange-600 font-bold mt-4 inline-block">Đăng nhập ngay</Link>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-3xl shadow-xl border border-orange-100 overflow-hidden">
        <div className="bg-orange-600 h-32 relative">
          <div className="absolute -bottom-12 left-8 bg-white p-2 rounded-2xl shadow-lg border-4 border-white">
            <div className="bg-orange-100 w-24 h-24 rounded-xl flex items-center justify-center">
              <User className="text-orange-600" size={48} />
            </div>
          </div>
        </div>
        
        <div className="pt-16 pb-8 px-8 space-y-8">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-3xl font-bold text-slate-800">{nguoiDung.hoTen}</h2>
              <p className="text-slate-500 font-medium flex items-center gap-2 mt-1">
                <Mail size={16} />
                {nguoiDung.email}
              </p>
            </div>
            {nguoiDung.vaiTro === 'admin' && (
              <Link 
                to="/quan-tri" 
                className="bg-orange-600 text-white px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-orange-700 transition-all shadow-lg shadow-orange-200"
              >
                <LayoutDashboard size={16} />
                Vào Quản trị
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100">
              <p className="text-xs font-bold text-orange-800 uppercase tracking-wider mb-2 flex items-center gap-2">
                <Shield size={14} />
                Vai trò hệ thống
              </p>
              <p className="text-lg font-bold text-slate-800 capitalize">
                {nguoiDung.vaiTro === 'admin' ? 'Quản trị viên' : 'Khách hàng'}
              </p>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                <Calendar size={14} />
                Ngày tham gia
              </p>
              <p className="text-lg font-bold text-slate-800">
                {nguoiDung.ngayTao ? (
                  typeof nguoiDung.ngayTao.toDate === 'function' 
                    ? nguoiDung.ngayTao.toDate().toLocaleDateString('vi-VN') 
                    : new Date(nguoiDung.ngayTao).toLocaleDateString('vi-VN')
                ) : 'Vừa tham gia'}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-orange-50">
            <p className="text-sm text-slate-400 italic">
              * Đây là thông tin tài khoản chính thức của bạn trên hệ thống Savor Cake.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
