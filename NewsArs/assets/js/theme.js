"use strict";

(function () {
  const STORAGE_KEY = "newsars-theme";
  const ACCENT_STORAGE_KEY = "newsars-accent";
  const CUSTOM_HUE_STORAGE_KEY = "newsars-accent-hue";
  const VALID_PREFERENCES = new Set(["system", "claro", "oscuro"]);
  const systemQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const accents = {
    violet: "violet",
    morado: "violet",
    blue: "blue",
    azul: "blue",
    orange: "orange",
    naranja: "orange",
    custom: "custom",
  };
  let activeAccent = "violet";

  function applyCustomAccent(hue, persist) {
    const normalizedHue = Math.max(0, Math.min(360, Number(hue) || 270));
    document.documentElement.setAttribute("data-accent", "custom");
    document.documentElement.style.setProperty("--custom-hue", String(normalizedHue));
    activeAccent = "custom";
    if (persist) {
      try {
        localStorage.setItem(ACCENT_STORAGE_KEY, "custom");
        localStorage.setItem(CUSTOM_HUE_STORAGE_KEY, String(normalizedHue));
      } catch (error) {}
    }
    window.dispatchEvent(new CustomEvent("newsars:accentchange", {
      detail: { accent: "custom", hue: normalizedHue },
    }));
  }

  function readAccent() {
    try {
      const saved = localStorage.getItem(ACCENT_STORAGE_KEY);
      if (accents[saved]) return accents[saved];
    } catch (error) {}
    return "violet";
  }

  function applyAccent(accent, persist) {
    if (accent === "custom") {
      let hue = 270;
      try {
        hue = Number(localStorage.getItem(CUSTOM_HUE_STORAGE_KEY)) || 270;
      } catch (error) {}
      applyCustomAccent(hue, persist);
      return "custom";
    }
    const normalized = accents[accent] || "violet";
    activeAccent = normalized;
    document.documentElement.setAttribute("data-accent", normalized);
    if (persist) {
      try {
        localStorage.setItem(ACCENT_STORAGE_KEY, normalized);
      } catch (error) {}
    }
    window.dispatchEvent(new CustomEvent("newsars:accentchange", {
      detail: { accent: normalized },
    }));
    return normalized;
  }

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
  applyAccent(readAccent(), false);

  systemQuery.addEventListener?.("change", () => {
    if (readPreference() === "system") applyTheme("system", false);
  });

  window.newsArsTheme = {
    apply: (preference) => applyTheme(preference, true),
    getPreference: readPreference,
    getResolvedTheme: () => document.documentElement.dataset.theme || resolveTheme(readPreference()),
    applyAccent,
    applyCustomAccent,
    getAccent: () => activeAccent,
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
