import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Ham ho tro ket hop class Tailwind CSS
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Ham dinh dang tien te Viet Nam
 */
export function dinhDangTien(soTien: number) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(soTien);
}

/**
 * Ham toi uu hinh anh su dung proxy wsrv.nl
 * @param url URL hinh anh goc
 * @param width Chieu rong mong muon (px)
 * @param height Chieu cao mong muon (px)
 * @param quality Chat luong (1-100)
 */
export function toiUuHinhAnh(url: string, width?: number, height?: number, quality: number = 80) {
  if (!url) return '';
  
  // Neu la base64 thi khong toi uu qua proxy
  if (url.startsWith('data:')) return url;
  
  // Neu la picsum thi su dung tham so cua picsum
  if (url.includes('picsum.photos')) {
    const baseUrl = url.split('?')[0];
    if (width && height) return `${baseUrl}/${width}/${height}`;
    if (width) return `${baseUrl}/${width}/${width}`;
    return url;
  }

  // Su dung wsrv.nl de toi uu hinh anh (WebP, resize, cache)
  const params = new URLSearchParams();
  params.append('url', url);
  if (width) params.append('w', width.toString());
  if (height) params.append('h', height.toString());
  params.append('output', 'webp');
  params.append('q', quality.toString());
  params.append('il', ''); // Interlace cho progressive loading

  return `https://wsrv.nl/?${params.toString()}`;
}
