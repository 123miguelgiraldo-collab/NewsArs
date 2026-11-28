"use strict";

(function () {
  const mockData = window.mockData;
  const feedList = document.querySelector("#feed-list");
  const search = document.querySelector("#feed-search");
  const dialog = document.querySelector("#post-dialog");
  let activeFilter = new URLSearchParams(window.location.search).get("filter") || "all";
  let pendingImageUrl = "";
  const objectUrls = new Set();

  function make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function createUrl(file) {
    const url = URL.createObjectURL(file);
    objectUrls.add(url);
    return url;
  }

  function releaseUrl(url) {
    if (url && objectUrls.has(url)) {
      URL.revokeObjectURL(url);
      objectUrls.delete(url);
    }
  }

  function formatDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? ""
      : new Intl.DateTimeFormat("es", { day: "numeric", month: "short" }).format(date);
  }

  function matchesPost(post, query) {
    const categoryMatches = activeFilter === "all" || post.type === activeFilter;
    const searchable = [
      post.title,
      post.description,
      post.author.name,
      post.author.handle,
      post.tags.join(" "),
    ].join(" ").toLowerCase();
    return categoryMatches && searchable.includes(query.toLowerCase());
  }

  function renderComment(comment) {
    const item = make("li", "feed-comment");
    item.append(make("strong", "", comment.author));
    item.append(document.createTextNode(comment.text));
    return item;
  }

  function renderPost(post) {
    const article = make("article", "social-card feed-post");
    article.dataset.postId = post.id;

    const header = make("header", "feed-post-header");
    const avatar = make("span", "mock-avatar", post.author.initials);
    avatar.setAttribute("aria-hidden", "true");
    if (post.author.color) avatar.style.background = `linear-gradient(140deg, ${post.author.color}, #433767)`;
    const author = make("div", "feed-author");
    author.append(make("strong", "", post.author.name));
    author.append(make("span", "", `@${post.author.handle} · ${post.author.role}`));
    const label = make("span", `post-type-label post-type-${post.type}`, post.type === "news" ? "Noticia" : post.type === "project" ? "Proyecto" : "Arte");
    header.append(avatar, author, label);
    article.append(header);

    const art = make("div", `feed-post-art scene-${post.art || "planet"}`);
    art.setAttribute("role", "img");
    art.setAttribute("aria-label", `Imagen de muestra: ${post.title}`);
    if (post.imageUrl) {
      art.style.backgroundImage = `linear-gradient(0deg, rgba(10, 8, 15, 0.18), rgba(10, 8, 15, 0.02)), url("${post.imageUrl}")`;
    }
    article.append(art);

    const copy = make("div", "feed-post-copy");
    const meta = make("div", "post-topline");
    const time = make("time", "feed-post-time", formatDate(post.date));
    time.dateTime = post.date;
    meta.append(make("span", "post-category", post.type === "news" ? "Novedad de la comunidad" : post.type === "project" ? "En proceso" : "Creación"));
    meta.append(time);
    copy.append(meta, make("h2", "", post.title), make("p", "", post.description));

    const tags = make("div", "feed-tags");
    post.tags.forEach((tag) => {
      const tagButton = make("button", "feed-tag", tag);
      tagButton.type = "button";
      tagButton.addEventListener("click", () => {
        search.value = tag;
        renderFeed();
        search.focus();
      });
      tags.append(tagButton);
    });
    copy.append(tags);

    const actions = make("div", "feed-actions");
    const react = make("button", "feed-action", `${post.liked ? "♥" : "♡"} ${post.reactions}`);
    react.type = "button";
    react.setAttribute("aria-pressed", String(Boolean(post.liked)));
    react.setAttribute("aria-label", `${post.liked ? "Quitar me gusta" : "Me gusta"}: ${post.title}`);
    react.addEventListener("click", () => {
      post.liked = !post.liked;
      post.reactions += post.liked ? 1 : -1;
      // TODO [BACKEND/BD]: Guardar o retirar la reacción mediante el endpoint.
      renderFeed();
    });
    const save = make("button", "feed-action", `${post.saved ? "▣" : "▢"} ${post.saved ? "Guardado" : "Guardar"}`);
    save.type = "button";
    save.setAttribute("aria-pressed", String(Boolean(post.saved)));
    save.addEventListener("click", () => {
      post.saved = !post.saved;
      // TODO [BACKEND/BD]: Sincronizar la colección guardada con el backend.
      renderFeed();
      window.showNewsArsToast(post.saved ? "Guardado en tu colección de prueba." : "Quitado de guardados.");
    });
    const share = make("button", "feed-action", `↗ Compartir · ${post.shares}`);
    share.type = "button";
    share.addEventListener("click", () => {
      post.shares += 1;
      // TODO [BACKEND/BD]: Crear un enlace compartible desde el servidor.
      renderFeed();
      window.showNewsArsToast("Publicación compartida en esta demostración.");
    });
    actions.append(react, save, share);
    copy.append(actions);

    const comments = make("details", "feed-comments");
    comments.append(make("summary", "", `Comentarios (${post.comments.length})`));
    const commentList = make("ul", "feed-comment-list");
    post.comments.forEach((comment) => commentList.append(renderComment(comment)));
    comments.append(commentList);
    const commentForm = make("form", "inline-comment-form");
    const commentInput = make("input");
    commentInput.type = "text";
    commentInput.required = true;
    commentInput.maxLength = 240;
    commentInput.placeholder = "Escribe un comentario...";
    commentInput.setAttribute("aria-label", `Comentar: ${post.title}`);
    const commentButton = make("button", "", "Enviar");
    commentButton.type = "submit";
    commentForm.append(commentInput, commentButton);
    commentForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = commentInput.value.trim();
      if (!text) {
        commentInput.focus();
        return;
      }
      post.comments.push({ author: mockData.currentUser.name, text });
      window.newsArsSession.record("Comentario", {
        postId: post.id,
        postTitle: post.title,
        text,
      });
      // TODO [BACKEND/BD]: Enviar el comentario al backend (tabla publicaciones).
      renderFeed();
      const updatedComments = feedList.querySelector(`[data-post-id="${post.id}"] .feed-comments`);
      if (updatedComments) updatedComments.open = true;
      window.showNewsArsToast("Comentario añadido temporalmente.");
    });
    comments.append(commentForm);
    copy.append(comments);
    article.append(copy);
    return article;
  }

  function renderFeed() {
    const query = search.value.trim();
    const visiblePosts = mockData.feedPosts.filter((post) => matchesPost(post, query));
    feedList.replaceChildren();
    if (!visiblePosts.length) {
      feedList.append(make("p", "no-results", "No encontramos publicaciones con esos filtros. Prueba otra búsqueda."));
      return;
    }
    visiblePosts.forEach((post) => feedList.append(renderPost(post)));
  }

  function renderTrends() {
    const trends = document.querySelector("#trending-feed");
    trends.replaceChildren();
    mockData.trendingTags.forEach((trend) => {
      const link = make("a", "trend-link");
      link.href = `explorar.html?q=${encodeURIComponent(trend.tag)}`;
      const label = make("strong", "", trend.tag);
      const count = make("span", "", `${trend.posts} señales`);
      link.append(label, count);
      trends.append(link);
    });
  }

  function renderCreators() {
    const list = document.querySelector("#creators-to-follow");
    list.replaceChildren();
    mockData.creators.slice(0, 3).forEach((creator) => {
      const row = make("div", "creator-row");
      const avatar = make("span", "mock-avatar", creator.initials);
      avatar.style.background = `linear-gradient(140deg, ${creator.color}, #433767)`;
      const copy = make("div", "creator-row-copy");
      copy.append(make("strong", "", creator.name), make("span", "", creator.role));
      const follow = make("button", "creator-follow", creator.followed ? "Siguiendo" : "Seguir");
      follow.type = "button";
      follow.setAttribute("aria-pressed", String(creator.followed));
      follow.addEventListener("click", () => {
        creator.followed = !creator.followed;
        // TODO [BACKEND/BD]: Registrar el seguimiento (tabla seguidores).
        renderCreators();
        window.showNewsArsToast(creator.followed ? `Ahora sigues a ${creator.name}.` : `Dejaste de seguir a ${creator.name}.`);
      });
      row.append(avatar, copy, follow);
      list.append(row);
    });
  }

  function openComposer() {
    document.querySelector("#feed-post-form").reset();
    document.querySelector("#feed-post-feedback").textContent = "";
    document.querySelector("#feed-image-preview-wrap").hidden = true;
    releaseUrl(pendingImageUrl);
    pendingImageUrl = "";
    dialog.showModal();
  }

  document.querySelector("#open-post-dialog").addEventListener("click", openComposer);
  document.querySelector("#open-post-icon").addEventListener("click", openComposer);
  document.querySelectorAll("[data-close-post-dialog]").forEach((button) => {
    button.addEventListener("click", () => dialog.close());
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    releaseUrl(pendingImageUrl);
    pendingImageUrl = "";
    document.querySelector("#feed-image-preview").removeAttribute("src");
    document.querySelector("#feed-image-preview-wrap").hidden = true;
  });

  document.querySelector("#feed-post-image").addEventListener("change", (event) => {
    const file = event.currentTarget.files[0];
    releaseUrl(pendingImageUrl);
    pendingImageUrl = file ? createUrl(file) : "";
    const preview = document.querySelector("#feed-image-preview");
    const wrapper = document.querySelector("#feed-image-preview-wrap");
    if (pendingImageUrl) {
      preview.src = pendingImageUrl;
      wrapper.hidden = false;
    } else {
      preview.removeAttribute("src");
      wrapper.hidden = true;
    }
  });

  document.querySelector("#feed-post-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const tags = form.elements.tags.value
      .split(/[,\s]+/)
      .filter(Boolean)
      .map((tag) => tag.startsWith("#") ? tag : `#${tag}`);
    mockData.feedPosts.unshift({
      id: `feed-${Date.now()}`,
      type: form.elements.category.value,
      title: form.elements.title.value.trim(),
      description: form.elements.description.value.trim(),
      author: { ...mockData.currentUser },
      date: new Date().toISOString(),
      tags,
      art: pendingImageUrl ? "planet" : "orbit",
      imageUrl: pendingImageUrl,
      reactions: 0,
      liked: false,
      saved: false,
      shares: 0,
      comments: [],
    });
    window.newsArsSession.record("Nueva publicación", {
      title: form.elements.title.value.trim(),
      description: form.elements.description.value.trim(),
      category: form.elements.category.value,
      tags,
      imageSelected: Boolean(pendingImageUrl),
    });
    pendingImageUrl = "";
    // TODO [BACKEND/BD]: Enviar publicación e imagen (tabla publicaciones).
    activeFilter = "all";
    document.querySelectorAll("[data-feed-filter]").forEach((button) => {
      const active = button.dataset.feedFilter === activeFilter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    search.value = "";
    renderFeed();
    dialog.close();
    window.showNewsArsToast("Publicación añadida temporalmente al muro.");
  });

  document.querySelectorAll("[data-feed-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.feedFilter;
      document.querySelectorAll("[data-feed-filter]").forEach((filter) => {
        const active = filter === button;
        filter.classList.toggle("is-active", active);
        filter.setAttribute("aria-pressed", String(active));
      });
      renderFeed();
    });
  });

  search.addEventListener("input", renderFeed);
  document.querySelector("#sidebar-name").textContent = mockData.currentUser.name;
  document.querySelector("#sidebar-handle").textContent = `@${mockData.currentUser.handle}`;
  document.querySelector("#sidebar-avatar").textContent = mockData.currentUser.initials;
  document.querySelector("#feed-current-avatar").textContent = mockData.currentUser.initials;

  const initialFilter = ["all", "news", "art", "project"].includes(activeFilter) ? activeFilter : "all";
  activeFilter = initialFilter;
  document.querySelectorAll("[data-feed-filter]").forEach((button) => {
    const active = button.dataset.feedFilter === initialFilter;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  const initialQuery = new URLSearchParams(window.location.search).get("q");
  if (initialQuery) search.value = initialQuery;

  const studioPosts = window.newsArsSession.getEvents()
    .filter((entry) => entry.type === "Publicación simulada desde estudio")
    .reverse()
    .map((entry, index) => {
      const details = entry.details;
      return {
        id: `studio-demo-${details.createdAt || index}`,
        type: "art",
        title: details.title,
        description: details.description,
        author: {
          name: details.authorName,
          handle: details.authorHandle,
          initials: details.authorInitials,
          role: details.authorRole,
        },
        date: details.createdAt,
        tags: ["#NewsArsStudio", "#Creación"],
        art: "orbit",
        reactions: 0,
        liked: false,
        saved: false,
        shares: 0,
        comments: [],
      };
    });
  mockData.feedPosts.unshift(...studioPosts);

  window.addEventListener("beforeunload", () => objectUrls.forEach((url) => URL.revokeObjectURL(url)));
  renderTrends();
  renderCreators();
  renderFeed();
})();
