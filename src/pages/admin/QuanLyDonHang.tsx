import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, updateDoc, query, orderBy, runTransaction } from 'firebase/firestore';
import { duLieu, handleFirestoreError, OperationType } from '../../firebase';
import { DonHang, NguoiDung } from '../../kieuDuLieu';
import { ShoppingBag, Loader2, Eye, CheckCircle2, Clock, Truck, CheckCircle, XCircle, User as UserIcon, MapPin, X } from 'lucide-react';
import { dinhDangTien, cn } from '../../tienIch';
import { toast } from 'sonner';

export default function QuanLyDonHang() {
  const [danhSachDonHang, setDanhSachDonHang] = useState<DonHang[]>([]);
  const [dangTai, setDangTai] = useState(true);
  const [donHangDangXem, setDonHangDangXem] = useState<DonHang | null>(null);
  const [mapNguoiDung, setMapNguoiDung] = useState<Record<string, string>>({});

  useEffect(() => {
    layDuLieu();
  }, []);

  const layDuLieu = async () => {
    setDangTai(true);
    try {
      await Promise.all([layDanhSachDonHang(), layDanhSachNguoiDung()]);
    } finally {
      setDangTai(false);
    }
  };

  const layDanhSachNguoiDung = async () => {
    try {
      const querySnapshot = await getDocs(collection(duLieu, "users"));
      const map: Record<string, string> = {};
      querySnapshot.docs.forEach(doc => {
        const data = doc.data() as NguoiDung;
        map[doc.id] = data.hoTen;
      });
      setMapNguoiDung(map);
    } catch (error) {
      console.error("Lỗi khi lấy danh sách người dùng:", error);
    }
  };

  const layDanhSachDonHang = async () => {
    const path = "donhang";
    try {
      const q = query(collection(duLieu, path), orderBy("ngayTao", "desc"));
      const querySnapshot = await getDocs(q);
      const items = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DonHang));
      setDanhSachDonHang(items);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  };

  const capNhatTrangThai = async (orderId: string, trangThaiMoi: DonHang['trangThai']) => {
    const path = "donhang";
    try {
      const docRef = doc(duLieu, path, orderId);
      
      // Lay du lieu don hang hien tai de kiem tra trang thai cu
      const donHangHienTai = danhSachDonHang.find(dh => dh.id === orderId);
      if (!donHangHienTai) return;

      // Neu trang thai moi la 'da-huy' va trang thai cu KHONG phai 'da-huy'
      // thi chung ta can cong lai kho
      if (trangThaiMoi === 'da-huy' && donHangHienTai.trangThai !== 'da-huy') {
        const confirmHuy = window.confirm("Bạn có chắc chắn muốn hủy đơn hàng này? Số lượng sản phẩm sẽ được cộng lại vào kho.");
        if (!confirmHuy) return;

        // Su dung transaction de dam bao tinh nhat quan
        await runTransaction(duLieu, async (transaction) => {
          // 1. Cong lai kho cho tung san pham
          for (const item of donHangHienTai.danhSachSanPham) {
            const spRef = doc(duLieu, "sanpham", item.idSanPham);
            const spSnap = await transaction.get(spRef);
            if (spSnap.exists()) {
              const tonKhoMoi = (spSnap.data().soLuong || 0) + item.soLuong;
              transaction.update(spRef, { soLuong: tonKhoMoi });
            }
          }
          // 2. Cap nhat trang thai don hang
          transaction.update(docRef, { trangThai: trangThaiMoi });
        });
        toast.success('Đã hủy đơn hàng và hoàn trả số lượng vào kho!');
      } 
      // Neu trang thai cu la 'da-huy' va trang thai moi KHONG phai 'da-huy'
      // thi chung ta can tru lai kho (neu du kho)
      else if (donHangHienTai.trangThai === 'da-huy' && trangThaiMoi !== 'da-huy') {
        const confirmKhoiPhuc = window.confirm("Đơn hàng này đã bị hủy trước đó. Khôi phục trạng thái sẽ trừ lại số lượng trong kho. Tiếp tục?");
        if (!confirmKhoiPhuc) return;

        await runTransaction(duLieu, async (transaction) => {
          // 1. Kiem tra kho
          for (const item of donHangHienTai.danhSachSanPham) {
            const spRef = doc(duLieu, "sanpham", item.idSanPham);
            const spSnap = await transaction.get(spRef);
            if (spSnap.exists()) {
              const tonKho = spSnap.data().soLuong || 0;
              if (tonKho < item.soLuong) {
                throw new Error(`Sản phẩm ${item.tenSanPham} không đủ số lượng trong kho để khôi phục đơn hàng!`);
              }
            }
          }
          // 2. Tru kho
          for (const item of donHangHienTai.danhSachSanPham) {
            const spRef = doc(duLieu, "sanpham", item.idSanPham);
            const spSnap = await transaction.get(spRef);
            if (spSnap.exists()) {
              const tonKhoMoi = (spSnap.data().soLuong || 0) - item.soLuong;
              transaction.update(spRef, { soLuong: tonKhoMoi });
            }
          }
          // 3. Cap nhat trang thai
          transaction.update(docRef, { trangThai: trangThaiMoi });
        });
        toast.success('Đã khôi phục đơn hàng và trừ số lượng trong kho!');
      }
      else {
        // Cac truong hop thay doi trang thai khac khong lien quan den kho
        await updateDoc(docRef, { trangThai: trangThaiMoi });
        toast.success('Cập nhật trạng thái thành công!');
      }

      layDanhSachDonHang();
      if (donHangDangXem?.id === orderId) {
        setDonHangDangXem({ ...donHangDangXem, trangThai: trangThaiMoi });
      }
    } catch (error: any) {
      console.error("Lỗi cập nhật trạng thái:", error);
      toast.error(error.message || "Không thể cập nhật trạng thái đơn hàng.");
    }
  };

  const layIconTrangThai = (trangThai: DonHang['trangThai']) => {
    switch (trangThai) {
      case 'cho-duyet': return <Clock size={16} className="text-yellow-600" />;
      case 'dang-lam': return <CheckCircle2 size={16} className="text-blue-600" />;
      case 'dang-giao': return <Truck size={16} className="text-orange-600" />;
      case 'da-giao': return <CheckCircle size={16} className="text-green-600" />;
      case 'da-huy': return <XCircle size={16} className="text-red-600" />;
    }
  };

  const layTenTrangThai = (trangThai: DonHang['trangThai']) => {
    switch (trangThai) {
      case 'cho-duyet': return 'Chờ duyệt';
      case 'dang-lam': return 'Đang làm';
      case 'dang-giao': return 'Đang giao';
      case 'da-giao': return 'Đã giao';
      case 'da-huy': return 'Đã hủy';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <ShoppingBag className="text-orange-600" />
          Quản lý đơn hàng
        </h2>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-orange-50 text-orange-800 uppercase text-xs font-bold">
                <th className="px-6 py-4">Mã đơn</th>
                <th className="px-6 py-4">Khách hàng</th>
                <th className="px-6 py-4">Thanh toán</th>
                <th className="px-6 py-4">Tổng tiền</th>
                <th className="px-6 py-4">Trạng thái</th>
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
              ) : danhSachDonHang.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">Chưa có đơn hàng nào.</td>
                </tr>
              ) : (
                danhSachDonHang.map((dh) => (
                  <tr key={dh.id} className="hover:bg-orange-50/30 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">#{dh.id.slice(-6).toUpperCase()}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <UserIcon size={14} className="text-slate-400" />
                        <span className="text-slate-800 font-medium truncate max-w-[150px]">
                          {dh.hoTenNguoiDat || mapNguoiDung[dh.idKhachHang] || dh.idKhachHang}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-wider",
                        dh.phuongThucThanhToan === 'Online' ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-700"
                      )}>
                        {dh.phuongThucThanhToan || 'COD'}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-orange-600">{dinhDangTien(dh.tongTien)}</td>
                    <td className="px-6 py-4">
                      <div className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border",
                        dh.trangThai === 'cho-duyet' ? "bg-yellow-50 text-yellow-700 border-yellow-100" :
                        dh.trangThai === 'dang-lam' ? "bg-blue-50 text-blue-700 border-blue-100" :
                        dh.trangThai === 'dang-giao' ? "bg-orange-50 text-orange-700 border-orange-100" :
                        dh.trangThai === 'da-giao' ? "bg-green-50 text-green-700 border-green-100" :
                        "bg-red-50 text-red-700 border-red-100"
                      )}>
                        {layIconTrangThai(dh.trangThai)}
                        {layTenTrangThai(dh.trangThai)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => setDonHangDangXem(dh)}
                        className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-all" 
                        title="Xem chi tiết"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal chi tiet don hang */}
      {donHangDangXem && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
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
              {/* Thong tin khach hang */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase mb-2">Người đặt</h4>
                  <p className="text-sm font-bold text-slate-800">{donHangDangXem.hoTenNguoiDat}</p>
                  <p className="text-xs text-slate-500">{donHangDangXem.soDienThoaiNguoiDat}</p>
                </div>
                <div className="p-3 bg-orange-50 rounded-xl border border-orange-100">
                  <h4 className="text-[10px] font-black text-orange-400 uppercase mb-2">Người nhận</h4>
                  <p className="text-sm font-bold text-slate-800">{donHangDangXem.hoTenNguoiNhan}</p>
                  <p className="text-xs text-slate-500">{donHangDangXem.soDienThoaiNguoiNhan}</p>
                </div>
              </div>

              {/* Thoi gian & Dia chi */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm">
                  <Clock size={16} className="text-orange-600" />
                  <span className="font-bold text-slate-700">Thời gian nhận:</span>
                  <span className="text-slate-600">{donHangDangXem.thoiGianNhan?.gio || "N/A"} {donHangDangXem.thoiGianNhan?.ngay || ""}</span>
                </div>

                <div className="flex items-start gap-2 text-sm">
                  <MapPin size={16} className="text-orange-600 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-700">Địa chỉ: </span>
                    <span className="text-slate-600">
                      {donHangDangXem.diaChiNhanHang?.loai === 'lay-tai-cua-hang' 
                        ? `Lấy tại cơ sở: ${donHangDangXem.diaChiNhanHang?.coSo || "N/A"}`
                        : `${donHangDangXem.diaChiNhanHang?.diaChiCuThe || ""}, ${donHangDangXem.diaChiNhanHang?.phuong || ""}, ${donHangDangXem.diaChiNhanHang?.quan || ""}`
                      }
                    </span>
                  </div>
                </div>
              </div>

              {/* Phu kien & Ghi chu */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase">Phụ kiện</h4>
                  <p className="text-xs text-slate-700 bg-slate-50 p-2 rounded-lg border border-slate-100">
                    {donHangDangXem.phuKien || "Không có"}
                  </p>
                </div>
                <div className="space-y-1">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase">Hóa đơn</h4>
                  <p className="text-xs text-slate-700 bg-slate-50 p-2 rounded-lg border border-slate-100">
                    {donHangDangXem.coHoaDon ? "Có yêu cầu hóa đơn" : "Không yêu cầu"}
                  </p>
                </div>
              </div>

              {donHangDangXem.ghiChu && (
                <div className="space-y-1">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase">Ghi chú</h4>
                  <p className="text-xs text-slate-700 bg-yellow-50 p-3 rounded-lg border border-yellow-100 italic">
                    "{donHangDangXem.ghiChu}"
                  </p>
                </div>
              )}

              {/* Danh sach san pham */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-700 uppercase text-xs tracking-wider">Sản phẩm đã đặt</h4>
                <div className="divide-y divide-orange-50 border border-orange-50 rounded-xl overflow-hidden">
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

              {/* Chi tiet gia */}
              <div className="space-y-2 p-4 bg-slate-50 rounded-xl border border-slate-100 text-sm">
                <div className="flex justify-between text-slate-500">
                  <span>Tiền hàng:</span>
                  <span className="font-bold">{dinhDangTien(donHangDangXem.tongTienHang || donHangDangXem.tongTien)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Phí vận chuyển:</span>
                  <span className="font-bold">{dinhDangTien(donHangDangXem.phiShip || 0)}</span>
                </div>
                { (donHangDangXem.giamGia || 0) > 0 && (
                  <div className="flex justify-between text-red-500">
                    <span>Giảm giá:</span>
                    <span className="font-bold">-{dinhDangTien(donHangDangXem.giamGia)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-800">Tổng cộng:</span>
                    <span className="text-[10px] text-orange-600 font-bold uppercase">
                      {donHangDangXem.phuongThucThanhToan === 'Online' ? 'Chuyển khoản' : 'Tiền mặt (COD)'}
                    </span>
                  </div>
                  <span className="text-xl font-black text-orange-600">{dinhDangTien(donHangDangXem.tongTien)}</span>
                </div>
              </div>

              {/* Cap nhat trang thai */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-700 uppercase text-xs tracking-wider">Cập nhật trạng thái</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(['cho-duyet', 'dang-lam', 'dang-giao', 'da-giao', 'da-huy'] as DonHang['trangThai'][]).map((st) => (
                    <button
                      key={st}
                      onClick={() => capNhatTrangThai(donHangDangXem.id, st)}
                      className={cn(
                        "px-3 py-2 rounded-lg text-xs font-bold border transition-all flex items-center justify-center gap-2",
                        donHangDangXem.trangThai === st 
                          ? "bg-orange-600 text-white border-orange-600 shadow-md" 
                          : "bg-white text-slate-600 border-slate-200 hover:border-orange-300 hover:text-orange-600"
                      )}
                    >
                      {layTenTrangThai(st)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-orange-100 flex justify-end">
              <button 
                onClick={() => setDonHangDangXem(null)}
                className="px-6 py-2 bg-slate-800 text-white font-bold rounded-xl hover:bg-slate-900 transition-all"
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
