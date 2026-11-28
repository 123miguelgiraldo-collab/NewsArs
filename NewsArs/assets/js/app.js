"use strict";

const mockData = window.mockData;
const authPanels = {
  login: document.querySelector("#login-panel"),
  register: document.querySelector("#register-panel"),
};

const authSwitches = {
  login: document.querySelector("#login-switch"),
  register: document.querySelector("#register-switch"),
};

const privacyNote = document.querySelector(".privacy-note");
if (privacyNote && window.newsArsSession.isApiMode()) {
  privacyNote.textContent = "Modo PHP activo: tus datos se envían al servidor configurado.";
}

function showAuthMode(mode) {
  if (!Object.prototype.hasOwnProperty.call(authPanels, mode)) {
    return;
  }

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

function addFeedLink(status, message) {
  status.replaceChildren(document.createTextNode(`${message} `));
  const link = document.createElement("a");
  link.href = "pages/feed.html";
  link.textContent = "Abrir el muro";
  status.append(link);
}

document.querySelector("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;

  if (!validateForm(form)) {
    return;
  }

  const email = form.elements.email.value.trim();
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
      addFeedLink(form.querySelector(".form-status"), `Bienvenido, ${user.name}.`);
    } catch (error) {
      const status = form.querySelector(".form-status");
      status.textContent = error.message;
      status.classList.add("is-error");
    }
    return;
  }

  // TODO [BACKEND/BD]: Validar sesión y permisos reales en servidor y MariaDB.
  window.newsArsSession.record("Inicio de sesión", {
    email,
    resultado: "Validación simulada en el navegador",
  });
  window.newsArsSession.activate(mockData.currentUser);
  addFeedLink(
    form.querySelector(".form-status"),
    "Sesión de prueba iniciada. No se enviaron ni guardaron tus credenciales.",
  );
});

document.querySelector("#register-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;

  if (!validateForm(form)) {
    return;
  }

  const name = form.elements.name.value.trim();
  const email = form.elements.email.value.trim();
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
      addFeedLink(form.querySelector(".form-status"), `Cuenta creada. Bienvenido, ${user.name}.`);
    } catch (error) {
      const status = form.querySelector(".form-status");
      status.textContent = error.message;
      status.classList.add("is-error");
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
  addFeedLink(
    form.querySelector(".form-status"),
    "Cuenta de prueba creada y sesión iniciada en esta pestaña.",
  );
});

function formatFeatureDate(value) {
  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat("es", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function renderFeaturedPosts() {
  const articles = [
    document.querySelector("#publicacion-1"),
    document.querySelector("#publicacion-2"),
    document.querySelector("#publicacion-3"),
  ];

  mockData.featuredPosts.forEach((post, index) => {
    const article = articles[index];
    if (!article) return;

    article.querySelector("h3").textContent = post.title;
    article.querySelector(".post-content > p, .small-card-content > p").textContent = post.description;
    const category = article.querySelector(".category");
    category.textContent = post.category;
    category.className = `category ${index === 0 ? "category-purple" : index === 1 ? "category-orange" : "category-blue"}`;
    const time = article.querySelector("time");
    time.dateTime = post.date;
    time.textContent = formatFeatureDate(post.date);

    const art = article.querySelector(".feature-art, .small-card-art");
    if (index === 0) {
      art.className = "feature-art feature-art-cosmos";
    } else {
      art.className = `small-card-art ${index === 1 ? "small-art-orange" : "small-art-blue"}`;
    }
    art.setAttribute("aria-label", `Ilustración de muestra: ${post.title}`);

    const author = article.querySelector(".author");
    if (author) {
      const avatar = author.querySelector(".author-avatar");
      avatar.textContent = post.author.initials;
      author.replaceChildren(avatar, document.createTextNode(` ${post.author.name}`));
    }

    const reaction = article.querySelector(".reaction-button");
    reaction.setAttribute("aria-pressed", "false");
    reaction.setAttribute("aria-label", `Me gusta: ${post.title}`);
    reaction.querySelector(".heart-icon").textContent = "♡";
    reaction.querySelector(".reaction-count").textContent = String(post.reactions);
    reaction.addEventListener("click", () => {
      const isLiked = reaction.getAttribute("aria-pressed") === "true";
      post.reactions += isLiked ? -1 : 1;
      post.liked = !isLiked;
      reaction.setAttribute("aria-pressed", String(post.liked));
      reaction.querySelector(".heart-icon").textContent = post.liked ? "♥" : "♡";
      reaction.querySelector(".reaction-count").textContent = String(post.reactions);
      // TODO [BACKEND/BD]: Guardar la reacción a la publicación.
    });
  });
}

renderFeaturedPosts();

const requestedAuthMode = new URLSearchParams(window.location.search).get("auth");
if (requestedAuthMode === "login" || requestedAuthMode === "register") {
  showAuthMode(requestedAuthMode);
}
