
export type LanguageCode = 'en' | 'id' | 'th' | 'hi' | 'ar' | 'zh-cn' | 'zh-tw' | 'ko' | 'ja' | 'es';

export interface Language {
  code: LanguageCode;
  name: string;
  flag: string;
}

export const LANGUAGES: Language[] = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'id', name: 'Indonesia', flag: '🇮🇩' },
  { code: 'th', name: 'Thai', flag: '🇹🇭' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
  { code: 'zh-cn', name: 'Chinese (Simplified)', flag: '🇨🇳' },
  { code: 'zh-tw', name: 'Chinese (Traditional)', flag: '🇹🇼' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
];

export const getAppLanguage = (): LanguageCode => {
  return (localStorage.getItem('app_lang') as LanguageCode) || 'id';
};

export const setAppLanguage = (code: LanguageCode) => {
  localStorage.setItem('app_lang', code);
};

export const translations: Record<string, any> = {
  id: {
    dashboard_title: 'Tools untuk Segalanya.',
    dashboard_subtitle: 'Selamat datang di Az7 AI. Semua alat produktivitas berbasis AI paling canggih dalam satu platform.',
    upgrade: 'Upgrade',
    settings: 'Pengaturan',
    notes: 'Catatan',
    history: 'Riwayat',
    new_chat: 'Chat Baru',
    save_profile: 'Simpan Profil',
    username: 'Nama Pengguna',
    lang_days: 'Sisa Langganan',
    stats_clicker: 'Pencapaian Clicker',
    top_score: 'Skor Tertinggi',
    yearly_score: 'Skor Tahun Ini',
  },
  en: {
    dashboard_title: 'Tools for Everything.',
    dashboard_subtitle: 'Welcome to Az7 AI. The most advanced AI-powered productivity tools in one platform.',
    upgrade: 'Upgrade',
    settings: 'Settings',
    notes: 'Notes',
    history: 'History',
    new_chat: 'New Chat',
    save_profile: 'Save Profile',
    username: 'Username',
    lang_days: 'Subscription Days',
    stats_clicker: 'Clicker Achievement',
    top_score: 'Top Score',
    yearly_score: 'Yearly Score',
  }
};
