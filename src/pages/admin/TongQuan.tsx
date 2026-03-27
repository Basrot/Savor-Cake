import { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { duLieu, handleFirestoreError, OperationType } from '../../firebase';
import { SanPham, DonHang, NguoiDung } from '../../kieuDuLieu';
import { dinhDangTien } from '../../tienIch';
import { ShoppingBag, Cake, Users, TrendingUp, DollarSign, Package, Clock, CheckCircle, XCircle } from 'lucide-react';

export default function TongQuan() {
  const [stats, setStats] = useState({
    tongDoanhThu: 0,
    tongDonHang: 0,
    tongSanPham: 0,
    tongNguoiDung: 0
  });
  const [donHangGanDay, setDonHangGanDay] = useState<DonHang[]>([]);
  const [dangTai, setDangTai] = useState(true);

  useEffect(() => {
    layThongKe();
  }, []);

  const layThongKe = async () => {
    setDangTai(true);
    try {
      // Lay thong ke
      const [spSnapshot, dhSnapshot, ndSnapshot] = await Promise.all([
        getDocs(collection(duLieu, "sanpham")),
        getDocs(collection(duLieu, "donhang")),
        getDocs(collection(duLieu, "users"))
      ]);

      const tongDoanhThu = dhSnapshot.docs.reduce((acc, doc) => {
        const data = doc.data();
        if (data.trangThai !== 'da-huy') {
          return acc + (data.tongTien || 0);
        }
        return acc;
      }, 0);
      
      setStats({
        tongDoanhThu,
        tongDonHang: dhSnapshot.size,
        tongSanPham: spSnapshot.size,
        tongNguoiDung: ndSnapshot.size
      });

      // Lay don hang gan day
      const q = query(collection(duLieu, "donhang"), orderBy("ngayTao", "desc"), limit(5));
      const qSnapshot = await getDocs(q);
      const items = qSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DonHang));
      setDonHangGanDay(items);

    } catch (error) {
      console.error("Lỗi khi tải thống kê:", error);
    } finally {
      setDangTai(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'da-giao': return 'bg-green-100 text-green-700';
      case 'da-huy': return 'bg-red-100 text-red-700';
      case 'cho-duyet': return 'bg-yellow-100 text-yellow-700';
      case 'dang-lam': return 'bg-blue-100 text-blue-700';
      case 'dang-giao': return 'bg-orange-100 text-orange-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const layTenTrangThai = (trangThai: string) => {
    switch (trangThai) {
      case 'cho-duyet': return 'Chờ duyệt';
      case 'dang-lam': return 'Đang làm';
      case 'dang-giao': return 'Đang giao';
      case 'da-giao': return 'Đã giao';
      case 'da-huy': return 'Đã hủy';
      default: return trangThai;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <TrendingUp className="text-orange-600" />
          Tổng quan hệ thống
        </h2>
        <button 
          onClick={layThongKe}
          className="text-sm font-bold text-orange-600 hover:underline"
        >
          Làm mới dữ liệu
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100 flex items-center gap-4">
          <div className="bg-orange-100 p-3 rounded-xl">
            <DollarSign className="text-orange-600" size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Doanh thu</p>
            <p className="text-xl font-black text-slate-800">{dinhDangTien(stats.tongDoanhThu)}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100 flex items-center gap-4">
          <div className="bg-blue-100 p-3 rounded-xl">
            <ShoppingBag className="text-blue-600" size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Đơn hàng</p>
            <p className="text-xl font-black text-slate-800">{stats.tongDonHang}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100 flex items-center gap-4">
          <div className="bg-green-100 p-3 rounded-xl">
            <Cake className="text-green-600" size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sản phẩm</p>
            <p className="text-xl font-black text-slate-800">{stats.tongSanPham}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100 flex items-center gap-4">
          <div className="bg-purple-100 p-3 rounded-xl">
            <Users className="text-purple-600" size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Người dùng</p>
            <p className="text-xl font-black text-slate-800">{stats.tongNguoiDung}</p>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden">
        <div className="p-6 border-b border-orange-50 flex justify-between items-center">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <Clock className="text-orange-600" size={18} />
            Đơn hàng gần đây
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-orange-50/50 text-orange-800 uppercase text-[10px] font-bold">
                <th className="px-6 py-4">Mã đơn</th>
                <th className="px-6 py-4">Ngày tạo</th>
                <th className="px-6 py-4">Tổng tiền</th>
                <th className="px-6 py-4">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-50">
              {dangTai ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">Đang tải dữ liệu...</td>
                </tr>
              ) : donHangGanDay.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">Chưa có đơn hàng nào.</td>
                </tr>
              ) : (
                donHangGanDay.map((dh) => (
                  <tr key={dh.id} className="hover:bg-orange-50/30 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">#{dh.id?.slice(-6).toUpperCase()}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{dh.ngayTao?.toDate().toLocaleDateString('vi-VN')}</td>
                    <td className="px-6 py-4 font-bold text-orange-600">{dinhDangTien(dh.tongTien)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${getStatusColor(dh.trangThai)}`}>
                        {layTenTrangThai(dh.trangThai)}
                      </span>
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
