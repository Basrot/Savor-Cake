import React, { useState, useEffect, useRef } from 'react';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, uploadBytes } from 'firebase/storage';
import { duLieu, khoLuuTru, handleFirestoreError, OperationType } from '../../firebase';
import { SanPham } from '../../kieuDuLieu';
import { Plus, Edit2, Trash2, X, Save, Package, Upload, Loader2, Image as ImageIcon, Search } from 'lucide-react';
import { dinhDangTien, cn, toiUuHinhAnh } from '../../tienIch';
import { toast } from 'sonner';

export default function QuanLySanPham() {
  const [danhSachSanPham, setDanhSachSanPham] = useState<SanPham[]>([]);
  const [dangTai, setDangTai] = useState(true);
  const [hienForm, setHienForm] = useState(false);
  const [dangSua, setDangSua] = useState<string | null>(null);
  const [dangTaiAnh, setDangTaiAnh] = useState(false);
  const [dangLuu, setDangLuu] = useState(false);
  const [tienTrinhTai, setTienTrinhTai] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // State cho form
  const [form, setForm] = useState({
    tenBanh: '',
    gia: 0,
    hinhAnh: '',
    moTa: '',
    danhMuc: 'Bánh Kem',
    soLuong: 0,
    banChay: false,
    dipDacBiet: '',
    ngayTao: null as any
  });
  const [hienNhapUrl, setHienNhapUrl] = useState(false);
  const [tuKhoa, setTuKhoa] = useState('');

  useEffect(() => {
    layDanhSachSanPham();
  }, []);

  const layDanhSachSanPham = async () => {
    setDangTai(true);
    const path = "sanpham";
    try {
      const q = query(collection(duLieu, path), orderBy("ngayTao", "desc"));
      const querySnapshot = await getDocs(q);
      const items = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SanPham));
      setDanhSachSanPham(items);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    } finally {
      setDangTai(false);
    }
  };

  const xuLyTaiAnh = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      console.log("Không có file nào được chọn");
      return;
    }

    // Kiem tra loai file
    if (!file.type.startsWith('image/')) {
      toast.error('Vui lòng chọn file hình ảnh!');
      return;
    }

    console.log("Bắt đầu tải ảnh lên server:", file.name, "Kích thước:", file.size, "Loại:", file.type);
    setDangTaiAnh(true);
    setTienTrinhTai(0);

    try {
      // Su dung FormData de gui file thuc su
      const formData = new FormData();
      formData.append('image', file);

      // Gui yeu cau POST den backend
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
        // Khong can set Content-Type, browser se tu dong set multipart/form-data voi boundary
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Lỗi tải ảnh lên server');
      }

      const data = await response.json();
      console.log("Tải ảnh hoàn tất! URL:", data.url);
      
      // Cap nhat form voi URL anh tu server
      setForm(prev => ({ ...prev, hinhAnh: data.url }));
      setDangTaiAnh(false);
      setTienTrinhTai(100);
      toast.success('Tải ảnh thành công!');
      
    } catch (error: any) {
      console.error("Lỗi tải ảnh chi tiết:", error);
      toast.error(`Lỗi tải ảnh: ${error.message}`);
      setDangTaiAnh(false);
    } finally {
      if (e.target) e.target.value = '';
    }
  };

  const taoDuLieuMau = async () => {
    const duLieuMau = [
      { tenBanh: 'Bánh Kem Dâu Tây Premium', gia: 450000, hinhAnh: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?q=80&w=800&auto=format&fit=crop', moTa: 'Bánh kem dâu tây tươi mát với lớp kem béo ngậy và dâu tây Đà Lạt tuyển chọn.', danhMuc: 'Bánh Kem', soLuong: 10, banChay: true, dipDacBiet: '' },
      { tenBanh: 'Bánh Mousse Socola Bỉ', gia: 520000, hinhAnh: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=800&auto=format&fit=crop', moTa: 'Sự kết hợp hoàn hảo giữa socola Bỉ đậm đà và lớp mousse mềm mịn tan chảy.', danhMuc: 'Bánh Mousse', soLuong: 15, banChay: true, dipDacBiet: '' },
      { tenBanh: 'Bánh Tiramisu Ý', gia: 480000, hinhAnh: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?q=80&w=800&auto=format&fit=crop', moTa: 'Hương vị cà phê nồng nàn quyện cùng phô mai Mascarpone truyền thống.', danhMuc: 'Bánh Mousse', soLuong: 12, banChay: false, dipDacBiet: '' },
      { tenBanh: 'Bánh Mì Bơ Tỏi Phô Mai', gia: 65000, hinhAnh: 'https://images.unsplash.com/photo-1586444248902-2f64eddf13cf?q=80&w=800&auto=format&fit=crop', moTa: 'Bánh mì giòn rụm bên ngoài, đẫm sốt bơ tỏi và phô mai kéo sợi bên trong.', danhMuc: 'Bánh Mì', soLuong: 50, banChay: true, dipDacBiet: '' },
      { tenBanh: 'Bánh Quy Hạnh Nhân', gia: 150000, hinhAnh: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?q=80&w=800&auto=format&fit=crop', moTa: 'Bánh quy bơ giòn tan kết hợp với những lát hạnh nhân thơm bùi.', danhMuc: 'Bánh Quy', soLuong: 100, banChay: false, dipDacBiet: '' },
      { tenBanh: 'Bánh Kem Valentine Trái Tim', gia: 550000, hinhAnh: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?q=80&w=800&auto=format&fit=crop', moTa: 'Món quà ngọt ngào cho người thương trong dịp Valentine.', danhMuc: 'Bánh Kem', soLuong: 5, banChay: false, dipDacBiet: 'Valentine' },
    ];

    const path = "sanpham";
    try {
      for (const sp of duLieuMau) {
        await addDoc(collection(duLieu, path), {
          ...sp,
          ngayTao: serverTimestamp()
        });
      }
      toast.success("Đã tạo dữ liệu mẫu thành công!");
      layDanhSachSanPham();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const xuLyLuu = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.tenBanh.trim()) {
      toast.error('Vui lòng nhập tên bánh!');
      return;
    }
    if (form.gia <= 0) {
      toast.error('Giá bánh phải lớn hơn 0!');
      return;
    }
    if (form.soLuong < 0) {
      toast.error('Số lượng không được âm!');
      return;
    }
    if (!form.hinhAnh) {
      toast.error('Vui lòng tải ảnh sản phẩm!');
      return;
    }

    setDangLuu(true);
    const path = "sanpham";
    try {
      const data: any = {
        ...form,
        gia: Number(form.gia),
        soLuong: Number(form.soLuong)
      };

      console.log("Dữ liệu sản phẩm chuẩn bị lưu:", data);

      if (dangSua) {
        const docRef = doc(duLieu, path, dangSua);
        // Đảm bảo không gửi ngayTao nếu nó bị undefined
        if (data.ngayTao === undefined) {
          delete data.ngayTao;
        }
        await updateDoc(docRef, data);
        toast.success('Cập nhật sản phẩm thành công!');
      } else {
        data.ngayTao = serverTimestamp();
        await addDoc(collection(duLieu, path), data);
        toast.success('Thêm sản phẩm mới thành công!');
      }
      setHienForm(false);
      setDangSua(null);
      setForm({ tenBanh: '', gia: 0, hinhAnh: '', moTa: '', danhMuc: 'Bánh Kem', soLuong: 0, banChay: false, dipDacBiet: '', ngayTao: null });
      layDanhSachSanPham();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      setDangLuu(false);
    }
  };

  const xuLyXoa = async (id: string) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) {
      const path = "sanpham";
      try {
        await deleteDoc(doc(duLieu, path, id));
        toast.success('Đã xóa sản phẩm!');
        layDanhSachSanPham();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    }
  };

  const xuLySua = (sp: SanPham) => {
    setForm({
      tenBanh: sp.tenBanh,
      gia: sp.gia,
      hinhAnh: sp.hinhAnh,
      moTa: sp.moTa,
      danhMuc: sp.danhMuc,
      soLuong: sp.soLuong,
      banChay: sp.banChay || false,
      dipDacBiet: sp.dipDacBiet || '',
      ngayTao: sp.ngayTao
    });
    setDangSua(sp.id!);
    setHienForm(true);
  };

  const sanPhamLoc = danhSachSanPham.filter(sp => 
    sp.tenBanh.toLowerCase().includes(tuKhoa.toLowerCase()) || 
    sp.danhMuc.toLowerCase().includes(tuKhoa.toLowerCase()) ||
    (sp.dipDacBiet && sp.dipDacBiet.toLowerCase().includes(tuKhoa.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Package className="text-orange-600" />
          Quản lý sản phẩm
        </h2>
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <input 
              type="text" 
              placeholder="Tìm kiếm bánh..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-orange-500 outline-none shadow-sm"
              value={tuKhoa}
              onChange={e => setTuKhoa(e.target.value)}
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          </div>
          <button 
            onClick={() => { setHienForm(true); setDangSua(null); setForm({ tenBanh: '', gia: 0, hinhAnh: '', moTa: '', danhMuc: 'Bánh Kem', soLuong: 0, banChay: false, dipDacBiet: '' }); }}
            className="bg-orange-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-orange-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-200"
          >
            <Plus size={20} />
            Thêm bánh mới
          </button>
        </div>
      </div>

      {/* Form Modal */}
      {hienForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-orange-100 flex justify-between items-center bg-orange-50">
              <h3 className="text-xl font-bold text-orange-800">
                {dangSua ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới'}
              </h3>
              <button onClick={() => setHienForm(false)} className="text-slate-400 hover:text-red-500 transition-colors">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={xuLyLuu} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Image Upload Area */}
                <div className="space-y-2 col-span-1 md:col-span-2">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-bold text-slate-700">Hình ảnh sản phẩm</label>
                    <button 
                      type="button"
                      onClick={() => setHienNhapUrl(!hienNhapUrl)}
                      className="text-[10px] font-bold text-orange-600 hover:underline"
                    >
                      {hienNhapUrl ? "Dùng tải ảnh" : "Nhập URL trực tiếp"}
                    </button>
                  </div>
                  
                  {hienNhapUrl ? (
                    <div className="space-y-2">
                      <input 
                        type="url"
                        placeholder="Dán link ảnh tại đây (https://...)"
                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-orange-500 outline-none text-sm"
                        value={form.hinhAnh}
                        onChange={e => setForm({...form, hinhAnh: e.target.value})}
                      />
                      {form.hinhAnh && (
                        <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-100">
                          <img 
                            src={toiUuHinhAnh(form.hinhAnh, 400, 225)} 
                            alt="Preview" 
                            className="w-full h-full object-cover" 
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className={cn(
                        "relative border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-6 cursor-pointer transition-all overflow-hidden aspect-video md:aspect-auto md:h-48",
                        form.hinhAnh ? "border-orange-500 bg-orange-50" : "border-slate-200 hover:border-orange-400 hover:bg-orange-50/30"
                      )}
                    >
                      {form.hinhAnh ? (
                        <>
                          <img 
                            src={toiUuHinhAnh(form.hinhAnh, 400, 225)} 
                            alt="Preview" 
                            className="absolute inset-0 w-full h-full object-cover opacity-60" 
                          />
                          <div className="relative z-10 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-xl flex items-center gap-2 shadow-sm">
                            <ImageIcon size={18} className="text-orange-600" />
                            <span className="text-sm font-bold text-slate-700">Đổi ảnh khác</span>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-center gap-2 text-slate-400">
                          <Upload size={32} />
                          <p className="text-sm font-medium">Nhấn để tải ảnh từ máy</p>
                        </div>
                      )}

                      {dangTaiAnh && (
                        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center gap-3">
                          <Loader2 className="animate-spin text-orange-600" size={32} />
                          <div className="w-48 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-orange-600 transition-all duration-300" style={{ width: `${tienTrinhTai}%` }}></div>
                          </div>
                          <p className="text-xs font-bold text-orange-600 uppercase tracking-widest">{Math.round(tienTrinhTai)}%</p>
                        </div>
                      )}
                    </div>
                  )}
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={xuLyTaiAnh} 
                    className="hidden" 
                    accept="image/*"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Tên bánh</label>
                  <input 
                    type="text" required
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-orange-500 outline-none"
                    value={form.tenBanh}
                    onChange={e => setForm({...form, tenBanh: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Giá (VND)</label>
                  <input 
                    type="number" required
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-orange-500 outline-none"
                    value={isNaN(form.gia) ? '' : form.gia}
                    onChange={e => setForm({...form, gia: parseInt(e.target.value) || 0})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Danh mục</label>
                  <select 
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-orange-500 outline-none"
                    value={form.danhMuc}
                    onChange={e => setForm({...form, danhMuc: e.target.value})}
                  >
                    <option>Bánh Kem</option>
                    <option>Bánh Mousse</option>
                    <option>Bánh Mì</option>
                    <option>Bánh Quy</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Số lượng kho</label>
                  <input 
                    type="number" required
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-orange-500 outline-none"
                    value={isNaN(form.soLuong) ? '' : form.soLuong}
                    onChange={e => setForm({...form, soLuong: parseInt(e.target.value) || 0})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Dịp đặc biệt</label>
                  <select 
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-orange-500 outline-none"
                    value={form.dipDacBiet}
                    onChange={e => setForm({...form, dipDacBiet: e.target.value})}
                  >
                    <option value="">Không có</option>
                    <option value="Valentine">Valentine</option>
                    <option value="Sinh Nhật">Sinh Nhật</option>
                    <option value="Kỷ Niệm">Kỷ Niệm</option>
                    <option value="Giáng Sinh">Giáng Sinh</option>
                    <option value="Tết">Tết</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 pt-8">
                  <input 
                    type="checkbox"
                    id="banChay"
                    className="w-5 h-5 accent-orange-600"
                    checked={form.banChay}
                    onChange={e => setForm({...form, banChay: e.target.checked})}
                  />
                  <label htmlFor="banChay" className="text-sm font-bold text-slate-700 cursor-pointer">Bán chạy nhất</label>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Mô tả sản phẩm</label>
                <textarea 
                  rows={3}
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-orange-500 outline-none resize-none"
                  value={form.moTa}
                  onChange={e => setForm({...form, moTa: e.target.value})}
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button 
                  type="submit" 
                  disabled={dangTaiAnh || dangLuu}
                  className="flex-1 bg-orange-600 text-white font-bold py-3 rounded-xl hover:bg-orange-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {dangLuu ? <Loader2 className="animate-spin" /> : <Save size={20} />}
                  {dangSua ? 'Cập nhật' : 'Lưu sản phẩm'}
                </button>
                <button type="button" onClick={() => setHienForm(false)} className="px-6 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all">
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-orange-50 text-orange-800 uppercase text-xs font-bold">
                <th className="px-6 py-4">Hình ảnh</th>
                <th className="px-6 py-4">Tên bánh</th>
                <th className="px-6 py-4">Danh mục</th>
                <th className="px-6 py-4">Dịp</th>
                <th className="px-6 py-4">Bán chạy</th>
                <th className="px-6 py-4">Giá</th>
                <th className="px-6 py-4">Kho</th>
                <th className="px-6 py-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-50">
              {dangTai ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400 italic">Đang tải dữ liệu...</td>
                </tr>
              ) : sanPhamLoc.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400 italic">
                    {tuKhoa ? `Không tìm thấy sản phẩm nào khớp với "${tuKhoa}"` : "Chưa có sản phẩm nào."}
                  </td>
                </tr>
              ) : (
                sanPhamLoc.map((sp) => (
                  <tr key={sp.id} className="hover:bg-orange-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <img 
                        src={toiUuHinhAnh(sp.hinhAnh, 100, 100)} 
                        alt={sp.tenBanh} 
                        loading="lazy"
                        decoding="async"
                        className="w-12 h-12 rounded-lg object-cover shadow-sm" 
                      />
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-800">{sp.tenBanh}</td>
                    <td className="px-6 py-4 text-slate-600">{sp.danhMuc}</td>
                    <td className="px-6 py-4">
                      {sp.dipDacBiet ? (
                        <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-[10px] font-bold">
                          {sp.dipDacBiet}
                        </span>
                      ) : (
                        <span className="text-slate-300 text-[10px] italic">Không</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {sp.banChay && (
                        <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full text-[10px] font-bold">
                          🔥 Bán chạy
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-medium text-orange-600">{dinhDangTien(sp.gia)}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2 py-1 rounded-full text-[10px] font-bold",
                        sp.soLuong > 5 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                      )}>
                        {sp.soLuong} cái
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => xuLySua(sp)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title="Sửa">
                          <Edit2 size={18} />
                        </button>
                        <button onClick={() => xuLyXoa(sp.id!)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Xóa">
                          <Trash2 size={18} />
                        </button>
                      </div>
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
