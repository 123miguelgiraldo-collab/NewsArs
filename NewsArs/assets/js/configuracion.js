"use strict";

(function () {
  const settings = window.mockData.settings;
  const apiMode = window.newsArsSession.isApiMode();
  const form = document.querySelector("#settings-form");
  const colors = {
    violet: "#b89cff",
    blue: "#8bc5ff",
    orange: "#ffad76",
  };
  let selectedAccent = settings.accent;
  let selectedTheme = settings.themePreference || "system";
  settings.notifyReactions = settings.notifyReactions !== false;
  settings.notifyComments = settings.notifyComments !== false;
  settings.notifyFollowers = settings.notifyFollowers !== false;
  settings.showOnlineStatus = settings.showOnlineStatus !== false;

  function applyAppearance() {
    if (window.newsArsTheme) {
      window.newsArsTheme.applyAccent(selectedAccent, true);
    }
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
    ["allowMessages", "showActivity", "emailUpdates", "reduceMotion", "highContrast", "compactMode",
      "notifyReactions", "notifyComments", "notifyFollowers", "showOnlineStatus"].forEach((key) => {
      form.elements.namedItem(key).checked = settings[key];
    });
    form.elements.namedItem("themePreference").value = selectedTheme;
    const currentAccent = window.newsArsTheme?.getAccent?.() || selectedAccent;
    if (currentAccent === "custom") selectedAccent = "custom";
    const hueInput = document.querySelector("#accent-spectrum");
    if (hueInput) {
      let savedHue = 270;
      try {
        savedHue = Number(localStorage.getItem("newsars-accent-hue")) || 270;
      } catch (error) {}
      hueInput.value = String(savedHue);
      document.querySelector("#accent-spectrum-output").textContent = `${savedHue}°`;
      document.documentElement.style.setProperty("--custom-hue", String(savedHue));
    }
    if (window.newsArsTheme?.getAccent?.() !== "custom") {
      selectedAccent = settings.accent;
    }
    applyAppearance();
  }

  const spectrumInput = document.querySelector("#accent-spectrum");
  if (spectrumInput) {
    spectrumInput.addEventListener("input", (event) => {
      const hue = Number(event.currentTarget.value);
      selectedAccent = "custom";
      settings.accent = "custom";
      document.querySelector("#accent-spectrum-output").textContent = `${hue}°`;
      if (window.newsArsTheme) {
        window.newsArsTheme.applyCustomAccent(hue, true);
      }
      document.querySelectorAll("[data-accent]").forEach((button) => {
        button.setAttribute("aria-pressed", "false");
      });
    });
  }

  form.elements.namedItem("themePreference").addEventListener("change", (event) => {
    selectedTheme = event.currentTarget.value;
    settings.themePreference = selectedTheme;
    if (window.newsArsTheme) {
      window.newsArsTheme.apply(selectedTheme);
    }
  });

  document.querySelectorAll("[data-accent]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedAccent = button.dataset.accent;
      settings.accent = selectedAccent;
      const quickHue = { violet: 270, blue: 210, orange: 25 }[selectedAccent];
      const hueInput = document.querySelector("#accent-spectrum");
      if (hueInput && quickHue !== undefined) {
        hueInput.value = String(quickHue);
        document.querySelector("#accent-spectrum-output").textContent = `${quickHue}°`;
        document.documentElement.style.setProperty("--custom-hue", String(quickHue));
      }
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

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const profileVisibility = form.elements.namedItem("profileVisibility").value;
    const preferences = {
      notificar_reacciones: form.elements.namedItem("notifyReactions").checked,
      notificar_comentarios: form.elements.namedItem("notifyComments").checked,
      notificar_seguidores: form.elements.namedItem("notifyFollowers").checked,
      reducir_animaciones: form.elements.namedItem("reduceMotion").checked,
      mostrar_estado_linea: form.elements.namedItem("showOnlineStatus").checked,
      tema: selectedTheme === "claro" ? "claro" : selectedTheme === "oscuro" ? "oscuro" : "sistema",
    };
    if (apiMode) {
      try {
        await window.newsArsSession.apiRequest("configuracion.php", {
          method: "POST",
          csrf: true,
          body: preferences,
        });
        const profileFields = {
          nombre_completo: form.elements.namedItem("displayName").value.trim(),
          perfil_privado: profileVisibility === "private",
        };
        if (selectedAccent !== "custom") {
          profileFields.color_acento =
            { violet: "morado", blue: "azul", orange: "naranja" }[selectedAccent] || "morado";
        }
        const profileResult = await window.newsArsSession.apiRequest("perfil.php", {
          method: "POST",
          csrf: true,
          body: profileFields,
        });
        if (profileResult.user) {
          window.newsArsSession.updateUser({
            name: profileResult.user.name,
            handle: profileResult.user.handle,
            initials: profileResult.user.name.split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase(),
            role: profileResult.user.role,
            color: profileResult.user.color,
          });
        }
      } catch (error) {
        document.querySelector("#settings-status").textContent =
          `No se pudieron guardar todas las preferencias: ${error.message}`;
        return;
      }
    }

    settings.displayName = form.elements.namedItem("displayName").value.trim();
    settings.email = form.elements.namedItem("email").value.trim();
    settings.profileVisibility = profileVisibility;
    ["allowMessages", "showActivity", "emailUpdates", "reduceMotion", "highContrast", "compactMode",
      "notifyReactions", "notifyComments", "notifyFollowers", "showOnlineStatus"].forEach((key) => {
      settings[key] = form.elements.namedItem(key).checked;
    });
    settings.accent = selectedAccent;
    settings.themePreference = selectedTheme;
    applyAppearance();
    document.querySelector("#settings-status").textContent = apiMode
      ? "Nombre, privacidad, color y preferencias guardados en tu cuenta."
      : "Preferencias aplicadas en esta vista. No se guardaron.";
    window.showNewsArsToast(apiMode ? "Preferencias guardadas." : "Ajustes aplicados temporalmente.");
  });

  if (apiMode) {
    document.querySelector(".page-intro").textContent = "Gestiona las preferencias asociadas a tu cuenta NewsArs.";
    document.querySelector("#account-settings h2").textContent = "Cuenta";
    document.querySelector("#account-settings .settings-description").textContent =
      "El nombre visible y las preferencias de esta página se guardan en tu cuenta.";
    document.querySelector("#setting-email").readOnly = true;
    document.querySelector("#setting-email").setAttribute("aria-readonly", "true");
    ["allowMessages", "showActivity", "emailUpdates", "highContrast", "compactMode"].forEach((key) => {
      form.elements.namedItem(key).closest(".setting-row").hidden = true;
    });
    document.querySelector("#notification-settings > .settings-description").textContent =
      "Las preferencias de notificación se aplican a los avisos de tu cuenta.";
    document.querySelector("#appearance-settings > .settings-description").textContent =
      "El color y la preferencia de movimiento reducido se guardan en tu cuenta.";
    document.querySelector(".settings-save-row button[type='submit']").textContent = "Guardar preferencias";
    document.querySelector(".settings-content > .local-demo-note").textContent =
      "El correo no se puede cambiar desde esta vista. Las opciones de color y las preferencias admitidas se sincronizan con tu cuenta.";
    form.setAttribute("aria-busy", "true");
    form.querySelectorAll("input, select, button").forEach((control) => {
      control.disabled = true;
    });
    window.newsArsSession.whenReady().then(() => {
      if (!window.newsArsSession.isAuthenticated()) return null;
      return Promise.all([
        window.newsArsSession.apiRequest("configuracion.php", {}),
        window.newsArsSession.apiRequest("perfil.php", {}),
      ]);
    }).then((results) => {
      if (!results) return;
      const [settingsResult, profileResult] = results;
      const saved = settingsResult.configuracion;
      const profile = profileResult.perfil;
      settings.displayName = profile.nombre_completo;
      settings.email = profile.correo || "";
      settings.notifyReactions = saved.notificar_reacciones;
      settings.notifyComments = saved.notificar_comentarios;
      settings.notifyFollowers = saved.notificar_seguidores;
      settings.reduceMotion = saved.reducir_animaciones;
      settings.showOnlineStatus = saved.mostrar_estado_linea;
      settings.profileVisibility = profile.perfil_privado ? "private" : "community";
      const localAccent = window.newsArsTheme?.getAccent?.();
      settings.accent = localAccent === "custom"
        ? "custom"
        : ({ morado: "violet", azul: "blue", naranja: "orange" }[profile.color_acento] || "violet");
      settings.themePreference = saved.tema === "claro" ? "claro" : saved.tema === "oscuro" ? "oscuro" : "system";
      selectedTheme = settings.themePreference;
      loadSettings();
      form.setAttribute("aria-busy", "false");
      form.querySelectorAll("input, select, button").forEach((control) => {
        control.disabled = false;
      });
    }).catch((error) => {
      document.querySelector("#settings-status").textContent = error.message;
      console.error("[NewsArs API] No se pudieron cargar las preferencias.", error);
    });
  } else {
    loadSettings();
  }
})();
