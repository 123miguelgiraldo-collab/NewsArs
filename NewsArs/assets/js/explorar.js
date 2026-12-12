"use strict";

(function () {
  const mockData = window.mockData;
  const apiMode = window.newsArsSession.isApiMode();
  const queryInput = document.querySelector("#explore-query");
  const results = document.querySelector("#explore-results");
  let explorePosts = apiMode ? [] : mockData.feedPosts;
  let apiDataLoaded = !apiMode;
  let activeCategory = "all";

  function make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function categoryMatches(post) {
    return activeCategory === "all" || post.type === activeCategory;
  }

  function mapApiPost(post) {
    const name = post.autor?.nombre_completo || "Creador NewsArs";
    return {
      id: String(post.id),
      type: {
        noticia: "news",
        arte: "art",
        proyecto: "project",
        devlog: "devlog",
        texto: "text",
        historia: "story",
        comic: "comic",
      }[post.categoria] || "news",
      title: post.titulo,
      description: post.contenido,
      author: {
        id: Number(post.autor?.id) || Number(post.id_usuario),
        name,
        handle: post.autor?.username || "creador",
        role: post.autor?.rol_creativo || "Creador NewsArs",
        followed: Boolean(post.autor?.seguido_por_viewer),
        avatarUrl: post.autor?.avatar_url || "",
      },
      tags: (post.etiquetas || []).map((tag) => `#${tag}`),
      art: "planet",
      reactions: Number(post.total_reacciones) || 0,
    };
  }

  async function loadApiExplore() {
    const result = await window.newsArsSession.apiRequest("publicaciones.php", {});
    explorePosts = (result.publicaciones || []).map(mapApiPost);
    apiDataLoaded = true;
    renderTags();
    renderCreators();
    const featured = explorePosts[0];
    document.querySelector("#explore-feature-note").textContent = featured
      ? `${featured.title}. ${featured.description}`
      : "Todavía no hay publicaciones en la comunidad.";
    renderResults();
  }

  function queryMatches(post, query) {
    const text = [post.title, post.description, post.author.name, post.author.handle, post.tags.join(" ")].join(" ");
    return text.toLowerCase().includes(query.toLowerCase());
  }

  function renderTags() {
    const container = document.querySelector("#explore-trending-tags");
    container.replaceChildren();
    const trends = apiMode
      ? (() => {
        const counts = new Map();
        explorePosts.forEach((post) => post.tags.forEach((tag) => counts.set(tag, (counts.get(tag) || 0) + 1)));
        return Array.from(counts, ([tag, posts]) => ({ tag, posts }));
      })()
      : mockData.trendingTags;
    trends.forEach((trend) => {
      const button = make("button", "trend-link", "");
      button.type = "button";
      button.setAttribute("aria-label", `Buscar ${trend.tag}, ${trend.posts} publicaciones`);
      button.append(make("strong", "", trend.tag), make("span", "", `${trend.posts} señales`));
      button.addEventListener("click", () => {
        queryInput.value = trend.tag;
        renderResults();
        queryInput.focus();
      });
      container.append(button);
    });
    if (!trends.length) {
      container.append(make("p", "no-results", "Aún no hay etiquetas registradas."));
    }
  }

  function renderResults() {
    const query = queryInput.value.trim();
    const posts = explorePosts
      .filter((post) => categoryMatches(post) && queryMatches(post, query))
      .sort((first, second) => second.reactions - first.reactions);
    results.replaceChildren();

    if (apiMode && !apiDataLoaded) {
      results.append(make("p", "no-results", "Cargando publicaciones…"));
      return;
    }

    if (!posts.length) {
      results.append(make("p", "no-results", "No encontramos coincidencias. Prueba otra palabra o categoría."));
      return;
    }

    posts.forEach((post) => {
      const link = make("a", "explore-result");
      link.href = `feed.html?filter=${encodeURIComponent(post.type)}&q=${encodeURIComponent(post.title)}`;
      const art = make("div", `explore-art scene-${post.art || "planet"}`);
      art.setAttribute("aria-hidden", "true");
      const copy = make("div", "explore-result-copy");
      copy.append(make("span", "", {
        news: "Noticia",
        art: "Arte",
        project: "Proyecto",
        devlog: "DevLog",
        text: "Texto",
        story: "Historia",
        comic: "Mini cómic",
      }[post.type] || "Publicación"));
      copy.append(make("h3", "", post.title));
      link.append(art, copy);
      results.append(link);
    });
  }

  function renderCreators() {
    const container = document.querySelector("#explore-creators");
    container.replaceChildren();
    const creators = apiMode
      ? Array.from(new Map(explorePosts.map((post) => [post.author.handle, {
        name: post.author.name,
        handle: post.author.handle,
        role: post.author.role,
        avatarUrl: post.author.avatarUrl || "",
        initials: post.author.name.split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase(),
        color: "#a68aff",
        followed: post.author.followed,
        id: post.author.id,
      }])).values())
      : mockData.creators;
    creators.forEach((creator) => {
      const row = make("div", "creator-row");
      const avatar = make("span", "mock-avatar", creator.initials);
      avatar.style.background = `linear-gradient(140deg, ${creator.color}, #433767)`;
      if (creator.avatarUrl) {
        const image = make("img");
        image.src = window.newsArsSession.assetUrl(creator.avatarUrl);
        image.alt = "";
        avatar.replaceChildren(image);
      }
      const profileLink = make("a", "creator-profile-link");
      profileLink.href = window.newsArsSession.profileUrl({ id: creator.id, handle: creator.handle });
      profileLink.setAttribute("aria-label", `Ver el perfil de ${creator.name}`);
      const copy = make("span", "creator-row-copy");
      copy.append(make("strong", "", creator.name), make("span", "", `${creator.role} · @${creator.handle}`));
      profileLink.append(avatar, copy);
      const button = make("button", "creator-follow", creator.followed ? "Siguiendo" : "Seguir");
      button.type = "button";
      button.setAttribute("aria-pressed", String(creator.followed));
      button.addEventListener("click", async () => {
        if (apiMode) {
          button.disabled = true;
          try {
            const result = await window.newsArsSession.apiRequest("interacciones.php", {
              method: "POST",
              csrf: true,
              body: { accion: "seguir", id_usuario: creator.id, seguir: !creator.followed },
            });
            explorePosts.forEach((post) => {
              if (post.author.id === creator.id) {
                post.author.followed = Boolean(result.datos.siguiendo);
              }
            });
            renderCreators();
            window.showNewsArsToast(result.mensaje);
          } catch (error) {
            button.disabled = false;
            window.showNewsArsToast(error.message);
          }
          return;
        }
        creator.followed = !creator.followed;
        renderCreators();
        window.showNewsArsToast(creator.followed ? `Ahora sigues a ${creator.name}.` : `Dejaste de seguir a ${creator.name}.`);
      });
      row.append(profileLink, button);
      container.append(row);
    });
    if (!creators.length) {
      container.append(make("p", "no-results", "Aún no hay creadores con publicaciones públicas."));
    }
  }

  document.querySelectorAll("[data-explore-category]").forEach((button) => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.exploreCategory;
      document.querySelectorAll("[data-explore-category]").forEach((category) => {
        category.classList.toggle("is-active", category === button);
      });
      renderResults();
    });
  });

  queryInput.addEventListener("input", renderResults);
  const queryFromUrl = new URLSearchParams(window.location.search).get("q");
  if (queryFromUrl) queryInput.value = queryFromUrl;

  const featured = mockData.featuredPosts[0];
  document.querySelector("#explore-feature-note").textContent = apiMode
    ? "Descubre las publicaciones compartidas por la comunidad."
    : `${featured.title}. ${featured.description}`;
  renderTags();
  renderCreators();
  renderResults();
  if (apiMode) {
    loadApiExplore().catch((error) => {
      apiDataLoaded = true;
      results.replaceChildren(make("p", "no-results", `No se pudo cargar Explorar: ${error.message}`));
      console.error("[NewsArs API] No se pudo cargar Explorar.", error);
    });
  }
})();
