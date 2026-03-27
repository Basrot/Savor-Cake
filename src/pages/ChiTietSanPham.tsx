import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, addDoc, getDocs, query, where, orderBy, serverTimestamp } from 'firebase/firestore';
import { duLieu, xacThuc, handleFirestoreError, OperationType } from '../firebase';
import { SanPham, DanhGia } from '../kieuDuLieu';
import { dinhDangTien, toiUuHinhAnh } from '../tienIch';
import { Star, MessageSquare, Send, ArrowLeft, ShoppingCart, Loader2, User as UserIcon, AlertCircle } from 'lucide-react';
import { useGioHang } from '../context/GioHangContext';
import { toast } from 'sonner';

export default function ChiTietSanPham() {
  const { id } = useParams();
  const [sp, setSp] = useState<SanPham | null>(null);
  const [danhGia, setDanhGia] = useState<DanhGia[]>([]);
  const [dangTai, setDangTai] = useState(true);
  const [noiDungDG, setNoiDungDG] = useState('');
  const [soSao, setSoSao] = useState(5);
  const [dangGui, setDangGui] = useState(false);
  
  const { themVaoGio } = useGioHang();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      layThongTin();
      layDanhGia();
    }
  }, [id]);

  const layThongTin = async () => {
    try {
      const docRef = doc(duLieu, "sanpham", id!);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setSp({ id: docSnap.id, ...docSnap.data() } as SanPham);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setDangTai(false);
    }
  };

  const layDanhGia = async () => {
    const path = "danhgia";
    try {
      // Bo orderBy de tranh loi index composite, sap xep tai client
      const q = query(
        collection(duLieu, path), 
        where("idSanPham", "==", id)
      );
      const querySnapshot = await getDocs(q);
      const items = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DanhGia));
      console.log(`Đã lấy ${items.length} đánh giá cho sản phẩm ${id}`);
      
      // Sap xep theo ngay tao giam dan, xu ly ca truong hop ngayTao bi null
      items.sort((a, b) => {
        const timeA = a.ngayTao?.seconds || 0;
        const timeB = b.ngayTao?.seconds || 0;
        return timeB - timeA;
      });

      setDanhGia(items);
    } catch (error) {
      console.error("Lỗi lấy đánh giá:", error);
    }
  };

  const guiDanhGia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!xacThuc.currentUser) {
      alert("Vui lòng đăng nhập để đánh giá!");
      return;
    }
    if (!noiDungDG.trim()) return;

    setDangGui(true);
    const path = "danhgia";
    try {
      // Lay ho ten nguoi dung tu Firestore (hoac dung tam email)
      const userDoc = await getDoc(doc(duLieu, "users", xacThuc.currentUser.uid));
      const hoTen = userDoc.exists() ? userDoc.data().hoTen : xacThuc.currentUser.email;

      const dgMoi = {
        idSanPham: id!,
        idNguoiDung: xacThuc.currentUser.uid,
        hoTen: hoTen,
        soSao: soSao,
        noiDung: noiDungDG,
        ngayTao: serverTimestamp()
      };

      await addDoc(collection(duLieu, path), dgMoi);
      toast.success("Cảm ơn bạn đã đánh giá!");
      setNoiDungDG('');
      setSoSao(5);
      // Doi mot chut de Firestore cap nhat truoc khi tai lai
      setTimeout(() => layDanhGia(), 500);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    } finally {
      setDangGui(false);
    }
  };

  if (dangTai) return <div className="text-center py-20 animate-pulse text-orange-600 font-bold">Đang tải...</div>;
  if (!sp) return <div className="text-center py-20 text-slate-500">Không tìm thấy sản phẩm.</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-orange-600 transition-all font-medium">
        <ArrowLeft size={20} />
        Quay lại
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Hinh anh */}
        <div className="rounded-3xl overflow-hidden shadow-2xl border border-orange-100">
          <img 
            src={toiUuHinhAnh(sp.hinhAnh, 800, 800)} 
            alt={sp.tenBanh} 
            decoding="async"
            className="w-full h-full object-cover aspect-square" 
          />
        </div>

        {/* Thong tin */}
        <div className="space-y-6">
          <div>
            <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">{sp.danhMuc}</span>
            <h1 className="text-4xl font-black text-slate-800 mt-4">{sp.tenBanh}</h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex text-yellow-500">
              {[1,2,3,4,5].map(i => <Star key={i} size={20} fill={i <= 4 ? "currentColor" : "none"} />)}
            </div>
            <span className="text-slate-400 text-sm">(4.0 / 5.0 - {danhGia.length} đánh giá)</span>
          </div>

          <p className="text-3xl font-black text-orange-600">{dinhDangTien(sp.gia)}</p>
          
          <div className="bg-white p-6 rounded-2xl border border-orange-50 shadow-sm">
            <h3 className="font-bold text-slate-700 mb-2 uppercase text-xs tracking-widest">Mô tả sản phẩm</h3>
            <p className="text-slate-600 leading-relaxed italic">"{sp.moTa}"</p>
          </div>

          <div className="space-y-4">
            {sp.soLuong > 0 && sp.soLuong < 5 && (
              <div className="flex items-center gap-2 text-red-600 font-bold text-sm animate-pulse">
                <AlertCircle size={18} />
                Sắp hết hàng! Chỉ còn {sp.soLuong} sản phẩm cuối cùng.
              </div>
            )}
            {sp.soLuong === 0 && (
              <div className="flex items-center gap-2 text-slate-500 font-bold text-sm">
                <AlertCircle size={18} />
                Sản phẩm hiện đang hết hàng.
              </div>
            )}

            <div className="flex gap-4">
              <button 
                onClick={() => themVaoGio(sp)}
                disabled={sp.soLuong === 0}
                className="flex-1 bg-orange-600 text-white font-bold py-4 rounded-2xl hover:bg-orange-700 transition-all shadow-xl shadow-orange-200 flex items-center justify-center gap-2 disabled:bg-slate-300 disabled:shadow-none disabled:cursor-not-allowed"
              >
                <ShoppingCart size={24} />
                {sp.soLuong === 0 ? "Hết hàng" : "Thêm vào giỏ hàng"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Phan Danh gia */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-12 border-t border-orange-100">
        <div className="lg:col-span-1 space-y-6">
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <MessageSquare className="text-orange-600" />
            Đánh giá sản phẩm
          </h2>
          
          {xacThuc.currentUser ? (
            <form onSubmit={guiDanhGia} className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Số sao</label>
                <div className="flex gap-2">
                  {[1,2,3,4,5].map(i => (
                    <button 
                      key={i} 
                      type="button"
                      onClick={() => setSoSao(i)}
                      className={i <= soSao ? "text-yellow-500" : "text-slate-300"}
                    >
                      <Star size={24} fill={i <= soSao ? "currentColor" : "none"} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Cảm nhận của bạn</label>
                <textarea 
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-orange-500 outline-none transition-all resize-none"
                  rows={4}
                  placeholder="Bánh rất ngon, giao hàng nhanh..."
                  value={noiDungDG}
                  onChange={e => setNoiDungDG(e.target.value)}
                />
              </div>
              <button 
                disabled={dangGui}
                className="w-full bg-slate-800 text-white font-bold py-3 rounded-xl hover:bg-slate-900 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {dangGui ? <Loader2 className="animate-spin" /> : <><Send size={18} /> Gửi đánh giá</>}
              </button>
            </form>
          ) : (
            <div className="bg-orange-50 p-6 rounded-2xl border border-orange-100 text-center">
              <p className="text-slate-600 text-sm mb-4">Vui lòng đăng nhập để gửi đánh giá của bạn.</p>
              <button onClick={() => navigate('/dang-nhap')} className="text-orange-600 font-bold hover:underline">Đăng nhập ngay</button>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-6">
          {danhGia.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-200 text-slate-400 italic">
              Chưa có đánh giá nào cho sản phẩm này.
            </div>
          ) : (
            <div className="space-y-4">
              {danhGia.map((dg) => (
                <div key={dg.id} className="bg-white p-6 rounded-2xl shadow-sm border border-orange-50 space-y-3">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                        <UserIcon size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">{dg.hoTen}</p>
                        <div className="flex text-yellow-500">
                          {[1,2,3,4,5].map(i => <Star key={i} size={12} fill={i <= dg.soSao ? "currentColor" : "none"} />)}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-400">
                      {dg.ngayTao ? (typeof dg.ngayTao.toDate === 'function' ? dg.ngayTao.toDate().toLocaleDateString('vi-VN') : new Date(dg.ngayTao).toLocaleDateString('vi-VN')) : 'Vừa xong'}
                    </span>
                  </div>
                  <p className="text-slate-600 italic">"{dg.noiDung}"</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
