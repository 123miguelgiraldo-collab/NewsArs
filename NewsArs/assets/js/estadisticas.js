"use strict";

(function () {
  const apiMode = window.newsArsSession.isApiMode();
  const chart = document.querySelector("#timeline-chart");
  const categoryList = document.querySelector("#category-performance-list");
  const postList = document.querySelector("#top-post-list");
  const metricsGrid = document.querySelector("#community-metrics");
  const metricKeys = ["publicaciones", "reacciones", "comentarios", "guardados", "seguidores"];
  const categoryLabels = {
    noticia: "Noticias",
    arte: "Arte / Ilustración",
    proyecto: "Proyectos",
    devlog: "DevLogs",
    texto: "Textos",
    historia: "Historias",
    comic: "Mini cómics",
  };
  let activeRange = "30d";
  let activeCategory = "all";
  let latestRequest = 0;

  function make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function formatNumber(value) {
    return new Intl.NumberFormat("es").format(Number(value) || 0);
  }

  function formatShortDate(value) {
    const date = new Date(`${value}T12:00:00`);
    return Number.isNaN(date.getTime())
      ? value
      : new Intl.DateTimeFormat("es", { day: "numeric", month: "short" }).format(date);
  }

  function interactions(row) {
    return Number(row.reacciones || 0) + Number(row.comentarios || 0) + Number(row.guardados || 0);
  }

  function renderPersonalMetrics(metrics) {
    document.querySelector("#kpi-posts").textContent = formatNumber(metrics.publicaciones);
    document.querySelector("#kpi-reactions").textContent = formatNumber(metrics.reacciones);
    document.querySelector("#kpi-comments").textContent = formatNumber(metrics.comentarios);
    document.querySelector("#kpi-saves").textContent = formatNumber(metrics.guardados);
    document.querySelector("#kpi-followers").textContent = formatNumber(metrics.seguidores);
  }

  function renderCommunityMetrics(metrics) {
    metricsGrid.replaceChildren();
    metricKeys.forEach((key) => {
      const item = make("div", "stats-community-metric");
      item.append(
        make("strong", "", formatNumber(metrics[key])),
        make("span", "", {
          publicaciones: "Publicaciones",
          reacciones: "Reacciones",
          comentarios: "Comentarios",
          guardados: "Guardados",
          seguidores: "Nuevos seguidores",
        }[key]),
      );
      metricsGrid.append(item);
    });
  }

  function renderTimeline(activity) {
    chart.replaceChildren();
    if (!activity.length) {
      chart.append(make("p", "no-results stats-empty-chart", "Sin actividad registrada en este periodo."));
      chart.style.setProperty("--bucket-count", "1");
      return;
    }

    const bucketSize = Math.max(1, Math.ceil(activity.length / 10));
    const buckets = [];
    for (let index = 0; index < activity.length; index += bucketSize) {
      const days = activity.slice(index, index + bucketSize);
      buckets.push({
        label: formatShortDate(days[0].fecha),
        publicaciones: days.reduce((total, day) => total + Number(day.publicaciones || 0), 0),
        interacciones: days.reduce((total, day) => total + interactions(day), 0),
      });
    }

    const maximum = Math.max(0, ...buckets.map((bucket) => Math.max(bucket.publicaciones, bucket.interacciones)));
    chart.style.setProperty("--bucket-count", String(buckets.length));
    buckets.forEach((bucket) => {
      const group = make("div", "chart-bucket");
      const bars = make("div", "chart-bars");
      const posts = make("span", "chart-bar chart-bar-posts");
      const actions = make("span", "chart-bar chart-bar-interactions");
      posts.style.height = maximum ? `${(bucket.publicaciones / maximum) * 100}%` : "0";
      actions.style.height = maximum ? `${(bucket.interacciones / maximum) * 100}%` : "0";
      posts.title = `Publicaciones: ${formatNumber(bucket.publicaciones)}`;
      actions.title = `Interacciones: ${formatNumber(bucket.interacciones)}`;
      bars.append(posts, actions);
      group.append(bars, make("span", "chart-bucket-label", bucket.label));
      chart.append(group);
    });
  }

  function renderCategories(categories) {
    categoryList.replaceChildren();
    const visibleCategories = activeCategory === "all"
      ? categories
      : categories.filter((item) => item.categoria === activeCategory);
    const maxInteractions = Math.max(0, ...visibleCategories.map(interactions));
    visibleCategories.forEach((item) => {
      const row = make("div", "category-performance-item");
      const label = make("span", "category-performance-label", categoryLabels[item.categoria] || item.categoria);
      const track = make("span", "category-performance-track");
      const bar = make("span", `category-performance-fill category-${item.categoria}`);
      const total = interactions(item);
      bar.style.width = maxInteractions ? `${(total / maxInteractions) * 100}%` : "0";
      bar.title = `${formatNumber(total)} interacciones`;
      track.append(bar);
      row.append(label, track, make("strong", "category-performance-value", formatNumber(total)));
      categoryList.append(row);
    });
  }

  function renderTopPosts(posts) {
    postList.replaceChildren();
    if (!posts.length) {
      postList.append(make("p", "no-results", "No hay publicaciones en este periodo y categoría."));
      return;
    }

    posts.forEach((post) => {
      const item = make("article", "top-post-item");
      const copy = make("div", "top-post-copy");
      copy.append(
        make("span", "", `${categoryLabels[post.categoria] || post.categoria} · ${formatShortDate(String(post.creado_en).slice(0, 10))}`),
        make("strong", "", post.titulo),
      );
      const counts = make("div", "top-post-metrics");
      [
        ["Reacciones", post.reacciones],
        ["Comentarios", post.comentarios],
        ["Guardados", post.guardados],
      ].forEach(([label, value]) => {
        const metric = make("span");
        metric.append(make("b", "", formatNumber(value)), document.createTextNode(label));
        counts.append(metric);
      });
      item.append(copy, counts);
      postList.append(item);
    });
  }

  function render(statistics) {
    renderPersonalMetrics(statistics.usuario);
    renderCommunityMetrics(statistics.comunidad);
    renderTimeline(statistics.actividad);
    renderCategories(statistics.por_categoria);
    renderTopPosts(statistics.publicaciones_destacadas);
  }

  async function loadStatistics() {
    if (apiMode && !window.newsArsSession.isAuthenticated()) return;
    const requestId = ++latestRequest;
    const status = document.querySelector("#stats-status");
    const source = document.querySelector("#stats-source");
    const indicators = document.querySelector(".stats-kpi-grid");
    indicators.setAttribute("aria-busy", "true");
    status.textContent = "Consultando estadísticas reales…";

    try {
      const query = new URLSearchParams({ rango: activeRange, categoria: activeCategory });
      const result = await window.newsArsSession.apiRequest(`estadisticas.php?${query}`, {});
      if (requestId !== latestRequest) return;
      const statistics = result.datos?.estadisticas || result.estadisticas;
      if (!statistics || !statistics.usuario || !statistics.comunidad) {
        throw new Error("La respuesta de estadísticas no tiene el formato esperado.");
      }
      render(statistics);
      source.textContent = "Datos consultados en NewsArs";
      status.textContent = "Métricas calculadas desde publicaciones e interacciones registradas.";
    } catch (error) {
      if (requestId !== latestRequest) return;
      source.textContent = "Estadísticas no disponibles";
      status.textContent = `No se pudieron cargar las métricas: ${error.message}`;
      console.error("[NewsArs API] No se pudieron cargar las estadísticas.", error);
    } finally {
      if (requestId === latestRequest) {
        indicators.setAttribute("aria-busy", "false");
      }
    }
  }

  document.querySelectorAll("[data-stats-range]").forEach((button) => {
    button.addEventListener("click", () => {
      activeRange = button.dataset.statsRange;
      document.querySelectorAll("[data-stats-range]").forEach((filter) => {
        const selected = filter === button;
        filter.classList.toggle("is-active", selected);
        filter.setAttribute("aria-pressed", String(selected));
      });
      loadStatistics();
    });
  });

  document.querySelectorAll("[data-stats-category]").forEach((button) => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.statsCategory;
      document.querySelectorAll("[data-stats-category]").forEach((filter) => {
        const selected = filter === button;
        filter.classList.toggle("is-active", selected);
        filter.setAttribute("aria-pressed", String(selected));
      });
      loadStatistics();
    });
  });

  if (!apiMode) {
    document.querySelector("#stats-source").textContent = "Conecta tu cuenta para ver datos reales";
    document.querySelector("#stats-status").textContent =
      "Las métricas reales requieren una sesión activa y conexión con NewsArs.";
    document.querySelector(".stats-kpi-grid").setAttribute("aria-busy", "false");
  } else {
    loadStatistics();
  }
})();
