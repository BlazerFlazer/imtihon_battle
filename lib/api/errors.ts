import type { ApiErrorCode } from '@/lib/shared/auth';

// Default (Uzbek) messages; clients may translate by `code`.
const defaultMessages: Record<ApiErrorCode, string> = {
  BAD_REQUEST: 'Soʻrov notoʻgʻri tuzilgan.',
  UNAUTHORIZED: 'Avval tizimga kiring.',
  FORBIDDEN: 'Bu amal uchun ruxsat yoʻq.',
  BANNED: 'Hisobingiz bloklangan. Savollar boʻlsa, @policecoding ga yozing.',
  NOT_FOUND: 'Topilmadi.',
  TELEGRAM_AUTH_INVALID: 'Telegram maʼlumotlari tasdiqlanmadi. Qaytadan kirib koʻring.',
  TELEGRAM_AUTH_EXPIRED: 'Kirish havolasi eskirgan. Qaytadan kiring.',
  RATE_LIMITED: 'Juda koʻp urinish. Birozdan soʻng qayta urinib koʻring.',
  PRO_REQUIRED: 'Bu imkoniyat faqat PRO obunachilari uchun.',
  DAILY_LIMIT: 'Bugungi bepul savollar tugadi.',
  ATTEMPT_FINISHED: 'Bu test allaqachon yakunlangan.',
  NO_WEAK_TOPICS: 'Hozircha zaif mavzular yoʻq. Avval bir nechta test yeching.',
  PAYMENT_PENDING: 'Oldingi toʻlovingiz hali tekshirilmoqda. Natijani kuting.',
  RECEIPT_INVALID: 'Chek JPG, PNG yoki WEBP formatidagi rasm boʻlishi kerak.',
  RECEIPT_TOO_LARGE: 'Rasm hajmi 4 MB dan oshmasligi kerak.',
  PAYMENTS_UNAVAILABLE: 'Toʻlov vaqtincha mavjud emas. Birozdan soʻng urinib koʻring.',
  SERVER_MISCONFIGURED: 'Server sozlanmagan. Administratorga xabar bering.',
  INTERNAL: 'Kutilmagan xatolik. Birozdan soʻng qayta urinib koʻring.',
};

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode,
    message?: string,
    readonly headers?: Record<string, string>,
  ) {
    super(message ?? defaultMessages[code]);
    this.name = 'ApiError';
  }
}

export const unauthorized = () => new ApiError(401, 'UNAUTHORIZED');
export const forbidden = () => new ApiError(403, 'FORBIDDEN');
export const notFound = () => new ApiError(404, 'NOT_FOUND');
