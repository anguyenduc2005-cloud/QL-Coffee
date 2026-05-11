import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getSystemSettings } from "../services/systemSettingService";

const ThemeContext = createContext(null);

const defaultTheme = {
  theme: "dark",
  primaryColor: "#2ea8ff",
  loaded: false,
};

export const ThemeProvider = ({ children }) => {
  const [themeState, setThemeState] = useState(defaultTheme);

  const applyThemeToDocument = (theme, primaryColor) => {
    const normalizedTheme =
      String(theme).toLowerCase() === "light" || String(theme).toLowerCase() === "sáng"
        ? "light"
        : "dark";

    document.documentElement.setAttribute("data-theme", normalizedTheme);
    document.documentElement.style.setProperty("--primary-color", primaryColor || "#2ea8ff");
  };

  const loadThemeFromServer = async () => {
    try {
      const settings = await getSystemSettings();

      let theme = "dark";
      let primaryColor = "#2ea8ff";

      (Array.isArray(settings) ? settings : []).forEach((item) => {
        if (item.settingGroup === "appearance" && item.settingKey === "theme") {
          const value = String(item.settingValue || "").toLowerCase();
          theme = value === "light" || value === "sáng" ? "light" : "dark";
        }

        if (item.settingGroup === "appearance" && item.settingKey === "primary_color") {
          primaryColor = item.settingValue || "#2ea8ff";
        }
      });

      setThemeState({
        theme,
        primaryColor,
        loaded: true,
      });

      applyThemeToDocument(theme, primaryColor);
    } catch {
      setThemeState({
        theme: "dark",
        primaryColor: "#2ea8ff",
        loaded: true,
      });

      applyThemeToDocument("dark", "#2ea8ff");
    }
  };

  useEffect(() => {
    loadThemeFromServer();
  }, []);

  const setThemeInstantly = (theme, primaryColor) => {
    const nextTheme =
      String(theme).toLowerCase() === "light" || String(theme).toLowerCase() === "sáng"
        ? "light"
        : "dark";

    const nextColor = primaryColor || themeState.primaryColor || "#2ea8ff";

    setThemeState((prev) => ({
      ...prev,
      theme: nextTheme,
      primaryColor: nextColor,
      loaded: true,
    }));

    applyThemeToDocument(nextTheme, nextColor);
  };

  const refreshTheme = async () => {
    await loadThemeFromServer();
  };

  const value = useMemo(
    () => ({
      theme: themeState.theme,
      primaryColor: themeState.primaryColor,
      loaded: themeState.loaded,
      setThemeInstantly,
      refreshTheme,
    }),
    [themeState]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useThemeSettings = () => {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useThemeSettings must be used inside ThemeProvider");
  }

  return context;
};