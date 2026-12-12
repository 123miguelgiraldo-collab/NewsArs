"use strict";

window.mockData.profile = {
  activeProfile: "self",
  profiles: {
    self: {
      name: "Inés Rivera",
      handle: "ines.rivera",
      role: "Ilustradora 2D · Creadora de mundos",
      status: "creating",
      world: "Valparaíso · Terra",
      website: "https://newsars.example/ines",
      bio: "Dibujo lugares que todavía no existen. Colecciono cielos violetas, historias mínimas y mundos que se sienten como hogar.",
      joined: "En NewsArs desde abril de 2024",
      initials: "IR",
      avatarUrl: "",
      bannerUrl: "",
      bannerTheme: "violet",
      accent: "violet",
      metrics: { followers: 2480, following: 362, reactionsTotal: 1284 },
      posts: [
        {
          id: "post-aurora",
          title: "Donde nacen las auroras quietas",
          description: "Estudio de luz para el mapa de Lúmina. Quería que este lugar se sintiera como el primer minuto después de una tormenta.",
          category: "Arte / Ilustración",
          date: "2026-11-25",
          tags: ["#ArteDigital", "#Worldbuilding", "#Lúmina"],
          art: "planet",
          imageUrl: "",
          reactions: 86,
          liked: false,
          isPinned: true,
          comments: [
            { author: "Alma Solís", text: "La paleta se siente como respirar despacio. Qué bonito mundo." },
            { author: "Leo Tan", text: "Ese anillo de luz cuenta una historia por sí solo." },
          ],
        },
        {
          id: "post-ciudad",
          title: "Bitácora de una ciudad que flota",
          description: "Día 12: las casas ya encontraron su sitio entre las nubes. Próximo paso: inventar cómo suena el mercado al amanecer.",
          category: "Proyecto / Mundo",
          date: "2026-11-20",
          tags: ["#DevLog", "#ConceptArt", "#Ciudades"],
          art: "city",
          imageUrl: "",
          reactions: 53,
          liked: false,
          isPinned: false,
          comments: [
            { author: "Mara Vela", text: "¡Necesito conocer ese mercado! ¿Hay nubes de temporada?" },
          ],
        },
        {
          id: "post-pixel",
          title: "Pequeños portales, grandes viajes",
          description: "Una prueba de pixel art para el juego que llevo pensando en el tren. El portal todavía no sabe a dónde lleva.",
          category: "Arte / Ilustración",
          date: "2026-11-14",
          tags: ["#PixelArt", "#Proceso", "#Indie"],
          art: "pixel",
          imageUrl: "",
          reactions: 41,
          liked: false,
          isPinned: false,
              comments: [],
        },
      ],
      gallery: [
        { id: "work-lumina", title: "Lúmina: horizonte violeta", category: "Arte conceptual", description: "Estudio de atmósfera para una región donde las auroras aparecen incluso de día.", art: "planet" },
        { id: "work-bruma", title: "Mercado de la Bruma", category: "Diseño de mundo", description: "Un barrio que cambia de forma según las historias que cuentan sus habitantes.", art: "city" },
        { id: "work-orbit", title: "Jardín orbital", category: "Ilustración digital", description: "Un pequeño jardín suspendido entre dos lunas y un océano de nubes.", art: "orbit" },
        { id: "work-forest", title: "El bosque que escucha", category: "Boceto de entorno", description: "Concepto de un bosque bioluminiscente para una aventura narrativa.", art: "forest" },
        { id: "work-pixel", title: "Portal número siete", category: "Pixel art", description: "Sprites y escenarios de una exploración espacial en formato diminuto.", art: "pixel" },
      ],
      collections: [
        { id: "collection-sky", title: "Cielos imposibles", description: "Atmósferas, nubes y otros horizontes para mirar sin prisa.", count: 18, art: "collection-violet" },
        { id: "collection-color", title: "Paletas que cuentan", description: "Combinaciones de color con una historia escondida.", count: 12, art: "collection-coral" },
        { id: "collection-futures", title: "Futuros habitables", description: "Ideas para construir tecnología con un poco más de humanidad.", count: 9, art: "collection-blue" },
      ],
      skills: ["Krita", "Blender", "Pixel Art", "Color y luz", "Narrativa visual"],
      interests: ["Mundos fantásticos", "Ciencia cotidiana", "Cultura local", "Juegos narrativos"],
      badges: [
        { icon: "✧", label: "Primera órbita" },
        { icon: "✦", label: "Creadora destacada" },
        { icon: "◈", label: "Comunidad activa" },
      ],
      activity: [
        { text: "Publicó una nueva obra: «Donde nacen las auroras quietas».", date: "Hace 2 días" },
        { text: "Guardó una idea en «Cielos imposibles».", date: "Hace 4 días" },
        { text: "Se unió a la conversación #MundosEnProceso.", date: "Hace 1 semana" },
      ],
    },
    visitor: {
      name: "Nicolás Vega",
      handle: "n.vega.crea",
      role: "Artista 3D · Explorador de sistemas",
      status: "exploring",
      world: "Ciudad de México · Distrito Lunar",
      website: "https://newsars.example/nvega",
      bio: "Construyo pequeños futuros en 3D. Me interesan las arquitecturas imposibles, los objetos con memoria y las ideas que se comparten.",
      joined: "En NewsArs desde enero de 2025",
      initials: "NV",
      avatarUrl: "",
      bannerUrl: "",
      bannerTheme: "blue",
      accent: "blue",
      isFollowing: false,
      metrics: { followers: 936, following: 214, reactionsTotal: 710 },
      posts: [
        {
          id: "visitor-orbit",
          title: "Una estación para los que llegan tarde",
          description: "Modelo 3D de una estación orbital pensada para quienes no saben muy bien a dónde van, pero sí que quieren seguir viajando.",
          category: "Proyecto / Mundo",
          date: "2026-11-24",
          tags: ["#3D", "#Blender", "#CienciaFicción"],
          art: "orbit",
          imageUrl: "",
          reactions: 67,
          liked: false,
          isPinned: true,
          comments: [
            { author: "Inés Rivera", text: "La luz de la estación tiene una calma increíble." },
          ],
        },
        {
          id: "visitor-forest",
          title: "Materiales encontrados: bosque de cristal",
          description: "Prueba de materiales para un paisaje que refleja el sonido en lugar de la luz.",
          category: "Arte / Ilustración",
          date: "2026-11-17",
          tags: ["#MaterialStudy", "#3D", "#Proceso"],
          art: "forest",
          imageUrl: "",
          reactions: 32,
          liked: false,
          isPinned: false,
              comments: [],
        },
      ],
      gallery: [
        { id: "visitor-work-orbit", title: "Terminal de las dos lunas", category: "Modelo 3D", description: "Una terminal de transporte situada en el borde de un sistema binario.", art: "orbit" },
        { id: "visitor-work-city", title: "Distrito suspendido", category: "Arquitectura especulativa", description: "Un barrio modular que se desplaza para seguir la sombra de su planeta.", art: "city" },
        { id: "visitor-work-forest", title: "Cristal de memoria", category: "Materiales y entorno", description: "Estudio visual de una superficie que conserva los ecos del lugar.", art: "forest" },
      ],
      collections: [
        { id: "visitor-collection-shapes", title: "Formas en órbita", description: "Volúmenes, estructuras y referencias para nuevos espacios.", count: 15, art: "collection-blue" },
        { id: "visitor-collection-textures", title: "Texturas con historia", description: "Superficies imperfectas que parecen venir de otro tiempo.", count: 7, art: "collection-coral" },
      ],
      skills: ["Blender", "Modelado 3D", "Iluminación", "Diseño de sistemas"],
      interests: ["Arquitectura futura", "Exploración espacial", "Narrativa ambiental"],
      badges: [
        { icon: "✧", label: "Mundo compartido" },
        { icon: "◈", label: "Explorador constante" },
      ],
      activity: [
        { text: "Compartió un nuevo modelo de estación orbital.", date: "Hace 3 días" },
        { text: "Comentó en #ArquitecturaFutura.", date: "Hace 5 días" },
        { text: "Añadió una referencia a «Formas en órbita».", date: "Hace 1 semana" },
      ],
    },
  },
  connections: {
    followers: [
      { id: "alma-solis", name: "Alma Solís", handle: "alma.traza", role: "Ilustradora editorial", initials: "AS", color: "#db987d", followedByMe: true },
      { id: "leo-tan", name: "Leo Tan", handle: "leotanmakes", role: "Diseñador de juegos", initials: "LT", color: "#79b9ff", followedByMe: false },
      { id: "mara-vela", name: "Mara Vela", handle: "maravela", role: "Cronista de mundos", initials: "MV", color: "#a68aff", followedByMe: true },
      { id: "sam-nadir", name: "Sam Nadir", handle: "samnadir", role: "Artista de entornos", initials: "SN", color: "#84d9b3", followedByMe: false },
    ],
    following: [
      { id: "talia-moon", name: "Talia Moon", handle: "talia.moon", role: "Artista 3D", initials: "TM", color: "#b995e7", followedByMe: true },
      { id: "rio-nova", name: "Río Nova", handle: "rionova", role: "Ilustrador", initials: "RN", color: "#d98a77", followedByMe: true },
      { id: "elena-flux", name: "Elena Flux", handle: "elenaflux", role: "Desarrolladora creativa", initials: "EF", color: "#78b9b2", followedByMe: true },
    ],
  },
};
const mockUserData = window.mockData.profile;
const apiMode = window.newsArsSession.isApiMode();
let apiProfileId = null;
const signedInUser = window.newsArsSession.getUser();
if (signedInUser && mockUserData.profiles.self) {
  Object.assign(mockUserData.profiles.self, {
    name: signedInUser.name,
    handle: signedInUser.handle,
    initials: signedInUser.initials,
    role: signedInUser.role,
  });
}

const palette = {
  violet: { accent: "#b89cff", soft: "rgba(184, 156, 255, 0.13)", line: "rgba(184, 156, 255, 0.25)" },
  blue: { accent: "#8bc5ff", soft: "rgba(121, 185, 255, 0.13)", line: "rgba(121, 185, 255, 0.25)" },
  orange: { accent: "#ffb17e", soft: "rgba(255, 173, 118, 0.13)", line: "rgba(255, 173, 118, 0.25)" },
};

const statusLabels = {
  creating: "Creando",
  online: "En línea",
  exploring: "Explorando mundos",
};

const profileTabs = Array.from(document.querySelectorAll("[data-profile-tab]"));
const profilePanels = {
  wall: document.querySelector("#panel-wall"),
  gallery: document.querySelector("#panel-gallery"),
  collections: document.querySelector("#panel-collections"),
  about: document.querySelector("#panel-about"),
};
const objectUrls = new Set();
let activeConnectionsTab = "followers";
let pendingAvatarUrl = "";
let pendingBannerUrl = "";
let pendingPostImageUrl = "";
let toastTimeout;

function currentProfile() {
  return mockUserData.profiles[mockUserData.activeProfile];
}

function isOwnProfile() {
  return apiMode ? Boolean(currentProfile().isOwner) : mockUserData.activeProfile === "self";
}

function mapApiCategory(category) {
  return {
    noticia: "Noticia",
    arte: "Arte / Ilustración",
    proyecto: "Proyecto / Mundo",
    devlog: "DevLog",
    texto: "Texto libre / Opinión",
    historia: "Relato / Historia",
    comic: "Guion de mini cómic",
  }[category] || category;
}

function mapApiProfile(data, posts) {
  const accent = { morado: "violet", azul: "blue", naranja: "orange" };
  const statusText = String(data.estado_texto || "");
  const status = /explor/i.test(statusText) ? "exploring" : /en l[ií]nea/i.test(statusText) ? "online" : "creating";
  const profile = mockUserData.profiles.self;
  Object.assign(profile, {
    id: Number(data.id),
    name: data.nombre_completo,
    initials: initialsFromName(data.nombre_completo),
    handle: data.username,
    role: data.rol_creativo || "Creador NewsArs",
    status,
    world: data.ubicacion || "",
    website: data.sitio_web || "",
    bio: data.biografia || "",
    joined: data.creado_en ? `En NewsArs desde ${new Intl.DateTimeFormat("es", { month: "long", year: "numeric" }).format(new Date(data.creado_en))}` : "",
    avatarUrl: data.avatar_url || "",
    bannerUrl: data.banner_url || "",
    accent: accent[data.color_acento] || "violet",
    bannerTheme: accent[data.color_acento] || "violet",
    isFollowing: Boolean(data.seguido_por_viewer),
    isOwner: Boolean(data.es_propietario),
    isPrivate: Boolean(data.perfil_privado),
    isPrivacyLocked: Boolean(data.privacy_locked),
    showOnlineStatus: data.mostrar_estado_linea !== false,
    metrics: {
      followers: Number(data.seguidores) || 0,
      following: Number(data.seguidos) || 0,
      reactionsTotal: (posts || []).reduce((total, post) => total + (Number(post.reacciones) || 0), 0),
    },
    gallery: [],
    collections: [],
    skills: [],
    interests: [],
    badges: [],
    activity: [],
    posts: (posts || []).map((post) => ({
      id: String(post.id),
      apiId: Number(post.id),
      title: post.titulo,
      description: post.contenido,
      category: mapApiCategory(post.categoria),
      date: String(post.creado_en).slice(0, 10),
      tags: (post.etiquetas || []).map((tag) => `#${tag}`),
      art: "planet",
      imageUrl: post.imagen_url || "",
      reactions: Number(post.reacciones) || 0,
      commentCount: Number(post.total_comentarios) || 0,
      liked: Boolean(post.mi_reaccion),
      isPinned: Boolean(post.es_fijada),
      comments: (post.comentarios || []).map((comment) => ({
        author: comment.autor?.nombre_completo || comment.autor || "Creador",
        authorId: Number(comment.autor?.id) || null,
        authorHandle: comment.autor?.username || "",
        avatarUrl: comment.autor?.avatar_url || "",
        text: comment.contenido,
      })),
    })),
  });
  mockUserData.activeProfile = "self";
  return profile;
}

async function loadApiProfile() {
  document.querySelector("#main-content").setAttribute("aria-busy", "true");
  const params = new URLSearchParams(window.location.search);
  const requestParams = new URLSearchParams();
  if (params.has("user")) requestParams.set("user", params.get("user"));
  else if (params.has("username")) requestParams.set("username", params.get("username"));
  if (params.has("id")) requestParams.set("id", params.get("id"));
  const query = requestParams.toString();
  const result = await window.newsArsSession.apiRequest(`perfil.php${query ? `?${query}` : ""}`, {});
  const profile = mapApiProfile(result.perfil, result.publicaciones);
  apiProfileId = profile.id;
  renderProfile();
  document.querySelector("#main-content").removeAttribute("aria-busy");
  document.querySelector("#view-mode-toggle").hidden = true;
  document.querySelector("#new-post-form .local-only-note").textContent =
    "La publicación y la imagen se guardan en NewsArs.";
  document.querySelector("#connections-dialog .local-only-note").textContent =
    "Las conexiones se consultan desde las relaciones registradas en NewsArs.";
  if (!profile.isOwner) {
    document.querySelector("#message-button").dataset.userId = String(profile.id);
  }
}

function createElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

function createCommentItem(comment) {
  const item = createElement("li", "comment-item");
  const author = createElement("a", "profile-comment-author");
  if (comment.authorHandle || comment.authorId) {
    author.href = window.newsArsSession.profileUrl({ id: comment.authorId, handle: comment.authorHandle });
  } else {
    author.removeAttribute("href");
  }
  const avatar = createElement("span", "profile-comment-avatar", initialsFromName(comment.author));
  if (comment.avatarUrl) {
    const image = createElement("img");
    image.src = window.newsArsSession.assetUrl(comment.avatarUrl);
    image.alt = "";
    avatar.replaceChildren(image);
  }
  author.append(avatar, createElement("strong", "", comment.author));
  item.append(author, document.createTextNode(comment.text));
  return item;
}

function formatNumber(value) {
  return new Intl.NumberFormat("es").format(value);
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

function setAvatarContents(container, profile) {
  container.replaceChildren();
  if (profile.avatarUrl) {
    const image = createElement("img");
    image.src = window.newsArsSession.assetUrl(profile.avatarUrl);
    image.alt = "";
    container.append(image);
    return;
  }

  container.append(createElement("span", "avatar-initials", profile.initials || initialsFromName(profile.name)));
}

function setBannerBackground(container, profile) {
  container.classList.remove("banner-violet", "banner-blue", "banner-orange");
  const allowedTheme = ["violet", "blue", "orange"].includes(profile.bannerTheme)
    ? profile.bannerTheme
    : "violet";
  container.classList.add(`banner-${allowedTheme}`);
  container.style.backgroundImage = profile.bannerUrl
    ? `linear-gradient(0deg, rgba(14, 12, 20, 0.32), rgba(14, 12, 20, 0.04)), url("${window.newsArsSession.assetUrl(profile.bannerUrl)}")`
    : "";
}

function applyAccent(profile) {
  if (document.documentElement.dataset.accent === "custom") {
    return;
  }
  const colors = palette[profile.accent] || palette.violet;
  const lightTheme = document.documentElement.dataset.theme === "light";
  const accentKey = profile.accent === "blue" ? "blue" : profile.accent === "orange" ? "orange" : "violet";
  const accentOverride = lightTheme
    ? { violet: "#7048ba", blue: "#4c7fd9", orange: "#c56f3e" }[accentKey]
    : colors.accent;
  document.documentElement.style.setProperty("--profile-accent", accentOverride);
  document.documentElement.style.setProperty("--profile-accent-soft", colors.soft);
  document.documentElement.style.setProperty("--profile-accent-line", colors.line);
  document.documentElement.style.setProperty("--brand-primary", accentOverride);
  document.documentElement.style.setProperty("--accent-primary", accentOverride);
  document.documentElement.style.setProperty("--social-purple", accentOverride);
  document.documentElement.style.setProperty("--purple-bright", accentOverride);
}

function showToast(message) {
  const toast = document.querySelector("#profile-toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 3200);
}

function refreshStats(profile) {
  document.querySelector("#stat-followers").textContent = formatNumber(profile.metrics.followers);
  document.querySelector("#stat-following").textContent = formatNumber(profile.metrics.following);
  document.querySelector("#stat-posts").textContent = formatNumber(profile.posts.length);
  document.querySelector("#stat-reactions").textContent = formatNumber(profile.metrics.reactionsTotal);
  document.querySelector("[data-connections-view='followers']").setAttribute(
    "aria-label",
    `Ver ${formatNumber(profile.metrics.followers)} seguidores`,
  );
  document.querySelector("[data-connections-view='following']").setAttribute(
    "aria-label",
    `Ver ${formatNumber(profile.metrics.following)} personas seguidas`,
  );
}

function renderProfileHeader(profile) {
  const isOwner = isOwnProfile();
  const banner = document.querySelector("#profile-banner");
  setBannerBackground(banner, profile);
  banner.setAttribute("aria-label", `Banner creativo de ${profile.name}`);
  document.querySelector("#banner-coordinate").textContent = profile.world;
  document.querySelector("#banner-caption").textContent = profile.role;
  setAvatarContents(document.querySelector("#profile-avatar"), profile);

  const status = document.querySelector("#avatar-status");
  status.hidden = apiMode && profile.showOnlineStatus === false;
  status.classList.remove("status-creating", "status-online", "status-exploring");
  status.classList.add(`status-${profile.status}`);
  status.querySelector(".status-label").textContent = statusLabels[profile.status] || statusLabels.creating;
  document.querySelector("#profile-name").textContent = profile.name;
  document.querySelector("#profile-handle").textContent = `@${profile.handle}`;
  document.querySelector("#profile-bio").textContent = profile.bio;
  document.querySelector("#creator-badge").textContent = profile.role;
  document.querySelector("#profile-location").textContent = profile.world;
  document.querySelector("#profile-joined").textContent = profile.joined;

  const website = document.querySelector("#profile-link");
  website.hidden = !profile.website;
  if (profile.website) {
    website.href = profile.website;
    website.textContent = new URL(profile.website).hostname.replace(/^www\./, "");
  } else {
    website.removeAttribute("href");
    website.textContent = "";
  }

  document.querySelector("#edit-profile-button").hidden = !isOwner;
  document.querySelector("#new-post-button").hidden = !isOwner;
  document.querySelector("#banner-edit-button").hidden = !isOwner;
  document.querySelector("#profile-avatar").setAttribute(
    "aria-label",
    isOwner ? "Editar avatar del perfil" : `Avatar de ${profile.name}`,
  );
  document.querySelector("#profile-avatar").disabled = !isOwner;
  document.querySelector("#follow-button").hidden = isOwner;
  document.querySelector("#message-button").hidden = isOwner;
  document.querySelector("#message-button").textContent = "Enviar mensaje ↗";
  document.querySelector("#message-button").setAttribute("aria-label", `Enviar mensaje a ${profile.name}`);
  document.querySelector("#follow-button").textContent = profile.isFollowing ? "Siguiendo" : "Seguir";
  document.querySelector("#follow-button").setAttribute("aria-pressed", String(Boolean(profile.isFollowing)));
  document.querySelector("#profile-private-notice").hidden = !profile.isPrivacyLocked;
  document.querySelector(".profile-stats").hidden = profile.isPrivacyLocked;
  document.querySelector(".profile-tabs").hidden = profile.isPrivacyLocked;
  document.querySelector(".profile-content").hidden = profile.isPrivacyLocked;
  document.querySelector(".profile-details").hidden = profile.isPrivacyLocked;
  document.querySelector("#profile-bio").hidden = profile.isPrivacyLocked;
  document.querySelector("#creator-badge").hidden = profile.isPrivacyLocked;
  document.querySelector("#banner-coordinate").hidden = profile.isPrivacyLocked;
  document.querySelector("#banner-caption").hidden = profile.isPrivacyLocked;
  document.querySelector("#avatar-status").hidden = profile.isPrivacyLocked
    || (apiMode && profile.showOnlineStatus === false);
  document.querySelector("#view-mode-label").textContent = isOwner ? "Ver perfil visitante" : "Volver a mi perfil";
  applyAccent(profile);
  refreshStats(profile);
}

function createPostCard(post, profile) {
  const article = createElement("article", `profile-post${post.isPinned ? " is-pinned" : ""}`);
  article.dataset.postId = post.id;

  const art = createElement("div", `post-art art-${post.art || "planet"}`);
  art.setAttribute("role", "img");
  art.setAttribute("aria-label", post.imageUrl ? `Imagen de la publicación: ${post.title}` : `Ilustración de muestra: ${post.title}`);
  if (post.imageUrl) {
    art.classList.add("art-custom-image");
    art.style.backgroundImage = `linear-gradient(0deg, rgba(10, 8, 15, 0.2), rgba(10, 8, 15, 0.02)), url("${window.newsArsSession.assetUrl(post.imageUrl)}")`;
  }
  const categoryLabel = createElement("span", "post-art-label", post.category);
  art.append(categoryLabel);
  article.append(art);

  const copy = createElement("div", "post-copy");
  const topline = createElement("div", "post-topline");
  const category = createElement("span", "post-category", post.category);
  const time = createElement("time", "", formatDate(post.date));
  time.dateTime = post.date;
  topline.append(category);
  if (post.isPinned) {
    topline.append(createElement("span", "pinned-label", "✦ Fijada"));
  }
  topline.append(time);
  copy.append(topline);
  copy.append(createElement("h3", "", post.title));
  copy.append(createElement("p", "post-description", post.description));

  if (post.tags.length) {
    const tags = createElement("div", "post-tags");
    post.tags.forEach((tag) => tags.append(createElement("span", "post-tag", tag)));
    copy.append(tags);
  }

  const authorRow = createElement("div", "post-author-row");
  const miniAvatar = createElement("span", "post-mini-avatar", profile.initials || initialsFromName(profile.name));
  miniAvatar.setAttribute("aria-hidden", "true");
  const authorLink = createElement("a", "post-author-name", profile.name);
  authorLink.href = window.newsArsSession.profileUrl({ id: profile.id, handle: profile.handle });
  authorRow.append(miniAvatar, authorLink);
  const actions = createElement("div", "post-actions");
  const reaction = createElement("button", "post-action-button", `${post.liked ? "♥" : "♡"} ${formatNumber(post.reactions)}`);
  reaction.type = "button";
  reaction.setAttribute("aria-pressed", String(Boolean(post.liked)));
  reaction.setAttribute("aria-label", `${post.liked ? "Quitar reacción" : "Reaccionar a"}: ${post.title}`);
  reaction.addEventListener("click", async () => {
    if (apiMode) {
      try {
        const result = await window.newsArsSession.apiRequest("interacciones.php", {
          method: "POST",
          csrf: true,
          body: { accion: "reaccion", id_publicacion: post.apiId, tipo: "like" },
        });
        post.liked = Boolean(result.datos.mi_reaccion);
        post.reactions = Number(result.datos.total_reacciones) || 0;
        profile.metrics.reactionsTotal = profile.posts.reduce((total, item) => total + item.reactions, 0);
        refreshStats(profile);
        reaction.textContent = `${post.liked ? "♥" : "♡"} ${formatNumber(post.reactions)}`;
        reaction.setAttribute("aria-pressed", String(post.liked));
      } catch (error) {
        showToast(error.message);
      }
      return;
    }
    post.liked = !post.liked;
    post.reactions += post.liked ? 1 : -1;
    profile.metrics.reactionsTotal += post.liked ? 1 : -1;
    reaction.textContent = `${post.liked ? "♥" : "♡"} ${formatNumber(post.reactions)}`;
    reaction.setAttribute("aria-pressed", String(post.liked));
    reaction.setAttribute("aria-label", `${post.liked ? "Quitar reacción" : "Reaccionar a"}: ${post.title}`);
    refreshStats(profile);
  });
  actions.append(reaction);

  if (isOwnProfile()) {
    const pinButton = createElement("button", "post-action-button", post.isPinned ? "Desfijar" : "Fijar");
    pinButton.type = "button";
    pinButton.setAttribute("aria-pressed", String(Boolean(post.isPinned)));
    pinButton.setAttribute("aria-label", `${post.isPinned ? "Desfijar" : "Fijar"} publicación: ${post.title}`);
    pinButton.addEventListener("click", async () => {
      const shouldPin = !post.isPinned;
      if (apiMode) {
        try {
          await window.newsArsSession.apiRequest("publicaciones.php", {
            method: "POST",
            csrf: true,
            body: { accion: "fijar", id_publicacion: post.apiId, es_fijada: shouldPin },
          });
        } catch (error) {
          showToast(error.message);
          return;
        }
      }
      profile.posts.forEach((item) => {
        item.isPinned = shouldPin && item.id === post.id;
      });
      renderPosts(profile);
      showToast(shouldPin ? "Publicación fijada en la parte superior del muro." : "Publicación desfijada.");
    });
    actions.append(pinButton);
  }
  authorRow.append(actions);
  copy.append(authorRow);

  const details = createElement("details", "post-comments");
  const commentCount = Number.isFinite(Number(post.commentCount)) ? Number(post.commentCount) : post.comments.length;
  const summary = createElement("summary", "", `Comentarios (${commentCount})`);
  details.append(summary);
  const comments = createElement("ul", "comment-list");
  if (post.comments.length) {
    post.comments.forEach((comment) => {
      comments.append(createCommentItem(comment));
    });
  } else {
    details.append(createElement("p", "local-only-note", "Todavía no hay comentarios en esta publicación."));
  }
  details.append(comments);
  if (!apiMode || window.newsArsSession.isAuthenticated()) {
    const form = createElement("form", "profile-comment-form");
    const input = createElement("textarea", "profile-comment-input");
    input.rows = 2;
    input.maxLength = 500;
    input.required = true;
    input.placeholder = "Escribe un comentario…";
    input.setAttribute("aria-label", `Comentar en ${post.title}`);
    const submit = createElement("button", "profile-comment-submit", "Comentar");
    submit.type = "submit";
    form.append(input, submit);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) {
        input.focus();
        return;
      }

      submit.disabled = true;
      try {
        let comment;
        if (apiMode) {
          const result = await window.newsArsSession.apiRequest("interacciones.php", {
            method: "POST",
            csrf: true,
            body: { accion: "comentario", id_publicacion: post.apiId, contenido: text },
          });
          const saved = result.comentario || result.datos?.comentario;
          const viewer = window.newsArsSession.getUser();
          comment = {
            author: saved.autor?.nombre_completo || viewer?.name || "Creador",
            authorId: Number(saved.autor?.id || viewer?.id) || null,
            authorHandle: saved.autor?.username || viewer?.handle || "",
            avatarUrl: saved.autor?.avatar_url || "",
            text: saved.contenido,
          };
        } else {
          const viewer = window.newsArsSession.getUser();
          comment = {
            author: viewer?.name || currentProfile().name,
            authorId: Number(viewer?.id) || null,
            authorHandle: viewer?.handle || "",
            avatarUrl: viewer?.avatarUrl || "",
            text,
          };
        }

        post.comments.push(comment);
        post.commentCount = Math.max(Number(post.commentCount) || 0, post.comments.length - 1) + 1;
        comments.append(createCommentItem(comment));
        details.querySelector(".local-only-note")?.remove();
        summary.textContent = `Comentarios (${post.commentCount})`;
        details.open = true;
        input.value = "";
        showToast("Comentario publicado.");
      } catch (error) {
        showToast(error.message);
      } finally {
        submit.disabled = false;
      }
    });
    details.append(form);
  } else {
    const loginLink = createElement("a", "profile-comment-login", "Inicia sesión para comentar");
    loginLink.href = "../index.html#acceso";
    details.append(loginLink);
  }
  copy.append(details);
  article.append(copy);
  return article;
}

function formatDate(value) {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("es", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function renderPosts(profile) {
  const list = document.querySelector("#post-list");
  list.replaceChildren();
  if (!profile.posts.length) {
    list.append(createElement("p", "empty-state", "Todavía no hay publicaciones. Este muro está listo para tu primera idea."));
    return;
  }
  const posts = [...profile.posts].sort((first, second) => Number(second.isPinned) - Number(first.isPinned));
  posts.forEach((post) => list.append(createPostCard(post, profile)));
  refreshStats(profile);
}

function renderGallery(profile) {
  const grid = document.querySelector("#gallery-grid");
  grid.replaceChildren();
  if (!profile.gallery.length) {
    grid.append(createElement("p", "empty-state", "Este portafolio todavía está creciendo."));
    return;
  }

  profile.gallery.forEach((work) => {
    const card = createElement("button", "artwork-card");
    card.type = "button";
    card.setAttribute("aria-label", `Ampliar obra: ${work.title}`);
    const visual = createElement("div", `artwork-visual art-${work.art || "planet"}`);
    visual.setAttribute("aria-hidden", "true");
    const copy = createElement("div", "artwork-copy");
    copy.append(createElement("span", "", work.category));
    copy.append(createElement("h3", "", work.title));
    card.append(visual, copy);
    card.addEventListener("click", () => openArtwork(work));
    grid.append(card);
  });
}

function renderCollections(profile) {
  const grid = document.querySelector("#collections-grid");
  grid.replaceChildren();
  if (!profile.collections.length) {
    grid.append(createElement("p", "empty-state", "Todavía no hay colecciones guardadas."));
    return;
  }
  profile.collections.forEach((collection) => {
    const card = createElement("article", "collection-card");
    const art = createElement("div", `collection-art ${collection.art || "collection-violet"}`);
    art.setAttribute("aria-hidden", "true");
    art.append(createElement("span", "collection-count", `${formatNumber(collection.count)} piezas`));
    const copy = createElement("div", "collection-copy");
    copy.append(createElement("h3", "", collection.title));
    copy.append(createElement("p", "", collection.description));
    card.append(art, copy);
    grid.append(card);
  });
}

function renderList(container, values, className) {
  container.replaceChildren();
  values.forEach((value) => {
    container.append(createElement("span", className, value));
  });
}

function renderAbout(profile) {
  renderList(document.querySelector("#skills-list"), profile.skills, "skill-chip");
  renderList(document.querySelector("#interests-list"), profile.interests, "interest-chip");

  const badges = document.querySelector("#badges-list");
  badges.replaceChildren();
  profile.badges.forEach((badge) => {
    const chip = createElement("span", "badge-chip");
    chip.append(createElement("span", "", badge.icon));
    chip.append(document.createTextNode(badge.label));
    badges.append(chip);
  });

  const activity = document.querySelector("#activity-list");
  activity.replaceChildren();
  profile.activity.forEach((item) => {
    const row = createElement("li", "activity-item");
    row.append(createElement("span", "", item.text));
    row.append(createElement("time", "", item.date));
    activity.append(row);
  });
}

function renderProfile() {
  const profile = currentProfile();
  renderProfileHeader(profile);
  if (!profile.isPrivacyLocked) {
    renderPosts(profile);
    renderGallery(profile);
    renderCollections(profile);
    renderAbout(profile);
  }
}

function setActiveTab(tabName, moveFocus) {
  if (!Object.prototype.hasOwnProperty.call(profilePanels, tabName)) {
    return;
  }
  profileTabs.forEach((tab) => {
    const active = tab.dataset.profileTab === tabName;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  Object.entries(profilePanels).forEach(([name, panel]) => {
    const active = name === tabName;
    panel.hidden = !active;
    panel.classList.toggle("is-visible", active);
  });
  if (moveFocus) {
    document.querySelector(`[data-profile-tab="${tabName}"]`).focus();
  }
}

profileTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => setActiveTab(tab.dataset.profileTab, false));
  tab.addEventListener("keydown", (event) => {
    let nextIndex = index;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % profileTabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + profileTabs.length) % profileTabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = profileTabs.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    const nextTab = profileTabs[nextIndex];
    setActiveTab(nextTab.dataset.profileTab, true);
  });
});

function openDialog(dialogId) {
  const dialog = document.getElementById(dialogId);
  if (!dialog || dialog.open) {
    return;
  }
  if (dialogId === "edit-profile-dialog") {
    prepareEditDialog();
  }
  if (dialogId === "new-post-dialog") {
    document.querySelector("#new-post-form").reset();
    document.querySelector("#new-post-status").textContent = "";
    document.querySelector("#post-image-preview-wrap").hidden = true;
    pendingPostImageUrl = "";
  }
  dialog.showModal();
}

document.querySelectorAll("[data-open-dialog]").forEach((button) => {
  button.addEventListener("click", () => {
    if (!isOwnProfile() && button.dataset.openDialog !== "artwork-dialog") {
      return;
    }
    openDialog(button.dataset.openDialog);
  });
});

document.querySelectorAll("[data-close-dialog]").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
});

function createObjectUrl(file) {
  const url = URL.createObjectURL(file);
  objectUrls.add(url);
  return url;
}

function releaseObjectUrl(url) {
  if (url && objectUrls.has(url)) {
    URL.revokeObjectURL(url);
    objectUrls.delete(url);
  }
}

function updateEditPreviews(profile) {
  const avatarPreview = document.querySelector("#edit-avatar-preview");
  setAvatarContents(avatarPreview, profile);
  const bannerPreview = document.querySelector("#edit-banner-preview");
  setBannerBackground(bannerPreview, profile);
}

function prepareEditDialog() {
  const profile = currentProfile();
  const form = document.querySelector("#edit-profile-form");
  form.reset();
  form.elements.name.value = profile.name;
  form.elements.handle.value = profile.handle;
  form.elements.role.value = profile.role;
  form.elements.status.value = profile.status;
  form.elements.world.value = profile.world;
  form.elements.website.value = profile.website;
  form.elements.bio.value = profile.bio;
  form.elements.accent.value = profile.accent;
  document.querySelector("#bio-character-count").textContent = String(profile.bio.length);
  document.querySelector("#edit-profile-status").textContent = "";
  pendingAvatarUrl = "";
  pendingBannerUrl = "";
  updateEditPreviews(profile);
}

function updateBioCount() {
  const bio = document.querySelector("#edit-bio");
  document.querySelector("#bio-character-count").textContent = String(bio.value.length);
}

document.querySelector("#edit-bio").addEventListener("input", updateBioCount);

document.querySelector("#edit-avatar-file").addEventListener("change", (event) => {
  const file = event.currentTarget.files[0];
  if (!file) {
    return;
  }
  releaseObjectUrl(pendingAvatarUrl);
  pendingAvatarUrl = createObjectUrl(file);
  const previewProfile = { ...currentProfile(), avatarUrl: pendingAvatarUrl };
  setAvatarContents(document.querySelector("#edit-avatar-preview"), previewProfile);
});

document.querySelector("#edit-banner-file").addEventListener("change", (event) => {
  const file = event.currentTarget.files[0];
  if (!file) {
    return;
  }
  releaseObjectUrl(pendingBannerUrl);
  pendingBannerUrl = createObjectUrl(file);
  const previewProfile = { ...currentProfile(), bannerUrl: pendingBannerUrl };
  setBannerBackground(document.querySelector("#edit-banner-preview"), previewProfile);
});

function setValidationMessage(form, message) {
  const status = form.querySelector(".dialog-status");
  status.textContent = message;
  status.classList.add("is-error");
}

function clearValidationMessage(form) {
  const status = form.querySelector(".dialog-status");
  status.textContent = "";
  status.classList.remove("is-error");
  form.querySelectorAll("[aria-invalid='true']").forEach((field) => field.removeAttribute("aria-invalid"));
}

document.querySelector("#edit-profile-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  clearValidationMessage(form);
  if (!form.reportValidity()) {
    return;
  }
  const handle = form.elements.handle.value.trim().replace(/^@/, "");
  if (!/^[A-Za-z0-9._]{3,24}$/.test(handle)) {
    form.elements.handle.setAttribute("aria-invalid", "true");
    setValidationMessage(form, "El usuario debe tener entre 3 y 24 caracteres: letras, números, puntos o guiones bajos.");
    form.elements.handle.focus();
    return;
  }

  const profile = currentProfile();
  const avatarFile = form.elements.avatar.files[0] || null;
  const bannerFile = form.elements.banner.files[0] || null;
  let uploadedAvatarUrl = "";
  let uploadedBannerUrl = "";
  const uploadFailures = [];
  if (apiMode) {
    const accentToApi = { violet: "morado", blue: "azul", orange: "naranja" };
    const statusToApi = { creating: "Creando", online: "En línea", exploring: "Explorando mundos" };
    try {
      const result = await window.newsArsSession.apiRequest("perfil.php", {
        method: "POST",
        csrf: true,
        body: {
          nombre_completo: form.elements.name.value.trim(),
          username: handle,
          rol_creativo: form.elements.role.value.trim(),
          estado_texto: statusToApi[form.elements.status.value] || "Creando",
          ubicacion: form.elements.world.value.trim(),
          sitio_web: form.elements.website.value.trim(),
          biografia: form.elements.bio.value.trim(),
          color_acento: accentToApi[form.elements.accent.value] || "morado",
        },
      });
      if (result.user) {
        window.newsArsSession.updateUser({
          name: result.user.name,
          handle: result.user.handle,
          initials: initialsFromName(result.user.name),
          role: result.user.role,
          color: result.user.color,
        });
      }
      if (avatarFile) {
        try {
          uploadedAvatarUrl = (await window.newsArsSession.uploadImage(avatarFile, "avatar")).url;
        } catch (error) {
          uploadFailures.push(`avatar: ${error.message}`);
        }
      }
      if (bannerFile) {
        try {
          uploadedBannerUrl = (await window.newsArsSession.uploadImage(bannerFile, "banner")).url;
        } catch (error) {
          uploadFailures.push(`banner: ${error.message}`);
        }
      }
    } catch (error) {
      setValidationMessage(form, error.message);
      return;
    }
  }
  const previousAvatarUrl = profile.avatarUrl;
  const previousBannerUrl = profile.bannerUrl;
  const avatarChanged = Boolean(pendingAvatarUrl);
  const bannerChanged = Boolean(pendingBannerUrl);
  profile.name = form.elements.name.value.trim();
  profile.handle = handle;
  profile.role = form.elements.role.value.trim();
  profile.status = form.elements.status.value;
  profile.world = form.elements.world.value.trim();
  profile.website = form.elements.website.value.trim();
  profile.bio = form.elements.bio.value.trim();
  profile.accent = form.elements.accent.value;
  if (uploadedAvatarUrl) {
    profile.avatarUrl = uploadedAvatarUrl;
  }
  if (uploadedBannerUrl) {
    profile.bannerUrl = uploadedBannerUrl;
  }
  if (pendingAvatarUrl && !apiMode) {
    profile.avatarUrl = pendingAvatarUrl;
    pendingAvatarUrl = "";
    releaseObjectUrl(previousAvatarUrl);
  }
  if (pendingBannerUrl && !apiMode) {
    profile.bannerUrl = pendingBannerUrl;
    pendingBannerUrl = "";
    releaseObjectUrl(previousBannerUrl);
  }

  window.newsArsSession.record("Edición de perfil", {
    name: profile.name,
    handle: profile.handle,
    role: profile.role,
    world: profile.world,
    bio: profile.bio,
    website: profile.website,
    avatarSelected: avatarChanged,
    bannerSelected: bannerChanged,
  });
  window.newsArsSession.updateUser({
    name: profile.name,
    handle: profile.handle,
    initials: initialsFromName(profile.name),
    role: profile.role,
  });
  renderProfile();
  document.querySelector("#edit-profile-dialog").close();
  showToast(apiMode
    ? (uploadFailures.length
      ? `Perfil guardado, pero no se pudo subir ${uploadFailures.join("; ")}.`
      : "Perfil guardado.")
    : "Perfil actualizado en esta sesión de prueba; los cambios no se guardaron.");
});

document.querySelector("#edit-profile-dialog").addEventListener("close", () => {
  releaseObjectUrl(pendingAvatarUrl);
  releaseObjectUrl(pendingBannerUrl);
  pendingAvatarUrl = "";
  pendingBannerUrl = "";
});

function updatePostImagePreview(file) {
  releaseObjectUrl(pendingPostImageUrl);
  pendingPostImageUrl = file ? createObjectUrl(file) : "";
  const wrap = document.querySelector("#post-image-preview-wrap");
  const image = document.querySelector("#post-image-preview");
  if (pendingPostImageUrl) {
    image.src = pendingPostImageUrl;
    wrap.hidden = false;
  } else {
    image.removeAttribute("src");
    wrap.hidden = true;
  }
}

document.querySelector("#post-image").addEventListener("change", (event) => {
  updatePostImagePreview(event.currentTarget.files[0] || null);
});

document.querySelector("#new-post-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  clearValidationMessage(form);
  if (!form.reportValidity()) {
    return;
  }

  const tags = form.elements.tags.value
    .split(/[,\s]+/)
    .map((tag) => tag.trim())
    .filter(Boolean)
    .map((tag) => (tag.startsWith("#") ? tag : `#${tag}`));
  const profile = currentProfile();
  const imageSelected = Boolean(pendingPostImageUrl);
  const imageFile = form.elements.image.files[0] || null;
  let imageUploadFailed = false;
  if (apiMode) {
    const categoryToApi = {
      "Arte / Ilustración": "arte",
      Noticia: "noticia",
      "Proyecto / Mundo": "proyecto",
      "DevLog / Proceso": "devlog",
      "Texto libre / Opinión": "texto",
      "Relato / Historia": "historia",
      "Guion de mini cómic": "comic",
    };
    try {
      const result = await window.newsArsSession.apiRequest("publicaciones.php", {
        method: "POST",
        csrf: true,
        body: {
          accion: "crear",
          titulo: form.elements.title.value.trim(),
          contenido: form.elements.description.value.trim(),
          categoria: categoryToApi[form.elements.category.value] || form.elements.category.value,
          etiquetas: tags,
        },
      });
      const created = result.publicacion;
      const newPost = {
        id: String(created.id),
        apiId: Number(created.id),
        title: created.titulo,
        description: created.contenido,
        category: mapApiCategory(created.categoria),
        date: String(created.creado_en).slice(0, 10),
        tags: (created.etiquetas || []).map((tag) => `#${tag}`),
        art: "planet",
        imageUrl: "",
        reactions: 0,
        liked: false,
        isPinned: false,
        comments: [],
      };
      profile.posts.unshift(newPost);
      if (imageFile) {
        try {
          const upload = await window.newsArsSession.uploadImage(imageFile, "publicacion", created.id);
          newPost.imageUrl = upload.url;
        } catch (error) {
          imageUploadFailed = true;
          console.error("[NewsArs API] No se pudo subir la imagen de la publicación.", error);
        }
      }
      releaseObjectUrl(pendingPostImageUrl);
    } catch (error) {
      setValidationMessage(form, error.message);
      return;
    }
  } else {
  profile.posts.unshift({
    id: `post-${Date.now()}`,
    title: form.elements.title.value.trim(),
    description: form.elements.description.value.trim(),
    category: form.elements.category.value,
    date: new Date().toISOString().slice(0, 10),
    tags,
    art: pendingPostImageUrl ? "custom-image" : "planet",
    imageUrl: pendingPostImageUrl,
    reactions: 0,
    liked: false,
    isPinned: false,
    comments: [],
  });
  }
  window.newsArsSession.record("Nueva publicación desde perfil", {
    title: form.elements.title.value.trim(),
    description: form.elements.description.value.trim(),
    category: form.elements.category.value,
    tags,
    imageSelected: Boolean(pendingPostImageUrl),
  });
  pendingPostImageUrl = "";

  renderPosts(profile);
  setActiveTab("wall", false);
  document.querySelector("#new-post-dialog").close();
  form.reset();
  document.querySelector("#post-image-preview-wrap").hidden = true;
  showToast(apiMode
    ? (imageUploadFailed
      ? "Publicación guardada, pero no se pudo subir la imagen."
      : "Publicación guardada.")
    : "Publicación añadida temporalmente a tu muro.");
});

document.querySelector("#new-post-dialog").addEventListener("close", () => {
  releaseObjectUrl(pendingPostImageUrl);
  pendingPostImageUrl = "";
  document.querySelector("#post-image-preview").removeAttribute("src");
  document.querySelector("#post-image-preview-wrap").hidden = true;
});

document.querySelector("#view-mode-toggle").addEventListener("click", () => {
  mockUserData.activeProfile = isOwnProfile() ? "visitor" : "self";
  renderProfile();
  showToast(isOwnProfile() ? "Ahora estás viendo tu perfil." : "Vista de perfil visitante activada.");
});

document.querySelector("#follow-button").addEventListener("click", async () => {
  if (apiMode) {
    const profile = currentProfile();
    const button = document.querySelector("#follow-button");
    button.disabled = true;
    try {
      const result = await window.newsArsSession.apiRequest("interacciones.php", {
        method: "POST",
        csrf: true,
        body: {
          accion: "seguir",
          id_usuario: profile.id,
          seguir: !profile.isFollowing,
        },
      });
      profile.isFollowing = Boolean(result.datos.siguiendo);
      profile.metrics.followers = Number(result.datos.seguidores) || 0;
      if (profile.isPrivate) {
        await loadApiProfile();
        return;
      }
      renderProfileHeader(profile);
      showToast(result.mensaje);
    } catch (error) {
      showToast(error.message);
    } finally {
      button.disabled = false;
    }
    return;
  }
  const profile = currentProfile();
  profile.isFollowing = !profile.isFollowing;
  profile.metrics.followers += profile.isFollowing ? 1 : -1;
  renderProfileHeader(profile);
  showToast(profile.isFollowing ? `Ahora sigues a ${profile.name}.` : `Dejaste de seguir a ${profile.name}.`);
});

document.querySelector("#message-button").addEventListener("click", () => {
  if (apiMode) {
    const recipientId = Number(document.querySelector("#message-button").dataset.userId || apiProfileId);
    if (recipientId > 0) {
      window.location.href = `mensajes.html?user=${encodeURIComponent(recipientId)}`;
    }
    return;
  }
  const creator = window.mockData.creators.find((item) => item.handle === currentProfile().handle);
  const conversation = creator && window.mockData.conversations.find((item) => item.userId === creator.id);
  if (!conversation) {
    showToast("No hay una conversación de prueba disponible para este perfil.");
    return;
  }
  window.location.href = `mensajes.html?conversation=${encodeURIComponent(conversation.id)}`;
});

function openArtwork(work) {
  const dialog = document.querySelector("#artwork-dialog");
  const visual = document.querySelector("#artwork-large");
  visual.className = `artwork-large art-${work.art || "planet"}`;
  visual.setAttribute("aria-label", `Vista ampliada: ${work.title}`);
  document.querySelector("#artwork-dialog-title").textContent = work.title;
  document.querySelector("#artwork-dialog-category").textContent = work.category;
  document.querySelector("#artwork-dialog-description").textContent = work.description;
  if (!dialog.open) {
    dialog.showModal();
  }
}

async function renderConnections() {
  const list = document.querySelector("#connection-list");
  const title = document.querySelector("#connections-title");
  list.replaceChildren();
  title.textContent = activeConnectionsTab === "followers" ? "Seguidores" : "Siguiendo";
  if (apiMode) {
    list.append(createElement("li", "empty-state", "Cargando conexiones…"));
    try {
      const result = await window.newsArsSession.apiRequest(
        `perfil.php?id=${encodeURIComponent(apiProfileId)}&conexiones=${activeConnectionsTab}`,
        {},
      );
      const users = result.conexiones || [];
      list.replaceChildren();
      users.forEach((person) => {
        const item = createElement("li", "connection-item");
        const avatar = createElement("span", "connection-avatar");
        avatar.style.setProperty(
          "--connection-color",
          { morado: "#a68aff", azul: "#79b9ff", naranja: "#ffad76" }[person.color_acento] || "#a68aff",
        );
        if (person.avatar_url) {
          const image = createElement("img");
          image.src = window.newsArsSession.assetUrl(person.avatar_url);
          image.alt = "";
          avatar.append(image);
        } else {
          avatar.textContent = initialsFromName(person.nombre_completo);
        }
        avatar.setAttribute("aria-hidden", "true");
        const info = createElement("a", "connection-copy");
        info.href = window.newsArsSession.profileUrl({ id: person.id, handle: person.username });
        info.append(createElement("strong", "", person.nombre_completo));
        info.append(createElement("span", "", `@${person.username} · ${person.rol_creativo}`));
        const following = Boolean(person.seguido_por_viewer);
        const button = createElement(
          "button",
          `connection-follow${following ? " is-following" : ""}`,
          following ? "Siguiendo" : "Seguir",
        );
        button.type = "button";
        button.setAttribute("aria-pressed", String(following));
        button.addEventListener("click", async () => {
          button.disabled = true;
          try {
            const followResult = await window.newsArsSession.apiRequest("interacciones.php", {
              method: "POST",
              csrf: true,
              body: { accion: "seguir", id_usuario: person.id, seguir: !following },
            });
            if (isOwnProfile()) {
              currentProfile().metrics.following = Number(followResult.datos.seguidos) || 0;
              refreshStats(currentProfile());
            }
            showToast(followResult.mensaje);
            await renderConnections();
          } catch (error) {
            button.disabled = false;
            showToast(error.message);
          }
        });
        item.append(avatar, info, button);
        list.append(item);
      });
      if (!users.length) {
        list.append(createElement("li", "empty-state", "No hay conexiones registradas."));
      }
    } catch (error) {
      list.replaceChildren(createElement("li", "empty-state", `No se pudieron cargar las conexiones: ${error.message}`));
    }
    return;
  }

  const users = mockUserData.connections[activeConnectionsTab];
  users.forEach((person) => {
    const item = createElement("li", "connection-item");
    const avatar = createElement("span", "connection-avatar", person.initials);
    avatar.style.setProperty("--connection-color", person.color);
    avatar.setAttribute("aria-hidden", "true");
    const info = createElement("a", "connection-copy");
    info.href = window.newsArsSession.profileUrl({ handle: person.handle });
    info.append(createElement("strong", "", person.name));
    info.append(createElement("span", "", `@${person.handle} · ${person.role}`));
    const button = createElement("button", `connection-follow${person.followedByMe ? " is-following" : ""}`, person.followedByMe ? "Siguiendo" : "Seguir");
    button.type = "button";
    button.setAttribute("aria-pressed", String(person.followedByMe));
    button.addEventListener("click", () => {
      if (apiMode) {
        showToast("Seguir creadores estará disponible cuando se integre el endpoint de seguidores.");
        return;
      }
      person.followedByMe = !person.followedByMe;
      const profile = currentProfile();
      profile.metrics.following += person.followedByMe ? 1 : -1;
      renderConnections();
      refreshStats(profile);
    });
    item.append(avatar, info, button);
    list.append(item);
  });

  if (!users.length) {
    list.append(createElement("li", "empty-state", "No hay perfiles de ejemplo en esta lista."));
  }
}

document.querySelectorAll("[data-connections-view]").forEach((button) => {
  button.addEventListener("click", () => {
    activeConnectionsTab = button.dataset.connectionsView;
    renderConnections();
    openDialog("connections-dialog");
  });
});

document.querySelectorAll("[data-connections-tab]").forEach((button) => {
  button.addEventListener("click", () => {
    activeConnectionsTab = button.dataset.connectionsTab;
    document.querySelectorAll("[data-connections-tab]").forEach((tab) => {
      const active = tab.dataset.connectionsTab === activeConnectionsTab;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-pressed", String(active));
    });
    renderConnections();
  });
});

window.addEventListener("beforeunload", () => {
  objectUrls.forEach((url) => URL.revokeObjectURL(url));
});

if (apiMode) {
  const profileQuery = new URLSearchParams(window.location.search);
  const publicProfileRequested = profileQuery.has("id") || profileQuery.has("username") || profileQuery.has("user");
  window.newsArsSession.whenReady()
    .then(() => {
      if (!publicProfileRequested && !window.newsArsSession.isAuthenticated()) return null;
      document.querySelector("#profile-name").textContent = "Cargando perfil…";
      document.querySelector("#post-list").replaceChildren(createElement("p", "empty-state", "Cargando publicaciones…"));
      return loadApiProfile();
    })
    .catch((error) => {
      document.querySelector("#main-content").removeAttribute("aria-busy");
      document.querySelector("#profile-name").textContent = "Perfil no disponible";
      document.querySelector("#post-list").replaceChildren(
        createElement("p", "empty-state", `No se pudo cargar el perfil: ${error.message}`),
      );
      console.error("[NewsArs API] No se pudo cargar el perfil.", error);
    });
} else {
  renderProfile();
}
