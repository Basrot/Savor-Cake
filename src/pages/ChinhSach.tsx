import React from 'react';
import { Truck, CreditCard, RefreshCcw, Percent, MessageSquare, Info, ShieldCheck, Heart } from 'lucide-react';
import { motion } from 'motion/react';

export default function ChinhSach() {
  const sections = [
    {
      id: 'ship',
      icon: <Truck className="text-orange-600" size={32} />,
      title: '1. CHÍNH SÁCH SHIP',
      content: (
        <div className="space-y-4">
          <div>
            <h4 className="font-bold text-slate-800 mb-2">1/ Phí ship 12 quận nội thành:</h4>
            <ul className="list-disc list-inside text-slate-600 space-y-1 ml-2">
              <li>Đơn hàng ≥ 350.000đ: <span className="text-green-600 font-bold">Freeship</span></li>
              <li>Đơn &lt; 350.000đ: Phí ship 30.000đ</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-slate-800 mb-2">2/ Nhận bánh tại cửa hàng:</h4>
            <ul className="list-disc list-inside text-slate-600 space-y-1 ml-2">
              <li>Các đơn đặt nhận tại cơ sở Tô Hiệu (Cầu Giấy) và Tô Hiệu (Hà Đông): <span className="text-green-600 font-bold">FREESHIP</span></li>
              <li>Các cơ sở còn lại:
                <ul className="list-circle list-inside ml-6 mt-1">
                  <li>Đơn hàng ≥ 350.000đ hoặc đặt trước 24h: Freeship</li>
                  <li>Các đơn hàng còn lại: Phí ship 30.000đ</li>
                </ul>
              </li>
            </ul>
          </div>
          <div className="bg-orange-50 p-4 rounded-xl border-l-4 border-orange-500 italic text-sm text-slate-700">
            <span className="font-bold">❣️ Lưu ý:</span> Savor Cake hỗ trợ tối đa 60k chi phí ship trong mọi trường hợp. Trên mức này, quý khách vui lòng trả thêm phần chênh lệch.
          </div>
        </div>
      )
    },
    {
      id: 'payment',
      icon: <CreditCard className="text-orange-600" size={32} />,
      title: '2. HÌNH THỨC THANH TOÁN',
      content: (
        <div className="space-y-4">
          <div>
            <h4 className="font-bold text-slate-800 mb-2">1/ Chuyển khoản:</h4>
            <p className="text-slate-600 ml-2">Quý khách thanh toán trước 100% và không chi trả thêm bất cứ phí gì khi nhận bánh.</p>
          </div>
          <div>
            <h4 className="font-bold text-slate-800 mb-2">2/ COD:</h4>
            <p className="text-slate-600 ml-2">Khách iu đặt bánh khi lựa chọn hình thức COD sẽ thanh toán sau khi nhận hàng và 100% không cần đặt cọc trước nhé ạ.</p>
          </div>
          <p className="text-orange-600 font-medium italic">Cả nhà đừng huỷ đơn sát giờ tội Savor lắm huhuuu 😭</p>
        </div>
      )
    },
    {
      id: 'refund',
      icon: <RefreshCcw className="text-orange-600" size={32} />,
      title: '3. CHÍNH SÁCH HOÀN TIỀN',
      content: (
        <div className="space-y-4">
          <div>
            <h4 className="font-bold text-slate-800 mb-2">1/ Xử lý khiếu nại:</h4>
            <p className="text-slate-600 ml-2">Khi nhận hàng có vấn đề phát sinh, cả nhà vui lòng gọi trực tiếp qua hotline hoặc nhắn tin qua fanpage. Savor cam kết xử lý khiếu nại và hoàn tiền trong vòng <span className="font-bold text-slate-800">2h</span> kể từ khi nhận thông tin.</p>
            <p className="text-xs text-slate-500 mt-2 ml-2 italic">❣️ Lưu ý: Savor xử lý khiếu nại trong khung giờ từ 9h-19h (tính cả thứ 7 và Chủ Nhật).</p>
          </div>
          <div>
            <h4 className="font-bold text-slate-800 mb-2">2/ Hoàn tiền trong vòng 48h:</h4>
            <p className="text-slate-600 mb-2 ml-2">Áp dụng cho các trường hợp (không tính Thứ 7 và Chủ Nhật):</p>
            <ul className="list-disc list-inside text-slate-600 space-y-1 ml-4">
              <li>Quý khách thanh toán thừa hoặc sai.</li>
              <li>Khách thanh toán nhầm vào tài khoản của Savor Cake.</li>
              <li>Hoàn trả <span className="font-bold text-red-600">65%</span> số tiền nếu quý khách hủy đơn gấp.</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'discount',
      icon: <Percent className="text-orange-600" size={32} />,
      title: '4. CHIẾT KHẤU SỐ LƯỢNG LỚN',
      content: (
        <div className="space-y-4">
          <p className="text-slate-600">Khách hàng có tổng giá trị đơn hàng trong tháng đạt các mốc sau sẽ được chiết khấu:</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-orange-100 p-4 rounded-2xl text-center shadow-sm">
              <p className="text-xs text-slate-400 uppercase font-bold">Từ 2 triệu</p>
              <p className="text-2xl font-black text-orange-600">10%</p>
            </div>
            <div className="bg-white border border-orange-100 p-4 rounded-2xl text-center shadow-sm">
              <p className="text-xs text-slate-400 uppercase font-bold">Từ 5 triệu</p>
              <p className="text-2xl font-black text-orange-600">15%</p>
            </div>
            <div className="bg-white border border-orange-100 p-4 rounded-2xl text-center shadow-sm">
              <p className="text-xs text-slate-400 uppercase font-bold">Từ 10 triệu</p>
              <p className="text-2xl font-black text-orange-600">20%</p>
            </div>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl text-sm space-y-2">
            <p>👉 <span className="font-bold">Đăng ký:</span> Vui lòng điền vào form để nhận chiết khấu. Savor chỉ tính các đơn sau khi gửi form.</p>
            <p>👉 <span className="font-bold">Link form:</span> <a href="https://link.4handy.vn/ruUFUn" target="_blank" rel="noreferrer" className="text-blue-600 underline">https://link.4handy.vn/ruUFUn</a></p>
            <p>👉 <span className="font-bold">Đối soát:</span> Muộn nhất ngày mồng 5 hàng tháng, Savor sẽ tổng hợp và hoàn tiền chiết khấu tháng trước vào tài khoản của bạn.</p>
          </div>
        </div>
      )
    },
    {
      id: 'feedback',
      icon: <MessageSquare className="text-orange-600" size={32} />,
      title: '5. VOUCHER FEEDBACK',
      content: (
        <div className="space-y-4">
          <p className="text-slate-600">Tặng ngay <span className="font-bold text-orange-600">Voucher giảm 10%</span> cho khách hàng gửi lại ảnh và nội dung feedback có giá trị.</p>
          <div className="border-2 border-dashed border-orange-200 p-4 rounded-2xl bg-orange-50/30">
            <h4 className="font-bold text-slate-800 mb-2 text-sm uppercase tracking-wider">Điều kiện sử dụng:</h4>
            <ul className="list-disc list-inside text-slate-600 space-y-1 text-sm">
              <li>Áp dụng cho tất cả các loại bánh sinh nhật.</li>
              <li>Thời hạn sử dụng: trong vòng 1 tuần kể từ ngày phát hành.</li>
              <li>Có thể chia sẻ mã voucher cho bạn bè và người thân.</li>
            </ul>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-16"
      >
        <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-700 px-4 py-2 rounded-full text-sm font-bold mb-6">
          <ShieldCheck size={18} />
          Cam kết dịch vụ tận tâm
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 tracking-tight">
          CHÍNH SÁCH <span className="text-orange-600">SAVOR CAKE</span>
        </h1>
        <p className="text-slate-500 text-lg max-w-2xl mx-auto leading-relaxed">
          Cảm ơn khách iu đã tin tưởng và lựa chọn Savor Cake 🥰🥰. Cả nhà dành một chút thời gian đọc những chính sách của chúng mình để thuận tiện cho việc mua hàng nhaaa.
        </p>
      </motion.div>

      <div className="space-y-12">
        {sections.map((section, index) => (
          <motion.section 
            key={section.id}
            initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-3xl p-8 md:p-10 shadow-xl shadow-orange-100/50 border border-orange-50 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-bl-full -mr-16 -mt-16 transition-all group-hover:scale-110 duration-500"></div>
            
            <div className="relative z-10">
              <div className="mb-6 bg-orange-100 w-16 h-16 rounded-2xl flex items-center justify-center shadow-inner">
                {section.icon}
              </div>
              <h2 className="text-2xl font-black text-slate-900 mb-6 tracking-tight uppercase">
                {section.title}
              </h2>
              <div className="text-slate-600 leading-relaxed">
                {section.content}
              </div>
            </div>
          </motion.section>
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        className="mt-20 text-center bg-slate-900 text-white p-12 rounded-[3rem] relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-10 left-10 w-20 h-20 border-4 border-white rounded-full"></div>
          <div className="absolute bottom-10 right-10 w-40 h-40 border-4 border-white rounded-full"></div>
        </div>
        
        <Heart className="mx-auto text-orange-500 mb-6 animate-bounce" size={48} />
        <h3 className="text-2xl font-bold mb-4">Trải nghiệm của bạn là ưu tiên hàng đầu</h3>
        <p className="text-slate-400 max-w-xl mx-auto leading-relaxed">
          Savor luôn nỗ lực để cung cấp dịch vụ tốt nhất. Trong quá trình mua hàng, nếu cả nhà gặp bất cứ vấn đề gì hãy phản hồi lại ngay với Savor để được hỗ trợ nhanh nhất nhé ạ.
        </p>
        <button className="mt-8 bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-orange-900/20">
          Liên hệ ngay
        </button>
      </motion.div>
    </div>
  );
}
