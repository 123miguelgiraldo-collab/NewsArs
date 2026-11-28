"use strict";

(function () {
  const mockData = window.mockData;
  const conversationList = document.querySelector("#conversation-list");
  const search = document.querySelector("#chat-search");
  const requestedConversationId = new URLSearchParams(window.location.search).get("conversation");
  let activeConversationId = mockData.conversations.some((conversation) => conversation.id === requestedConversationId)
    ? requestedConversationId
    : mockData.conversations[0]?.id || "";

  function make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function getCreator(userId) {
    return mockData.creators.find((creator) => creator.id === userId);
  }

  function getConversation(conversationId) {
    return mockData.conversations.find((conversation) => conversation.id === conversationId);
  }

  function getLastMessage(conversation) {
    return conversation.messages[conversation.messages.length - 1]?.text || "Inicia una conversación.";
  }

  function renderConversationList() {
    const query = search.value.trim().toLowerCase();
    conversationList.replaceChildren();
    const conversations = mockData.conversations.filter((conversation) => {
      const creator = getCreator(conversation.userId);
      return creator && `${creator.name} ${creator.handle} ${getLastMessage(conversation)}`.toLowerCase().includes(query);
    });

    conversations.forEach((conversation) => {
      const creator = getCreator(conversation.userId);
      const button = make("button", `conversation-item${conversation.id === activeConversationId ? " is-active" : ""}`);
      button.type = "button";
      button.setAttribute("aria-pressed", String(conversation.id === activeConversationId));
      const avatar = make("span", "mock-avatar", creator.initials);
      avatar.style.background = `linear-gradient(140deg, ${creator.color}, #433767)`;
      const preview = make("span", "conversation-preview");
      preview.append(make("strong", "", creator.name), make("span", "", getLastMessage(conversation)));
      button.append(avatar, preview);
      if (conversation.unread > 0) {
        button.append(make("span", "conversation-unread", String(conversation.unread)));
      }
      button.addEventListener("click", () => {
        activeConversationId = conversation.id;
        conversation.unread = 0;
        render();
      });
      conversationList.append(button);
    });

    if (!conversations.length) {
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
      document.querySelector("#chat-status").textContent = "Aquí aparecerán tus mensajes";
      document.querySelector("#chat-form button[type=submit]").disabled = true;
      return;
    }

    document.querySelector("#chat-form button[type=submit]").disabled = false;
    const avatar = document.querySelector("#chat-avatar");
    avatar.textContent = creator.initials;
    avatar.style.background = `linear-gradient(140deg, ${creator.color}, #433767)`;
    document.querySelector("#chat-name").textContent = creator.name;
    document.querySelector("#chat-status").textContent = "En línea · conversación de prueba";
    messageList.append(make("p", "chat-day-marker", "Hoy · Mensajes de demostración"));

    conversation.messages.forEach((message) => {
      const bubble = make("div", `chat-message${message.from === "me" ? " is-mine" : ""}`);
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

  search.addEventListener("input", renderConversationList);
  document.querySelector("#chat-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = document.querySelector("#chat-message-input");
    const text = input.value.trim();
    const conversation = getConversation(activeConversationId);
    if (!text || !conversation) return;

    conversation.messages.push({
      id: `message-${Date.now()}`,
      from: "me",
      text,
      time: new Intl.DateTimeFormat("es", { hour: "2-digit", minute: "2-digit" }).format(new Date()),
    });
    window.newsArsSession.record("Mensaje", {
      conversationId: conversation.id,
      recipient: getCreator(conversation.userId).name,
      text,
    });
    conversation.unread = 0;
    // TODO [BACKEND/BD]: Enviar el mensaje y aplicar reglas de privacidad.
    input.value = "";
    render();
    input.focus();
    window.showNewsArsToast("Mensaje añadido temporalmente a la conversación.");
  });

  render();
})();
