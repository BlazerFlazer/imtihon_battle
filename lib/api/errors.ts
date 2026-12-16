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
  NOT_ENOUGH_QUESTIONS: 'Bu mavzuda battle uchun savollar yetarli emas. Boshqa mavzuni tanlang.',
  TOO_MANY_BATTLES: 'Sizda ochiq battlelar juda koʻp. Avvalgilarini boshlang yoki bekor qiling.',
  BATTLE_FULL: 'Xonada joy qolmadi.',
  BATTLE_CLOSED: 'Bu battle yakunlangan yoki bekor qilingan.',
  NOT_IN_BATTLE: 'Siz bu battle ishtirokchisi emassiz.',
  QUESTION_CLOSED: 'Bu savol uchun vaqt tugadi.',
  ALREADY_ANSWERED: 'Bu savolga allaqachon javob bergansiz.',
  TOO_EARLY: 'Hali erta: vaqt tugashini kuting.',
  SELF_INVITE: 'Bu sizning shaxsiy taklif havolangiz. Uni doʻstlaringizga yuboring.',
  FRIEND_LIMIT: 'Doʻstlar soni chegarasiga yetdingiz (200 ta).',
  NOT_OPPONENT: 'Faqat birga battle oʻynagan foydalanuvchini qoʻshish mumkin.',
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
