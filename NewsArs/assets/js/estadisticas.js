"use strict";

(function () {
  const analytics = window.mockData.analytics;
  const chart = document.querySelector("#timeline-chart");
  const categoryList = document.querySelector("#category-performance-list");
  const postList = document.querySelector("#top-post-list");
  const categoryLabels = {
    news: "Noticias",
    art: "Arte / Ilustración",
    project: "Proyectos / DevLogs",
  };
  const metricKeys = ["reach", "impressions", "reactions", "comments", "saves", "followers"];
  let activeRange = "30";
  let activeCategory = "all";

  function make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) {
      element.className = className;
    }
    if (text !== undefined) {
      element.textContent = text;
    }
    return element;
  }

  function formatNumber(value) {
    return new Intl.NumberFormat("es").format(value);
  }

  function filteredDays() {
    if (activeRange === "all") {
      return analytics.daily;
    }
    return analytics.daily.slice(-Number(activeRange));
  }

  function valuesForDay(day, category) {
    if (category !== "all") {
      return day.categories[category];
    }
    return Object.values(day.categories).reduce((total, values) => {
      metricKeys.forEach((key) => {
        total[key] += values[key];
      });
      return total;
    }, Object.fromEntries(metricKeys.map((key) => [key, 0])));
  }

  function aggregate(days, category) {
    return days.reduce((total, day) => {
      const values = valuesForDay(day, category);
      metricKeys.forEach((key) => {
        total[key] += values[key];
      });
      return total;
    }, Object.fromEntries(metricKeys.map((key) => [key, 0])));
  }

  function filteredPosts(days) {
    const firstDate = days[0]?.date || "";
    return analytics.posts.filter((post) => (
      (activeCategory === "all" || post.category === activeCategory) &&
      post.date >= firstDate
    ));
  }

  function renderKpis(totals) {
    document.querySelector("#kpi-reach").textContent = formatNumber(totals.reach);
    document.querySelector("#kpi-impressions").textContent = formatNumber(totals.impressions);
    document.querySelector("#kpi-reactions").textContent = formatNumber(totals.reactions);
    document.querySelector("#kpi-comments").textContent = formatNumber(totals.comments);
    document.querySelector("#kpi-saves").textContent = formatNumber(totals.saves);
    document.querySelector("#kpi-followers").textContent = formatNumber(totals.followers);
    const engagement = totals.impressions
      ? ((totals.reactions + totals.comments + totals.saves) / totals.impressions) * 100
      : 0;
    document.querySelector("#kpi-engagement").textContent = `${engagement.toFixed(1)}%`;
  }

  function formatShortDate(value) {
    const date = new Date(`${value}T12:00:00`);
    return new Intl.DateTimeFormat("es", { day: "numeric", month: "short" }).format(date);
  }

  function createBuckets(days) {
    const bucketSize = Math.max(1, Math.ceil(days.length / 10));
    const buckets = [];
    for (let index = 0; index < days.length; index += bucketSize) {
      const group = days.slice(index, index + bucketSize);
      buckets.push({
        label: formatShortDate(group[0].date),
        ...aggregate(group, activeCategory),
      });
    }
    return buckets;
  }

  function renderTimeline(days) {
    const buckets = createBuckets(days);
    const maximum = Math.max(1, ...buckets.map((bucket) => Math.max(bucket.reach, bucket.impressions)));
    chart.replaceChildren();
    chart.style.setProperty("--bucket-count", String(Math.max(1, buckets.length)));
    const metricName = activeCategory === "all" ? "todas las categorías" : categoryLabels[activeCategory];
    chart.setAttribute("aria-label", `Alcance e impresiones de ${metricName} por periodo`);

    buckets.forEach((bucket) => {
      const group = make("div", "chart-bucket");
      const bars = make("div", "chart-bars");
      const reach = make("span", "chart-bar chart-bar-reach");
      const impressions = make("span", "chart-bar chart-bar-impressions");
      reach.style.height = `${Math.max(3, (bucket.reach / maximum) * 100)}%`;
      impressions.style.height = `${Math.max(3, (bucket.impressions / maximum) * 100)}%`;
      reach.title = `Alcance: ${formatNumber(bucket.reach)}`;
      impressions.title = `Impresiones: ${formatNumber(bucket.impressions)}`;
      bars.append(reach, impressions);
      group.append(bars, make("span", "chart-bucket-label", bucket.label));
      chart.append(group);
    });

    const rangeLabel = activeRange === "all" ? "todo el periodo de prueba" : `los últimos ${activeRange} días`;
    document.querySelector("#timeline-subtitle").textContent = `Actividad de ${metricName} · ${rangeLabel}`;
  }

  function renderCategoryBreakdown(days) {
    categoryList.replaceChildren();
    const keys = activeCategory === "all"
      ? ["news", "art", "project"]
      : [activeCategory];
    const values = keys.map((key) => ({
      key,
      interactions: days.reduce((sum, day) => {
        const category = day.categories[key];
        return sum + category.reactions + category.comments + category.saves;
      }, 0),
    }));
    const maximum = Math.max(1, ...values.map((item) => item.interactions));

    values.forEach((item) => {
      const row = make("div", "category-performance-item");
      const label = make("span", "category-performance-label", categoryLabels[item.key]);
      const track = make("span", "category-performance-track");
      const bar = make("span", `category-performance-fill category-${item.key}`);
      bar.style.width = `${Math.max(1, (item.interactions / maximum) * 100)}%`;
      bar.title = `${formatNumber(item.interactions)} interacciones`;
      track.append(bar);
      row.append(label, track, make("strong", "category-performance-value", formatNumber(item.interactions)));
      categoryList.append(row);
    });
  }

  function postInteractions(post) {
    return post.reactions + post.comments + post.saves;
  }

  function renderTopPosts(days) {
    const posts = filteredPosts(days)
      .sort((first, second) => postInteractions(second) - postInteractions(first))
      .slice(0, 5);
    postList.replaceChildren();
    if (!posts.length) {
      postList.append(make("p", "no-results", "No hay publicaciones de muestra para estos filtros."));
      return;
    }

    posts.forEach((post) => {
      const item = make("article", "top-post-item");
      const copy = make("div", "top-post-copy");
      copy.append(
        make("span", "", `${categoryLabels[post.category]} · ${formatShortDate(post.date)}`),
        make("strong", "", post.title),
      );
      const metrics = make("div", "top-post-metrics");
      [
        ["Alcance", post.reach],
        ["Impresiones", post.impressions],
        ["Interacciones", postInteractions(post)],
      ].forEach(([label, value]) => {
        const metric = make("span");
        metric.append(make("b", "", formatNumber(value)), document.createTextNode(label));
        metrics.append(metric);
      });
      item.append(copy, metrics);
      postList.append(item);
    });
  }

  function render() {
    const days = filteredDays();
    renderKpis(aggregate(days, activeCategory));
    renderTimeline(days);
    renderCategoryBreakdown(days);
    renderTopPosts(days);
  }

  document.querySelectorAll("[data-stats-range]").forEach((button) => {
    button.addEventListener("click", () => {
      activeRange = button.dataset.statsRange;
      document.querySelectorAll("[data-stats-range]").forEach((filter) => {
        const selected = filter === button;
        filter.classList.toggle("is-active", selected);
        filter.setAttribute("aria-pressed", String(selected));
      });
      window.newsArsSession.record("Periodo de estadísticas filtrado", { range: activeRange });
      render();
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
      window.newsArsSession.record("Categoría de estadísticas filtrada", { category: activeCategory });
      render();
    });
  });

  render();
})();
