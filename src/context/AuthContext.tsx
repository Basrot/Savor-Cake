import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { xacThuc, duLieu } from '../firebase';
import { NguoiDung } from '../kieuDuLieu';

interface AuthContextType {
  nguoiDung: NguoiDung | null;
  dangTai: boolean;
  setNguoiDung: (nguoiDung: NguoiDung | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [nguoiDung, setNguoiDung] = useState<NguoiDung | null>(null);
  const [dangTai, setDangTai] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(xacThuc, async (user) => {
      if (user) {
        try {
          const docRef = doc(duLieu, "users", user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            // Luon dam bao email nay la admin trong state
            const vaiTro = user.email === 'mrbasrot@gmail.com' ? 'admin' : (data.vaiTro || 'khachhang');
            setNguoiDung({ id: user.uid, ...data, vaiTro } as NguoiDung);
          } else {
            // Fallback if user document doesn't exist yet
            setNguoiDung({
              id: user.uid,
              hoTen: user.displayName || 'Người dùng mới',
              email: user.email || '',
              vaiTro: user.email === 'mrbasrot@gmail.com' ? 'admin' : 'khachhang',
              ngayTao: null
            } as NguoiDung);
          }
        } catch (error) {
          console.error("Lỗi khi tải thông tin người dùng:", error);
          setNguoiDung({
            id: user.uid,
            hoTen: user.displayName || 'Người dùng',
            email: user.email || '',
            vaiTro: user.email === 'mrbasrot@gmail.com' ? 'admin' : 'khachhang',
            ngayTao: null
          } as NguoiDung);
        }
      } else {
        setNguoiDung(null);
      }
      setDangTai(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ nguoiDung, dangTai, setNguoiDung }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
