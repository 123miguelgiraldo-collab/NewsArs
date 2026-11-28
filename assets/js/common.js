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
    const unreadCount = window.mockData.notifications.filter((item) => !item.read).length;
    document.querySelectorAll("[data-notification-count]").forEach((badge) => {
      badge.textContent = String(unreadCount);
      badge.hidden = unreadCount === 0;
    });
  };
  window.refreshNewsArsNotificationBadges();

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
