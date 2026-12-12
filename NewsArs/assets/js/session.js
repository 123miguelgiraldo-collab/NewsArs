"use strict";

(function () {
  // Change to "api" when the PHP endpoints are served over HTTP(S).
  const AUTH_MODE = "api";
  const requestedApiMode = AUTH_MODE === "api";
  const apiMode = requestedApiMode && /^https?:$/.test(window.location.protocol);
  if (requestedApiMode && !apiMode) {
    console.error("[NewsArs] El modo API necesita un servidor HTTP(S) con PHP.");
  }
  // The mock mode uses only this tab-scoped carrier; it never uses Web Storage or cookies.
  const SESSION_PREFIX = "newsars-session-v1:";
  const PRIVATE_PAGES = new Set([
    "messages",
    "notifications",
    "profile",
    "settings",
    "studio",
    "statistics",
  ]);
  const PRIVATE_NAV_ITEMS = new Set([
    "messages",
    "notifications",
    "profile",
    "settings",
    "studio",
    "statistics",
  ]);
  const PRIVATE_ACTIONS = [
    "#open-post-dialog",
    "#open-post-icon",
    ".reaction-button",
    ".feed-action:not(.feed-share-action)",
    ".inline-comment-form button",
    ".creator-follow",
    ".connection-follow",
    "[data-open-dialog]",
    ".profile-avatar",
    "#follow-button",
    "#message-button",
    "[data-connections-view]",
    "[data-connections-tab]",
    "#chat-form button[type='submit']",
    "#mark-all-read",
    ".notification-read-button",
    "button[data-accent]",
    "[data-settings-jump]",
  ].join(", ");
  const ORIGINAL_MOCK_USER = window.mockData?.currentUser
    ? { ...window.mockData.currentUser }
    : null;

  function readSession() {
    if (!window.name.startsWith(SESSION_PREFIX)) {
      return { authenticated: false, user: null, events: [] };
    }

    try {
      const saved = JSON.parse(window.name.slice(SESSION_PREFIX.length));
      if (saved && typeof saved.authenticated === "boolean" && Array.isArray(saved.events)) {
        const savedUser = saved.user && typeof saved.user === "object" ? saved.user : null;
        const authenticated = saved.authenticated && Boolean(savedUser);
        return {
          authenticated,
          user: authenticated ? normalizeUser(savedUser) : null,
          events: saved.events.slice(-40),
        };
      }
    } catch (error) {
      console.warn("[NewsArs] No se pudo leer el estado de prueba de esta pestaña.", error);
    }

    return { authenticated: false, user: null, events: [] };
  }

  let state = requestedApiMode
    ? { authenticated: false, user: null, events: [] }
    : readSession();
  let csrfToken = "";
  let serverSessionReady = Promise.resolve();
  let accessDialog;
  let inspector;
  let sessionError;
  let accessReason = "Esta sección forma parte del espacio para usuarios.";

  function saveSession() {
    if (requestedApiMode) {
      return;
    }
    window.name = `${SESSION_PREFIX}${JSON.stringify(state)}`;
  }

  function apiUrl(endpoint) {
    const configuredBase = window.NEWSARS_API_BASE;
    const base = typeof configuredBase === "string" && configuredBase.trim()
      ? configuredBase.trim().replace(/\/+$/, "")
      : document.body.dataset.page === "home" ? "api" : "../api";
    return `${base}/${endpoint}`;
  }

  async function requestApi(endpoint, options) {
    const requestOptions = {
      method: options.method || "GET",
      credentials: "same-origin",
      headers: { Accept: "application/json" },
    };
    if (options.body !== undefined) {
      if (typeof FormData !== "undefined" && options.body instanceof FormData) {
        requestOptions.body = options.body;
      } else {
        requestOptions.headers["Content-Type"] = "application/json";
        requestOptions.body = JSON.stringify(options.body);
      }
    }
    if (options.csrf && csrfToken) {
      requestOptions.headers["X-CSRF-Token"] = csrfToken;
    }

    const response = await fetch(apiUrl(endpoint), requestOptions);
    let result;
    try {
      result = await response.json();
    } catch (error) {
      throw new Error("El servidor devolvió una respuesta que no es JSON válido.");
    }
    if (!response.ok || !result || result.ok !== true) {
      throw new Error(result?.error || `La solicitud falló (${response.status}).`);
    }
    return result;
  }

  async function uploadImage(file, type, postId) {
    if (!(file instanceof File)) {
      throw new Error("Selecciona una imagen válida.");
    }
    const formData = new FormData();
    formData.set("tipo", type);
    formData.set("imagen", file);
    if (postId !== undefined && postId !== null) {
      formData.set("id_publicacion", String(postId));
    }
    return apiRequest("subir_imagen.php", {
      method: "POST",
      body: formData,
      csrf: true,
    });
  }

  function assetUrl(value) {
    const source = String(value || "").trim();
    if (!source) {
      return "";
    }
    if (/^(?:https?:|data:|blob:)/i.test(source) || source.startsWith("/")) {
      return source;
    }
    let path = source.replace(/^\.?\//, "");
    path = path.replace(/^assets\/img\/default-avatar\.png$/i, "assets/img/default-avatar.svg");
    path = path.replace(/^assets\/img\/default-banner\.png$/i, "assets/img/default-banner.svg");
    const prefix = document.body.dataset.page === "home" ? "" : "../";
    return `${prefix}${path}`;
  }

  function updateServerSession(result) {
    csrfToken = typeof result.csrfToken === "string" ? result.csrfToken : "";
    state.authenticated = Boolean(result.authenticated && result.user);
    state.user = state.authenticated ? normalizeUser(result.user) : null;
    if (sessionError) {
      sessionError.hidden = true;
      sessionError.textContent = "";
    }
    refresh();
  }

  function showSessionError(message) {
    if (!sessionError) {
      return;
    }
    sessionError.textContent = message;
    sessionError.hidden = false;
  }

  async function loadServerSession() {
    try {
      const result = await requestApi("sesion_estado.php", {});
      updateServerSession(result);
    } catch (error) {
      showSessionError(error.message);
      console.error("[NewsArs API] No se pudo consultar la sesión.", error);
    }
  }

  async function login(credentials) {
    if (!apiMode) {
      throw new Error("El modo de autenticación PHP no está activo.");
    }
    await serverSessionReady;
    const result = await requestApi("login.php", {
      method: "POST",
      body: credentials,
      csrf: true,
    });
    updateServerSession(result);
    return result.user;
  }

  async function register(credentials) {
    if (!apiMode) {
      throw new Error("El modo de autenticación PHP no está activo.");
    }
    await serverSessionReady;
    const result = await requestApi("registro.php", {
      method: "POST",
      body: credentials,
      csrf: true,
    });
    updateServerSession(result);
    return result.user;
  }

  function initialsFromName(name) {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] || "")
      .join("")
      .toUpperCase();
  }

  function normalizeUser(user) {
    const name = String(user.name || "").trim() || "Inés Rivera";
    const handle = String(user.handle || "ines.rivera").trim().replace(/^@/, "");
    const accentColors = { morado: "#a68aff", azul: "#7abfff", naranja: "#ffad76" };
    const color = /^#[0-9a-f]{6}$/i.test(String(user.color || ""))
      ? user.color
      : accentColors[user.color] || "#a68aff";
    const accent = { morado: "violet", azul: "blue", naranja: "orange" }[user.color]
      || (String(user.color || "").startsWith("#") ? "violet" : "violet");
    return {
      id: Number.isInteger(Number(user.id)) && Number(user.id) > 0 ? Number(user.id) : null,
      name,
      handle: /^[A-Za-z0-9._]{3,24}$/.test(handle) ? handle : "ines.rivera",
      initials: String(user.initials || initialsFromName(name)).slice(0, 3),
      role: String(user.role || "Creador NewsArs").trim(),
      color,
      accent,
      avatarUrl: String(user.avatarUrl || user.avatar_url || ""),
    };
  }

  function syncMockUser() {
    if (!window.mockData || !ORIGINAL_MOCK_USER) {
      return;
    }

    const user = state.authenticated && state.user
      ? state.user
      : ORIGINAL_MOCK_USER;
    Object.assign(window.mockData.currentUser, user);

    const ownProfile = window.mockData.profile?.profiles?.self;
    if (ownProfile) {
      ownProfile.name = user.name;
      ownProfile.handle = user.handle;
      ownProfile.initials = user.initials;
      if (state.authenticated && state.user) {
        ownProfile.role = user.role;
      }
    }
  }

  function record(type, details) {
    if (requestedApiMode) {
      return;
    }
    const entry = {
      type,
      time: new Intl.DateTimeFormat("es", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date()),
      details: details && typeof details === "object" ? details : { value: String(details || "") },
    };
    state.events.push(entry);
    state.events = state.events.slice(-40);
    saveSession();
    console.log(`[NewsArs · prueba frontend] ${type}`, entry.details);
    renderInspector();
  }

  function pageUrl(mode) {
    const prefix = document.body.dataset.page === "home" ? "" : "../";
    return mode === "register"
      ? `${prefix}index.html?auth=register#acceso`
      : `${prefix}index.html#acceso`;
  }

  function profileUrl(user) {
    const prefix = document.body.dataset.page === "home" ? "pages/" : "";
    const identifier = user?.handle || user?.username;
    const query = identifier
      ? `user=${encodeURIComponent(String(identifier).replace(/^@/, ""))}`
      : `id=${encodeURIComponent(String(user?.id || ""))}`;
    return `${prefix}perfil.html?${query}`;
  }

  function createAccessDialog() {
    accessDialog = document.createElement("dialog");
    accessDialog.className = "session-dialog";
    accessDialog.setAttribute("aria-labelledby", "session-dialog-title");
    accessDialog.innerHTML = `
      <div class="session-dialog-content">
        <button class="session-dialog-close" type="button" aria-label="Cerrar ventana">×</button>
        <p class="social-eyebrow">${requestedApiMode ? "NEWSARS · ACCESO" : "NEWSARS · ACCESO DE PRUEBA"}</p>
        <h2 id="session-dialog-title">Tu siguiente idea empieza al entrar.</h2>
        <p class="session-dialog-message"></p>
        <div class="session-dialog-actions">
          <a class="social-button social-button-primary session-login-link">Iniciar sesión</a>
          <a class="social-button session-register-link">Registrarse</a>
        </div>
        <p class="local-demo-note">${requestedApiMode
          ? "Tus credenciales se validan en el servidor configurado."
          : "La sesión de prueba solo existe en esta pestaña y no envía credenciales."}</p>
      </div>`;
    document.body.append(accessDialog);
    accessDialog.querySelector(".session-dialog-close").addEventListener("click", () => accessDialog.close());
    accessDialog.querySelectorAll(".session-dialog-actions a").forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        const destination = link.href;
        accessDialog.close();
        window.location.assign(destination);
      });
    });
    accessDialog.addEventListener("click", (event) => {
      if (event.target === accessDialog) {
        accessDialog.close();
      }
    });
  }

  function requireLogin(reason) {
    accessReason = reason || "Inicia sesión para continuar con esta acción.";
    accessDialog.querySelector(".session-dialog-message").textContent = accessReason;
    accessDialog.querySelector(".session-login-link").href = pageUrl("login");
    accessDialog.querySelector(".session-register-link").href = pageUrl("register");
    if (!accessDialog.open) {
      accessDialog.showModal();
    }
  }

  function renderInspector() {
    if (requestedApiMode || !inspector) {
      return;
    }

    const entries = inspector.querySelector(".session-inspector-list");
    entries.replaceChildren();
    if (!state.events.length) {
      const empty = document.createElement("li");
      empty.textContent = "Todavía no se han enviado formularios de prueba.";
      entries.append(empty);
    } else {
      state.events.slice(-8).reverse().forEach((entry) => {
        const item = document.createElement("li");
        const heading = document.createElement("strong");
        heading.textContent = `${entry.type} · ${entry.time}`;
        const value = document.createElement("code");
        value.textContent = JSON.stringify(entry.details);
        item.append(heading, value);
        entries.append(item);
      });
    }
    inspector.querySelector(".session-inspector-mode").textContent = state.authenticated
      ? `Modo Usuario · ${state.user.name} (@${state.user.handle})`
      : "Modo Invitado · sin iniciar sesión";
  }

  function createInspector() {
    if (requestedApiMode) {
      return;
    }
    inspector = document.createElement("details");
    inspector.className = "session-inspector";
    inspector.innerHTML = `
      <summary>Inspector de prueba · solo frontend</summary>
      <div class="session-inspector-content">
        <p class="session-inspector-mode"></p>
        <p>Datos temporales de esta pestaña; no se guardan en MariaDB.</p>
        <ul class="session-inspector-list"></ul>
        <button type="button" class="session-inspector-clear">Limpiar registros</button>
      </div>`;
    inspector.querySelector(".session-inspector-clear").addEventListener("click", () => {
      state.events = [];
      saveSession();
      renderInspector();
    });
    document.body.append(inspector);
  }

  function makeSessionLink(mode) {
    const link = document.createElement("a");
    link.className = "nav-link session-auth-link";
    link.dataset.sessionAuth = mode;
    link.href = pageUrl(mode);
    link.textContent = mode === "login" ? "Iniciar sesión" : "Registrarse";
    return link;
  }

  function makePageLink(page, label) {
    const link = document.createElement("a");
    const prefix = document.body.dataset.page === "home" ? "pages/" : "";
    link.className = "nav-link";
    link.dataset.nav = page;
    link.dataset.sessionPage = page;
    link.href = `${prefix}${page === "studio" ? "estudio" : "estadisticas"}.html`;
    link.textContent = label;
    return link;
  }

  function renderNavigation() {
    const nav = document.querySelector(".social-nav");
    const header = document.querySelector(".site-header");
    if (!nav || !header) {
      return;
    }

    nav.querySelectorAll("[data-session-auth]").forEach((link) => link.remove());
    nav.querySelectorAll("[data-session-page]").forEach((link) => link.remove());
    nav.append(
      makePageLink("studio", "Estudio"),
      makePageLink("statistics", "Estadísticas"),
    );
    nav.querySelectorAll("[data-nav]").forEach((link) => {
      link.hidden = !state.authenticated && PRIVATE_NAV_ITEMS.has(link.dataset.nav);
    });
    if (!state.authenticated) {
      nav.append(makeSessionLink("login"), makeSessionLink("register"));
    }

    header.querySelector(".session-tools")?.remove();
    const tools = document.createElement("div");
    tools.className = "session-tools";
    if (requestedApiMode) {
      if (state.authenticated && state.user) {
        const identity = document.createElement("span");
        identity.className = "session-user-status";
        identity.textContent = `${state.user.name} · @${state.user.handle}`;
        tools.append(identity);
      }
    } else {
      const userStatus = document.createElement("span");
      userStatus.className = "session-user-status";
      const mode = document.createElement("strong");
      mode.textContent = state.authenticated
        ? "Modo Usuario · Logueado"
        : "Modo Invitado · No logueado";
      const identity = document.createElement("small");
      identity.textContent = state.authenticated && state.user
        ? `${state.user.name} · @${state.user.handle}`
        : "Contenido público";
      userStatus.append(mode, identity);
      tools.append(userStatus);
    }

    if (!requestedApiMode) {
      const toggle = document.createElement("button");
      toggle.className = "session-mode-toggle";
      toggle.type = "button";
      toggle.textContent = state.authenticated ? "Probar como invitado" : "Probar como usuario";
      toggle.addEventListener("click", () => {
        if (state.authenticated) {
          logout();
        } else {
          activate(ORIGINAL_MOCK_USER || { name: "Inés Rivera", handle: "ines.rivera" });
        }
      });
      tools.append(toggle);
    }

    if (state.authenticated) {
      const logoutButton = document.createElement("button");
      logoutButton.className = "session-logout";
      logoutButton.type = "button";
      logoutButton.textContent = "Cerrar sesión";
      logoutButton.addEventListener("click", async () => {
        try {
          await logout();
        } catch (error) {
          showSessionError(error.message);
          console.error("[NewsArs API] No se pudo cerrar la sesión.", error);
        }
      });
      tools.append(logoutButton);
    }

    sessionError = document.createElement("p");
    sessionError.className = "session-api-error";
    sessionError.setAttribute("role", "alert");
    sessionError.hidden = true;
    tools.append(sessionError);

    const headerCta = header.querySelector(".header-cta");
    if (headerCta) {
      if (requestedApiMode && document.body.dataset.page === "home") {
        const label = headerCta.querySelector("span");
        if (state.authenticated) {
          headerCta.href = "pages/feed.html";
          headerCta.removeAttribute("data-auth-mode");
          if (label) label.textContent = "Ver publicaciones";
        } else {
          headerCta.href = "#acceso";
          headerCta.dataset.authMode = "login";
          if (label) label.textContent = "Iniciar sesión";
        }
      }
      header.insertBefore(tools, headerCta);
    } else {
      header.append(tools);
    }
  }

  function renderPageAccess() {
    const pageName = document.body.dataset.page;
    const main = document.querySelector("#main-content");
    const gateId = "session-access-required";
    let gate = document.getElementById(gateId);
    const profileQuery = new URLSearchParams(window.location.search);
    const publicApiProfile = requestedApiMode
      && pageName === "profile"
      && (profileQuery.has("id") || profileQuery.has("username") || profileQuery.has("user"));
    const requiresAuthentication = PRIVATE_PAGES.has(pageName) && !state.authenticated && !publicApiProfile;

    if (main) {
      main.hidden = requiresAuthentication;
    }
    if (requiresAuthentication && !gate) {
      gate = document.createElement("main");
      gate.id = gateId;
      gate.className = "social-shell session-gate";
      const eyebrow = document.createElement("p");
      eyebrow.className = "social-eyebrow";
      eyebrow.textContent = "UN ESPACIO PARA CREADORES";
      const title = document.createElement("h1");
      title.textContent = "Inicia sesión para continuar.";
      const description = document.createElement("p");
      description.textContent = "Como visitante puedes leer el muro y explorar. Mensajes, notificaciones, perfil y configuración requieren iniciar sesión.";
      const actions = document.createElement("div");
      actions.className = "session-gate-actions";
      const login = document.createElement("a");
      login.className = "social-button social-button-primary";
      login.href = pageUrl("login");
      login.textContent = "Iniciar sesión";
      const register = document.createElement("a");
      register.className = "social-button";
      register.href = pageUrl("register");
      register.textContent = "Crear cuenta";
      actions.append(login, register);
      gate.append(eyebrow, title, description, actions);
      const header = document.querySelector(".site-header");
      header.insertAdjacentElement("afterend", gate);
    } else if (!requiresAuthentication && gate) {
      gate.remove();
    }
  }

  function refresh() {
    syncMockUser();
    if (window.newsArsTheme) {
      const localAccent = window.newsArsTheme.getAccent();
      if (localAccent === "custom") {
        let hue = 270;
        try {
          hue = Number(localStorage.getItem("newsars-accent-hue")) || 270;
        } catch (error) {}
        window.newsArsTheme.applyCustomAccent(hue, false);
      } else {
        window.newsArsTheme.applyAccent(state.user?.accent || "violet", false);
      }
    }
    document.body.classList.toggle("session-guest", !state.authenticated);
    document.body.classList.toggle("session-user", state.authenticated);
    renderNavigation();
    renderPageAccess();
    renderInspector();
    window.dispatchEvent(new CustomEvent("newsars:sessionchange", {
      detail: { authenticated: state.authenticated, user: state.user ? { ...state.user } : null },
    }));
  }

  async function apiRequest(endpoint, options) {
    if (!apiMode) {
      throw new Error("El modo API no está activo.");
    }
    await serverSessionReady;
    return requestApi(endpoint, options || {});
  }

  function activate(user) {
    state.authenticated = true;
    state.user = normalizeUser(user);
    saveSession();
    refresh();
  }

  function updateUser(user) {
    if (!state.authenticated) {
      return;
    }
    state.user = normalizeUser({ ...state.user, ...user });
    saveSession();
    refresh();
  }

  async function logout() {
    if (apiMode) {
      await requestApi("logout.php", {
        method: "POST",
        body: {},
        csrf: true,
      });
      csrfToken = "";
    }
    state.authenticated = false;
    state.user = null;
    saveSession();
    refresh();
  }

  document.addEventListener("click", (event) => {
    if (state.authenticated || !(event.target instanceof Element)) {
      return;
    }

    const navLink = event.target.closest("a[data-nav]");
    if (navLink && PRIVATE_NAV_ITEMS.has(navLink.dataset.nav)) {
      event.preventDefault();
      requireLogin("Inicia sesión o regístrate para acceder a esta sección.");
      return;
    }

    if (event.target.closest(PRIVATE_ACTIONS)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      requireLogin("Esta acción está disponible para usuarios con sesión iniciada.");
    }
  }, true);

  // TODO [BACKEND/BD]: Validar sesión y permisos reales en servidor y MariaDB.
  document.addEventListener("submit", (event) => {
    if (state.authenticated) {
      return;
    }
    const form = event.target;
    if (form instanceof HTMLFormElement && (
      form.matches("#feed-post-form, #new-post-form, #edit-profile-form, #chat-form, #settings-form, .inline-comment-form")
    )) {
      event.preventDefault();
      event.stopImmediatePropagation();
      requireLogin("Inicia sesión para publicar, comentar, enviar mensajes o cambiar tus ajustes.");
    }
  }, true);

  createAccessDialog();
  createInspector();
  refresh();
  if (apiMode) {
    serverSessionReady = loadServerSession();
  }

  window.newsArsSession = {
    activate,
    apiRequest,
    assetUrl,
    profileUrl,
    isApiMode: () => apiMode,
    isAuthenticated: () => state.authenticated,
    getUser: () => state.user ? { ...state.user } : null,
    getEvents: () => state.events.map((entry) => ({
      ...entry,
      details: { ...entry.details },
    })),
    logout,
    whenReady: () => serverSessionReady,
    login,
    register,
    record,
    refresh,
    requireLogin,
    updateUser,
    uploadImage,
  };
})();
