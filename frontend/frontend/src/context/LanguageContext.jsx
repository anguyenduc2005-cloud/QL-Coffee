import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getSystemSettings } from "../services/systemSettingService";
import {
  applyLanguageToDocument,
  getCurrentLanguage,
  normalizeLanguage,
  t as translate,
  translateDomNode,
} from "../utils/language";

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(getCurrentLanguage());

  const applyLanguage = useCallback((nextLanguage) => {
    const normalized = normalizeLanguage(nextLanguage);
    setLanguageState(normalized);
    applyLanguageToDocument(normalized);
    window.dispatchEvent(new Event("app-language-updated"));
  }, []);

  const refreshLanguage = useCallback(async () => {
    try {
      const settings = await getSystemSettings();

      const languageSetting = (Array.isArray(settings) ? settings : []).find(
        (item) =>
          item.settingGroup === "general" &&
          item.settingKey === "default_language"
      );

      applyLanguage(languageSetting?.settingValue || getCurrentLanguage());
    } catch {
      applyLanguage(getCurrentLanguage());
    }
  }, [applyLanguage]);

  useEffect(() => {
    refreshLanguage();
  }, [refreshLanguage]);

  useEffect(() => {
    const rerenderLanguage = () => {
      const nextLanguage = getCurrentLanguage();
      setLanguageState(nextLanguage);
      translateDomNode(document.body, nextLanguage);
    };

    window.addEventListener("app-settings-updated", refreshLanguage);
    window.addEventListener("app-language-updated", rerenderLanguage);
    window.addEventListener("storage", rerenderLanguage);

    const observer = new MutationObserver(() => {
      translateDomNode(document.body, getCurrentLanguage());
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    const interval = window.setInterval(() => {
      translateDomNode(document.body, getCurrentLanguage());
    }, 800);

    return () => {
      window.removeEventListener("app-settings-updated", refreshLanguage);
      window.removeEventListener("app-language-updated", rerenderLanguage);
      window.removeEventListener("storage", rerenderLanguage);
      observer.disconnect();
      window.clearInterval(interval);
    };
  }, [refreshLanguage]);

  const value = useMemo(
    () => ({
      language,
      setLanguage: applyLanguage,
      refreshLanguage,
      t: (key, params = {}) => translate(key, params, language),
    }),
    [language, applyLanguage, refreshLanguage]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }

  return context;
};