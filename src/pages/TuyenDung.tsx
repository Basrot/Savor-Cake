import React from 'react';
import { Briefcase, MapPin, Clock, DollarSign, ChevronRight, Search, Filter, Sparkles, Heart } from 'lucide-react';
import { motion } from 'motion/react';

export default function TuyenDung() {
  const jobs = [
    {
      id: 1,
      title: 'Nhân viên Bán hàng (Full-time/Part-time)',
      location: 'Hệ thống cửa hàng Hà Nội',
      type: 'Linh hoạt',
      salary: '5.000.000đ - 8.000.000đ',
      description: 'Tư vấn sản phẩm, thanh toán và đảm bảo vệ sinh cửa hàng.'
    },
    {
      id: 2,
      title: 'Thợ làm bánh Kem (Cake Decorator)',
      location: 'Xưởng sản xuất Cầu Giấy',
      type: 'Full-time',
      salary: '8.000.000đ - 12.000.000đ',
      description: 'Trang trí bánh sinh nhật theo mẫu và sáng tạo mẫu mới.'
    },
    {
      id: 3,
      title: 'Nhân viên Giao hàng (Shipper nội bộ)',
      location: 'Khu vực Đống Đa, Hai Bà Trưng',
      type: 'Full-time',
      salary: '7.000.000đ - 10.000.000đ',
      description: 'Giao bánh đến khách hàng, đảm bảo bánh nguyên vẹn.'
    },
    {
      id: 4,
      title: 'Quản lý Cửa hàng (Store Manager)',
      location: 'Cơ sở Tô Hiệu',
      type: 'Full-time',
      salary: '10.000.000đ - 15.000.000đ',
      description: 'Quản lý nhân sự, hàng hóa và doanh thu tại cơ sở.'
    }
  ];

  return (
    <div className="max-w-5xl mx-auto py-12 px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-16"
      >
        <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-bold mb-6">
          <Sparkles size={18} />
          Gia nhập gia đình Savor
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 tracking-tight uppercase">
          Cơ hội nghề nghiệp tại <span className="text-orange-600">Savor Cake</span>
        </h1>
        <p className="text-slate-500 text-lg max-w-2xl mx-auto leading-relaxed">
          Chúng mình luôn tìm kiếm những người bạn đồng hành có tâm, yêu cái đẹp và mong muốn mang lại niềm vui cho khách hàng qua từng chiếc bánh.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-20">
        {/* Sidebar Filters */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 sticky top-24">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Filter size={18} className="text-orange-600" />
              Lọc vị trí
            </h3>
            <div className="space-y-3">
              {['Tất cả', 'Bán hàng', 'Sản xuất', 'Giao hàng', 'Quản lý'].map((cat) => (
                <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                  <div className="w-5 h-5 rounded border-2 border-slate-200 group-hover:border-orange-400 transition-all"></div>
                  <span className="text-sm text-slate-600 group-hover:text-orange-600 transition-colors">{cat}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Job List */}
        <div className="lg:col-span-3 space-y-4">
          <div className="relative mb-8">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
              type="text" 
              placeholder="Tìm kiếm công việc..."
              className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl border border-slate-100 shadow-sm focus:ring-2 focus:ring-orange-500 outline-none transition-all"
            />
          </div>

          {jobs.map((job) => (
            <motion.div 
              key={job.id}
              whileHover={{ y: -4 }}
              className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-orange-100/50 transition-all group"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="bg-orange-100 text-orange-700 text-[10px] font-black uppercase px-2 py-0.5 rounded tracking-widest">
                      {job.type}
                    </span>
                  </div>
                  <h2 className="text-xl font-black text-slate-900 group-hover:text-orange-600 transition-colors">
                    {job.title}
                  </h2>
                  <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <MapPin size={16} className="text-slate-400" />
                      {job.location}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <DollarSign size={16} className="text-slate-400" />
                      {job.salary}
                    </span>
                  </div>
                  <p className="text-slate-600 text-sm line-clamp-2">
                    {job.description}
                  </p>
                </div>
                <button className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold hover:bg-orange-600 transition-all flex items-center justify-center gap-2 shrink-0">
                  Ứng tuyển ngay
                  <ChevronRight size={18} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Benefits Section */}
      <div className="bg-orange-600 rounded-[3rem] p-12 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
          <div className="space-y-4">
            <div className="bg-white/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto">
              <Clock size={32} />
            </div>
            <h4 className="text-xl font-bold">Giờ giấc linh hoạt</h4>
            <p className="text-orange-100 text-sm">Dễ dàng sắp xếp ca làm việc phù hợp với lịch học và cuộc sống.</p>
          </div>
          <div className="space-y-4">
            <div className="bg-white/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto">
              <Briefcase size={32} />
            </div>
            <h4 className="text-xl font-bold">Đào tạo bài bản</h4>
            <p className="text-orange-100 text-sm">Được hướng dẫn kỹ năng làm bánh và phục vụ khách hàng chuyên nghiệp.</p>
          </div>
          <div className="space-y-4">
            <div className="bg-white/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto">
              <Heart size={32} />
            </div>
            <h4 className="text-xl font-bold">Môi trường trẻ trung</h4>
            <p className="text-orange-100 text-sm">Làm việc cùng những người bạn năng động, sáng tạo và đầy nhiệt huyết.</p>
          </div>
        </div>
      </div>

      <div className="mt-20 text-center">
        <p className="text-slate-500 mb-4 italic">Bạn không thấy vị trí phù hợp?</p>
        <p className="text-slate-800 font-bold">
          Gửi CV của bạn về <a href="mailto:tuyendung@savor.vn" className="text-orange-600 underline">tuyendung@savor.vn</a> để chúng mình lưu hồ sơ nhé!
        </p>
      </div>
    </div>
  );
}
