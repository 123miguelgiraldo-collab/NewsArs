"use strict";

(function () {
  const settings = window.mockData.settings;
  const form = document.querySelector("#settings-form");
  const colors = {
    violet: "#b89cff",
    blue: "#8bc5ff",
    orange: "#ffad76",
  };
  let selectedAccent = settings.accent;

  function applyAppearance() {
    const accent = colors[selectedAccent] || colors.violet;
    document.documentElement.style.setProperty("--social-purple", accent);
    document.documentElement.style.setProperty("--purple-bright", accent);
    document.documentElement.style.setProperty("--profile-accent", accent);
    document.body.classList.toggle("force-reduced-motion", settings.reduceMotion);
    document.body.classList.toggle("high-contrast-mode", settings.highContrast);
    document.body.classList.toggle("compact-mode", settings.compactMode);
    document.querySelectorAll("[data-accent]").forEach((button) => {
      const active = button.dataset.accent === selectedAccent;
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function loadSettings() {
    form.elements.namedItem("displayName").value = settings.displayName;
    form.elements.namedItem("email").value = settings.email;
    form.elements.namedItem("profileVisibility").value = settings.profileVisibility;
    ["allowMessages", "showActivity", "emailUpdates", "reduceMotion", "highContrast", "compactMode"].forEach((key) => {
      form.elements.namedItem(key).checked = settings[key];
    });
    selectedAccent = settings.accent;
    applyAppearance();
  }

  document.querySelectorAll("[data-accent]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedAccent = button.dataset.accent;
      settings.accent = selectedAccent;
      applyAppearance();
      window.showNewsArsToast("Acento visual actualizado temporalmente.");
    });
  });

  document.querySelectorAll("[data-settings-jump]").forEach((button) => {
    button.addEventListener("click", () => {
      const active = button.dataset.settingsJump;
      document.querySelectorAll("[data-settings-jump]").forEach((item) => {
        item.classList.toggle("is-active", item === button);
      });
      document.getElementById(active).scrollIntoView({
        behavior: settings.reduceMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      });
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    settings.displayName = form.elements.namedItem("displayName").value.trim();
    settings.email = form.elements.namedItem("email").value.trim();
    settings.profileVisibility = form.elements.namedItem("profileVisibility").value;
    ["allowMessages", "showActivity", "emailUpdates", "reduceMotion", "highContrast", "compactMode"].forEach((key) => {
      settings[key] = form.elements.namedItem(key).checked;
    });
    settings.accent = selectedAccent;
    applyAppearance();
    // TODO [BACKEND]: Guardar las preferencias en PHP / MariaDB con validación del servidor.
    document.querySelector("#settings-status").textContent = "Preferencias aplicadas en esta vista. No se guardaron.";
    window.showNewsArsToast("Ajustes aplicados temporalmente.");
  });

  loadSettings();
})();
