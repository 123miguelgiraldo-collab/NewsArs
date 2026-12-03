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
  settings.notifyReactions = settings.notifyReactions !== false;
  settings.notifyComments = settings.notifyComments !== false;
  settings.notifyFollowers = settings.notifyFollowers !== false;
  settings.showOnlineStatus = settings.showOnlineStatus !== false;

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
    ["allowMessages", "showActivity", "emailUpdates", "reduceMotion", "highContrast", "compactMode",
      "notifyReactions", "notifyComments", "notifyFollowers", "showOnlineStatus"].forEach((key) => {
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
    };
    if (apiMode) {
      try {
        await window.newsArsSession.apiRequest("configuracion.php", {
          method: "POST",
          csrf: true,
          body: preferences,
        });
        await window.newsArsSession.apiRequest("perfil.php", {
          method: "POST",
          csrf: true,
          body: { perfil_privado: profileVisibility !== "community" },
        });
      } catch (error) {
        document.querySelector("#settings-status").textContent = error.message;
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
    applyAppearance();
    document.querySelector("#settings-status").textContent = apiMode
      ? "Preferencias de notificación, movimiento y privacidad guardadas."
      : "Preferencias aplicadas en esta vista. No se guardaron.";
    window.showNewsArsToast(apiMode ? "Preferencias guardadas." : "Ajustes aplicados temporalmente.");
  });

  loadSettings();
  if (apiMode) {
    document.querySelector(".page-intro").textContent = "Preferencias asociadas a tu cuenta NewsArs.";
    document.querySelector("#account-settings .settings-description").textContent =
      "El nombre y el correo de esta vista continúan siendo datos de demostración.";
    document.querySelector(".settings-content > .local-demo-note").textContent =
      "Las opciones disponibles en el servidor se guardan en tu cuenta; contraste, vista compacta y otros ajustes son locales.";
    Promise.all([
      window.newsArsSession.apiRequest("configuracion.php", {}),
      window.newsArsSession.apiRequest("perfil.php", {}),
    ]).then(([settingsResult, profileResult]) => {
      const saved = settingsResult.configuracion;
      settings.notifyReactions = saved.notificar_reacciones;
      settings.notifyComments = saved.notificar_comentarios;
      settings.notifyFollowers = saved.notificar_seguidores;
      settings.reduceMotion = saved.reducir_animaciones;
      settings.showOnlineStatus = saved.mostrar_estado_linea;
      settings.profileVisibility = profileResult.perfil.perfil_privado ? "private" : "community";
      loadSettings();
    }).catch((error) => {
      document.querySelector("#settings-status").textContent = error.message;
      console.error("[NewsArs API] No se pudieron cargar las preferencias.", error);
    });
  }
})();
