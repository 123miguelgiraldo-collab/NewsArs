"use strict";

(function () {
  const STORAGE_KEY = "newsars-theme";
  const VALID_PREFERENCES = new Set(["system", "claro", "oscuro"]);
  const systemQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function readPreference() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (VALID_PREFERENCES.has(saved)) return saved;
    } catch (error) {
      // Storage can be unavailable in restrictive browser contexts.
    }
    return "system";
  }

  function resolveTheme(preference) {
    if (preference === "claro") return "light";
    if (preference === "oscuro") return "dark";
    return systemQuery.matches ? "dark" : "light";
  }

  function updateThemeColor(theme) {
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "theme-color");
      document.head.append(meta);
    }
    meta.setAttribute("content", theme === "light" ? "#f7f6fa" : "#0f0d18");
  }

  function applyTheme(preference, persist) {
    const normalized = VALID_PREFERENCES.has(preference) ? preference : "system";
    const resolved = resolveTheme(normalized);
    document.documentElement.setAttribute("data-theme", resolved);
    document.documentElement.setAttribute("data-theme-preference", normalized);
    updateThemeColor(resolved);
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, normalized);
      } catch (error) {
        // The visual preference still applies for the current page.
      }
    }
    window.dispatchEvent(new CustomEvent("newsars:themechange", {
      detail: { preference: normalized, theme: resolved },
    }));
    return normalized;
  }

  const initialPreference = readPreference();
  applyTheme(initialPreference, false);

  systemQuery.addEventListener?.("change", () => {
    if (readPreference() === "system") applyTheme("system", false);
  });

  window.newsArsTheme = {
    apply: (preference) => applyTheme(preference, true),
    getPreference: readPreference,
    getResolvedTheme: () => document.documentElement.dataset.theme || resolveTheme(readPreference()),
  };

  window.addEventListener("newsars:sessionchange", (event) => {
    if (!event.detail.authenticated) return;
    if (!window.newsArsSession?.isApiMode()) return;
    window.newsArsSession.whenReady()
      .then(() => window.newsArsSession.apiRequest("configuracion.php", {}))
      .then((result) => {
        const theme = result.configuracion?.tema || result.datos?.configuracion?.tema;
        if (theme === "claro" || theme === "oscuro" || theme === "sistema") {
          applyTheme(theme === "sistema" ? "system" : theme, true);
        }
      })
      .catch(() => {
        // Keep the local preference if the account preference cannot be loaded.
      });
  });
})();
