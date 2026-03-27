export type VaiTro = 'admin' | 'nhanvien' | 'khachhang';

export interface NguoiDung {
  id: string;
  hoTen: string;
  email: string;
  vaiTro: VaiTro;
  ngayTao: any;
}

export interface DanhGia {
  id?: string;
  idSanPham: string;
  idNguoiDung: string;
  hoTen: string;
  soSao: number;
  noiDung: string;
  ngayTao: any;
}

export interface SanPham {
  id?: string;
  tenBanh: string;
  gia: number;
  hinhAnh: string;
  moTa: string;
  danhMuc: string;
  soLuong: number;
  banChay?: boolean;
  dipDacBiet?: string;
  ngayTao: any;
}

export interface DonHang {
  id: string;
  idKhachHang: string;
  hoTenNguoiDat: string;
  soDienThoaiNguoiDat: string;
  hoTenNguoiNhan: string;
  soDienThoaiNguoiNhan: string;
  diaChiNhanHang: {
    loai: 'giao-hang' | 'lay-tai-cua-hang';
    quan?: string;
    phuong?: string;
    diaChiCuThe?: string;
    coSo?: string;
  };
  thoiGianNhan: {
    ngay: string;
    gio: string;
  };
  coHoaDon: boolean;
  ghiChu?: string;
  phuKien?: string;
  danhSachSanPham: {
    idSanPham: string;
    tenSanPham: string;
    soLuong: number;
    gia: number;
  }[];
  tongTienHang: number;
  phiShip: number;
  giamGia: number;
  tongTien: number;
  phuongThucThanhToan: 'COD' | 'Online';
  trangThai: 'cho-duyet' | 'dang-lam' | 'dang-giao' | 'da-giao' | 'da-huy';
  ngayTao: any;
}
