import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { duLieu, handleFirestoreError, OperationType } from '../firebase';
import { SanPham } from '../kieuDuLieu';
import { dinhDangTien, cn, toiUuHinhAnh } from '../tienIch';
import { ShoppingCart, Star, Eye, ArrowRight, Search, Filter } from 'lucide-react';
import { useGioHang } from '../context/GioHangContext';
import { useAuth } from '../context/AuthContext';

export default function TrangChu() {
  const [sanPham, setSanPham] = useState<SanPham[]>([]);
  const [dangTai, setDangTai] = useState(true);
  const [tuKhoa, setTuKhoa] = useState('');
  const [danhMucChon, setDanhMucChon] = useState('Tất cả');
  const [dipChon, setDipChon] = useState('');
  const [chiHienBanChay, setChiHienBanChay] = useState(false);
  
  const { themVaoGio } = useGioHang();
  const { nguoiDung } = useAuth();

  useEffect(() => {
    laySanPham();
  }, []);

  const laySanPham = async () => {
    const path = "sanpham";
    try {
      // Fetch more items to allow client-side filtering
      const q = query(collection(duLieu, path), orderBy("ngayTao", "desc"));
      const querySnapshot = await getDocs(q);
      const items = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SanPham));
      setSanPham(items);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    } finally {
      setDangTai(false);
    }
  };

  const sanPhamLoc = sanPham.filter(sp => {
    const matchTuKhoa = sp.tenBanh.toLowerCase().includes(tuKhoa.toLowerCase()) || 
                        sp.moTa.toLowerCase().includes(tuKhoa.toLowerCase());
    const matchDanhMuc = danhMucChon === 'Tất cả' || sp.danhMuc === danhMucChon;
    const matchDip = !dipChon || sp.dipDacBiet === dipChon;
    const matchBanChay = !chiHienBanChay || sp.banChay;
    
    return matchTuKhoa && matchDanhMuc && matchDip && matchBanChay;
  });

  const danhMucs = ['Tất cả', 'Bánh Kem', 'Bánh Mì', 'Bánh Quy', 'Cupcake', 'Donut'];
  const dips = ['Valentine', 'Sinh Nhật', 'Kỷ Niệm', 'Giáng Sinh', 'Tết'];

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative rounded-3xl overflow-hidden h-[400px] flex items-center justify-center text-center p-8 shadow-2xl">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=1920&auto=format&fit=crop")' }}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"></div>
        </div>
        <div className="relative z-10 max-w-2xl px-4">
          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">Hương Vị Ngọt Ngào<br/>Từ Trái Tim</h1>
          <p className="text-white/90 text-lg mb-8 font-light italic">Savor Cake mang đến những chiếc bánh thủ công tinh tế, đánh thức mọi giác quan của bạn.</p>
          
          <div className="relative max-w-md mx-auto">
            <input 
              type="text" 
              placeholder="Tìm kiếm loại bánh bạn yêu thích..."
              className="w-full px-6 py-4 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white placeholder:text-white/60 outline-none focus:bg-white/30 transition-all pr-12"
              value={tuKhoa}
              onChange={e => setTuKhoa(e.target.value)}
            />
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-white/70" size={20} />
          </div>
        </div>
      </section>

      {/* Bo loc */}
      <section className="bg-white p-6 rounded-3xl shadow-sm border border-orange-50 space-y-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 text-slate-800 font-bold mr-4">
            <Filter size={20} className="text-orange-600" />
            <span>Bộ lọc:</span>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {danhMucs.map(dm => (
              <button
                key={dm}
                onClick={() => setDanhMucChon(dm)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-bold transition-all",
                  danhMucChon === dm 
                    ? "bg-orange-600 text-white shadow-md shadow-orange-200" 
                    : "bg-orange-50 text-orange-600 hover:bg-orange-100"
                )}
              >
                {dm}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-slate-100">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setChiHienBanChay(!chiHienBanChay)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-2",
                chiHienBanChay 
                  ? "bg-yellow-500 text-white shadow-md shadow-yellow-200" 
                  : "bg-yellow-50 text-yellow-700 hover:bg-yellow-100"
              )}
            >
              🔥 Bán chạy nhất
            </button>

            {dips.map(dip => (
              <button
                key={dip}
                onClick={() => setDipChon(dipChon === dip ? '' : dip)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-bold transition-all",
                  dipChon === dip 
                    ? "bg-purple-600 text-white shadow-md shadow-purple-200" 
                    : "bg-purple-50 text-purple-700 hover:bg-purple-100"
                )}
              >
                {dip}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Danh sach san pham */}
      <section>
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-800">
              {tuKhoa ? `Kết quả cho "${tuKhoa}"` : 
               chiHienBanChay ? "Sản phẩm bán chạy nhất" :
               dipChon ? `Bánh cho dịp ${dipChon}` :
               danhMucChon !== 'Tất cả' ? `Danh mục ${danhMucChon}` : "Sản phẩm nổi bật"}
            </h2>
            <div className="h-1 w-20 bg-orange-600 mt-2 rounded-full"></div>
          </div>
        </div>

        {dangTai ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1,2,3,4,5,6,7,8].map(i => (
              <div key={i} className="bg-white rounded-2xl h-80 animate-pulse border border-orange-50"></div>
            ))}
          </div>
        ) : sanPhamLoc.length === 0 ? (
          <div className="bg-white p-16 rounded-3xl text-center border border-orange-100 shadow-sm">
            <div className="bg-orange-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingCart className="text-orange-300" size={40} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Không tìm thấy sản phẩm</h3>
            <p className="text-slate-500 mb-8 max-w-md mx-auto">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm xem sao nhé!</p>
            <button 
              onClick={() => { setTuKhoa(''); setDanhMucChon('Tất cả'); setDipChon(''); setChiHienBanChay(false); }}
              className="bg-orange-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-orange-700 transition-all shadow-lg shadow-orange-200"
            >
              Xóa tất cả bộ lọc
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {sanPhamLoc.map((sp) => (
              <div key={sp.id} className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-orange-50 flex flex-col">
                <div className="relative aspect-square overflow-hidden">
                  <img 
                    src={toiUuHinhAnh(sp.hinhAnh, 400, 400)} 
                    alt={sp.tenBanh} 
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 flex flex-col gap-2 items-end">
                    <div className="bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg flex items-center gap-1 shadow-sm">
                      <Star size={14} className="text-yellow-500 fill-yellow-500" />
                      <span className="text-xs font-bold text-slate-700">4.9</span>
                    </div>
                    {sp.banChay && (
                      <div className="bg-yellow-400 text-white text-[10px] font-black px-2 py-1 rounded-lg shadow-sm uppercase tracking-tighter">
                        Bán chạy
                      </div>
                    )}
                    {sp.dipDacBiet && (
                      <div className="bg-purple-500 text-white text-[10px] font-black px-2 py-1 rounded-lg shadow-sm uppercase tracking-tighter">
                        {sp.dipDacBiet}
                      </div>
                    )}
                    {sp.soLuong > 0 && sp.soLuong < 5 && (
                      <div className="bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded-lg shadow-sm uppercase tracking-tighter animate-pulse">
                        Chỉ còn {sp.soLuong}
                      </div>
                    )}
                    {sp.soLuong === 0 && (
                      <div className="bg-slate-500 text-white text-[10px] font-black px-2 py-1 rounded-lg shadow-sm uppercase tracking-tighter">
                        Hết hàng
                      </div>
                    )}
                  </div>
                  <Link 
                    to={`/san-pham/${sp.id}`}
                    className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-2 text-white font-bold"
                  >
                    <Eye size={20} /> Xem chi tiết
                  </Link>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <span className="text-[10px] font-bold text-orange-600 uppercase tracking-widest mb-1">{sp.danhMuc}</span>
                  <Link to={`/san-pham/${sp.id}`} className="text-lg font-bold text-slate-800 mb-2 hover:text-orange-600 transition-colors line-clamp-1">{sp.tenBanh}</Link>
                  <p className="text-slate-500 text-sm line-clamp-2 mb-4 italic font-light">"{sp.moTa}"</p>
                  <div className="mt-auto flex items-center justify-between">
                    <span className="text-xl font-black text-orange-600">{dinhDangTien(sp.gia)}</span>
                    <button 
                      onClick={() => themVaoGio(sp)}
                      disabled={sp.soLuong === 0}
                      className={cn(
                        "p-2 rounded-xl transition-all shadow-sm",
                        sp.soLuong === 0 
                          ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                          : "bg-orange-50 text-orange-600 hover:bg-orange-600 hover:text-white"
                      )}
                      title={sp.soLuong === 0 ? "Hết hàng" : "Thêm vào giỏ hàng"}
                    >
                      <ShoppingCart size={20} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
