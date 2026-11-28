"use strict";

(function () {
  const mockData = window.mockData;
  const list = document.querySelector("#notification-list");
  let activeFilter = "all";
  const iconByType = {
    reaction: "♡",
    comment: "↳",
    follower: "＋",
    system: "✳",
  };

  function make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function render() {
    list.replaceChildren();
    const notifications = mockData.notifications.filter((item) => activeFilter === "all" || item.type === activeFilter);
    if (!notifications.length) {
      list.append(make("p", "no-results", "No hay notificaciones en esta categoría."));
      return;
    }

    notifications.forEach((notification) => {
      const item = make("article", `notification-item${notification.read ? "" : " is-unread"}`);
      const icon = make("span", `notification-icon type-${notification.type}`, iconByType[notification.type] || "✳");
      icon.setAttribute("aria-hidden", "true");
      const copy = make("div", "notification-copy");
      copy.append(make("strong", "", notification.title));
      copy.append(make("span", "", notification.description));
      copy.append(make("time", "", notification.time));
      item.append(icon, copy);

      if (!notification.read) {
        const readButton = make("button", "social-icon-button notification-read-button", "✓");
        readButton.type = "button";
        readButton.setAttribute("aria-label", `Marcar como leída: ${notification.title}`);
        readButton.addEventListener("click", () => {
          notification.read = true;
          // TODO [BACKEND]: Actualizar el estado leído en el endpoint PHP / MariaDB.
          render();
          window.refreshNewsArsNotificationBadges();
          window.showNewsArsToast("Notificación marcada como leída.");
        });
        item.append(readButton);
      } else {
        const marker = make("span", "notification-unread-dot");
        marker.style.background = "rgba(235, 230, 255, 0.18)";
        marker.setAttribute("aria-label", "Leída");
        item.append(marker);
      }

      list.append(item);
    });
  }

  document.querySelectorAll("[data-notification-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.notificationFilter;
      document.querySelectorAll("[data-notification-filter]").forEach((filter) => {
        const active = filter === button;
        filter.classList.toggle("is-active", active);
        filter.setAttribute("aria-pressed", String(active));
      });
      render();
    });
  });

  document.querySelector("#mark-all-read").addEventListener("click", () => {
    const unreadItems = mockData.notifications.filter((item) => !item.read);
    unreadItems.forEach((item) => {
      item.read = true;
    });
    // TODO [BACKEND]: Marcar notificaciones como leídas mediante PHP / MariaDB.
    render();
    window.refreshNewsArsNotificationBadges();
    window.showNewsArsToast(unreadItems.length ? "Todas las notificaciones están leídas." : "No había notificaciones pendientes.");
  });

  render();
})();
