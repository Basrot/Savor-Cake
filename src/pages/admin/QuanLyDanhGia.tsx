import React, { useState, useEffect } from 'react';
import { collection, getDocs, deleteDoc, doc, query, orderBy } from 'firebase/firestore';
import { duLieu, handleFirestoreError, OperationType } from '../../firebase';
import { DanhGia } from '../../kieuDuLieu';
import { MessageSquare, Trash2, Star, Loader2, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner';

export default function QuanLyDanhGia() {
  const [danhSachDanhGia, setDanhSachDanhGia] = useState<DanhGia[]>([]);
  const [dangTai, setDangTai] = useState(true);

  useEffect(() => {
    layDanhSachDanhGia();
  }, []);

  const layDanhSachDanhGia = async () => {
    setDangTai(true);
    const path = "danhgia";
    try {
      const q = query(collection(duLieu, path), orderBy("ngayTao", "desc"));
      const querySnapshot = await getDocs(q);
      const items = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DanhGia));
      setDanhSachDanhGia(items);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    } finally {
      setDangTai(false);
    }
  };

  const xuLyXoa = async (id: string) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa đánh giá này?")) {
      const path = "danhgia";
      try {
        await deleteDoc(doc(duLieu, path, id));
        toast.success("Đã xóa đánh giá thành công!");
        layDanhSachDanhGia();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <MessageSquare className="text-orange-600" />
          Quản lý đánh giá
        </h2>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-orange-50 text-orange-800 uppercase text-xs font-bold">
                <th className="px-6 py-4">Người dùng</th>
                <th className="px-6 py-4">Sản phẩm</th>
                <th className="px-6 py-4">Đánh giá</th>
                <th className="px-6 py-4">Nội dung</th>
                <th className="px-6 py-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-50">
              {dangTai ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="flex items-center justify-center gap-2 text-slate-400 italic">
                      <Loader2 className="animate-spin" size={20} />
                      Đang tải dữ liệu...
                    </div>
                  </td>
                </tr>
              ) : danhSachDanhGia.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">Chưa có đánh giá nào.</td>
                </tr>
              ) : (
                danhSachDanhGia.map((dg) => (
                  <tr key={dg.id} className="hover:bg-orange-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                          <UserIcon size={16} />
                        </div>
                        <span className="font-bold text-slate-800 text-sm">{dg.hoTen}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500 font-mono">
                      {dg.idSanPham}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex text-yellow-500">
                        {[1,2,3,4,5].map(i => (
                          <Star key={i} size={12} fill={i <= dg.soSao ? "currentColor" : "none"} />
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 italic max-w-xs truncate">
                      "{dg.noiDung}"
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => xuLyXoa(dg.id)} 
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all" 
                        title="Xóa đánh giá"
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
