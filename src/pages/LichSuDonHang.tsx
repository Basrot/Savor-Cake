import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, doc, runTransaction, serverTimestamp } from 'firebase/firestore';
import { xacThuc, duLieu, handleFirestoreError, OperationType } from '../firebase';
import { DonHang } from '../kieuDuLieu';
import { dinhDangTien } from '../tienIch';
import { ShoppingBag, Clock, CheckCircle, XCircle, Package, Truck, CheckCircle2, Loader2, MapPin, Gift, FileText, Eye, X } from 'lucide-react';
import { toast } from 'sonner';

export default function LichSuDonHang() {
  const [donHang, setDonHang] = useState<DonHang[]>([]);
  const [dangTai, setDangTai] = useState(true);
  const [dangHuy, setDangHuy] = useState<string | null>(null);
  const [donHangDangXem, setDonHangDangXem] = useState<DonHang | null>(null);

  useEffect(() => {
    layDonHang();
  }, []);

  const layDonHang = async () => {
    if (!xacThuc.currentUser) return;
    const path = "donhang";
    try {
      // Truy van don hang cua nguoi dung (bo orderBy de tranh loi index)
      const q = query(
        collection(duLieu, path), 
        where("idKhachHang", "==", xacThuc.currentUser.uid)
      );
      const querySnapshot = await getDocs(q);
      const items = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DonHang));
      
      // Sap xep tai client de khong can tao Composite Index tren Firebase
      items.sort((a, b) => {
        const timeA = a.ngayTao?.toMillis() || 0;
        const timeB = b.ngayTao?.toMillis() || 0;
        return timeB - timeA;
      });

      setDonHang(items);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    } finally {
      setDangTai(false);
    }
  };

  const xuLyHuyDon = async (dh: DonHang) => {
    if (!window.confirm("Bạn có chắc chắn muốn hủy đơn hàng này?")) return;
    
    setDangHuy(dh.id);
    try {
      await runTransaction(duLieu, async (transaction) => {
        // 1. Kiem tra trang thai don hang moi nhat
        const dhRef = doc(duLieu, "donhang", dh.id);
        const dhSnap = await transaction.get(dhRef);
        
        if (!dhSnap.exists()) throw new Error("Đơn hàng không tồn tại!");
        if (dhSnap.data().trangThai !== 'cho-duyet') {
          throw new Error("Chỉ có thể hủy đơn hàng đang ở trạng thái chờ duyệt!");
        }

        // 2. Cong lai kho
        for (const item of dh.danhSachSanPham) {
          const spRef = doc(duLieu, "sanpham", item.idSanPham);
          const spSnap = await transaction.get(spRef);
          if (spSnap.exists()) {
            const tonKhoMoi = (spSnap.data().soLuong || 0) + item.soLuong;
            transaction.update(spRef, { soLuong: tonKhoMoi });
          }
        }

        // 3. Cap nhat trang thai don hang
        transaction.update(dhRef, { trangThai: 'da-huy' });
      });

      toast.success("Đã hủy đơn hàng thành công!");
      layDonHang();
    } catch (error: any) {
      console.error("Lỗi hủy đơn:", error);
      toast.error(error.message || "Không thể hủy đơn hàng.");
    } finally {
      setDangHuy(null);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'cho-duyet': return <Clock className="text-yellow-500" size={18} />;
      case 'dang-lam': return <CheckCircle2 className="text-blue-500" size={18} />;
      case 'dang-giao': return <Truck className="text-orange-500" size={18} />;
      case 'da-giao': return <CheckCircle className="text-green-500" size={18} />;
      case 'da-huy': return <XCircle className="text-red-500" size={18} />;
      default: return <Clock className="text-slate-500" size={18} />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'cho-duyet': return 'Chờ duyệt';
      case 'dang-lam': return 'Đang làm';
      case 'dang-giao': return 'Đang giao';
      case 'da-giao': return 'Đã giao';
      case 'da-huy': return 'Đã hủy';
      default: return status;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 p-4">
      <div className="flex items-center gap-3">
        <div className="bg-orange-100 p-3 rounded-2xl">
          <ShoppingBag className="text-orange-600" size={24} />
        </div>
        <h2 className="text-3xl font-bold text-slate-800">Lịch sử đơn hàng</h2>
      </div>

      {dangTai ? (
        <div className="space-y-4">
          {[1,2,3].map(i => (
            <div key={i} className="bg-white h-32 rounded-2xl animate-pulse border border-orange-50"></div>
          ))}
        </div>
      ) : donHang.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl text-center border border-orange-100 shadow-sm">
          <Package className="mx-auto text-slate-300 mb-4" size={64} />
          <p className="text-slate-500 text-lg">Bạn chưa có đơn hàng nào.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {donHang.map((dh) => (
            <div key={dh.id} className="bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden hover:shadow-md transition-all">
              <div className="p-6 flex flex-col md:flex-row justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <span className="font-mono">#{dh.id?.slice(-6).toUpperCase()}</span>
                    <span>•</span>
                    <span>{dh.ngayTao?.toDate().toLocaleString('vi-VN')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(dh.trangThai)}
                    <span className="font-bold text-slate-800">{getStatusText(dh.trangThai)}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-medium">
                      {dh.phuongThucThanhToan === 'Online' ? 'Chuyển khoản' : 'Tiền mặt'}
                    </span>
                  </div>
                </div>
                  <div className="flex flex-col items-end gap-3">
                    <div className="text-right">
                      <p className="text-sm text-slate-500 mb-1">Tổng cộng</p>
                      <p className="text-2xl font-black text-orange-600">{dinhDangTien(dh.tongTien)}</p>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setDonHangDangXem(dh)}
                        className="bg-orange-50 text-orange-600 px-4 py-1.5 rounded-xl font-bold text-sm hover:bg-orange-100 transition-all flex items-center gap-2"
                      >
                        <Eye size={14} />
                        Chi tiết
                      </button>
                      {dh.trangThai === 'cho-duyet' && (
                        <button
                          onClick={() => xuLyHuyDon(dh)}
                          disabled={dangHuy === dh.id}
                          className="bg-red-50 text-red-600 px-4 py-1.5 rounded-xl font-bold text-sm hover:bg-red-100 transition-all flex items-center gap-2 disabled:opacity-50"
                        >
                          {dangHuy === dh.id ? <Loader2 className="animate-spin" size={14} /> : <XCircle size={14} />}
                          Hủy đơn
                        </button>
                      )}
                    </div>
                  </div>
              </div>
              <div className="px-6 py-4 bg-orange-50/50 border-t border-orange-50">
                <div className="flex flex-wrap gap-2">
                  {dh.danhSachSanPham?.map((item, idx) => (
                    <div key={idx} className="bg-white px-3 py-1 rounded-full text-xs font-medium text-slate-600 border border-orange-100">
                      {item.tenSanPham} x{item.soLuong}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal chi tiet don hang */}
      {donHangDangXem && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-orange-100 flex justify-between items-center bg-orange-50">
              <div>
                <h3 className="text-xl font-bold text-orange-800">Chi tiết đơn hàng</h3>
                <p className="text-xs text-slate-500 font-mono mt-1">Mã đơn: #{donHangDangXem.id}</p>
              </div>
              <button onClick={() => setDonHangDangXem(null)} className="text-slate-400 hover:text-red-500 transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
              {/* Trang thai */}
              <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-orange-100 shadow-sm">
                <div className="flex items-center gap-3">
                  {getStatusIcon(donHangDangXem.trangThai)}
                  <span className="font-black text-slate-800 uppercase tracking-wider">{getStatusText(donHangDangXem.trangThai)}</span>
                </div>
                <span className="text-xs text-slate-400 font-medium">
                  {donHangDangXem.ngayTao?.toDate().toLocaleString('vi-VN')}
                </span>
              </div>

              {/* Thong tin nguoi nhan */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                <div className="flex items-center gap-2 text-orange-600 font-bold text-sm uppercase tracking-wider">
                  <Truck size={16} />
                  Thông tin giao nhận
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase">Người nhận</p>
                    <p className="font-bold text-slate-800">{donHangDangXem.hoTenNguoiNhan}</p>
                    <p className="text-slate-600">{donHangDangXem.soDienThoaiNguoiNhan}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase">Thời gian nhận</p>
                    <p className="font-bold text-slate-800">{donHangDangXem.thoiGianNhan?.gio || "N/A"} {donHangDangXem.thoiGianNhan?.ngay || ""}</p>
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase">Địa chỉ</p>
                  <p className="text-slate-700">
                    {donHangDangXem.diaChiNhanHang?.loai === 'lay-tai-cua-hang' 
                      ? `Lấy tại cơ sở: ${donHangDangXem.diaChiNhanHang?.coSo || "N/A"}`
                      : `${donHangDangXem.diaChiNhanHang?.diaChiCuThe || ""}, ${donHangDangXem.diaChiNhanHang?.phuong || ""}, ${donHangDangXem.diaChiNhanHang?.quan || ""}`
                    }
                  </p>
                </div>
              </div>

              {/* Phu kien & Ghi chu */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-white rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-2 text-orange-600 font-bold text-[10px] uppercase mb-2">
                    <Gift size={14} />
                    Phụ kiện
                  </div>
                  <p className="text-xs text-slate-600">{donHangDangXem.phuKien || "Không có"}</p>
                </div>
                <div className="p-4 bg-white rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-2 text-orange-600 font-bold text-[10px] uppercase mb-2">
                    <FileText size={14} />
                    Hóa đơn
                  </div>
                  <p className="text-xs text-slate-600">{donHangDangXem.coHoaDon ? "Có đính kèm hóa đơn" : "Không yêu cầu"}</p>
                </div>
              </div>

              {donHangDangXem.ghiChu && (
                <div className="p-4 bg-yellow-50 rounded-2xl border border-yellow-100">
                  <p className="text-[10px] font-black text-yellow-600 uppercase mb-1">Ghi chú của bạn</p>
                  <p className="text-xs text-slate-700 italic">"{donHangDangXem.ghiChu}"</p>
                </div>
              )}

              {/* San pham */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-700 uppercase text-xs tracking-wider">Sản phẩm đã đặt</h4>
                <div className="divide-y divide-orange-50 border border-orange-50 rounded-2xl overflow-hidden">
                  {donHangDangXem.danhSachSanPham.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center p-4 bg-white">
                      <div>
                        <p className="font-bold text-slate-800">{item.tenSanPham}</p>
                        <p className="text-xs text-slate-500">{dinhDangTien(item.gia)} x {item.soLuong}</p>
                      </div>
                      <p className="font-bold text-orange-600">{dinhDangTien(item.gia * item.soLuong)}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gia */}
              <div className="p-6 bg-slate-800 text-white rounded-3xl space-y-3">
                <div className="flex justify-between text-slate-400 text-sm">
                  <span>Tiền hàng:</span>
                  <span>{dinhDangTien(donHangDangXem.tongTienHang || donHangDangXem.tongTien)}</span>
                </div>
                <div className="flex justify-between text-slate-400 text-sm">
                  <span>Phí vận chuyển:</span>
                  <span>{dinhDangTien(donHangDangXem.phiShip || 0)}</span>
                </div>
                <div className="h-px bg-slate-700 my-2"></div>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-lg font-bold">Tổng cộng</p>
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest">
                      {donHangDangXem.phuongThucThanhToan === 'Online' ? 'Chuyển khoản' : 'Tiền mặt'}
                    </p>
                  </div>
                  <p className="text-3xl font-black text-orange-500">{dinhDangTien(donHangDangXem.tongTien)}</p>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-orange-100 flex justify-end">
              <button 
                onClick={() => setDonHangDangXem(null)}
                className="px-8 py-3 bg-slate-800 text-white font-bold rounded-2xl hover:bg-slate-900 transition-all shadow-lg"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
