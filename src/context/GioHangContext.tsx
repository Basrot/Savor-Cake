import React, { createContext, useContext, useState, useEffect } from 'react';
import { SanPham } from '../kieuDuLieu';

interface ItemGioHang extends SanPham {
  soLuongDat: number;
}

interface GioHangContextType {
  gioHang: ItemGioHang[];
  themVaoGio: (sanPham: SanPham) => void;
  xoaKhoiGio: (id: string) => void;
  capNhatSoLuong: (id: string, soLuong: number) => void;
  lamTrongGio: () => void;
  tongTien: number;
  tongSoLuong: number;
}

const GioHangContext = createContext<GioHangContextType | undefined>(undefined);

export const GioHangProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [gioHang, setGioHang] = useState<ItemGioHang[]>(() => {
    const saved = localStorage.getItem('savor_cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('savor_cart', JSON.stringify(gioHang));
  }, [gioHang]);

  const themVaoGio = (sp: SanPham) => {
    setGioHang(prev => {
      const existing = prev.find(item => item.id === sp.id);
      if (existing) {
        return prev.map(item => 
          item.id === sp.id ? { ...item, soLuongDat: item.soLuongDat + 1 } : item
        );
      }
      return [...prev, { ...sp, soLuongDat: 1 }];
    });
  };

  const xoaKhoiGio = (id: string) => {
    setGioHang(prev => prev.filter(item => item.id !== id));
  };

  const capNhatSoLuong = (id: string, soLuong: number) => {
    if (soLuong <= 0) {
      xoaKhoiGio(id);
      return;
    }
    setGioHang(prev => prev.map(item => 
      item.id === id ? { ...item, soLuongDat: soLuong } : item
    ));
  };

  const lamTrongGio = () => setGioHang([]);

  const tongTien = gioHang.reduce((acc, item) => acc + item.gia * item.soLuongDat, 0);
  const tongSoLuong = gioHang.reduce((acc, item) => acc + item.soLuongDat, 0);

  return (
    <GioHangContext.Provider value={{ 
      gioHang, themVaoGio, xoaKhoiGio, capNhatSoLuong, lamTrongGio, tongTien, tongSoLuong 
    }}>
      {children}
    </GioHangContext.Provider>
  );
};

export const useGioHang = () => {
  const context = useContext(GioHangContext);
  if (!context) throw new Error('useGioHang must be used within a GioHangProvider');
  return context;
};
