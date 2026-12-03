"use strict";

(function () {
  const mockData = window.mockData;
  const apiMode = window.newsArsSession.isApiMode();
  const list = document.querySelector("#notification-list");
  let notifications = apiMode ? [] : mockData.notifications;
  let apiDataLoaded = !apiMode;
  let unreadCount = null;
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
    if (apiMode && !apiDataLoaded) {
      list.append(make("p", "no-results", "Cargando notificaciones…"));
      return;
    }
    const visibleNotifications = notifications.filter((item) => activeFilter === "all" || item.type === activeFilter);
    if (!visibleNotifications.length) {
      list.append(make("p", "no-results", "No hay notificaciones en esta categoría."));
      return;
    }

    visibleNotifications.forEach((notification) => {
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
        readButton.addEventListener("click", async () => {
          if (apiMode) {
            try {
              await window.newsArsSession.apiRequest("notificaciones.php", {
                method: "POST",
                csrf: true,
                body: { id_notificacion: notification.id },
              });
              notification.read = true;
              unreadCount = Math.max(0, (unreadCount || 0) - 1);
            } catch (error) {
              window.showNewsArsToast(error.message);
              return;
            }
          } else {
            notification.read = true;
          }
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

  document.querySelector("#mark-all-read").addEventListener("click", async () => {
    const unreadItems = notifications.filter((item) => !item.read);
    if (apiMode && unreadItems.length) {
      try {
        await window.newsArsSession.apiRequest("notificaciones.php", {
          method: "POST",
          csrf: true,
          body: { todas: true },
        });
        unreadCount = 0;
      } catch (error) {
        window.showNewsArsToast(error.message);
        return;
      }
    }
    unreadItems.forEach((item) => {
      item.read = true;
    });
    render();
    window.refreshNewsArsNotificationBadges();
    window.showNewsArsToast(unreadItems.length ? "Todas las notificaciones están leídas." : "No había notificaciones pendientes.");
  });

  async function loadApiNotifications() {
    const result = await window.newsArsSession.apiRequest("notificaciones.php", {});
    const typeLabels = {
      reaction: "Reaccionó a tu publicación",
      comment: "Comentó en tu publicación",
      follower: "Empezó a seguirte",
      system: "Aviso de NewsArs",
    };
    notifications = (result.notificaciones || []).map((item) => ({
      id: item.id,
      type: item.type,
      title: item.origen
        ? `${item.origen.nombre_completo} ${typeLabels[item.type] || "interactuó contigo"}`
        : typeLabels[item.type] || "Notificación",
      description: item.mensaje,
      time: new Intl.DateTimeFormat("es", { dateStyle: "medium", timeStyle: "short" }).format(new Date(item.creado_en)),
      read: Boolean(item.leida),
    }));
    unreadCount = Number(result.no_leidas) || 0;
    apiDataLoaded = true;
    window.newsArsUnreadNotificationCount = unreadCount;
    render();
    window.refreshNewsArsNotificationBadges();
  }

  render();
  if (apiMode) {
    document.querySelector(".local-demo-note").textContent = "El estado de lectura se sincroniza con tu cuenta.";
    document.querySelector("#mark-all-read").disabled = true;
    loadApiNotifications()
      .then(() => {
        document.querySelector("#mark-all-read").disabled = false;
      })
      .catch((error) => {
        apiDataLoaded = true;
        document.querySelector("#mark-all-read").disabled = false;
        list.replaceChildren(make("p", "no-results", `No se pudieron cargar las notificaciones: ${error.message}`));
        console.error("[NewsArs API] No se pudieron cargar las notificaciones.", error);
      });
  }
})();
