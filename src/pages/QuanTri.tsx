import { Link, Outlet, useLocation } from 'react-router-dom';
import { Cake, Users, ShoppingBag, LayoutDashboard, MessageSquare } from 'lucide-react';
import { cn } from '../tienIch';

export default function QuanTri() {
  const location = useLocation();

  const menu = [
    { ten: 'Tổng quan', duongDan: '/quan-tri/tong-quan', icon: LayoutDashboard },
    { ten: 'Sản phẩm', duongDan: '/quan-tri/san-pham', icon: Cake },
    { ten: 'Nhân viên', duongDan: '/quan-tri/nhan-vien', icon: Users },
    { ten: 'Đơn hàng', duongDan: '/quan-tri/don-hang', icon: ShoppingBag },
    { ten: 'Đánh giá', duongDan: '/quan-tri/danh-gia', icon: MessageSquare },
  ];

  return (
    <div className="flex flex-col md:flex-row gap-8">
      {/* Sidebar Menu */}
      <aside className="w-full md:w-64 shrink-0">
        <div className="bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden sticky top-24">
          <div className="p-4 bg-orange-600 text-white flex items-center gap-2">
            <LayoutDashboard size={20} />
            <h2 className="font-bold uppercase tracking-wider text-sm">Bảng điều khiển</h2>
          </div>
          <nav className="p-2 flex flex-col gap-1">
            {menu.map((item) => {
              const dangKichHoat = location.pathname === item.duongDan || (item.duongDan === '/quan-tri/tong-quan' && location.pathname === '/quan-tri');
              return (
                <Link
                  key={item.duongDan}
                  to={item.duongDan}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all",
                    dangKichHoat 
                      ? "bg-orange-50 text-orange-600 shadow-sm" 
                      : "text-slate-600 hover:bg-orange-50/50 hover:text-orange-600"
                  )}
                >
                  <item.icon size={20} />
                  {item.ten}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1">
        <Outlet />
      </div>
    </div>
  );
}
