"use strict";

(function () {
  const mockData = window.mockData;
  const apiMode = window.newsArsSession.isApiMode();
  const conversationList = document.querySelector("#conversation-list");
  const search = document.querySelector("#chat-search");
  const params = new URLSearchParams(window.location.search);
  const requestedConversationId = params.get("conversation");
  const requestedUserId = params.get("user");
  let conversations = apiMode ? [] : mockData.conversations;
  let activeConversationId = "";
  let loadingConversation = false;

  function make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function getCreator(userId) {
    if (apiMode) {
      return conversations.find((conversation) => String(conversation.userId) === String(userId))?.partner;
    }
    return mockData.creators.find((creator) => creator.id === userId);
  }

  function getConversation(conversationId) {
    return conversations.find((conversation) => String(conversation.id) === String(conversationId));
  }

  function getLastMessage(conversation) {
    return conversation.lastMessage || conversation.messages[conversation.messages.length - 1]?.text || "Inicia una conversación.";
  }

  function renderConversationList() {
    const query = search.value.trim().toLowerCase();
    conversationList.replaceChildren();
    const filteredConversations = conversations.filter((conversation) => {
      const creator = getCreator(conversation.userId);
      return creator && `${creator.name} ${creator.handle} ${getLastMessage(conversation)}`.toLowerCase().includes(query);
    });

    filteredConversations.forEach((conversation) => {
      const creator = getCreator(conversation.userId);
      const row = make("div", `conversation-item${conversation.id === activeConversationId ? " is-active" : ""}`);
      const avatar = make("span", "mock-avatar", creator.initials);
      avatar.style.background = `linear-gradient(140deg, ${creator.color}, #433767)`;
      if (creator.avatarUrl) {
        const image = make("img");
        image.src = window.newsArsSession.assetUrl(creator.avatarUrl);
        image.alt = "";
        avatar.replaceChildren(image);
      }
      const avatarLink = make("a", "conversation-avatar-link");
      avatarLink.href = window.newsArsSession.profileUrl({ id: creator.id || conversation.userId, handle: creator.handle });
      avatarLink.setAttribute("aria-label", `Ver el perfil de ${creator.name}`);
      avatarLink.append(avatar);
      const preview = make("span", "conversation-preview");
      const nameLink = make("a", "conversation-profile-name", creator.name);
      nameLink.href = window.newsArsSession.profileUrl({ id: creator.id || conversation.userId, handle: creator.handle });
      const openConversation = make("button", "conversation-open", getLastMessage(conversation));
      openConversation.type = "button";
      openConversation.setAttribute("aria-label", `Abrir conversación con ${creator.name}`);
      preview.append(nameLink, openConversation);
      row.append(avatarLink, preview);
      if (conversation.unread > 0) {
        row.append(make("span", "conversation-unread", String(conversation.unread)));
      }
      openConversation.addEventListener("click", () => {
        activeConversationId = conversation.id;
        conversation.unread = 0;
        if (apiMode) {
          loadConversation(conversation.userId).catch((error) => {
            window.showNewsArsToast(error.message);
          });
        } else {
          render();
        }
      });
      conversationList.append(row);
    });

    if (!filteredConversations.length) {
      conversationList.append(make("p", "no-results", "No hay conversaciones con ese nombre."));
    }
  }

  function renderMessages() {
    const conversation = getConversation(activeConversationId);
    const creator = conversation && getCreator(conversation.userId);
    const messageList = document.querySelector("#chat-messages");
    messageList.replaceChildren();
    if (!conversation || !creator) {
      document.querySelector("#chat-name").textContent = "Selecciona una conversación";
      document.querySelector("#chat-avatar").textContent = "✳";
      document.querySelector("#chat-profile-link").removeAttribute("href");
      document.querySelector("#chat-avatar-link").removeAttribute("href");
      document.querySelector("#chat-status").textContent = loadingConversation
        ? "Cargando conversación…"
        : "Aquí aparecerán tus mensajes";
      document.querySelector("#chat-form button[type=submit]").disabled = true;
      return;
    }

    document.querySelector("#chat-form button[type=submit]").disabled = false;
    const avatar = document.querySelector("#chat-avatar");
    avatar.replaceChildren();
    avatar.textContent = creator.initials;
    avatar.style.background = `linear-gradient(140deg, ${creator.color}, #433767)`;
    if (creator.avatarUrl) {
      const image = make("img");
      image.src = window.newsArsSession.assetUrl(creator.avatarUrl);
      image.alt = "";
      avatar.replaceChildren(image);
    }
    document.querySelector("#chat-name").textContent = creator.name;
    document.querySelector("#chat-profile-link").href =
      window.newsArsSession.profileUrl({ id: creator.id || conversation.userId, handle: creator.handle });
    document.querySelector("#chat-avatar-link").href =
      window.newsArsSession.profileUrl({ id: creator.id || conversation.userId, handle: creator.handle });
    document.querySelector("#chat-status").textContent = apiMode
      ? "Conversación de NewsArs"
      : "En línea · conversación de prueba";
    messageList.append(make("p", "chat-day-marker", apiMode ? "Mensajes" : "Hoy · Mensajes de demostración"));

    conversation.messages.forEach((message) => {
      const bubble = make("div", `chat-message${message.from === "me" ? " is-mine" : ""}`);
      if (message.author) {
        const author = make("a", "chat-message-author", message.author.name);
        author.href = window.newsArsSession.profileUrl({
          id: message.author.id,
          handle: message.author.handle,
        });
        bubble.append(author);
      }
      bubble.append(document.createTextNode(message.text));
      bubble.append(make("time", "", message.time));
      messageList.append(bubble);
    });
    messageList.scrollTop = messageList.scrollHeight;
  }

  function render() {
    renderConversationList();
    renderMessages();
  }

  function mapApiMessage(message, ownId) {
    return {
      id: String(message.id),
      from: Number(message.id_emisor) === Number(ownId) ? "me" : "them",
      text: message.contenido,
      author: message.autor ? {
        id: Number(message.autor.id),
        handle: message.autor.username,
        name: message.autor.nombre_completo,
      } : (Number(message.id_emisor) === Number(ownId) && window.newsArsSession.getUser()
        ? {
          id: Number(ownId),
          handle: window.newsArsSession.getUser().handle,
          name: window.newsArsSession.getUser().name,
        }
        : null),
      time: new Intl.DateTimeFormat("es", { hour: "2-digit", minute: "2-digit" }).format(new Date(message.creado_en)),
    };
  }

  async function loadConversation(userId) {
    loadingConversation = true;
    render();
    const result = await window.newsArsSession.apiRequest(`mensajes.php?id_usuario=${encodeURIComponent(userId)}`, {});
    let conversation = getConversation(userId);
    if (!conversation) {
      const profileResult = await window.newsArsSession.apiRequest(`perfil.php?id=${encodeURIComponent(userId)}`, {});
      const profile = profileResult.perfil;
      conversation = {
        id: String(userId),
        userId: Number(userId),
        unread: 0,
        lastMessage: "",
        messages: [],
        partner: {
          id: Number(profile.id),
          name: profile.nombre_completo,
          handle: profile.username,
          initials: profile.nombre_completo.split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase(),
          color: { morado: "#a68aff", azul: "#79b9ff", naranja: "#ffad76" }[profile.color_acento] || "#a68aff",
          avatarUrl: profile.avatar_url || "",
        },
      };
      conversations.unshift(conversation);
    }
    const ownId = window.newsArsSession.getUser()?.id;
    conversation.messages = (result.mensajes || []).map((message) => mapApiMessage(message, ownId));
    conversation.lastMessage = conversation.messages[conversation.messages.length - 1]?.text || "";
    conversation.unread = 0;
    activeConversationId = conversation.id;
    loadingConversation = false;
    render();
  }

  async function loadApiConversations() {
    const result = await window.newsArsSession.apiRequest("mensajes.php", {});
    const requestedId = requestedUserId || requestedConversationId;
    conversations = (result.conversaciones || []).map((item) => {
      const name = item.nombre_completo || "Creador NewsArs";
      return {
        id: String(item.id_usuario),
        userId: Number(item.id_usuario),
        unread: Number(item.no_leidos) || 0,
        lastMessage: item.ultimo_mensaje || "",
        messages: [],
        partner: {
          id: Number(item.id_usuario),
          name,
          handle: item.username,
          initials: name.split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase(),
          color: { morado: "#a68aff", azul: "#79b9ff", naranja: "#ffad76" }[item.color_acento] || "#a68aff",
          avatarUrl: item.avatar_url || "",
        },
      };
    });
    const selected = requestedId && conversations.find((item) => String(item.userId) === String(requestedId));
    if (requestedId) {
      await loadConversation(requestedId);
    } else if (selected) {
      await loadConversation(selected.userId);
    } else if (conversations[0]) {
      await loadConversation(conversations[0].userId);
    } else {
      render();
    }
  }

  search.addEventListener("input", renderConversationList);
  document.querySelector("#chat-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const input = document.querySelector("#chat-message-input");
    const text = input.value.trim();
    const conversation = getConversation(activeConversationId);
    if (!text || !conversation) return;

    if (apiMode) {
      try {
        const result = await window.newsArsSession.apiRequest("mensajes.php", {
          method: "POST",
          csrf: true,
          body: { id_usuario: conversation.userId, contenido: text },
        });
        const ownId = window.newsArsSession.getUser()?.id;
        conversation.messages.push(mapApiMessage({
          ...result.datos,
          creado_en: result.datos.creado_en || new Date().toISOString(),
        }, ownId));
        conversation.lastMessage = text;
      } catch (error) {
        window.showNewsArsToast(error.message);
        return;
      }
    } else {
      conversation.messages.push({
        id: `message-${Date.now()}`,
        from: "me",
        text,
        time: new Intl.DateTimeFormat("es", { hour: "2-digit", minute: "2-digit" }).format(new Date()),
      });
    }
    window.newsArsSession.record("Mensaje", {
      conversationId: conversation.id,
      recipient: getCreator(conversation.userId).name,
      text,
    });
    conversation.unread = 0;
    input.value = "";
    render();
    input.focus();
    window.showNewsArsToast(apiMode ? "Mensaje enviado." : "Mensaje añadido temporalmente a la conversación.");
  });

  if (apiMode) {
    document.querySelector(".local-demo-note").textContent = "Tus conversaciones se sincronizan con NewsArs.";
    conversationList.replaceChildren(make("p", "no-results", "Cargando conversaciones…"));
    document.querySelector("#chat-name").textContent = "Mensajes";
    document.querySelector("#chat-avatar").textContent = "✳";
    document.querySelector("#chat-status").textContent = "Consultando tus conversaciones…";
    document.querySelector("#chat-messages").replaceChildren();
    document.querySelector("#chat-form button[type=submit]").disabled = true;
    window.newsArsSession.whenReady()
      .then(() => window.newsArsSession.isAuthenticated() ? loadApiConversations() : null)
      .catch((error) => {
        document.querySelector("#chat-status").textContent = error.message;
        document.querySelector("#chat-form button[type=submit]").disabled = true;
        console.error("[NewsArs API] No se pudieron cargar las conversaciones.", error);
      });
  } else {
    activeConversationId = mockData.conversations.some((conversation) => conversation.id === requestedConversationId)
      ? requestedConversationId
      : mockData.conversations[0]?.id || "";
    render();
  }
})();
