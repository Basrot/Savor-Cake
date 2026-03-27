import React, { useState, useEffect } from 'react';
import { collection, getDocs, deleteDoc, doc, updateDoc, query, orderBy } from 'firebase/firestore';
import { duLieu, handleFirestoreError, OperationType } from '../../firebase';
import { NguoiDung, VaiTro } from '../../kieuDuLieu';
import { Users, Trash2, Shield, User as UserIcon, Loader2 } from 'lucide-react';
import { cn } from '../../tienIch';

export default function QuanLyNhanVien() {
  const [danhSachNguoiDung, setDanhSachNguoiDung] = useState<NguoiDung[]>([]);
  const [dangTai, setDangTai] = useState(true);
  const [tuKhoa, setTuKhoa] = useState('');
  const [locVaiTro, setLocVaiTro] = useState<VaiTro | 'tat-ca'>('tat-ca');

  useEffect(() => {
    layDanhSachNguoiDung();
  }, []);

  const layDanhSachNguoiDung = async () => {
    setDangTai(true);
    const path = "users";
    try {
      const q = query(collection(duLieu, path), orderBy("hoTen", "asc"));
      const querySnapshot = await getDocs(q);
      const items = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as NguoiDung));
      setDanhSachNguoiDung(items);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    } finally {
      setDangTai(false);
    }
  };

  const thayDoiVaiTro = async (userId: string, vaiTroMoi: VaiTro) => {
    const path = "users";
    try {
      const docRef = doc(duLieu, path, userId);
      await updateDoc(docRef, { vaiTro: vaiTroMoi });
      layDanhSachNguoiDung();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const xuLyXoa = async (id: string) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa người dùng này?")) {
      const path = "users";
      try {
        await deleteDoc(doc(duLieu, path, id));
        layDanhSachNguoiDung();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    }
  };

  const danhSachLoc = danhSachNguoiDung.filter(nd => {
    const khopTuKhoa = nd.hoTen.toLowerCase().includes(tuKhoa.toLowerCase()) || nd.email.toLowerCase().includes(tuKhoa.toLowerCase());
    const khopVaiTro = locVaiTro === 'tat-ca' || nd.vaiTro === locVaiTro;
    return khopTuKhoa && khopVaiTro;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Users className="text-orange-600" />
          Quản lý nhân viên & Khách hàng
        </h2>
        
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <input 
            type="text" 
            placeholder="Tìm theo tên hoặc email..."
            className="px-4 py-2 rounded-xl border border-orange-100 focus:ring-2 focus:ring-orange-500 outline-none text-sm flex-1 sm:w-64"
            value={tuKhoa}
            onChange={e => setTuKhoa(e.target.value)}
          />
          <select 
            className="px-4 py-2 rounded-xl border border-orange-100 focus:ring-2 focus:ring-orange-500 outline-none text-sm bg-white"
            value={locVaiTro}
            onChange={e => setLocVaiTro(e.target.value as any)}
          >
            <option value="tat-ca">Tất cả vai trò</option>
            <option value="khachhang">Khách hàng</option>
            <option value="nhanvien">Nhân viên</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-orange-50 text-orange-800 uppercase text-xs font-bold">
                <th className="px-6 py-4">Họ tên</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Vai trò</th>
                <th className="px-6 py-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-50">
              {dangTai ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center">
                    <div className="flex items-center justify-center gap-2 text-slate-400 italic">
                      <Loader2 className="animate-spin" size={20} />
                      Đang tải dữ liệu...
                    </div>
                  </td>
                </tr>
              ) : danhSachLoc.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">Không tìm thấy người dùng phù hợp.</td>
                </tr>
              ) : (
                danhSachLoc.map((nd) => (
                  <tr key={nd.id} className="hover:bg-orange-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
                          <UserIcon size={20} />
                        </div>
                        <span className="font-bold text-slate-800">{nd.hoTen}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{nd.email}</td>
                    <td className="px-6 py-4">
                      <select 
                        value={nd.vaiTro}
                        onChange={(e) => thayDoiVaiTro(nd.id, e.target.value as VaiTro)}
                        className={cn(
                          "px-3 py-1 rounded-lg text-xs font-bold outline-none border transition-all",
                          nd.vaiTro === 'admin' ? "bg-purple-100 text-purple-700 border-purple-200" :
                          nd.vaiTro === 'nhanvien' ? "bg-blue-100 text-blue-700 border-blue-200" :
                          "bg-green-100 text-green-700 border-green-200"
                        )}
                      >
                        <option value="khachhang">Khách hàng</option>
                        <option value="nhanvien">Nhân viên</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => xuLyXoa(nd.id)} 
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all" 
                        title="Xóa người dùng"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
