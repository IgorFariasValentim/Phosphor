import { useEffect, useRef, useState } from "react";
import { ui, defaultLang } from "../../i18n/ui";
import type { Lang } from "../../i18n/utils";

function getClientLang(): Lang {
  if (typeof window === "undefined") return defaultLang;
  const seg = window.location.pathname.split("/")[1];
  return seg === "en" ? "en" : defaultLang;
}

interface PagefindResult {
  id: string;
  data: () => Promise<{
    url: string;
    meta: Record<string, string>;
    excerpt: string;
  }>;
}

interface PagefindResultData {
  url: string;
  title: string;
  category?: string;
  excerpt: string;
}

declare global {
  interface Window {
    pagefind?: {
      search: (query: string) => Promise<{ results: PagefindResult[] }>;
    };
  }
}

export default function SearchModal() {
  const [lang, setLang] = useState<Lang>(defaultLang);
  const t = (key: keyof (typeof ui)[typeof defaultLang]) => ui[lang][key] ?? ui[defaultLang][key];
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PagefindResultData[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const pagefindRef = useRef<Window["pagefind"] | null>(null);

  useEffect(() => {
    setLang(getClientLang());
  }, []);

  useEffect(() => {
    const onKeydown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === "Escape") setOpen(false);
    };
    const onTriggerClick = () => setOpen(true);

    document.addEventListener("keydown", onKeydown);
    document.querySelectorAll("[data-search-trigger]").forEach((el) => el.addEventListener("click", onTriggerClick));

    return () => {
      document.removeEventListener("keydown", onKeydown);
      document
        .querySelectorAll("[data-search-trigger]")
        .forEach((el) => el.removeEventListener("click", onTriggerClick));
    };
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open || pagefindRef.current !== null) return;
    // generated at build time by the pagefind postbuild step — the runtime-computed
    // URL keeps the bundler from trying (and failing) to statically resolve it
    const pagefindUrl = `${window.location.origin}/pagefind/pagefind.js`;
    import(/* @vite-ignore */ pagefindUrl)
      .then((mod) => {
        pagefindRef.current = mod;
      })
      .catch(() => {
        pagefindRef.current = null;
      });
  }, [open]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const pf = pagefindRef.current;
    if (!pf) return;

    setLoading(true);
    const timeout = setTimeout(async () => {
      const search = await pf.search(query);
      const items = await Promise.all(
        search.results.slice(0, 8).map(async (r) => {
          const data = await r.data();
          return {
            url: data.url,
            title: data.meta.title ?? data.url,
            category: data.meta.category,
            excerpt: data.excerpt,
          };
        })
      );
      setResults(items);
      setActiveIndex(0);
      setLoading(false);
    }, 150);

    return () => clearTimeout(timeout);
  }, [query]);

  if (!open) return null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[activeIndex]) {
      window.location.href = results[activeIndex].url;
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label={lang === "pt" ? "Busca" : "Search"}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <div className="liquid-glass-strong relative w-full max-w-xl rounded-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground shrink-0">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={t("search.placeholder")}
            className="flex-1 bg-transparent outline-none text-foreground placeholder:text-muted-foreground text-base"
          />
          <kbd className="font-mono text-[11px] text-muted-foreground border border-white/10 rounded px-1.5 py-0.5">
            esc
          </kbd>
        </div>

        <div className="max-h-[50vh] overflow-y-auto p-2">
          {loading && <p className="text-muted-foreground text-sm px-4 py-6 font-mono">{t("search.loading")}</p>}

          {!loading && query.trim() && results.length === 0 && (
            <p className="text-muted-foreground text-sm px-4 py-6 font-mono">
              {t("search.noResults")} "{query}"
            </p>
          )}

          {!loading &&
            results.map((r, i) => (
              <a
                key={r.url}
                href={r.url}
                className={`block rounded-xl px-4 py-3 transition-colors ${
                  i === activeIndex ? "bg-surface-2" : "hover:bg-surface-2"
                }`}
                onMouseEnter={() => setActiveIndex(i)}
              >
                <div className="flex items-center gap-2 mb-1">
                  {r.category && (
                    <span className="font-mono text-[10px] uppercase tracking-widest text-accent">{r.category}</span>
                  )}
                </div>
                <p className="text-foreground font-display text-lg leading-snug">{r.title}</p>
                <p
                  className="text-muted-foreground text-sm mt-1 line-clamp-1 [&_mark]:text-accent [&_mark]:bg-transparent"
                  dangerouslySetInnerHTML={{ __html: r.excerpt }}
                />
              </a>
            ))}

          {!query.trim() && (
            <p className="text-muted-foreground text-sm px-4 py-6 font-mono">{t("search.empty")}</p>
          )}
        </div>
      </div>
    </div>
  );
}
