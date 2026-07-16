import { ui, defaultLang, languages } from "./ui";

export type Lang = keyof typeof ui;

export function getLangFromUrl(url: URL): Lang {
  const [, maybeLang] = url.pathname.split("/");
  if (maybeLang in languages) return maybeLang as Lang;
  return defaultLang;
}

export function useTranslations(lang: Lang) {
  return function t(key: keyof (typeof ui)[typeof defaultLang]): string {
    return ui[lang][key] ?? ui[defaultLang][key];
  };
}

/** Prefix a root-relative path with the locale segment, unless it's the default locale. */
export function useTranslatedPath(lang: Lang) {
  return function translatePath(path: string, targetLang: Lang = lang): string {
    return targetLang === defaultLang ? path : `/${targetLang}${path}`;
  };
}

/** Given the current URL and locale, compute the equivalent URL in the other locale. */
export function getAlternateLangPath(url: URL, currentLang: Lang): string {
  const targetLang: Lang = currentLang === "pt" ? "en" : "pt";
  let path = url.pathname;

  if (currentLang !== defaultLang) {
    path = path.replace(new RegExp(`^/${currentLang}`), "") || "/";
  }

  return targetLang === defaultLang ? path : `/${targetLang}${path === "/" ? "" : path}`;
}
