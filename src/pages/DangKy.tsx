import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { setDoc, doc, serverTimestamp } from 'firebase/firestore';
import { xacThuc, duLieu } from '../firebase';
import { UserPlus, Mail, Lock, User as UserIcon, Loader2 } from 'lucide-react';

export default function DangKy() {
  const [hoTen, setHoTen] = useState('');
  const [email, setEmail] = useState('');
  const [matKhau, setMatKhau] = useState('');
  const [loi, setLoi] = useState<React.ReactNode>('');
  const [dangXuLy, setDangXuLy] = useState(false);
  const navigate = useNavigate();

  const xuLyDangKy = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoi('');
    setDangXuLy(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(xacThuc, email, matKhau);
      const user = userCredential.user;

      // Luu thong tin nguoi dung vao Firestore
      // Email cua ban se tu dong la Admin de ban co the quan ly du an
      const vaiTro = email === 'mrbasrot@gmail.com' ? 'admin' : 'khachhang';

      await setDoc(doc(duLieu, "users", user.uid), {
        hoTen,
        email,
        vaiTro,
        ngayTao: serverTimestamp()
      });

      navigate('/');
    } catch (error: any) {
      if (error.code === 'auth/operation-not-allowed') {
        setLoi(
          <div className="space-y-2">
            <p className="font-bold">Lỗi: Phương thức đăng ký chưa được bật!</p>
            <ol className="list-decimal list-inside text-xs text-left space-y-1">
              <li>Vào Firebase Console</li>
              <li>Authentication {'>'} Sign-in method</li>
              <li>Bật "Email/Password"</li>
            </ol>
          </div>
        );
      } else if (error.code === 'auth/email-already-in-use') {
        setLoi('Email này đã được sử dụng. Vui lòng chọn email khác.');
      } else {
        setLoi('Đã có lỗi xảy ra. Vui lòng thử lại sau.');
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
          <UserPlus className="text-orange-600" size={32} />
        </div>
        <h2 className="text-3xl font-bold text-slate-800">Đăng Ký</h2>
        <p className="text-slate-500 mt-2">Trở thành thành viên của Savor Cake</p>
      </div>

      <form onSubmit={xuLyDangKy} className="space-y-6">
        {loi && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-medium border border-red-100">
            {loi}
          </div>
        )}

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
            <UserIcon size={16} />
            Họ và tên
          </label>
          <input
            type="text"
            required
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-orange-500 outline-none transition-all"
            placeholder="Nguyễn Văn A"
            value={hoTen}
            onChange={(e) => setHoTen(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
            <Mail size={16} />
            Email
          </label>
          <input
            type="email"
            required
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-orange-500 outline-none transition-all"
            placeholder="example@gmail.com"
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
            minLength={6}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-orange-500 outline-none transition-all"
            placeholder="Tối thiểu 6 ký tự"
            value={matKhau}
            onChange={(e) => setMatKhau(e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={dangXuLy}
          className="w-full bg-orange-600 text-white font-bold py-3 rounded-xl hover:bg-orange-700 transition-all shadow-lg shadow-orange-200 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {dangXuLy ? <Loader2 className="animate-spin" /> : 'Đăng ký ngay'}
        </button>
      </form>

      <div className="mt-8 text-center text-sm text-slate-500">
        <p>Đã có tài khoản? <Link to="/dang-nhap" className="text-orange-600 font-bold hover:underline">Đăng nhập tại đây</Link></p>
      </div>
    </div>
  );
}
