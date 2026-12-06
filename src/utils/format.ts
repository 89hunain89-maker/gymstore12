import type { PakistanProvince } from '../types.ts';

export function formatPKR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `PKR ${safe.toLocaleString('en-PK')}`;
}

export const PROVINCES: PakistanProvince[] = [
  'Punjab',
  'Sindh',
  'Islamabad Capital Territory',
  'Khyber Pakhtunkhwa',
  'Balochistan',
  'Azad Kashmir',
  'Gilgit-Baltistan',
];

export const CITIES_BY_PROVINCE: Record<PakistanProvince, string[]> = {
  Punjab: [
    'Lahore',
    'Rawalpindi',
    'Faisalabad',
    'Multan',
    'Gujranwala',
    'Sialkot',
    'Bahawalpur',
    'Sargodha',
    'Gujrat',
    'Sheikhupura',
  ],
  Sindh: ['Karachi', 'Hyderabad', 'Sukkur', 'Larkana', 'Nawabshah', 'Mirpurkhas'],
  'Islamabad Capital Territory': ['Islamabad'],
  'Khyber Pakhtunkhwa': ['Peshawar', 'Abbottabad', 'Mardan', 'Swat (Mingora)', 'Mansehra', 'Kohat'],
  Balochistan: ['Quetta', 'Gwadar', 'Khuzdar', 'Turbat'],
  'Azad Kashmir': ['Muzaffarabad', 'Mirpur', 'Rawalakot'],
  'Gilgit-Baltistan': ['Gilgit', 'Skardu', 'Hunza'],
};

export function safeImageSrc(src: string | undefined): string {
  if (!src) return '';
  if (src.startsWith('/src/assets/') || src.startsWith('/assets/')) return src;
  try {
    const u = new URL(src);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
  } catch {
    return '';
  }
  return '';
}
