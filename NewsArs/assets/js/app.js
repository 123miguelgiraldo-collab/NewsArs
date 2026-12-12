"use strict";

const mockData = window.mockData;
const authPanels = {
  login: document.querySelector("#login-panel"),
  register: document.querySelector("#register-panel"),
};
const requestedAuthMode = new URLSearchParams(window.location.search).get("auth");
let activeAuthMode = requestedAuthMode === "register" ? "register" : "login";

const authSwitches = {
  login: document.querySelector("#login-switch"),
  register: document.querySelector("#register-switch"),
};

const privacyNote = document.querySelector(".privacy-note");
if (privacyNote && window.newsArsSession.isApiMode()) {
  privacyNote.textContent = "Tus credenciales se validan de forma segura en NewsArs.";
}

function showAuthMode(mode) {
  if (window.newsArsSession.isAuthenticated()) {
    return;
  }
  if (!Object.prototype.hasOwnProperty.call(authPanels, mode)) {
    return;
  }
  activeAuthMode = mode;

  Object.entries(authPanels).forEach(([panelMode, panel]) => {
    const isActive = panelMode === mode;
    panel.hidden = !isActive;
    authSwitches[panelMode].classList.toggle("is-active", isActive);
    authSwitches[panelMode].setAttribute("aria-pressed", String(isActive));
  });

  document.querySelectorAll(".form-status").forEach((status) => {
    status.textContent = "";
    status.classList.remove("is-error");
  });

  document.querySelector("#auth-heading").innerHTML =
    mode === "login"
      ? 'Qué bueno<br>tenerte <span>por aquí.</span>'
      : 'Tu lugar<br>está <span>aquí.</span>';
}

document.querySelectorAll("[data-auth-mode]").forEach((control) => {
  control.addEventListener("click", () => {
    if (window.newsArsSession.isAuthenticated()) {
      window.location.assign("pages/feed.html");
      return;
    }
    const mode = control.dataset.authMode;
    showAuthMode(mode);

    if (control.classList.contains("auth-switch-button")) {
      return;
    }

    document.querySelector("#acceso").scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "center",
    });

    const firstInput = authPanels[mode].querySelector("input");
    if (firstInput) {
      firstInput.focus({ preventScroll: true });
    }
  });
});

document.querySelectorAll("[data-password-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.passwordToggle);
    const shouldShow = input.type === "password";
    input.type = shouldShow ? "text" : "password";
    button.setAttribute("aria-pressed", String(shouldShow));
    button.setAttribute(
      "aria-label",
      shouldShow ? "Ocultar contraseña" : "Mostrar contraseña",
    );
  });
});

function setFieldError(input, message) {
  input.setAttribute("aria-invalid", "true");
  const status = input.form.querySelector(".form-status");
  status.textContent = message;
  status.classList.add("is-error");
  input.focus();
}

function clearFieldErrors(form) {
  form.querySelectorAll("[aria-invalid='true']").forEach((input) => {
    input.removeAttribute("aria-invalid");
  });

  const status = form.querySelector(".form-status");
  status.textContent = "";
  status.classList.remove("is-error");
}

function validateForm(form) {
  clearFieldErrors(form);

  const invalidInput = Array.from(form.elements).find(
    (element) => element.willValidate && !element.checkValidity(),
  );

  if (invalidInput) {
    setFieldError(invalidInput, invalidInput.validationMessage);
    return false;
  }

  if (form.id === "register-form") {
    const password = form.elements.password;
    const confirmation = form.elements.confirmPassword;

    if (password.value !== confirmation.value) {
      setFieldError(confirmation, "Las contraseñas no coinciden. Revísalas e inténtalo de nuevo.");
      return false;
    }
  }

  return true;
}

function redirectToFeed(form, message) {
  const status = form.querySelector(".form-status");
  status.textContent = `${message} Abriendo el muro…`;
  status.classList.remove("is-error");
  const submitButton = form.querySelector("button[type='submit']");
  submitButton.disabled = true;
  submitButton.setAttribute("aria-busy", "true");
  window.setTimeout(() => window.location.assign("pages/feed.html"), 100);
}

function showAuthError(form, error) {
  const status = form.querySelector(".form-status");
  status.textContent = error.message;
  status.classList.add("is-error");
  const submitButton = form.querySelector("button[type='submit']");
  submitButton.disabled = false;
  submitButton.removeAttribute("aria-busy");
}

document.querySelector("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;

  if (!validateForm(form)) {
    return;
  }

  const email = form.elements.email.value.trim();
  const submitButton = form.querySelector("button[type='submit']");
  submitButton.disabled = true;
  submitButton.setAttribute("aria-busy", "true");
  form.querySelector(".form-status").textContent = "Validando tu acceso…";
  if (window.newsArsSession.isApiMode()) {
    try {
      const user = await window.newsArsSession.login({
        email,
        password: form.elements.password.value,
      });
      window.newsArsSession.record("Inicio de sesión", {
        email,
        resultado: "Sesión PHP iniciada",
      });
      redirectToFeed(form, `Bienvenido, ${user.name}.`);
    } catch (error) {
      showAuthError(form, error);
    }
    return;
  }

  // TODO [BACKEND/BD]: Validar sesión y permisos reales en servidor y MariaDB.
  window.newsArsSession.record("Inicio de sesión", {
    email,
    resultado: "Validación simulada en el navegador",
  });
  window.newsArsSession.activate(mockData.currentUser);
  redirectToFeed(form, "Sesión de prueba iniciada.");
});

document.querySelector("#register-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;

  if (!validateForm(form)) {
    return;
  }

  const name = form.elements.name.value.trim();
  const email = form.elements.email.value.trim();
  const submitButton = form.querySelector("button[type='submit']");
  submitButton.disabled = true;
  submitButton.setAttribute("aria-busy", "true");
  form.querySelector(".form-status").textContent = "Creando tu cuenta…";
  if (window.newsArsSession.isApiMode()) {
    try {
      const user = await window.newsArsSession.register({
        name,
        email,
        password: form.elements.password.value,
      });
      window.newsArsSession.record("Registro", {
        name: user.name,
        email: user.email,
        handle: user.handle,
        resultado: "Cuenta registrada en MariaDB",
      });
      redirectToFeed(form, `Cuenta creada. Bienvenido, ${user.name}.`);
    } catch (error) {
      showAuthError(form, error);
    }
    return;
  }

  const handleBase = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.+|\.+$/g, "")
    .slice(0, 24) || "creador";
  const handle = handleBase.length >= 3 ? handleBase : `${handleBase}.na`;
  // TODO [BACKEND/BD]: Validar sesión y permisos reales en servidor y MariaDB.
  window.newsArsSession.record("Registro", {
    name,
    email,
    handle,
    resultado: "Cuenta simulada; no se guardó la contraseña",
  });
  window.newsArsSession.activate({
    name,
    handle,
    initials: name.split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase(),
    role: "Creador NewsArs",
  });
  redirectToFeed(form, "Cuenta de prueba creada.");
});

function formatFeatureDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat("es", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function renderFeaturedPosts(posts, useApi) {
  const articles = [
    document.querySelector("#publicacion-1"),
    document.querySelector("#publicacion-2"),
    document.querySelector("#publicacion-3"),
  ];
  const status = document.querySelector("#home-feed-status");
  const apiCategories = {
    noticia: { label: "NOTICIA", className: "category-blue" },
    arte: { label: "ARTE", className: "category-purple" },
    proyecto: { label: "PROYECTO", className: "category-orange" },
    devlog: { label: "DEVLOG", className: "category-purple" },
    texto: { label: "TEXTO", className: "category-blue" },
    historia: { label: "HISTORIA", className: "category-purple" },
    comic: { label: "MINI CÓMIC", className: "category-orange" },
  };

  articles.forEach((article) => {
    article.hidden = true;
  });
  if (!posts.length) {
    status.hidden = false;
    status.textContent = useApi
      ? "Todavía no hay publicaciones públicas en la comunidad."
      : "No hay publicaciones para mostrar.";
    return;
  }

  status.hidden = true;
  posts.slice(0, articles.length).forEach((post, index) => {
    const article = articles[index];
    if (!article) {
      return;
    }
    article.hidden = false;

    const title = useApi ? post.titulo : post.title;
    const description = useApi ? post.contenido : post.description;
    const authorData = useApi ? post.autor : post.author;
    const reactionCount = useApi ? Number(post.total_reacciones) || 0 : Number(post.reactions) || 0;
    article.querySelector("h3").textContent = title;
    article.querySelector(".post-content > p, .small-card-content > p").textContent = description;
    const category = article.querySelector(".category");
    if (useApi) {
      const categoryData = apiCategories[post.categoria] || { label: "PUBLICACIÓN", className: "category-blue" };
      category.textContent = categoryData.label;
      category.className = `category ${categoryData.className}`;
    } else {
      category.textContent = post.category;
      category.className = `category ${index === 0 ? "category-purple" : index === 1 ? "category-orange" : "category-blue"}`;
    }
    const time = article.querySelector("time");
    const date = useApi ? post.creado_en : post.date;
    time.dateTime = date || "";
    time.textContent = formatFeatureDate(date);

    const art = article.querySelector(".feature-art, .small-card-art");
    if (index === 0) {
      art.className = "feature-art feature-art-cosmos";
    } else {
      art.className = `small-card-art ${index === 1 ? "small-art-orange" : "small-art-blue"}`;
    }
    const imageUrl = useApi ? post.imagen_url : "";
    art.style.backgroundImage = imageUrl
      ? `linear-gradient(0deg, rgba(10, 8, 15, 0.18), rgba(10, 8, 15, 0.02)), url("${window.newsArsSession.assetUrl(imageUrl)}")`
      : "";
    art.setAttribute("aria-label", imageUrl ? `Imagen de ${title}` : `Composición visual de ${title}`);
    const pinLabel = article.querySelector(".art-label");
    if (pinLabel) {
      pinLabel.hidden = useApi ? !post.es_fijada : index !== 0;
    }

    const author = article.querySelector(".author");
    if (author && authorData) {
      const avatar = author.querySelector(".author-avatar");
      const authorName = useApi ? authorData.nombre_completo : authorData.name;
      const avatarUrl = useApi ? authorData.avatar_url : "";
      const username = useApi ? authorData.username : authorData.handle;
      const authorId = useApi ? authorData.id || post.id_usuario : authorData.id;
      avatar.textContent = authorName
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0] || "")
        .join("")
        .toUpperCase();
      if (avatarUrl) {
        const image = document.createElement("img");
        image.src = window.newsArsSession.assetUrl(avatarUrl);
        image.alt = "";
        avatar.replaceChildren(image);
      }
      const profileLink = document.createElement("a");
      profileLink.className = "featured-author-link";
      profileLink.href = window.newsArsSession.profileUrl({ id: authorId, handle: username });
      profileLink.setAttribute("aria-label", `Ver el perfil de ${authorName}`);
      profileLink.append(avatar, document.createTextNode(` ${authorName}`));
      author.replaceChildren(profileLink);
    }

    const reaction = article.querySelector(".reaction-button");
    const liked = useApi ? Boolean(post.mi_reaccion) : Boolean(post.liked);
    reaction.setAttribute("aria-pressed", String(liked));
    reaction.setAttribute("aria-label", `Me gusta: ${title}`);
    reaction.querySelector(".heart-icon").textContent = liked ? "♥" : "♡";
    reaction.querySelector(".reaction-count").textContent = String(reactionCount);
    reaction.onclick = async () => {
      if (useApi) {
        if (!window.newsArsSession.isAuthenticated()) {
          window.newsArsSession.requireLogin("Inicia sesión para reaccionar a una publicación.");
          return;
        }
        reaction.disabled = true;
        try {
          const result = await window.newsArsSession.apiRequest("interacciones.php", {
            method: "POST",
            csrf: true,
            body: { accion: "reaccion", id_publicacion: Number(post.id), tipo: "like" },
          });
          post.mi_reaccion = result.datos.mi_reaccion;
          post.total_reacciones = Number(result.datos.total_reacciones) || 0;
          const isLiked = Boolean(post.mi_reaccion);
          reaction.setAttribute("aria-pressed", String(isLiked));
          reaction.querySelector(".heart-icon").textContent = isLiked ? "♥" : "♡";
          reaction.querySelector(".reaction-count").textContent = String(post.total_reacciones);
          reaction.disabled = false;
        } catch (error) {
          reaction.disabled = false;
          window.showNewsArsToast(error.message);
        }
        return;
      }
      const isLiked = reaction.getAttribute("aria-pressed") === "true";
      post.liked = !isLiked;
      post.reactions += post.liked ? 1 : -1;
      reaction.setAttribute("aria-pressed", String(post.liked));
      reaction.querySelector(".heart-icon").textContent = post.liked ? "♥" : "♡";
      reaction.querySelector(".reaction-count").textContent = String(post.reactions);
    };
  });
}

async function loadFeaturedPosts() {
  if (!window.newsArsSession.isApiMode()) {
    renderFeaturedPosts(mockData.featuredPosts, false);
    return;
  }

  try {
    const result = await window.newsArsSession.apiRequest("publicaciones.php?limite=3", {});
    renderFeaturedPosts(result.publicaciones || [], true);
  } catch (error) {
    const status = document.querySelector("#home-feed-status");
    status.hidden = false;
    status.textContent = `No se pudieron cargar las publicaciones: ${error.message}`;
    console.error("[NewsArs API] No se pudieron cargar las publicaciones de portada.", error);
  }
}

function renderHomeSession() {
  const panel = document.querySelector("#active-session-panel");
  if (!panel) {
    return;
  }

  const user = window.newsArsSession.getUser();
  const isAuthenticated = window.newsArsSession.isApiMode() && Boolean(user);
  panel.hidden = !isAuthenticated;
  document.querySelector(".auth-switch").hidden = isAuthenticated;
  Object.values(authPanels).forEach((authPanel) => {
    authPanel.hidden = isAuthenticated || authPanel.id !== "login-panel";
  });
  if (isAuthenticated) {
    document.querySelector("#active-session-name").textContent = `${user.name} (@${user.handle})`;
    document.querySelector(".auth-intro").textContent = "Ya puedes continuar en tu espacio NewsArs.";
    document.querySelector("#auth-heading").textContent = "Qué bueno tenerte de vuelta.";
  } else {
    document.querySelector(".auth-intro").textContent = "Entra a tu cuenta o encuentra tu lugar en la comunidad.";
    showAuthMode(activeAuthMode);
  }
}

loadFeaturedPosts();
if (window.newsArsSession.isApiMode()) {
  window.newsArsSession.whenReady().then(renderHomeSession);
  window.addEventListener("newsars:sessionchange", renderHomeSession);
}

if (requestedAuthMode === "login" || requestedAuthMode === "register") {
  showAuthMode(requestedAuthMode);
}
