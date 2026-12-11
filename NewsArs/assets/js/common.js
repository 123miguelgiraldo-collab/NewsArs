"use strict";

(function () {
  const pageName = document.body.dataset.page;
  document.querySelectorAll("[data-nav]").forEach((link) => {
    const active = link.dataset.nav === pageName;
    link.classList.toggle("nav-link-active", active);
    if (active) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  window.refreshNewsArsNotificationBadges = function () {
    const renderCount = (unreadCount) => {
      document.querySelectorAll("[data-notification-count]").forEach((badge) => {
        badge.textContent = String(unreadCount);
        badge.hidden = unreadCount === 0;
      });
    };
    if (!window.newsArsSession.isApiMode()) {
      renderCount(window.mockData.notifications.filter((item) => !item.read).length);
      return;
    }
    window.newsArsSession.whenReady()
      .then(() => {
        if (!window.newsArsSession.isAuthenticated()) {
          renderCount(0);
          return null;
        }
        return window.newsArsSession.apiRequest("notificaciones.php", {});
      })
      .then((result) => {
        if (!result) return;
        window.newsArsUnreadNotificationCount = Number(result.no_leidas) || 0;
        renderCount(window.newsArsUnreadNotificationCount);
      })
      .catch((error) => {
        console.error("[NewsArs API] No se pudieron actualizar las notificaciones.", error);
        renderCount(0);
      });
  };
  window.refreshNewsArsNotificationBadges();
  window.addEventListener("newsars:sessionchange", () => {
    window.refreshNewsArsNotificationBadges();
  });

  if (window.newsArsSession.isApiMode()) {
    let preferenceRequest = null;
    let appliedPreferenceUserId = null;
    const applySavedPreferences = async () => {
      await window.newsArsSession.whenReady();
      const user = window.newsArsSession.getUser();
      if (!user) {
        document.body.classList.remove("force-reduced-motion");
        appliedPreferenceUserId = null;
        return;
      }
      if (appliedPreferenceUserId === user.id) {
        return;
      }
      if (preferenceRequest) {
        try {
          await preferenceRequest;
        } catch (error) {
          return;
        }
        if (window.newsArsSession.getUser()?.id !== user.id) {
          return applySavedPreferences();
        }
        return;
      }
      preferenceRequest = window.newsArsSession.apiRequest("configuracion.php", {});
      try {
        const result = await preferenceRequest;
        if (window.newsArsSession.getUser()?.id !== user.id) {
          return;
        }
        const config = result.configuracion || result.datos?.configuracion;
        if (!config) {
          throw new Error("La respuesta de preferencias no tiene el formato esperado.");
        }
        document.body.classList.toggle("force-reduced-motion", Boolean(config.reducir_animaciones));
        appliedPreferenceUserId = user.id;
      } catch (error) {
        console.error("[NewsArs API] No se pudieron aplicar las preferencias guardadas.", error);
      } finally {
        preferenceRequest = null;
      }
    };
    window.newsArsSession.whenReady().then(applySavedPreferences).catch((error) => {
      console.error("[NewsArs API] No se pudieron cargar las preferencias de la cuenta.", error);
    });
    window.addEventListener("newsars:sessionchange", () => {
      applySavedPreferences().catch((error) => {
        console.error("[NewsArs API] No se pudieron aplicar las preferencias.", error);
      });
    });
  }

  let toastTimer;
  window.showNewsArsToast = function (message) {
    let toast = document.querySelector("#app-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "app-toast";
      toast.id = "app-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      toast.setAttribute("aria-atomic", "true");
      document.body.append(toast);
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3000);
  };
})();
