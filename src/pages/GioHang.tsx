import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { collection, addDoc, serverTimestamp, doc, updateDoc, getDoc, runTransaction } from 'firebase/firestore';
import { duLieu, xacThuc, handleFirestoreError, OperationType } from '../firebase';
import { useGioHang } from '../context/GioHangContext';
import { useAuth } from '../context/AuthContext';
import { dinhDangTien, toiUuHinhAnh } from '../tienIch';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, CreditCard, Loader2, QrCode, X, CheckCircle2, AlertCircle, MapPin, User, Users, Phone, Clock, FileText, Gift, ChevronDown, Check, Banknote } from 'lucide-react';
import { toast } from 'sonner';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const NGAN_HANG_ID = import.meta.env.VITE_NGAN_HANG_ID || 'VCB';
const SO_TAI_KHOAN = import.meta.env.VITE_SO_TAI_KHOAN || '123456789';
const TEN_CHU_TAI_KHOAN = import.meta.env.VITE_TEN_CHU_TAI_KHOAN || 'NGUYEN VAN A';

const QUAN_HANOI = [
  'Ba Đình', 'Hoàn Kiếm', 'Tây Hồ', 'Long Biên', 'Cầu Giấy', 'Đống Đa', 'Hai Bà Trưng', 'Hoàng Mai', 'Thanh Xuân', 'Nam Từ Liêm', 'Bắc Từ Liêm', 'Hà Đông'
];

const CO_SO_SAVOR = [
  'Tô Hiệu (Cầu Giấy)', 'Tô Hiệu (Hà Đông)', 'Trường Chinh', 'Lê Thanh Nghị', 'Nguyễn Trãi', 'Xuân Thủy'
];

export default function GioHang() {
  const { nguoiDung } = useAuth();
  const { gioHang, xoaKhoiGio, capNhatSoLuong, tongTien, lamTrongGio } = useGioHang();
  const [dangDatHang, setDangDatHang] = useState(false);
  const [phuongThucThanhToan, setPhuongThucThanhToan] = useState<'COD' | 'Online'>('COD');
  const [hienModalThanhToan, setHienModalThanhToan] = useState(false);
  const [maDonHangMoi, setMaDonHangMoi] = useState('');
  const navigate = useNavigate();
  
  // Form state
  const [hoTenNguoiDat, setHoTenNguoiDat] = useState(nguoiDung?.hoTen || '');
  const [soDienThoaiNguoiDat, setSoDienThoaiNguoiDat] = useState('');
  const [giongNguoiDat, setGiongNguoiDat] = useState(true);
  const [hoTenNguoiNhan, setHoTenNguoiNhan] = useState('');
  const [soDienThoaiNguoiNhan, setSoDienThoaiNguoiNhan] = useState('');
  
  const [loaiNhanHang, setLoaiNhanHang] = useState<'giao-hang' | 'lay-tai-cua-hang'>('giao-hang');
  const [quan, setQuan] = useState('');
  const [phuong, setPhuong] = useState('');
  const [diaChiCuThe, setDiaChiCuThe] = useState('');
  const [coSo, setCoSo] = useState('');
  
  const [coHoaDon, setCoHoaDon] = useState(false);
  const [ngayNhan, setNgayNhan] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [gioNhan, setGioNhan] = useState('');
  const [ghiChu, setGhiChu] = useState('');
  const [maVoucher, setMaVoucher] = useState('');
  const [xacNhanXoaHet, setXacNhanXoaHet] = useState(false);
  const [tonKhoThucTe, setTonKhoThucTe] = useState<Record<string, number>>({});

  // Lay ton kho thuc te tu Firestore de canh bao chinh xac
  useEffect(() => {
    const layTonKho = async () => {
      if (gioHang.length === 0) return;
      try {
        const moi: Record<string, number> = {};
        for (const item of gioHang) {
          if (!item.id) continue;
          const snap = await getDoc(doc(duLieu, "sanpham", item.id));
          if (snap.exists()) {
            moi[item.id] = snap.data().soLuong || 0;
          }
        }
        setTonKhoThucTe(moi);
      } catch (e) {
        console.error("Lỗi lấy tồn kho:", e);
      }
    };
    layTonKho();
  }, [gioHang.length]);

  const coLoiKho = gioHang.some(item => item.soLuongDat > (tonKhoThucTe[item.id!] ?? item.soLuong ?? 0));

  useEffect(() => {
    if (nguoiDung) {
      setHoTenNguoiDat(nguoiDung.hoTen);
    }
  }, [nguoiDung]);

  // Tinh toan phu kien tang kem
  const xacDinhPhuKien = () => {
    let phuKien = [];
    const coBanhSinhNhat = gioHang.some(item => 
      item.danhMuc === 'Bánh Kem' && !item.tenBanh.toUpperCase().includes('SU KEM')
    );
    const coMousseCoc = gioHang.some(item => 
      item.tenBanh.toUpperCase().includes('MOUSSE CỐC') || item.tenBanh.toUpperCase().includes('PANNA COTTA')
    );

    if (coBanhSinhNhat) phuKien.push("1 bộ dao, dĩa, đĩa cho 10 người ăn");
    if (coMousseCoc) phuKien.push("Dĩa/thìa kèm theo");
    
    return phuKien.length > 0 ? phuKien.join(", ") : "Không có phụ kiện tặng kèm";
  };

  // Tinh phi ship
  const tinhPhiShip = () => {
    if (loaiNhanHang === 'lay-tai-cua-hang') return 0;
    if (tongTien >= 350000) return 0;
    return 30000;
  };

  const phiShip = tinhPhiShip();
  const tongDon = tongTien + phiShip;

  const xuLyDatHang = async () => {
    if (!xacThuc.currentUser) {
      toast.error("Vui lòng đăng nhập để đặt hàng!");
      navigate('/dang-nhap');
      return;
    }

    if (!hoTenNguoiDat || !soDienThoaiNguoiDat || !gioNhan) {
      toast.error("Vui lòng điền đầy đủ thông tin người đặt và thời gian nhận!");
      return;
    }

    if (loaiNhanHang === 'giao-hang' && (!quan || !diaChiCuThe)) {
      toast.error("Vui lòng nhập địa chỉ giao hàng!");
      return;
    }

    if (loaiNhanHang === 'lay-tai-cua-hang' && !coSo) {
      toast.error("Vui lòng chọn cơ sở nhận hàng!");
      return;
    }

    if (coLoiKho) {
      toast.error("Một số sản phẩm trong giỏ hàng đã hết hoặc không đủ số lượng. Vui lòng kiểm tra lại!");
      return;
    }

    if (gioHang.length === 0) return;

    setDangDatHang(true);
    const path = "donhang";
    let newOrderId = '';
    try {
      await runTransaction(duLieu, async (transaction) => {
        for (const item of gioHang) {
          const spRef = doc(duLieu, "sanpham", item.id!);
          const spSnap = await transaction.get(spRef);
          if (!spSnap.exists()) {
            const error = new Error(`Sản phẩm "${item.tenBanh}" không còn tồn tại!`);
            throw error;
          }
          const tonKho = spSnap.data().soLuong || 0;
          if (tonKho < item.soLuongDat) {
            throw new Error(`Sản phẩm ${item.tenBanh} chỉ còn ${tonKho} cái!`);
          }
        }

        for (const item of gioHang) {
          const spRef = doc(duLieu, "sanpham", item.id!);
          const spSnap = await transaction.get(spRef);
          const tonKhoMoi = (spSnap.data().soLuong || 0) - item.soLuongDat;
          transaction.update(spRef, { soLuong: tonKhoMoi });
        }

        const donHangRef = doc(collection(duLieu, "donhang"));
        newOrderId = donHangRef.id;
        const donHangMoi = {
          idKhachHang: xacThuc.currentUser!.uid,
          emailKhachHang: xacThuc.currentUser!.email,
          hoTenNguoiDat,
          soDienThoaiNguoiDat,
          hoTenNguoiNhan: giongNguoiDat ? hoTenNguoiDat : hoTenNguoiNhan,
          soDienThoaiNguoiNhan: giongNguoiDat ? soDienThoaiNguoiDat : soDienThoaiNguoiNhan,
          diaChiNhanHang: {
            loai: loaiNhanHang,
            quan: loaiNhanHang === 'giao-hang' ? quan : '',
            phuong: loaiNhanHang === 'giao-hang' ? phuong : '',
            diaChiCuThe: loaiNhanHang === 'giao-hang' ? diaChiCuThe : '',
            coSo: loaiNhanHang === 'lay-tai-cua-hang' ? coSo : ''
          },
          thoiGianNhan: { ngay: ngayNhan, gio: gioNhan },
          coHoaDon,
          ghiChu,
          phuKien: xacDinhPhuKien(),
          danhSachSanPham: gioHang.map(item => ({
            idSanPham: item.id,
            tenSanPham: item.tenBanh,
            soLuong: item.soLuongDat,
            gia: item.gia
          })),
          tongTienHang: tongTien,
          phiShip: phiShip,
          giamGia: 0,
          tongTien: tongDon,
          phuongThucThanhToan: phuongThucThanhToan,
          trangThai: 'cho-duyet',
          ngayTao: serverTimestamp()
        };
        
        transaction.set(donHangRef, donHangMoi);
      });

      setMaDonHangMoi(newOrderId);
      if (phuongThucThanhToan === 'Online') {
        setHienModalThanhToan(true);
      } else {
        lamTrongGio();
        toast.success("Đặt hàng thành công!");
        navigate('/lich-su-don-hang');
      }
    } catch (error: any) {
      toast.error(error.message || "Có lỗi xảy ra khi đặt hàng.");
    } finally {
      setDangDatHang(false);
    }
  };

  if (gioHang.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <div className="bg-orange-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="text-orange-600" size={48} />
        </div>
        <h2 className="text-3xl font-bold text-slate-800 mb-4">Giỏ hàng trống</h2>
        <p className="text-slate-500 mb-8">Bạn chưa chọn chiếc bánh nào. Hãy khám phá menu của chúng tôi nhé!</p>
        <Link to="/" className="bg-orange-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-orange-700 transition-all shadow-lg shadow-orange-200">
          Quay lại cửa hàng
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <h2 className="text-3xl font-bold text-slate-800 mb-8 flex items-center gap-3">
        <ShoppingBag className="text-orange-600" />
        Xác nhận đơn hàng
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form thong tin */}
        <div className="lg:col-span-7 space-y-8">
          {/* Phu kien */}
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-orange-50 rounded-bl-full -mr-12 -mt-12"></div>
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2 relative z-10">
              <Gift className="text-orange-600" size={20} />
              Phụ kiện tặng kèm
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 relative z-10">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <p className="text-xs font-black text-slate-400 uppercase mb-2 tracking-wider">Bánh sinh nhật</p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Tặng kèm <span className="font-bold text-orange-600">1 bộ dao, dĩa, đĩa</span> cho 10 người ăn.
                </p>
                <p className="text-[10px] text-slate-400 mt-1 italic">(Không áp dụng cho bánh Su Kem)</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <p className="text-xs font-black text-slate-400 uppercase mb-2 tracking-wider">Mousse & Panna Cotta</p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Tặng kèm <span className="font-bold text-orange-600">dĩa/thìa</span> nhựa cao cấp.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-orange-50 rounded-2xl border border-orange-100 mb-4">
              <AlertCircle className="text-orange-600 shrink-0" size={20} />
              <p className="text-sm font-medium text-orange-800">
                Lưu ý: Các mẫu bánh đều <span className="font-bold underline">chưa bao gồm</span> sẵn mũ sinh nhật và nến.
              </p>
            </div>

            <div className="p-4 bg-slate-900 text-white rounded-2xl shadow-lg shadow-slate-200">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-widest">Phụ kiện đơn hàng của bạn:</p>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="text-green-400" size={18} />
                <p className="text-base font-bold">{xacDinhPhuKien()}</p>
              </div>
            </div>
          </section>

          {/* Thong tin nguoi dat */}
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <User className="text-orange-600" size={20} />
              Thông tin người đặt
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Họ và tên</label>
                <input 
                  type="text" 
                  placeholder="VD: Nguyễn Văn A"
                  value={hoTenNguoiDat}
                  onChange={(e) => setHoTenNguoiDat(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Số điện thoại</label>
                <input 
                  type="tel" 
                  placeholder="VD: 0987654321"
                  value={soDienThoaiNguoiDat}
                  onChange={(e) => setSoDienThoaiNguoiDat(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                />
              </div>
            </div>
          </section>

          {/* Thong tin nguoi nhan */}
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Users className="text-orange-600" size={20} />
                Thông tin người nhận
              </h3>
              <label className="flex items-center gap-2 cursor-pointer group">
                <div 
                  onClick={() => setGiongNguoiDat(!giongNguoiDat)}
                  className={cn(
                    "w-5 h-5 rounded border-2 flex items-center justify-center transition-all",
                    giongNguoiDat ? "bg-orange-600 border-orange-600" : "border-slate-300 group-hover:border-orange-400"
                  )}
                >
                  {giongNguoiDat && <Check size={14} className="text-white" />}
                </div>
                <span className="text-sm text-slate-600">Giống người đặt hàng</span>
              </label>
            </div>
            
            {!giongNguoiDat && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Họ và tên</label>
                  <input 
                    type="text" 
                    placeholder="VD: Nguyễn Văn B"
                    value={hoTenNguoiNhan}
                    onChange={(e) => setHoTenNguoiNhan(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Số điện thoại</label>
                  <input 
                    type="tel" 
                    placeholder="VD: 0912345678"
                    value={soDienThoaiNguoiNhan}
                    onChange={(e) => setSoDienThoaiNguoiNhan(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                  />
                </div>
              </div>
            )}
          </section>

          {/* Dia chi nhan hang */}
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <MapPin className="text-orange-600" size={20} />
                Địa chỉ nhận hàng
              </h3>
              <label className="flex items-center gap-2 cursor-pointer group">
                <div 
                  onClick={() => setLoaiNhanHang(loaiNhanHang === 'lay-tai-cua-hang' ? 'giao-hang' : 'lay-tai-cua-hang')}
                  className={cn(
                    "w-5 h-5 rounded border-2 flex items-center justify-center transition-all",
                    loaiNhanHang === 'lay-tai-cua-hang' ? "bg-orange-600 border-orange-600" : "border-slate-300 group-hover:border-orange-400"
                  )}
                >
                  {loaiNhanHang === 'lay-tai-cua-hang' && <Check size={14} className="text-white" />}
                </div>
                <span className="text-sm text-slate-600">Lấy tại cửa hàng</span>
              </label>
            </div>

            {loaiNhanHang === 'giao-hang' ? (
              <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase">Quận</label>
                    <select 
                      value={quan}
                      onChange={(e) => setQuan(e.target.value)}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all appearance-none"
                    >
                      <option value="">Chọn quận...</option>
                      {QUAN_HANOI.map(q => <option key={q} value={q}>{q}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase">Phường</label>
                    <input 
                      type="text" 
                      placeholder="Chọn phường..."
                      value={phuong}
                      onChange={(e) => setPhuong(e.target.value)}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Địa chỉ cụ thể</label>
                  <input 
                    type="text" 
                    placeholder="VD: Số 1 ngõ 2 phố Tây Sơn"
                    value={diaChiCuThe}
                    onChange={(e) => setDiaChiCuThe(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Chọn cơ sở</label>
                  <select 
                    value={coSo}
                    onChange={(e) => setCoSo(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all appearance-none"
                  >
                    <option value="">Chọn cơ sở Savor...</option>
                    {CO_SO_SAVOR.map(cs => <option key={cs} value={cs}>{cs}</option>)}
                  </select>
                </div>
                <div className="p-3 bg-orange-50 rounded-lg text-xs text-orange-700">
                  <p>• Miễn ship toàn bộ với đơn nhận tại các cơ sở: Tô Hiệu (Cầu Giấy), Tô Hiệu (Hà Đông), Trường Chinh</p>
                  <p>• Các cơ sở khác: Đơn từ 350k hoặc đặt trước 24h: miễn phí ship tối đa 60k. Còn lại: thu ship đồng giá 35k</p>
                </div>
              </div>
            )}
          </section>

          {/* Hoa don & Thoi gian */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <section className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100 h-full">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <FileText className="text-orange-600" size={20} />
                Hóa đơn
              </h3>
              <label className="flex items-center gap-3 cursor-pointer p-3 bg-slate-50 rounded-xl border border-slate-200 hover:border-orange-200 transition-all">
                <div 
                  onClick={() => setCoHoaDon(!coHoaDon)}
                  className={cn(
                    "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
                    coHoaDon ? "bg-orange-600 border-orange-600" : "border-slate-300"
                  )}
                >
                  {coHoaDon && <Check size={14} className="text-white" />}
                </div>
                <span className="text-sm font-medium text-slate-700">Có đính kèm hóa đơn trong đơn hàng</span>
              </label>
            </section>

            <section className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100 h-full">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Clock className="text-orange-600" size={20} />
                Thời gian nhận hàng
              </h3>
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Ngày nhận</label>
                  <input 
                    type="date" 
                    value={ngayNhan}
                    onChange={(e) => setNgayNhan(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Giờ nhận</label>
                  <select 
                    value={gioNhan}
                    onChange={(e) => setGioNhan(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="">Chọn giờ</option>
                    {Array.from({length: 13}, (_, i) => i + 8).map(h => (
                      <React.Fragment key={h}>
                        <option value={`${h}:00`}>{h}:00</option>
                        <option value={`${h}:30`}>{h}:30</option>
                      </React.Fragment>
                    ))}
                  </select>
                </div>
              </div>
            </section>
          </div>

          {/* Luu y & Ghi chu */}
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100">
            <div className="bg-red-50 p-4 rounded-xl text-xs text-red-800 space-y-2 mb-4">
              <p className="font-bold uppercase flex items-center gap-2">
                <AlertCircle size={14} />
                Lưu ý về đơn hàng giao hỏa tốc 1h
              </p>
              <p>• Không áp dụng với đơn đặt sau 19h30</p>
              <p>• Không áp dụng khi đặt kèm mẫu bánh không thuộc nhóm 1h</p>
              <p>• Thời gian 1h được tính từ khi đơn hàng được xác nhận lần cuối.</p>
              <p>• Nếu chọn thanh toán chuyển khoản, vui lòng chuyển ngay sau khi đặt hàng để được tự động xác nhận.</p>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Ghi chú khác</label>
              <textarea 
                rows={3}
                placeholder="VD: Ghi lời chúc lên bánh, yêu cầu đặc biệt..."
                value={ghiChu}
                onChange={(e) => setGhiChu(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all resize-none"
              ></textarea>
            </div>
          </section>
        </div>

        {/* Sidebar Thanh toan */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-3xl shadow-xl border border-orange-100 overflow-hidden sticky top-24">
            <div className="p-6 bg-slate-800 text-white">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <CreditCard size={24} />
                  Thanh toán
                </h3>
                <div className="flex items-center gap-2">
                  {xacNhanXoaHet ? (
                    <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-2 duration-300">
                      <span className="text-[10px] font-bold text-red-600">Xóa?</span>
                      <button 
                        onClick={() => {
                          lamTrongGio();
                          setXacNhanXoaHet(false);
                        }}
                        className="text-[10px] bg-red-600 text-white px-2 py-1 rounded-lg hover:bg-red-700"
                      >
                        Có
                      </button>
                      <button 
                        onClick={() => setXacNhanXoaHet(false)}
                        className="text-[10px] bg-slate-200 text-slate-600 px-2 py-1 rounded-lg hover:bg-slate-300"
                      >
                        Hủy
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => setXacNhanXoaHet(true)}
                      className="text-xs text-slate-400 hover:text-red-400 transition-colors flex items-center gap-1"
                    >
                      <Trash2 size={12} />
                      Xóa hết
                    </button>
                  )}
                </div>
              </div>
              <p className="text-slate-400 text-xs mt-1">Tổng hợp các thông tin thanh toán</p>
            </div>

            <div className="p-6 space-y-6">
              {/* Danh sach san pham tom tat */}
              <div className="space-y-4 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
                {gioHang.map(item => (
                  <div key={item.id} className="flex gap-3 items-start group">
                    <img 
                      src={toiUuHinhAnh(item.hinhAnh, 100, 100)} 
                      alt={item.tenBanh} 
                      loading="lazy"
                      decoding="async"
                      className="w-16 h-16 rounded-xl object-cover shrink-0 shadow-sm" 
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                      <div className="flex flex-col min-w-0 flex-1">
                        <p className="text-sm font-bold text-slate-800 truncate pr-2">{item.tenBanh}</p>
                        {tonKhoThucTe[item.id!] !== undefined && item.soLuongDat > tonKhoThucTe[item.id!] && (
                          <span className="text-[10px] font-bold text-red-500 animate-pulse">
                            Chỉ còn {tonKhoThucTe[item.id!]} sản phẩm
                          </span>
                        )}
                      </div>
                        <button 
                          onClick={() => xoaKhoiGio(item.id!)}
                          className="text-slate-300 hover:text-red-500 transition-colors p-2 -mt-2 -mr-2"
                          title="Xóa khỏi giỏ"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <p className="text-xs text-orange-600 font-bold mb-2">{dinhDangTien(item.gia)}</p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center bg-slate-100 rounded-lg p-1">
                          <button 
                            onClick={() => capNhatSoLuong(item.id!, item.soLuongDat - 1)}
                            className="p-1 hover:bg-white rounded-md transition-all text-slate-500 hover:text-orange-600"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="w-8 text-center text-xs font-bold text-slate-700">{item.soLuongDat}</span>
                          <button 
                            onClick={() => capNhatSoLuong(item.id!, item.soLuongDat + 1)}
                            className="p-1 hover:bg-white rounded-md transition-all text-slate-500 hover:text-orange-600"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <p className="text-sm font-black text-slate-800">{dinhDangTien(item.gia * item.soLuongDat)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="h-px bg-slate-100"></div>

              {/* Chi tiet gia */}
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Số lượng sản phẩm:</span>
                  <span className="font-bold text-slate-800">{gioHang.reduce((acc, cur) => acc + cur.soLuongDat, 0)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Tổng tiền hàng:</span>
                  <span className="font-bold text-slate-800">{dinhDangTien(tongTien)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Giảm giá:</span>
                  <span className="font-bold text-red-500">0 ₫</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Voucher:</span>
                  <span className="font-bold text-red-500">0 ₫</span>
                </div>
                <div className="flex justify-between text-slate-800 font-bold pt-2 border-t border-dashed border-slate-200">
                  <span>Thành tiền:</span>
                  <span>{dinhDangTien(tongTien)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Phí ship tạm tính:</span>
                  <span className="font-bold text-slate-800">{dinhDangTien(phiShip)}</span>
                </div>
                <div className="flex justify-between items-center pt-4 border-t-2 border-slate-800">
                  <span className="text-lg font-black text-slate-800 uppercase">Tổng đơn:</span>
                  <span className="text-2xl font-black text-orange-600">{dinhDangTien(tongDon)}</span>
                </div>
              </div>

              {/* Voucher */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Mã voucher</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="VD: BA123456"
                    value={maVoucher}
                    onChange={(e) => setMaVoucher(e.target.value)}
                    className="flex-1 p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                  />
                  <button className="bg-slate-800 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-slate-900 transition-all">
                    Áp dụng
                  </button>
                </div>
              </div>

              {/* Phuong thuc thanh toan */}
              <div className="space-y-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Phương thức thanh toán</p>
                <div className="space-y-2">
                  <button 
                    onClick={() => setPhuongThucThanhToan('Online')}
                    className={cn(
                      "w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all",
                      phuongThucThanhToan === 'Online' ? "border-orange-500 bg-orange-50" : "border-slate-100 hover:border-orange-200"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn("p-2 rounded-lg", phuongThucThanhToan === 'Online' ? "bg-orange-600 text-white" : "bg-slate-100 text-slate-500")}>
                        <CreditCard size={20} />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-bold text-slate-800">Chuyển khoản ngân hàng</p>
                        <p className="text-[10px] text-slate-500">Tự động xác nhận nhanh hơn</p>
                      </div>
                    </div>
                    {phuongThucThanhToan === 'Online' && <CheckCircle2 className="text-orange-600" size={20} />}
                  </button>

                  <button 
                    onClick={() => setPhuongThucThanhToan('COD')}
                    className={cn(
                      "w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all",
                      phuongThucThanhToan === 'COD' ? "border-orange-500 bg-orange-50" : "border-slate-100 hover:border-orange-200"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn("p-2 rounded-lg", phuongThucThanhToan === 'COD' ? "bg-orange-600 text-white" : "bg-slate-100 text-slate-500")}>
                        <Banknote size={20} />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-bold text-slate-800">Thanh toán khi nhận hàng</p>
                        <p className="text-[10px] text-slate-500">Tiền mặt (COD)</p>
                      </div>
                    </div>
                    {phuongThucThanhToan === 'COD' && <CheckCircle2 className="text-orange-600" size={20} />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 italic text-center">
                  Savor khuyến khích quý khách chuyển khoản trước toàn bộ để được tự động xác nhận đơn hàng nhanh hơn ạ.
                </p>
              </div>

              {/* Nut dat hang */}
              {coLoiKho && (
                <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 rounded-xl mb-4 border border-red-100">
                  <AlertCircle size={18} />
                  <p className="text-xs font-bold">Một số sản phẩm trong giỏ hàng đã hết hoặc không đủ số lượng tồn kho.</p>
                </div>
              )}
              <button 
                onClick={xuLyDatHang}
                disabled={dangDatHang || coLoiKho}
                className="w-full bg-orange-600 text-white font-black py-5 rounded-2xl hover:bg-orange-700 transition-all shadow-xl shadow-orange-200 flex items-center justify-center gap-3 text-lg uppercase tracking-wider disabled:opacity-50"
              >
                {dangDatHang ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <>
                    Đặt hàng ngay
                    <ArrowRight size={24} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
      {/* Modal Thanh Toan Online */}
      {hienModalThanhToan && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="p-6 bg-orange-600 text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <QrCode size={24} />
                <h3 className="text-xl font-bold">Thanh toán chuyển khoản</h3>
              </div>
              <button onClick={() => { lamTrongGio(); navigate('/lich-su-don-hang'); }} className="hover:bg-white/20 p-1 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-8 text-center space-y-6">
              <div className="space-y-2">
                <p className="text-slate-500 text-sm">Vui lòng quét mã QR bên dưới để thanh toán</p>
                <p className="text-2xl font-black text-slate-800">{dinhDangTien(tongTien)}</p>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border-2 border-dashed border-orange-200 inline-block mx-auto">
                <img 
                  src={`https://img.vietqr.io/image/${NGAN_HANG_ID}-${SO_TAI_KHOAN}-compact2.png?amount=${tongTien}&addInfo=SAVOR CAKE ${maDonHangMoi}&accountName=${encodeURIComponent(TEN_CHU_TAI_KHOAN)}`}
                  alt="VietQR Payment"
                  className="w-64 h-64 object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="text-left bg-orange-50 p-4 rounded-xl space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Chủ tài khoản:</span>
                  <span className="font-bold text-slate-800 uppercase">{TEN_CHU_TAI_KHOAN}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Số tài khoản:</span>
                  <span className="font-bold text-slate-800">{SO_TAI_KHOAN}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Ngân hàng:</span>
                  <span className="font-bold text-slate-800 uppercase">{NGAN_HANG_ID}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Nội dung:</span>
                  <span className="font-bold text-orange-600">SAVOR CAKE {maDonHangMoi}</span>
                </div>
              </div>

              <button 
                onClick={() => {
                  lamTrongGio();
                  toast.success("Cảm ơn bạn! Đơn hàng đang được xử lý.");
                  navigate('/lich-su-don-hang');
                }}
                className="w-full bg-slate-800 text-white font-bold py-4 rounded-xl hover:bg-slate-900 transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 size={20} />
                Tôi đã chuyển khoản xong
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
