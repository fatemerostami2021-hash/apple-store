import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import fa from "./locales/fa.json";
import en from "./locales/en.json";

// Translations are bundled (no extra network request, no "flash of keys").
i18n.use(initReactI18next).init({
  resources: { fa: { translation: fa }, en: { translation: en } },
  lng: localStorage.getItem("lang") || "fa",
  fallbackLng: "fa",
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
});

export default i18n;
