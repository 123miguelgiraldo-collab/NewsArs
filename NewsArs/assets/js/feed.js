"use strict";

(function () {
  const mockData = window.mockData;
  const feedList = document.querySelector("#feed-list");
  const search = document.querySelector("#feed-search");
  const dialog = document.querySelector("#post-dialog");
  const apiMode = window.newsArsSession.isApiMode();
  let feedPosts = apiMode ? [] : mockData.feedPosts;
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

  function categoryFromApi(category) {
    return {
      noticia: "news",
      arte: "art",
      proyecto: "project",
      devlog: "devlog",
      texto: "text",
      historia: "story",
      comic: "comic",
    }[category] || "news";
  }

  function categoryToApi(category) {
    return {
      news: "noticia",
      art: "arte",
      project: "proyecto",
      devlog: "devlog",
      text: "texto",
      story: "historia",
      comic: "comic",
    }[category] || "";
  }

  function mapApiPost(post) {
    const accent = { morado: "#a68aff", azul: "#79b9ff", naranja: "#ffad76" };
    const name = post.autor?.nombre_completo || "Creador NewsArs";
    return {
      id: String(post.id),
      apiId: Number(post.id),
      type: categoryFromApi(post.categoria),
      title: post.titulo,
      description: post.contenido,
      author: {
        userId: Number(post.autor?.id) || Number(post.id_usuario),
        name,
        handle: post.autor?.username || "creador",
        initials: name.split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase(),
        role: post.autor?.rol_creativo || "Creador NewsArs",
        color: accent[post.autor?.color_acento] || "#a68aff",
        avatarUrl: post.autor?.avatar_url || "",
        followed: Boolean(post.autor?.seguido_por_viewer),
      },
      date: post.creado_en,
      tags: (post.etiquetas || []).map((tag) => `#${tag}`),
      imageUrl: post.imagen_url || "",
      reactions: Number(post.total_reacciones) || 0,
      commentCount: Number(post.total_comentarios) || 0,
      liked: Boolean(post.mi_reaccion),
      saved: Boolean(post.guardada),
      shares: 0,
      comments: (post.comentarios || []).map((comment) => ({
        author: comment.autor?.nombre_completo || "Creador",
        authorId: Number(comment.autor?.id) || null,
        authorHandle: comment.autor?.username || "",
        avatarUrl: comment.autor?.avatar_url || "",
        text: comment.contenido,
      })),
    };
  }

  async function loadApiFeed() {
    const result = await window.newsArsSession.apiRequest("publicaciones.php", {});
    feedPosts = (result.publicaciones || []).map(mapApiPost);
    const sharedPostId = new URLSearchParams(window.location.search).get("publicacion");
    let sharedPostLoadFailed = false;
    if (/^[1-9]\d*$/.test(sharedPostId || "") && !feedPosts.some((post) => post.apiId === Number(sharedPostId))) {
      try {
        const sharedResult = await window.newsArsSession.apiRequest(
          `publicaciones.php?id_publicacion=${encodeURIComponent(sharedPostId)}`,
          {},
        );
        feedPosts.push(...(sharedResult.publicaciones || []).map(mapApiPost));
      } catch (error) {
        sharedPostLoadFailed = true;
        window.showNewsArsToast(`No se pudo cargar la publicación compartida: ${error.message}`);
      }
    }
    renderFeed();
    renderTrends();
    renderCreators();
    if (sharedPostId && !focusSharedPost(sharedPostId) && !sharedPostLoadFailed) {
      window.showNewsArsToast("La publicación compartida no está disponible o no tienes permiso para verla.");
    }
  }

  function renderComment(comment) {
    const item = make("li", "feed-comment");
    const knownCreator = mockData.creators.find((creator) => creator.name === comment.author);
    const author = make("a", "feed-comment-author", "");
    if (comment.authorHandle || comment.authorId || knownCreator?.handle) {
      author.href = window.newsArsSession.profileUrl({
        id: comment.authorId,
        handle: comment.authorHandle || knownCreator?.handle,
      });
    } else {
      author.removeAttribute("href");
    }
    const avatar = make("span", "feed-comment-avatar", comment.author.split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase());
    if (comment.avatarUrl) {
      const image = make("img");
      image.src = window.newsArsSession.assetUrl(comment.avatarUrl);
      image.alt = "";
      avatar.replaceChildren(image);
    }
    author.append(avatar, make("strong", "", comment.author));
    item.append(author);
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
    if (post.author.avatarUrl) {
      const image = make("img");
      image.src = window.newsArsSession.assetUrl(post.author.avatarUrl);
      image.alt = "";
      avatar.replaceChildren(image);
    }
    const author = make("a", "feed-author feed-author-link");
    author.href = window.newsArsSession.profileUrl({ id: post.author.userId, handle: post.author.handle });
    author.append(make("strong", "", post.author.name));
    author.append(make("span", "", `@${post.author.handle} · ${post.author.role}`));
    const typeLabels = {
      news: "Noticia",
      art: "Arte",
      project: "Proyecto",
      devlog: "DevLog",
      text: "Texto",
      story: "Historia",
      comic: "Mini cómic",
    };
    const label = make("span", `post-type-label post-type-${post.type}`, typeLabels[post.type] || "Publicación");
    const authorIdentity = make("a", "feed-author-avatar-link");
    authorIdentity.href = window.newsArsSession.profileUrl({ id: post.author.userId, handle: post.author.handle });
    authorIdentity.setAttribute("aria-label", `Ver el perfil de ${post.author.name}`);
    authorIdentity.append(avatar);
    header.append(authorIdentity, author, label);
    article.append(header);

    const copy = make("div", "feed-post-copy");
    const meta = make("div", "post-topline");
    const time = make("time", "feed-post-time", formatDate(post.date));
    time.dateTime = post.date;
    const categoryContext = post.type === "news"
      ? "Novedad de la comunidad"
      : ["project", "devlog"].includes(post.type)
        ? "En proceso"
        : ["text", "story", "comic"].includes(post.type) ? "Publicación escrita" : "Creación";
    meta.append(make("span", "post-category", categoryContext));
    meta.append(time);
    const description = make("p", "", post.description);
    description.classList.toggle("feed-post-longform", ["text", "story", "comic"].includes(post.type));
    copy.append(meta, make("h2", "", post.title), description);

    if (post.imageUrl) {
      const media = make("figure", "feed-post-media");
      const image = make("img", "feed-post-image");
      image.src = window.newsArsSession.assetUrl(post.imageUrl);
      image.alt = `Imagen de la publicación: ${post.title}`;
      media.append(image);
      copy.append(media);
    } else if (!apiMode) {
      const art = make("div", `feed-post-art scene-${post.art || "planet"}`);
      art.setAttribute("role", "img");
      art.setAttribute("aria-label", `Composición visual de la publicación: ${post.title}`);
      copy.append(art);
    }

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
    react.addEventListener("click", async () => {
      if (apiMode) {
        try {
          const result = await window.newsArsSession.apiRequest("interacciones.php", {
            method: "POST",
            csrf: true,
            body: { accion: "reaccion", id_publicacion: post.apiId, tipo: "like" },
          });
          post.liked = Boolean(result.datos.mi_reaccion);
          post.reactions = Number(result.datos.total_reacciones) || 0;
          renderFeed();
        } catch (error) {
          window.showNewsArsToast(error.message);
        }
        return;
      }
      post.liked = !post.liked;
      post.reactions += post.liked ? 1 : -1;
      renderFeed();
    });
    const save = make("button", "feed-action", `${post.saved ? "▣" : "▢"} ${post.saved ? "Guardado" : "Guardar"}`);
    save.type = "button";
    save.setAttribute("aria-pressed", String(Boolean(post.saved)));
    save.addEventListener("click", async () => {
      if (apiMode) {
        try {
          const result = await window.newsArsSession.apiRequest("interacciones.php", {
            method: "POST",
            csrf: true,
            body: { accion: "guardar", id_publicacion: post.apiId, guardar: !post.saved, coleccion: "General" },
          });
          post.saved = Boolean(result.datos.guardada);
          renderFeed();
          window.showNewsArsToast(post.saved ? "Publicación guardada." : "Publicación quitada de guardados.");
        } catch (error) {
          window.showNewsArsToast(error.message);
        }
        return;
      }
      post.saved = !post.saved;
      renderFeed();
      window.showNewsArsToast(post.saved ? "Guardado en tu colección de prueba." : "Quitado de guardados.");
    });
    const share = make("button", "feed-action feed-share-action", "↗ Compartir");
    share.type = "button";
    share.addEventListener("click", async () => {
      const shareUrl = new URL(window.location.href);
      shareUrl.searchParams.delete("filter");
      shareUrl.searchParams.delete("q");
      shareUrl.searchParams.set("publicacion", String(post.apiId || post.id));
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          await navigator.clipboard.writeText(shareUrl.toString());
        } else {
          const temporaryInput = document.createElement("textarea");
          temporaryInput.value = shareUrl.toString();
          temporaryInput.setAttribute("readonly", "");
          temporaryInput.style.position = "fixed";
          temporaryInput.style.opacity = "0";
          document.body.append(temporaryInput);
          let copied = false;
          try {
            temporaryInput.select();
            copied = document.execCommand("copy");
          } finally {
            temporaryInput.remove();
          }
          if (!copied) {
            throw new Error("El navegador no permitió copiar el enlace.");
          }
        }
        window.showNewsArsToast("Enlace de la publicación copiado.");
      } catch (error) {
        window.showNewsArsToast(`No se pudo copiar el enlace: ${error.message}`);
      }
    });
    actions.append(react, save, share);
    copy.append(actions);

    const comments = make("details", "feed-comments");
    comments.append(make("summary", "", `Comentarios (${post.commentCount ?? post.comments.length})`));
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
    commentForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const text = commentInput.value.trim();
      if (!text) {
        commentInput.focus();
        return;
      }
      if (apiMode) {
        try {
          const result = await window.newsArsSession.apiRequest("interacciones.php", {
            method: "POST",
            csrf: true,
            body: { accion: "comentario", id_publicacion: post.apiId, contenido: text },
          });
          post.comments.push({
            author: result.comentario.autor.nombre_completo,
            authorId: Number(result.comentario.autor.id) || null,
            authorHandle: result.comentario.autor.username || "",
            avatarUrl: result.comentario.autor.avatar_url || "",
            text: result.comentario.contenido,
          });
          post.commentCount = (post.commentCount ?? post.comments.length - 1) + 1;
          renderFeed();
          const updatedComments = feedList.querySelector(`[data-post-id="${post.id}"] .feed-comments`);
          if (updatedComments) updatedComments.open = true;
          window.showNewsArsToast("Comentario añadido.");
        } catch (error) {
          window.showNewsArsToast(error.message);
        }
        return;
      }
      const currentUser = window.newsArsSession.getUser() || mockData.currentUser;
      post.comments.push({
        author: currentUser.name,
        authorId: currentUser.id,
        authorHandle: currentUser.handle,
        avatarUrl: currentUser.avatarUrl || "",
        text,
      });
      post.commentCount = post.comments.length;
      window.newsArsSession.record("Comentario", {
        postId: post.id,
        postTitle: post.title,
        text,
      });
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
    const visiblePosts = feedPosts.filter((post) => matchesPost(post, query));
    feedList.replaceChildren();
    if (!visiblePosts.length) {
      feedList.append(make("p", "no-results", "No encontramos publicaciones con esos filtros. Prueba otra búsqueda."));
      return;
    }
    visiblePosts.forEach((post) => feedList.append(renderPost(post)));
  }

  function focusSharedPost(postId) {
    const sharedPost = Array.from(feedList.querySelectorAll(".feed-post"))
      .find((post) => post.dataset.postId === String(postId));
    if (!sharedPost) return false;
    sharedPost.classList.add("is-shared-post");
    window.setTimeout(() => sharedPost.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
    return true;
  }

  function renderTrends() {
    const trendList = document.querySelector("#trending-feed");
    trendList.replaceChildren();
    const trendItems = apiMode
      ? (() => {
        const counts = new Map();
        feedPosts.forEach((post) => post.tags.forEach((tag) => counts.set(tag, (counts.get(tag) || 0) + 1)));
        return Array.from(counts, ([tag, posts]) => ({ tag, posts }));
      })()
      : mockData.trendingTags;
    trendItems.forEach((trend) => {
      const link = make("a", "trend-link");
      link.href = `explorar.html?q=${encodeURIComponent(trend.tag)}`;
      const label = make("strong", "", trend.tag);
      const count = make("span", "", `${trend.posts} señales`);
      link.append(label, count);
      trendList.append(link);
    });
    if (!trendItems.length) {
      trendList.append(make("p", "no-results", "Aún no hay etiquetas registradas."));
    }
  }

  function renderCreators() {
    const list = document.querySelector("#creators-to-follow");
    list.replaceChildren();
    const currentUser = window.newsArsSession.getUser() || (!apiMode ? mockData.currentUser : null);
    const currentUserId = Number(currentUser?.id) || null;
    const currentUserHandle = String(currentUser?.handle || "").toLowerCase();
    const creators = apiMode
      ? Array.from(new Map(feedPosts.map((post) => [post.author.handle, {
        id: post.author.userId,
        name: post.author.name,
        handle: post.author.handle,
        role: post.author.role,
        initials: post.author.initials,
        color: post.author.color,
        avatarUrl: post.author.avatarUrl || "",
        followed: post.author.followed,
      }])).values())
        .filter((creator) => creator.id !== currentUserId
          && creator.handle.toLowerCase() !== currentUserHandle
          && !creator.followed)
        .slice(0, 3)
      : mockData.creators
        .filter((creator) => creator.handle.toLowerCase() !== currentUserHandle && !creator.followed)
        .slice(0, 3);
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
      copy.append(make("strong", "", creator.name), make("span", "", creator.role));
      profileLink.append(avatar, copy);
      const follow = make("button", "creator-follow", creator.followed ? "Siguiendo" : "Seguir");
      follow.type = "button";
      follow.setAttribute("aria-pressed", String(creator.followed));
      follow.addEventListener("click", async () => {
        if (apiMode) {
          follow.disabled = true;
          try {
            const result = await window.newsArsSession.apiRequest("interacciones.php", {
              method: "POST",
              csrf: true,
              body: {
                accion: "seguir",
                id_usuario: creator.id,
                seguir: !creator.followed,
              },
            });
            feedPosts.forEach((post) => {
              if (post.author.userId === creator.id) {
                post.author.followed = Boolean(result.datos.siguiendo);
              }
            });
            renderCreators();
            window.showNewsArsToast(result.mensaje);
          } catch (error) {
            follow.disabled = false;
            window.showNewsArsToast(error.message);
          }
          return;
        }
        creator.followed = !creator.followed;
        renderCreators();
        window.showNewsArsToast(creator.followed ? `Ahora sigues a ${creator.name}.` : `Dejaste de seguir a ${creator.name}.`);
      });
      row.append(profileLink, follow);
      list.append(row);
    });
    if (!creators.length) {
      list.append(make("p", "no-results", "Aún no hay creadores con publicaciones públicas."));
    }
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

  document.querySelector("#feed-post-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const tags = form.elements.tags.value
      .split(/[,\s]+/)
      .filter(Boolean)
      .map((tag) => tag.startsWith("#") ? tag : `#${tag}`);
    if (apiMode) {
      const imageFile = form.elements.image.files[0] || null;
      let imageUploadFailed = false;
      try {
        const result = await window.newsArsSession.apiRequest("publicaciones.php", {
          method: "POST",
          csrf: true,
          body: {
            accion: "crear",
            titulo: form.elements.title.value.trim(),
            contenido: form.elements.description.value.trim(),
            categoria: categoryToApi(form.elements.category.value) || "noticia",
            etiquetas: tags,
          },
        });
        const post = mapApiPost(result.publicacion);
        if (imageFile) {
          try {
            const upload = await window.newsArsSession.uploadImage(imageFile, "publicacion", result.publicacion.id);
            post.imageUrl = upload.url;
          } catch (error) {
            imageUploadFailed = true;
            console.error("[NewsArs API] No se pudo subir la imagen de la publicación.", error);
          }
        }
        feedPosts.unshift(post);
        window.showNewsArsToast(imageUploadFailed
          ? "Publicación guardada, pero no se pudo subir la imagen."
          : "Publicación guardada.");
        releaseUrl(pendingImageUrl);
        pendingImageUrl = "";
        activeFilter = "all";
        document.querySelectorAll("[data-feed-filter]").forEach((button) => {
          const active = button.dataset.feedFilter === activeFilter;
          button.classList.toggle("is-active", active);
          button.setAttribute("aria-pressed", String(active));
        });
        search.value = "";
        renderFeed();
        renderTrends();
        dialog.close();
      } catch (error) {
        document.querySelector("#feed-post-feedback").textContent = error.message;
      }
      return;
    }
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
    activeFilter = "all";
    document.querySelectorAll("[data-feed-filter]").forEach((button) => {
      const active = button.dataset.feedFilter === activeFilter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    search.value = "";
    renderFeed();
    renderTrends();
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
  function renderSidebarUser(user) {
    const name = user?.name || "Invitado";
    const handle = user?.handle ? `@${user.handle}` : "Contenido público";
    const initials = user?.initials || "✳";
    document.querySelector("#sidebar-name").textContent = name;
    document.querySelector("#sidebar-handle").textContent = handle;
    const sidebarAvatar = document.querySelector("#sidebar-avatar");
    const feedAvatar = document.querySelector("#feed-current-avatar");
    [sidebarAvatar, feedAvatar].forEach((avatar) => {
      avatar.replaceChildren();
      avatar.textContent = initials;
      if (user?.avatarUrl) {
        const image = document.createElement("img");
        image.src = window.newsArsSession.assetUrl(user.avatarUrl);
        image.alt = "";
        avatar.replaceChildren(image);
      }
    });
  }

  const initialFilter = ["all", "news", "art", "project", "devlog", "text", "story", "comic"].includes(activeFilter) ? activeFilter : "all";
  activeFilter = initialFilter;
  document.querySelectorAll("[data-feed-filter]").forEach((button) => {
    const active = button.dataset.feedFilter === initialFilter;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  const initialQuery = new URLSearchParams(window.location.search).get("q");
  if (initialQuery) search.value = initialQuery;

  const studioPosts = apiMode ? [] : window.newsArsSession.getEvents()
    .filter((entry) => ["Publicación simulada desde estudio", "Publicación escrita desde estudio"].includes(entry.type))
    .reverse()
    .map((entry, index) => {
      const details = entry.details;
      return {
        id: `studio-demo-${details.createdAt || index}`,
        type: details.feedType || "art",
        title: details.title,
        description: details.content || details.description,
        author: {
          name: details.authorName,
          handle: details.authorHandle,
          initials: details.authorInitials,
          role: details.authorRole,
        },
        date: details.createdAt,
        tags: details.tags || ["#NewsArsStudio", "#Creación"],
        art: "orbit",
        reactions: 0,
        liked: false,
        saved: false,
        shares: 0,
        comments: [],
      };
    });
  if (!apiMode) {
    mockData.feedPosts.unshift(...studioPosts);
  }

  window.addEventListener("beforeunload", () => objectUrls.forEach((url) => URL.revokeObjectURL(url)));
  if (apiMode) {
    document.querySelector("#feed-post-form .local-demo-note").textContent =
      "La imagen se sube a NewsArs cuando publicas.";
    renderSidebarUser(window.newsArsSession.getUser());
    window.addEventListener("newsars:sessionchange", (event) => {
      renderSidebarUser(event.detail.user);
    });
    feedList.replaceChildren(make("p", "no-results", "Cargando publicaciones…"));
    renderTrends();
    renderCreators();
    loadApiFeed().catch((error) => {
      feedList.replaceChildren(make("p", "no-results", `No se pudo cargar el muro: ${error.message}`));
      console.error("[NewsArs API] No se pudo cargar el muro.", error);
    });
  } else {
    renderSidebarUser(mockData.currentUser);
    renderTrends();
    renderCreators();
    renderFeed();
    const sharedPostId = new URLSearchParams(window.location.search).get("publicacion");
    if (sharedPostId) focusSharedPost(sharedPostId);
  }
})();
