import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number, lang: 'en' | 'ar') {
  if (lang === 'ar') {
    return `${price} د.أ`;
  }
  return `$${price.toFixed(2)}`;
}
