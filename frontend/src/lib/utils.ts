import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || '';

/**
 * 将媒体 URL 转为绝对路径
 * - 已是完整 URL → 原样返回
 * - 相对路径（如 /uploads/images/xxx.jpg）→ 拼接后端基地址
 */
export function getMediaUrl(url: string | null | undefined): string {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  const base = BACKEND_URL || (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/api$/, '');
  return `${base}${url}`;
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);

  // Today detection
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const isToday = date >= todayStart;
  const isYesterday = date >= new Date(todayStart.getTime() - 86400000) && date < todayStart;

  if (minutes < 1) return '刚刚';
  if (hours < 12) return `${hours === 0 ? minutes : hours} ${hours === 0 ? '分钟' : '小时'}前`;
  if (hours <= 24 && isToday) {
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    return `今天 ${hh}:${mm}`;
  }
  if (isYesterday) {
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    return `昨天 ${hh}:${mm}`;
  }

  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export const MOOD_EMOJIS: Record<string, string> = {
  happy: '😊',
  calm: '😌',
  excited: '🤩',
  grateful: '🥰',
  thoughtful: '🤔',
  tired: '😴',
  sad: '😢',
  anxious: '😰',
  hopeful: '🌟',
  peaceful: '🕊️',
};

export const WEATHER_EMOJIS: Record<string, string> = {
  sunny: '☀️',
  cloudy: '☁️',
  rainy: '🌧️',
  snowy: '❄️',
  windy: '💨',
  foggy: '🌫️',
  stormy: '⛈️',
};

export function getMoodEmoji(mood?: string): string {
  return mood ? MOOD_EMOJIS[mood] || mood : '';
}

export function getWeatherEmoji(weather?: string): string {
  return weather ? WEATHER_EMOJIS[weather] || weather : '';
}
