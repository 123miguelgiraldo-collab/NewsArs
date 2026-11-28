"use strict";

(function () {
  const mockData = window.mockData;
  const queryInput = document.querySelector("#explore-query");
  const results = document.querySelector("#explore-results");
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

  function queryMatches(post, query) {
    const text = [post.title, post.description, post.author.name, post.author.handle, post.tags.join(" ")].join(" ");
    return text.toLowerCase().includes(query.toLowerCase());
  }

  function renderTags() {
    const container = document.querySelector("#explore-trending-tags");
    container.replaceChildren();
    mockData.trendingTags.forEach((trend) => {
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
  }

  function renderResults() {
    const query = queryInput.value.trim();
    const posts = mockData.feedPosts
      .filter((post) => categoryMatches(post) && queryMatches(post, query))
      .sort((first, second) => second.reactions - first.reactions);
    results.replaceChildren();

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
      copy.append(make("span", "", post.type === "news" ? "Noticia" : post.type === "project" ? "Proyecto" : "Arte"));
      copy.append(make("h3", "", post.title));
      link.append(art, copy);
      results.append(link);
    });
  }

  function renderCreators() {
    const container = document.querySelector("#explore-creators");
    container.replaceChildren();
    mockData.creators.forEach((creator) => {
      const row = make("div", "creator-row");
      const avatar = make("span", "mock-avatar", creator.initials);
      avatar.style.background = `linear-gradient(140deg, ${creator.color}, #433767)`;
      const copy = make("div", "creator-row-copy");
      copy.append(make("strong", "", creator.name), make("span", "", `${creator.role} · @${creator.handle}`));
      const button = make("button", "creator-follow", creator.followed ? "Siguiendo" : "Seguir");
      button.type = "button";
      button.setAttribute("aria-pressed", String(creator.followed));
      button.addEventListener("click", () => {
        creator.followed = !creator.followed;
        // TODO [BACKEND]: Guardar la relación en PHP / MariaDB (tabla seguidores).
        renderCreators();
        window.showNewsArsToast(creator.followed ? `Ahora sigues a ${creator.name}.` : `Dejaste de seguir a ${creator.name}.`);
      });
      row.append(avatar, copy, button);
      container.append(row);
    });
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
  document.querySelector("#explore-feature-note").textContent =
    `${featured.title}. ${featured.description}`;
  renderTags();
  renderCreators();
  renderResults();
})();
