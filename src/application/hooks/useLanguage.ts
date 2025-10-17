import { useTranslation } from 'react-i18next';

type Language = 'es' | 'en';

export const useLanguage = () => {
  const { i18n } = useTranslation();

  const language = i18n.language as Language;

  const changeLanguage = (lng: Language) => {
    i18n.changeLanguage(lng);
  };

  const toggleLanguage = () => {
    const newLang = language === 'es' ? 'en' : 'es';
    changeLanguage(newLang);
  };

  return {
    language,
    changeLanguage,
    toggleLanguage,
  };
};
