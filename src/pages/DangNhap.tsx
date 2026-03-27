import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { xacThuc } from '../firebase';
import { LogIn, Mail, Lock, Loader2 } from 'lucide-react';

export default function DangNhap() {
  const [email, setEmail] = useState('');
  const [matKhau, setMatKhau] = useState('');
  const [loi, setLoi] = useState<React.ReactNode>('');
  const [dangXuLy, setDangXuLy] = useState(false);
  const navigate = useNavigate();

  const xuLyDangNhap = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoi('');
    setDangXuLy(true);

    try {
      await signInWithEmailAndPassword(xacThuc, email, matKhau);
      navigate('/');
    } catch (error: any) {
      if (error.code === 'auth/operation-not-allowed') {
        setLoi(
          <div className="space-y-2">
            <p className="font-bold">Lỗi: Phương thức đăng nhập chưa được bật!</p>
            <ol className="list-decimal list-inside text-xs text-left space-y-1">
              <li>Vào Firebase Console</li>
              <li>Authentication {'>'} Sign-in method</li>
              <li>Bật "Email/Password"</li>
            </ol>
          </div>
        );
      } else {
        setLoi('Email hoặc mật khẩu không chính xác. Vui lòng thử lại.');
      }
      console.error(error);
    } finally {
      setDangXuLy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12 bg-white p-8 rounded-2xl shadow-xl border border-orange-100">
      <div className="text-center mb-8">
        <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <LogIn className="text-orange-600" size={32} />
        </div>
        <h2 className="text-3xl font-bold text-slate-800">Đăng Nhập</h2>
        <p className="text-slate-500 mt-2">Truy cập vào hệ thống quản lý Savor Cake</p>
      </div>

      <form onSubmit={xuLyDangNhap} className="space-y-6">
        {loi && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-medium border border-red-100">
            {loi}
          </div>
        )}

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
            <Mail size={16} />
            Email
          </label>
          <input
            type="email"
            required
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
            placeholder="nhanvien@savor.vn"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
            <Lock size={16} />
            Mật khẩu
          </label>
          <input
            type="password"
            required
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
            placeholder="••••••••"
            value={matKhau}
            onChange={(e) => setMatKhau(e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={dangXuLy}
          className="w-full bg-orange-600 text-white font-bold py-3 rounded-xl hover:bg-orange-700 transition-all shadow-lg shadow-orange-200 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {dangXuLy ? <Loader2 className="animate-spin" /> : 'Đăng nhập ngay'}
        </button>
      </form>

      <div className="mt-8 text-center text-sm text-slate-500 space-y-2">
        <p>Chưa có tài khoản? <Link to="/dang-ky" className="text-orange-600 font-bold hover:underline">Đăng ký ngay</Link></p>
        <p className="text-xs">Ghi chú: Tài khoản admin mặc định được cấp bởi hệ thống.</p>
      </div>
    </div>
  );
}
