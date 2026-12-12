"use strict";

(function () {
  const canvas = document.querySelector("#composition-canvas");
  const context = canvas.getContext("2d");
  const strokeBuffer = document.createElement("canvas");
  const status = document.querySelector("#studio-status");
  const pageStrip = document.querySelector("#page-strip");
  const layerList = document.querySelector("#layer-list");
  const layerSelect = document.querySelector("#selected-layer");
  const previewDialog = document.querySelector("#studio-preview-dialog");
  const previewImage = document.querySelector("#studio-preview-image");
  const downloadLink = document.querySelector("#download-preview");
  const imageCache = new Map();
  const objectUrls = new Set();
  const persistentImageSources = new Map();
  const imagePersistenceReads = new Map();
  let canvasRenderFrame = 0;
  const pageFormats = {
    post: { label: "Post cuadrado", width: 1200, height: 1200 },
    story: { label: "Historia vertical", width: 960, height: 1706 },
    banner: { label: "Banner horizontal", width: 1600, height: 600 },
  };
  const templates = {
    news: {
      label: "Noticia de comunidad",
      colors: ["#17172a", "#42336b", "#142238"],
      accent: "#ffad76",
      layers: [
        { type: "frame", label: "Marco orbital", x: 5, y: 7, width: 90, height: 86, color: "#b99aff", opacity: 76 },
        { type: "sticker", label: "Destello", text: "✦", x: 78, y: 12, width: 12, height: 17, fontSize: 91, color: "#ffad76" },
        { type: "text", label: "Titular", text: "Una idea puede cambiarlo todo", x: 10, y: 28, width: 74, height: 26, fontSize: 61, color: "#f6f1ff" },
        { type: "text", label: "Bajada", text: "Noticias y mundos posibles, construidos en comunidad.", x: 11, y: 62, width: 70, height: 16, fontSize: 25, color: "#d8d0eb" },
      ],
    },
    art: {
      label: "Obra / Ilustración",
      colors: ["#21203b", "#51417b", "#122d42"],
      accent: "#8bc5ff",
      layers: [
        { type: "circle", label: "Planeta de color", x: 55, y: 17, width: 35, height: 56, color: "#ffad76", opacity: 88 },
        { type: "frame", label: "Borde de obra", x: 4, y: 5, width: 92, height: 90, color: "#8bc5ff", opacity: 60 },
        { type: "text", label: "Título de obra", text: "Atlas de lo invisible", x: 9, y: 72, width: 78, height: 16, fontSize: 52, color: "#f8f2ff" },
      ],
    },
    cover: {
      label: "Portada / Banner",
      colors: ["#a95853", "#684c91", "#263f65"],
      accent: "#ffc18f",
      layers: [
        { type: "rectangle", label: "Panel de portada", x: 4, y: 10, width: 43, height: 80, color: "#161522", opacity: 82 },
        { type: "sticker", label: "Estrella guía", text: "✳", x: 73, y: 15, width: 18, height: 25, fontSize: 120, color: "#ffbd85" },
        { type: "text", label: "Nombre del mundo", text: "BRUMA ALTA", x: 9, y: 36, width: 76, height: 20, fontSize: 64, color: "#fff2e8" },
        { type: "text", label: "Subtítulo", text: "Una ciudad suspendida entre nubes.", x: 10, y: 62, width: 72, height: 16, fontSize: 25, color: "#e5d7ef" },
      ],
    },
    comic: {
      label: "Mini cómic",
      colors: ["#f8f4ec", "#fffdf9", "#eee7f5"],
      accent: "#8e6bb5",
      layers: [
        { type: "text", label: "Título del cómic", text: "UN MUNDO EN VIÑETAS", x: 8, y: 5, width: 84, height: 12, fontSize: 48, fontFamily: "Georgia", color: "#39264f" },
        { type: "rectangle", label: "Fondo viñeta 1", x: 7, y: 21, width: 40, height: 30, color: "#ffffff" },
        { type: "frame", label: "Marco viñeta 1", x: 7, y: 21, width: 40, height: 30, color: "#8e6bb5" },
        { type: "text", label: "Viñeta 1", text: "1 · Escena y diálogo", x: 10, y: 29, width: 34, height: 13, fontSize: 25, color: "#39264f" },
        { type: "rectangle", label: "Fondo viñeta 2", x: 53, y: 21, width: 40, height: 30, color: "#ffffff" },
        { type: "frame", label: "Marco viñeta 2", x: 53, y: 21, width: 40, height: 30, color: "#8e6bb5" },
        { type: "text", label: "Viñeta 2", text: "2 · Escena y diálogo", x: 56, y: 29, width: 34, height: 13, fontSize: 25, color: "#39264f" },
        { type: "rectangle", label: "Fondo viñeta 3", x: 7, y: 57, width: 40, height: 30, color: "#ffffff" },
        { type: "frame", label: "Marco viñeta 3", x: 7, y: 57, width: 40, height: 30, color: "#8e6bb5" },
        { type: "text", label: "Viñeta 3", text: "3 · Escena y diálogo", x: 10, y: 65, width: 34, height: 13, fontSize: 25, color: "#39264f" },
        { type: "rectangle", label: "Fondo viñeta 4", x: 53, y: 57, width: 40, height: 30, color: "#ffffff" },
        { type: "frame", label: "Marco viñeta 4", x: 53, y: 57, width: 40, height: 30, color: "#8e6bb5" },
        { type: "text", label: "Viñeta 4", text: "4 · Escena y diálogo", x: 56, y: 65, width: 34, height: 13, fontSize: 25, color: "#39264f" },
      ],
    },
  };
  const paletteGroups = [
    { name: "Morados", colors: ["#35105f", "#55228a", "#7540b5", "#9569d1", "#bd9cff", "#e2d4ff"] },
    { name: "Azules", colors: ["#102b52", "#16477d", "#2475b5", "#419dd8", "#72b9ff", "#c5e5ff"] },
    { name: "Naranjas", colors: ["#61270e", "#964013", "#c95c1d", "#ed8140", "#ffad76", "#ffdcc3"] },
    { name: "Rojos", colors: ["#511a2a", "#832538", "#b6384d", "#df5861", "#ff8790", "#ffd0d0"] },
    { name: "Verdes", colors: ["#153b31", "#21604b", "#2c8964", "#4caf83", "#84d9b3", "#d0f4e3"] },
    { name: "Amarillos", colors: ["#554113", "#85651a", "#b28a22", "#d3ae3a", "#f0d477", "#fff1bd"] },
    { name: "Pasteles", colors: ["#ffc5d4", "#ffd3b4", "#fff0a8", "#c2efcf", "#bce7f3", "#e2d1ff"] },
    { name: "Neutros", colors: ["#17161d", "#302e38", "#514e5a", "#817d89", "#c2bec9", "#f6f3fa"] },
  ];
  const defaultFilters = { brightness: 100, contrast: 100, saturation: 100, grayscale: 0 };
  const brushStyles = {
    pencil: { width: 0.8, opacity: 0.78, cap: "round", blur: 0 },
    ink: { width: 1, opacity: 1, cap: "round", blur: 0 },
    marker: { width: 2.2, opacity: 0.34, cap: "square", blur: 0 },
    soft: { width: 1.35, opacity: 0.46, cap: "round", blur: 0.9 },
  };
  const project = {
    name: "Mi proyecto creativo",
    databaseId: null,
    pages: [],
    activePageId: "",
    recentColors: [],
  };
  let nextPageId = 1;
  let nextLayerId = 1;
  let activeColor = "#bd9cff";
  let brushSize = 12;
  let brushType = "pencil";
  let canvasMode = "select";
  let dragState = null;
  let currentStroke = null;
  const pageCardNodes = new Map();

  if (!context) {
    throw new Error("NewsArs Studio necesita soporte de canvas en este navegador.");
  }

  function makeLayer(values) {
    return {
      id: `layer-${nextLayerId++}`,
      type: values.type,
      label: values.label || values.text || "Elemento",
      text: values.text || "",
      x: values.x ?? 12,
      y: values.y ?? 12,
      width: values.width ?? 30,
      height: values.height ?? 18,
      fontSize: values.fontSize ?? 38,
      fontFamily: values.fontFamily || "Arial",
      fontWeight: values.fontWeight ?? 700,
      fontStyle: values.fontStyle || "normal",
      color: values.color || "#f6f1ff",
      opacity: values.opacity ?? 100,
      align: values.align || "left",
      src: values.src || "",
    };
  }

  function makePage(format, templateKey = null) {
    const key = Object.prototype.hasOwnProperty.call(templates, templateKey) ? templateKey : null;
    const page = {
      id: `page-${nextPageId++}`,
      format: Object.prototype.hasOwnProperty.call(pageFormats, format) ? format : "post",
      templateKey: key,
      backgroundOverride: "",
      layers: key ? templates[key].layers.map((layer) => makeLayer(layer)) : [],
      selectedLayerId: "",
      strokes: [],
      undoStack: [],
      redoStack: [],
      filters: { ...defaultFilters },
    };
    page.selectedLayerId = page.layers[0]?.id || "";
    return page;
  }

  function getActivePage() {
    return project.pages.find((page) => page.id === project.activePageId) || project.pages[0] || null;
  }

  function getActivePageIndex() {
    return project.pages.findIndex((page) => page.id === project.activePageId);
  }

  function getSelectedLayer() {
    const page = getActivePage();
    return page?.layers.find((layer) => layer.id === page.selectedLayerId) || null;
  }

  function setStatus(message) {
    status.textContent = message;
  }

  function projectSummary() {
    return {
      projectName: project.name,
      activePage: getActivePageIndex() + 1,
      pageCount: project.pages.length,
      pages: project.pages.map((page, index) => ({
        number: index + 1,
        format: pageFormats[page.format].label,
        layers: page.layers.length,
        strokes: page.strokes.length,
      })),
    };
  }

  function recordAction(type, details) {
    window.newsArsSession.record(type, {
      ...details,
      ...projectSummary(),
    });
  }

  function layerBounds(layer, width, height) {
    return {
      x: width * layer.x / 100,
      y: height * layer.y / 100,
      width: width * layer.width / 100,
      height: height * layer.height / 100,
    };
  }

  function filterValue(filters) {
    return `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturation}%) grayscale(${filters.grayscale}%)`;
  }

  function drawWrappedText(targetContext, text, x, y, maxWidth, lineHeight) {
    const words = text.split(/\s+/);
    let line = "";
    let lineNumber = 0;
    words.forEach((word) => {
      const candidate = line ? `${line} ${word}` : word;
      if (line && targetContext.measureText(candidate).width > maxWidth) {
        targetContext.fillText(line, x, y + lineNumber * lineHeight, maxWidth);
        line = word;
        lineNumber += 1;
      } else {
        line = candidate;
      }
    });
    if (line) {
      targetContext.fillText(line, x, y + lineNumber * lineHeight, maxWidth);
    }
  }

  function drawPolygon(targetContext, points, bounds) {
    targetContext.beginPath();
    points.forEach(([x, y], index) => {
      const pointX = bounds.x + x * bounds.width;
      const pointY = bounds.y + y * bounds.height;
      if (index === 0) targetContext.moveTo(pointX, pointY);
      else targetContext.lineTo(pointX, pointY);
    });
    targetContext.closePath();
    targetContext.fill();
  }

  function drawLayer(targetContext, layer, width, height) {
    const bounds = layerBounds(layer, width, height);
    const scale = width / 1200;
    targetContext.save();
    targetContext.globalAlpha = layer.opacity / 100;
    targetContext.fillStyle = layer.color;
    targetContext.strokeStyle = layer.color;

    if (layer.type === "text") {
      const fontStyle = layer.fontStyle === "italic" ? "italic " : "";
      const fontWeight = Number(layer.fontWeight) || 700;
      const fontFamily = layer.fontFamily || "Arial";
      targetContext.font = `${fontStyle}${fontWeight} ${layer.fontSize * scale}px "${fontFamily}", Arial, sans-serif`;
      targetContext.textBaseline = "top";
      targetContext.textAlign = layer.align;
      const textX = layer.align === "center"
        ? bounds.x + bounds.width / 2
        : layer.align === "right" ? bounds.x + bounds.width : bounds.x;
      drawWrappedText(targetContext, layer.text, textX, bounds.y, bounds.width, layer.fontSize * scale * 1.18);
    } else if (layer.type === "sticker") {
      targetContext.font = `${layer.fontSize * scale}px "Segoe UI Symbol", "Segoe UI", sans-serif`;
      targetContext.textBaseline = "top";
      targetContext.fillText(layer.text, bounds.x, bounds.y, bounds.width);
    } else if (layer.type === "circle" || layer.type === "ellipse") {
      targetContext.beginPath();
      targetContext.ellipse(
        bounds.x + bounds.width / 2,
        bounds.y + bounds.height / 2,
        bounds.width / 2,
        bounds.height / 2,
        0,
        0,
        Math.PI * 2,
      );
      targetContext.fill();
    } else if (layer.type === "roundedRectangle") {
      const radius = Math.min(bounds.width, bounds.height) * 0.18;
      targetContext.beginPath();
      targetContext.moveTo(bounds.x + radius, bounds.y);
      targetContext.lineTo(bounds.x + bounds.width - radius, bounds.y);
      targetContext.quadraticCurveTo(bounds.x + bounds.width, bounds.y, bounds.x + bounds.width, bounds.y + radius);
      targetContext.lineTo(bounds.x + bounds.width, bounds.y + bounds.height - radius);
      targetContext.quadraticCurveTo(bounds.x + bounds.width, bounds.y + bounds.height, bounds.x + bounds.width - radius, bounds.y + bounds.height);
      targetContext.lineTo(bounds.x + radius, bounds.y + bounds.height);
      targetContext.quadraticCurveTo(bounds.x, bounds.y + bounds.height, bounds.x, bounds.y + bounds.height - radius);
      targetContext.lineTo(bounds.x, bounds.y + radius);
      targetContext.quadraticCurveTo(bounds.x, bounds.y, bounds.x + radius, bounds.y);
      targetContext.closePath();
      targetContext.fill();
    } else if (layer.type === "triangle") {
      drawPolygon(targetContext, [[0.5, 0], [1, 1], [0, 1]], bounds);
    } else if (layer.type === "diamond") {
      drawPolygon(targetContext, [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]], bounds);
    } else if (layer.type === "hexagon") {
      drawPolygon(targetContext, [[0.25, 0], [0.75, 0], [1, 0.5], [0.75, 1], [0.25, 1], [0, 0.5]], bounds);
    } else if (layer.type === "star") {
      const points = [];
      for (let index = 0; index < 10; index += 1) {
        const radius = index % 2 === 0 ? 0.5 : 0.22;
        const angle = -Math.PI / 2 + index * Math.PI / 5;
        points.push([0.5 + Math.cos(angle) * radius, 0.5 + Math.sin(angle) * radius]);
      }
      drawPolygon(targetContext, points, bounds);
    } else if (layer.type === "arrow") {
      drawPolygon(targetContext, [[0, 0.32], [0.62, 0.32], [0.62, 0], [1, 0.5], [0.62, 1], [0.62, 0.68], [0, 0.68]], bounds);
    } else if (layer.type === "line") {
      targetContext.lineWidth = Math.max(2, width * 0.004);
      targetContext.beginPath();
      targetContext.moveTo(bounds.x, bounds.y + bounds.height / 2);
      targetContext.lineTo(bounds.x + bounds.width, bounds.y + bounds.height / 2);
      targetContext.stroke();
    } else if (layer.type === "frame") {
      targetContext.lineWidth = Math.max(2, width * 0.0035);
      targetContext.strokeRect(bounds.x, bounds.y, bounds.width, bounds.height);
    } else if (layer.type === "image") {
      const image = imageCache.get(layer.src);
      if (image?.complete && image.naturalWidth) {
        const scale = Math.min(bounds.width / image.naturalWidth, bounds.height / image.naturalHeight);
        const imageWidth = image.naturalWidth * scale;
        const imageHeight = image.naturalHeight * scale;
        targetContext.drawImage(
          image,
          bounds.x + (bounds.width - imageWidth) / 2,
          bounds.y + (bounds.height - imageHeight) / 2,
          imageWidth,
          imageHeight,
        );
      }
    } else {
      targetContext.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);
    }
    targetContext.restore();
  }

  function cloneStrokes(strokes) {
    return strokes.map((stroke) => ({
      ...stroke,
      points: stroke.points.map((point) => ({ ...point })),
    }));
  }

  function drawStrokes(targetContext, page, width, height) {
    targetContext.clearRect(0, 0, width, height);
    page.strokes.forEach((stroke) => {
      if (!stroke.points.length) {
        return;
      }
      const brush = brushStyles[stroke.brushType] || brushStyles.pencil;
      targetContext.save();
      targetContext.globalCompositeOperation = stroke.erase ? "destination-out" : "source-over";
      targetContext.globalAlpha = stroke.erase ? 1 : brush.opacity;
      targetContext.strokeStyle = stroke.color;
      targetContext.fillStyle = stroke.color;
      targetContext.lineWidth = stroke.size * width / 1200 * brush.width;
      targetContext.lineCap = brush.cap;
      targetContext.lineJoin = "round";
      targetContext.shadowColor = brush.blur ? stroke.color : "transparent";
      targetContext.shadowBlur = stroke.size * width / 1200 * brush.blur;
      targetContext.beginPath();
      targetContext.moveTo(stroke.points[0].x * width, stroke.points[0].y * height);
      if (stroke.points.length === 1) {
        targetContext.arc(
          stroke.points[0].x * width,
          stroke.points[0].y * height,
          (stroke.size * width / 1200 * brush.width) / 2,
          0,
          Math.PI * 2,
        );
        targetContext.fill();
      } else {
        stroke.points.slice(1).forEach((point) => {
          targetContext.lineTo(point.x * width, point.y * height);
        });
        targetContext.stroke();
      }
      targetContext.restore();
    });
  }

  function renderComposition(targetCanvas, page, showSelection) {
    const targetContext = targetCanvas.getContext("2d");
    const width = targetCanvas.width;
    const height = targetCanvas.height;
    targetContext.save();
    targetContext.filter = filterValue(page.filters);
    targetContext.clearRect(0, 0, width, height);

    if (page.backgroundOverride) {
      targetContext.fillStyle = page.backgroundOverride;
      targetContext.fillRect(0, 0, width, height);
    } else if (page.templateKey && templates[page.templateKey]) {
      const template = templates[page.templateKey];
      const background = targetContext.createLinearGradient(0, 0, width, height);
      background.addColorStop(0, template.colors[0]);
      background.addColorStop(0.55, template.colors[1]);
      background.addColorStop(1, template.colors[2]);
      targetContext.fillStyle = background;
      targetContext.fillRect(0, 0, width, height);

      const glow = targetContext.createRadialGradient(
        width * 0.76,
        height * 0.27,
        0,
        width * 0.76,
        height * 0.27,
        Math.max(width, height) * 0.58,
      );
      glow.addColorStop(0, `${template.accent}44`);
      glow.addColorStop(1, `${template.accent}00`);
      targetContext.fillStyle = glow;
      targetContext.fillRect(0, 0, width, height);

      for (let index = 0; index < 38; index += 1) {
        const x = (index * 197 + 73) % width;
        const y = (index * 89 + 41) % height;
        targetContext.globalAlpha = 0.2 + (index % 4) * 0.12;
        targetContext.fillStyle = index % 3 === 0 ? template.accent : "#ffffff";
        targetContext.beginPath();
        targetContext.arc(x, y, index % 7 === 0 ? 2.4 : 1.2, 0, Math.PI * 2);
        targetContext.fill();
      }
      targetContext.globalAlpha = 1;
    }

    page.layers.forEach((layer) => drawLayer(targetContext, layer, width, height));
    if (strokeBuffer.width !== width) strokeBuffer.width = width;
    if (strokeBuffer.height !== height) strokeBuffer.height = height;
    drawStrokes(strokeBuffer.getContext("2d"), page, width, height);
    targetContext.drawImage(strokeBuffer, 0, 0);
    targetContext.restore();

    if (showSelection && targetCanvas === canvas) {
      const selectedLayer = getSelectedLayer();
      if (selectedLayer) {
        const bounds = layerBounds(selectedLayer, width, height);
        targetContext.save();
        targetContext.setLineDash([10, 7]);
        targetContext.lineWidth = 2;
        targetContext.strokeStyle = "#ffffff";
        targetContext.strokeRect(bounds.x - 4, bounds.y - 4, bounds.width + 8, bounds.height + 8);
        targetContext.setLineDash([]);
        targetContext.lineWidth = 3;
        targetContext.fillStyle = "#ffffff";
        targetContext.strokeStyle = "#6748a8";
        [
          [bounds.x, bounds.y],
          [bounds.x + bounds.width, bounds.y],
          [bounds.x, bounds.y + bounds.height],
          [bounds.x + bounds.width, bounds.y + bounds.height],
        ].forEach(([x, y]) => {
          targetContext.fillRect(x - 9, y - 9, 18, 18);
          targetContext.strokeRect(x - 9, y - 9, 18, 18);
        });
        targetContext.restore();
      }
    }
  }

  function scheduleCanvasRender() {
    if (canvasRenderFrame) return;
    canvasRenderFrame = window.requestAnimationFrame(() => {
      canvasRenderFrame = 0;
      renderComposition(canvas, getActivePage(), true);
      if (dragState) {
        syncLayerPositionControls(dragState.layer);
        if (dragState.mode === "resize") syncLayerControls();
      }
    });
  }

  function syncLayerPositionControls(layer) {
    document.querySelector("#layer-x").value = String(Math.round(layer.x));
    document.querySelector("#layer-y").value = String(Math.round(layer.y));
    document.querySelector("#layer-x-value").textContent = `${Math.round(layer.x)}%`;
    document.querySelector("#layer-y-value").textContent = `${Math.round(layer.y)}%`;
  }

  function describeLayer(layer) {
    const labels = {
      text: "Texto",
      sticker: "Sticker",
      rectangle: "Forma",
      roundedRectangle: "Rectángulo redondeado",
      circle: "Círculo",
      ellipse: "Elipse",
      triangle: "Triángulo",
      diamond: "Rombo",
      star: "Estrella",
      hexagon: "Hexágono",
      arrow: "Flecha",
      line: "Línea",
      frame: "Marco",
      image: "Imagen",
    };
    const detail = layer.type === "text" || layer.type === "sticker" ? layer.text : layer.label;
    return `${labels[layer.type] || "Capa"} · ${detail || layer.label}`;
  }

  function syncDrawingButtons() {
    const page = getActivePage();
    document.querySelector("#undo-drawing").disabled = !page?.undoStack.length;
    document.querySelector("#redo-drawing").disabled = !page?.redoStack.length;
    document.querySelector("#clear-drawing").disabled = !page?.strokes.length;
  }

  function renderLayerList() {
    const page = getActivePage();
    layerList.replaceChildren();
    layerSelect.replaceChildren();
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Selecciona una capa";
    layerSelect.append(placeholder);

    [...page.layers].reverse().forEach((layer) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "layer-item-button";
      button.dataset.layerId = layer.id;
      button.classList.toggle("is-selected", layer.id === page.selectedLayerId);
      button.setAttribute("aria-pressed", String(layer.id === page.selectedLayerId));
      button.textContent = describeLayer(layer);
      item.append(button);
      layerList.append(item);

      const option = document.createElement("option");
      option.value = layer.id;
      option.textContent = describeLayer(layer);
      layerSelect.append(option);
    });
    layerSelect.value = page.selectedLayerId;
  }

  function syncLayerControls() {
    const layer = getSelectedLayer();
    const controlIds = [
      "selected-layer-text",
      "layer-x",
      "layer-y",
      "layer-size",
      "layer-opacity",
      "layer-align",
      "layer-color",
      "layer-font-family",
      "layer-font-weight",
      "layer-font-style",
      "duplicate-layer",
      "delete-layer",
    ];
    controlIds.forEach((id) => {
      document.querySelector(`#${id}`).disabled = !layer;
    });
    if (!layer) {
      document.querySelector("#selected-layer-text").value = "";
      return;
    }

    const textControl = document.querySelector("#selected-layer-text");
    textControl.disabled = layer.type !== "text";
    textControl.value = layer.type === "text" ? layer.text : "";
    ["layer-font-family", "layer-font-weight", "layer-font-style"].forEach((id) => {
      document.querySelector(`#${id}`).disabled = layer.type !== "text";
    });
    document.querySelector("#layer-font-family").value = layer.fontFamily || "Arial";
    document.querySelector("#layer-font-weight").value = String(layer.fontWeight || 700);
    document.querySelector("#layer-font-style").value = layer.fontStyle || "normal";
    document.querySelector("#layer-x").value = String(Math.round(layer.x));
    document.querySelector("#layer-y").value = String(Math.round(layer.y));
    document.querySelector("#layer-x-value").textContent = `${Math.round(layer.x)}%`;
    document.querySelector("#layer-y-value").textContent = `${Math.round(layer.y)}%`;
    document.querySelector("#layer-opacity").value = String(layer.opacity);
    document.querySelector("#layer-opacity-value").textContent = `${layer.opacity}%`;
    document.querySelector("#layer-color").value = layer.color;
    document.querySelector("#layer-align").value = layer.align;

    const size = document.querySelector("#layer-size");
    if (layer.type === "text" || layer.type === "sticker") {
      size.min = "12";
      size.max = "180";
      size.value = String(layer.fontSize);
      document.querySelector("#layer-size-value").textContent = `${layer.fontSize} px`;
    } else {
      size.min = "5";
      size.max = "90";
      size.value = String(Math.round(layer.width));
      document.querySelector("#layer-size-value").textContent = `${Math.round(layer.width)}%`;
    }
  }

  function updateProjectSummary() {
    const page = getActivePage();
    const projectNameControl = document.querySelector("#project-name");
    if (projectNameControl.value !== project.name) {
      projectNameControl.value = project.name;
    }
    document.querySelector("#project-page-count").textContent = `${project.pages.length} ${project.pages.length === 1 ? "página" : "páginas"}`;
    document.querySelector("#project-layer-count").textContent = `${page.layers.length} ${page.layers.length === 1 ? "capa" : "capas"} · ${page.strokes.length} ${page.strokes.length === 1 ? "trazo" : "trazos"}`;
    document.querySelector("#project-format-label").textContent = pageFormats[page.format].label;
    document.querySelector("#active-page-format").value = page.format;
    document.querySelector("#open-page-dialog").disabled = project.pages.length >= 50;
  }

  function renderActivePage(animate) {
    const page = getActivePage();
    const format = pageFormats[page.format];
    if (canvas.width !== format.width || canvas.height !== format.height) {
      canvas.width = format.width;
      canvas.height = format.height;
    }
    renderComposition(canvas, page, true);
    renderLayerList();
    syncLayerControls();
    syncDrawingButtons();
    syncFilterControls(page);
    document.querySelectorAll("[data-template]").forEach((button) => {
      const selected = button.dataset.template === page.templateKey;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    updateProjectSummary();
    updatePageCardStates();
    updatePageThumbnail(page);
    if (animate) {
      canvas.classList.remove("page-switching");
      void canvas.offsetWidth;
      canvas.classList.add("page-switching");
    }
  }

  function renderPageThumbnail(page, thumbnail) {
    const format = pageFormats[page.format];
    thumbnail.width = 140;
    thumbnail.height = Math.round(140 * format.height / format.width);
    renderComposition(thumbnail, page, false);
  }

  function updatePageThumbnail(page) {
    const card = pageCardNodes.get(page.id);
    const thumbnail = card?.querySelector(".page-thumbnail");
    if (thumbnail) {
      renderPageThumbnail(page, thumbnail);
    }
  }

  function updatePageCardStates() {
    pageCardNodes.forEach((card, pageId) => {
      const active = pageId === project.activePageId;
      card.classList.toggle("is-active", active);
      card.querySelector(".page-card-select").setAttribute("aria-pressed", String(active));
    });
  }

  function makePageAction(action, label, icon, disabled) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "page-card-action";
    button.dataset.pageAction = action;
    button.setAttribute("aria-label", label);
    button.title = label;
    button.textContent = icon;
    button.disabled = Boolean(disabled);
    return button;
  }

  function renderPageStrip() {
    pageStrip.replaceChildren();
    pageCardNodes.clear();
    project.pages.forEach((page, index) => {
      const card = document.createElement("article");
      card.className = "page-card";
      card.dataset.pageId = page.id;
      card.setAttribute("role", "listitem");

      const select = document.createElement("button");
      select.type = "button";
      select.className = "page-card-select";
      select.dataset.selectPage = page.id;
      select.setAttribute("aria-label", `Seleccionar página ${index + 1}, ${pageFormats[page.format].label}`);
      const thumbnail = document.createElement("canvas");
      thumbnail.className = "page-thumbnail";
      thumbnail.setAttribute("aria-hidden", "true");
      const title = document.createElement("span");
      title.className = "page-card-title";
      title.textContent = `Página ${index + 1}`;
      const subtitle = document.createElement("small");
      subtitle.className = "page-card-format";
      subtitle.textContent = pageFormats[page.format].label;
      select.append(thumbnail, title, subtitle);
      const actions = document.createElement("div");
      actions.className = "page-card-actions";
      actions.append(
        makePageAction("up", "Mover página antes", "↑", index === 0),
        makePageAction("down", "Mover página después", "↓", index === project.pages.length - 1),
        makePageAction("duplicate", `Duplicar página ${index + 1}`, "▣", project.pages.length >= 50),
        makePageAction("delete", `Eliminar página ${index + 1}`, "×", project.pages.length === 1),
      );
      card.append(select, actions);
      pageStrip.append(card);
      pageCardNodes.set(page.id, card);
      renderPageThumbnail(page, thumbnail);
    });
    updatePageCardStates();
  }

  function renderWorkspace() {
    renderPageStrip();
    renderActivePage(false);
  }

  function updateSavedProjectOptions(projects) {
    const select = document.querySelector("#saved-projects");
    const selectedId = project.databaseId ? String(project.databaseId) : "";
    select.replaceChildren(new Option("Selecciona un proyecto", ""));
    projects.forEach((savedProject) => {
      select.add(new Option(savedProject.nombre, String(savedProject.id)));
    });
    select.value = projects.some((savedProject) => String(savedProject.id) === selectedId)
      ? selectedId
      : "";
    document.querySelector("#load-saved-project").disabled = !select.value;
  }

  async function loadSavedProjectList() {
    const result = await window.newsArsSession.apiRequest("estudio.php", {});
    updateSavedProjectOptions(result.datos.proyectos || []);
  }

  function makePersistentProject() {
    const savedProject = JSON.parse(JSON.stringify(project));
    delete savedProject.databaseId;
    savedProject.pages.forEach((page) => {
      page.undoStack = [];
      page.redoStack = [];
      page.layers.forEach((layer) => {
        if (layer.type === "image" && !layer.src.startsWith("data:image/")) {
          const storedSource = persistentImageSources.get(layer.src);
          if (!storedSource) {
            throw new Error("Espera a que las imágenes terminen de prepararse antes de guardar.");
          }
          layer.src = storedSource;
        }
      });
    });
    return savedProject;
  }

  async function saveStudioProject() {
    const button = document.querySelector("#save-studio-project");
    button.disabled = true;
    setStatus("Guardando proyecto en tu cuenta…");
    try {
      await Promise.all(Array.from(imagePersistenceReads.values()));
      const savedProject = makePersistentProject();
      const content = JSON.stringify(savedProject);
      if (new Blob([content]).size > 7 * 1024 * 1024) {
        throw new Error("El proyecto supera el límite de 7 MB. Reduce el tamaño o cantidad de imágenes.");
      }
      const result = await window.newsArsSession.apiRequest("estudio.php", {
        method: "POST",
        csrf: true,
        body: {
          accion: "guardar",
          id: project.databaseId || undefined,
          nombre: project.name,
          contenido: content,
        },
      });
      project.databaseId = Number(result.datos.id);
      document.querySelector("#studio-storage-status").textContent = "Guardado en tu cuenta";
      setStatus("Proyecto guardado. Puedes volver a cargarlo después de cerrar la página.");
      try {
        await loadSavedProjectList();
      } catch (error) {
        console.error("[NewsArs API] No se pudo actualizar la lista de proyectos.", error);
      }
      window.showNewsArsToast("Proyecto guardado.");
    } catch (error) {
      setStatus(`No se pudo guardar el proyecto: ${error.message}`);
      window.showNewsArsToast(error.message);
    } finally {
      button.disabled = false;
    }
  }

  function loadSavedProject(savedProject) {
    const documentData = savedProject.contenido;
    if (!documentData || !Array.isArray(documentData.pages) || !documentData.pages.length) {
      throw new Error("El contenido guardado no contiene páginas válidas.");
    }
    objectUrls.forEach((url) => URL.revokeObjectURL(url));
    objectUrls.clear();
    persistentImageSources.clear();
    imagePersistenceReads.clear();
    imageCache.clear();
    project.name = documentData.name;
    project.databaseId = Number(savedProject.id);
    project.pages = documentData.pages.map((storedPage) => ({
      ...storedPage,
      layers: storedPage.layers.map((layer) => ({ ...layer })),
      strokes: cloneStrokes(storedPage.strokes || []),
      undoStack: [],
      redoStack: [],
      filters: { ...defaultFilters, ...(storedPage.filters || {}) },
    }));
    project.activePageId = project.pages.some((page) => page.id === documentData.activePageId)
      ? documentData.activePageId
      : project.pages[0].id;
    project.recentColors = Array.isArray(documentData.recentColors)
      ? documentData.recentColors.slice(0, 20)
      : [];
    nextPageId = Math.max(0, ...project.pages.map((page) => Number(String(page.id).match(/(\d+)$/)?.[1]) || 0)) + 1;
    nextLayerId = Math.max(
      0,
      ...project.pages.flatMap((page) => page.layers.map((layer) => Number(String(layer.id).match(/(\d+)$/)?.[1]) || 0)),
    ) + 1;
    project.pages.forEach((page) => {
      page.layers.forEach((layer) => {
        if (layer.type !== "image") {
          return;
        }
        const image = new Image();
        imageCache.set(layer.src, image);
        image.onload = () => {
          updatePageThumbnail(page);
          if (getActivePage() === page) {
            renderActivePage(false);
          }
        };
        image.onerror = () => setStatus(`No se pudo cargar una imagen del proyecto «${project.name}».`);
        image.src = layer.src;
      });
    });
    activeColor = project.recentColors[0] || activeColor;
    renderPalette();
    renderWorkspace();
    document.querySelector("#studio-storage-status").textContent = "Proyecto guardado en tu cuenta";
    setStatus(`Proyecto «${project.name}» cargado.`);
  }

  async function openSavedProject() {
    const projectId = document.querySelector("#saved-projects").value;
    if (!projectId) {
      return;
    }
    const button = document.querySelector("#load-saved-project");
    button.disabled = true;
    try {
      const result = await window.newsArsSession.apiRequest(`estudio.php?id=${encodeURIComponent(projectId)}`, {});
      loadSavedProject(result.datos.proyecto);
      await loadSavedProjectList();
    } catch (error) {
      setStatus(`No se pudo cargar el proyecto: ${error.message}`);
      window.showNewsArsToast(error.message);
    } finally {
      button.disabled = !document.querySelector("#saved-projects").value;
    }
  }

  function selectLayer(layerId) {
    const page = getActivePage();
    page.selectedLayerId = page.layers.some((layer) => layer.id === layerId) ? layerId : "";
    renderLayerList();
    syncLayerControls();
    renderComposition(canvas, page, true);
    updatePageThumbnail(page);
  }

  function selectPage(pageId) {
    if (pageId === project.activePageId) {
      return;
    }
    project.activePageId = pageId;
    renderActivePage(true);
    setStatus(`Página ${getActivePageIndex() + 1} lista para editar.`);
    recordAction("Página seleccionada", { pageFormat: pageFormats[getActivePage().format].label });
  }

  function duplicatePage(pageId) {
    if (project.pages.length >= 50) {
      setStatus("El proyecto admite hasta 50 páginas de muestra.");
      return;
    }
    const sourceIndex = project.pages.findIndex((page) => page.id === pageId);
    if (sourceIndex < 0) {
      return;
    }
    const source = project.pages[sourceIndex];
    const duplicate = makePage(source.format, source.templateKey);
    duplicate.backgroundOverride = source.backgroundOverride;
    duplicate.filters = { ...source.filters };
    duplicate.strokes = cloneStrokes(source.strokes);
    duplicate.undoStack = source.undoStack.map(cloneStrokes);
    duplicate.redoStack = source.redoStack.map(cloneStrokes);
    let selectedCopyId = "";
    duplicate.layers = source.layers.map((layer) => {
      const copy = makeLayer(layer);
      if (layer.id === source.selectedLayerId) {
        selectedCopyId = copy.id;
      }
      return copy;
    });
    duplicate.selectedLayerId = selectedCopyId;
    project.pages.splice(sourceIndex + 1, 0, duplicate);
    project.activePageId = duplicate.id;
    renderWorkspace();
    setStatus(`Página ${sourceIndex + 2} duplicada con sus capas, trazos y ajustes.`);
    recordAction("Página duplicada", { sourcePage: sourceIndex + 1 });
  }

  function movePage(pageId, direction) {
    const index = project.pages.findIndex((page) => page.id === pageId);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= project.pages.length) {
      return;
    }
    [project.pages[index], project.pages[target]] = [project.pages[target], project.pages[index]];
    renderPageStrip();
    renderActivePage(false);
    setStatus("Orden de páginas actualizado.");
    recordAction("Orden de páginas cambiado", { movedPage: index + 1, toPosition: target + 1 });
  }

  function deletePage(pageId) {
    if (project.pages.length <= 1) {
      setStatus("El proyecto debe conservar al menos una página.");
      return;
    }
    const index = project.pages.findIndex((page) => page.id === pageId);
    if (index < 0) {
      return;
    }
    const [removed] = project.pages.splice(index, 1);
    releaseUnusedImages();
    if (project.activePageId === removed.id) {
      project.activePageId = project.pages[Math.max(0, index - 1)].id;
    }
    renderWorkspace();
    setStatus(`Página ${index + 1} eliminada del proyecto temporal.`);
    recordAction("Página eliminada", { removedFormat: pageFormats[removed.format].label });
  }

  function openPageDialog() {
    document.querySelector("#new-pages-form").reset();
    document.querySelector("#page-quantity").value = "1";
    document.querySelector("#page-quantity").max = String(50 - project.pages.length);
    document.querySelector("#new-page-format").value = getActivePage().format;
    document.querySelector("#page-dialog").showModal();
  }

  function closePageDialog() {
    document.querySelector("#page-dialog").close();
  }

  function addPages(quantity, format) {
    const count = Number(quantity);
    if (!Number.isInteger(count) || count < 1 || project.pages.length + count > 50) {
      document.querySelector("#page-quantity").setCustomValidity(`El proyecto admite hasta ${50 - project.pages.length} página(s) más.`);
      document.querySelector("#page-quantity").reportValidity();
      document.querySelector("#page-quantity").setCustomValidity("");
      return;
    }
    const insertAt = getActivePageIndex() + 1;
    const pages = Array.from({ length: count }, () => makePage(format));
    project.pages.splice(insertAt, 0, ...pages);
    project.activePageId = pages[0].id;
    renderWorkspace();
    closePageDialog();
    setStatus(`${count} ${count === 1 ? "página añadida" : "páginas añadidas"} al proyecto.`);
    recordAction("Páginas añadidas", { count, format: pageFormats[format].label });
  }

  function addLayer(values) {
    const page = getActivePage();
    const layer = makeLayer(values);
    page.layers.push(layer);
    page.selectedLayerId = layer.id;
    renderActivePage(false);
    setStatus(`${describeLayer(layer)} añadido a la página ${getActivePageIndex() + 1}.`);
    recordAction("Elemento añadido al diseño", {
      element: layer.type,
      label: layer.label,
      text: layer.text,
    });
  }

  function releaseUnusedImages() {
    const usedSources = new Set(
      project.pages.flatMap((page) => page.layers
        .filter((layer) => layer.type === "image")
        .map((layer) => layer.src)),
    );
    objectUrls.forEach((url) => {
      if (!usedSources.has(url)) {
        URL.revokeObjectURL(url);
        objectUrls.delete(url);
        imageCache.delete(url);
        persistentImageSources.delete(url);
      }
    });
  }

  function addLocalImage(file) {
    if (!file) return;
    const supportedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!supportedTypes.includes(file.type)) {
      setStatus("Selecciona una imagen JPEG, PNG, WebP o GIF.");
      return;
    }
    const maximumImageSize = window.newsArsSession.isApiMode() ? 4 * 1024 * 1024 : 15 * 1024 * 1024;
    if (file.size > maximumImageSize) {
      setStatus(window.newsArsSession.isApiMode()
        ? "En modo de cuenta, las imágenes del proyecto deben pesar 4 MB o menos."
        : "La imagen debe pesar 15 MB o menos.");
      return;
    }

    const page = getActivePage();
    const source = URL.createObjectURL(file);
    const reader = new FileReader();
    const readPromise = new Promise((resolve, reject) => {
      reader.onload = () => {
        if (typeof reader.result === "string") {
          persistentImageSources.set(source, reader.result);
          resolve();
        } else {
          reject(new Error("No se pudo preparar la imagen para guardarla en el proyecto."));
        }
      };
      reader.onerror = () => {
        setStatus("No se pudo preparar la imagen para guardarla en el proyecto.");
        reject(new Error("No se pudo preparar la imagen para guardarla en el proyecto."));
      };
    });
    readPromise.catch(() => {});
    imagePersistenceReads.set(source, readPromise);
    readPromise.then(
      () => imagePersistenceReads.delete(source),
      () => imagePersistenceReads.delete(source),
    );
    reader.readAsDataURL(file);
    const image = new Image();
    objectUrls.add(source);
    imageCache.set(source, image);
    image.onload = () => {
      if (getActivePage() === page) scheduleCanvasRender();
      updatePageThumbnail(page);
    };
    image.onerror = () => {
      page.layers = page.layers.filter((layer) => layer.src !== source);
      page.selectedLayerId = page.layers[page.layers.length - 1]?.id || "";
      URL.revokeObjectURL(source);
      objectUrls.delete(source);
      imageCache.delete(source);
      persistentImageSources.delete(source);
      imagePersistenceReads.delete(source);
      if (getActivePage() === page) renderActivePage(false);
      setStatus("No se pudo leer la imagen local. Prueba con PNG, JPEG, WebP o GIF.");
    };
    image.src = source;
    addLayer({
      type: "image",
      label: "Imagen local",
      src: source,
      x: 10,
      y: 10,
      width: 80,
      height: 80,
      color: activeColor,
    });
  }

  function moveLayer(direction) {
    const page = getActivePage();
    const index = page.layers.findIndex((layer) => layer.id === page.selectedLayerId);
    const target = direction === "front" ? index + 1 : index - 1;
    if (index < 0 || target < 0 || target >= page.layers.length) {
      return;
    }
    [page.layers[index], page.layers[target]] = [page.layers[target], page.layers[index]];
    renderActivePage(false);
    recordAction("Orden de capas cambiado", { direction });
  }

  function duplicateLayer() {
    const page = getActivePage();
    const layer = getSelectedLayer();
    if (!layer) {
      return;
    }
    const duplicate = makeLayer({
      ...layer,
      label: `${layer.label} · copia`,
      x: Math.min(100 - layer.width, layer.x + 3),
      y: Math.min(100 - layer.height, layer.y + 3),
    });
    page.layers.push(duplicate);
    page.selectedLayerId = duplicate.id;
    renderActivePage(false);
    recordAction("Capa duplicada", { label: duplicate.label });
  }

  function deleteLayer() {
    const page = getActivePage();
    const layer = getSelectedLayer();
    if (!layer) {
      return;
    }
    page.layers = page.layers.filter((item) => item.id !== layer.id);
    page.selectedLayerId = page.layers[page.layers.length - 1]?.id || "";
    releaseUnusedImages();
    renderActivePage(false);
    recordAction("Capa eliminada", { label: layer.label });
  }

  function findLayerAt(point) {
    const page = getActivePage();
    for (let index = page.layers.length - 1; index >= 0; index -= 1) {
      const layer = page.layers[index];
      const bounds = layerBounds(layer, canvas.width, canvas.height);
      if (
        point.x >= bounds.x &&
        point.x <= bounds.x + bounds.width &&
        point.y >= bounds.y &&
        point.y <= bounds.y + bounds.height
      ) {
        return layer;
      }
    }
    return null;
  }

  function findResizeHandleAt(point, layer) {
    const bounds = layerBounds(layer, canvas.width, canvas.height);
    const canvasBounds = canvas.getBoundingClientRect();
    const radiusX = canvas.width / canvasBounds.width * 12;
    const radiusY = canvas.height / canvasBounds.height * 12;
    const handles = [
      { name: "nw", x: bounds.x, y: bounds.y },
      { name: "ne", x: bounds.x + bounds.width, y: bounds.y },
      { name: "sw", x: bounds.x, y: bounds.y + bounds.height },
      { name: "se", x: bounds.x + bounds.width, y: bounds.y + bounds.height },
    ];
    return handles.find((handle) => (
      Math.abs(point.x - handle.x) <= radiusX
      && Math.abs(point.y - handle.y) <= radiusY
    )) || null;
  }

  function normalizedPointerPosition(event) {
    const bounds = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)),
      y: Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height)),
    };
  }

  function pixelPointerPosition(normalizedPoint) {
    return {
      x: normalizedPoint.x * canvas.width,
      y: normalizedPoint.y * canvas.height,
    };
  }

  function pushDrawingHistory(page) {
    page.undoStack.push(cloneStrokes(page.strokes));
    if (page.undoStack.length > 25) {
      page.undoStack.shift();
    }
    page.redoStack = [];
  }

  function pushHistorySnapshot(history, strokes) {
    history.push(cloneStrokes(strokes));
    if (history.length > 25) history.shift();
  }

  function updateToolMode(mode) {
    if (!["select", "draw", "erase"].includes(mode)) {
      return;
    }
    canvasMode = mode;
    document.querySelectorAll("[data-canvas-mode]").forEach((button) => {
      const selected = button.dataset.canvasMode === mode;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    canvas.classList.toggle("is-drawing-mode", mode === "draw");
    canvas.classList.toggle("is-erasing-mode", mode === "erase");
    canvas.style.cursor = "";
    const labels = { select: "Seleccionar capas", draw: "Dibujar sobre la página", erase: "Borrar trazos" };
    setStatus(`${labels[mode]} · Página ${getActivePageIndex() + 1}.`);
  }

  function finishCanvasAction() {
    if (currentStroke) {
      const page = getActivePage();
      recordAction(currentStroke.erase ? "Trazo borrado" : "Trazo dibujado", {
        points: currentStroke.points.length,
        color: currentStroke.color,
        size: currentStroke.size,
      });
      currentStroke = null;
      syncDrawingButtons();
      updatePageThumbnail(page);
      updateProjectSummary();
      return;
    }
    if (dragState) {
      const action = dragState.mode === "resize" ? "Capa redimensionada" : "Capa reposicionada";
      recordAction(action, {
        layer: dragState.layer.label,
        x: Math.round(dragState.layer.x),
        y: Math.round(dragState.layer.y),
        width: Math.round(dragState.layer.width),
        height: Math.round(dragState.layer.height),
      });
      dragState = null;
      canvas.style.cursor = "";
      updatePageThumbnail(getActivePage());
    }
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) {
      return;
    }
    const point = normalizedPointerPosition(event);
    const page = getActivePage();
    if (canvasMode === "draw" || canvasMode === "erase") {
      event.preventDefault();
      pushDrawingHistory(page);
      currentStroke = {
        color: activeColor,
        size: brushSize,
        brushType,
        erase: canvasMode === "erase",
        points: [point],
      };
      page.strokes.push(currentStroke);
      canvas.setPointerCapture(event.pointerId);
      renderComposition(canvas, page, true);
      syncDrawingButtons();
      return;
    }

    const pixelPoint = pixelPointerPosition(point);
    const selectedLayer = getSelectedLayer();
    const resizeHandle = selectedLayer && findResizeHandleAt(pixelPoint, selectedLayer);
    const layer = resizeHandle ? selectedLayer : findLayerAt(pixelPoint);
    page.selectedLayerId = layer?.id || "";
    renderLayerList();
    syncLayerControls();
    renderComposition(canvas, page, true);
    if (layer) {
      const bounds = layerBounds(layer, canvas.width, canvas.height);
      const pixelPosition = pixelPointerPosition(point);
      if (resizeHandle) {
        dragState = {
          mode: "resize",
          layer,
          handle: resizeHandle.name,
          origin: bounds,
        };
        canvas.style.cursor = resizeHandle.name === "nw" || resizeHandle.name === "se"
          ? "nwse-resize"
          : "nesw-resize";
      } else {
        dragState = {
          mode: "move",
          layer,
          offsetX: pixelPosition.x - bounds.x,
          offsetY: pixelPosition.y - bounds.y,
        };
        canvas.style.cursor = "grabbing";
      }
      canvas.setPointerCapture(event.pointerId);
    }
  });

  canvas.addEventListener("pointermove", (event) => {
    if (currentStroke) {
      currentStroke.points.push(normalizedPointerPosition(event));
      scheduleCanvasRender();
      return;
    }
    if (!dragState) {
      if (canvasMode === "select") {
        const pixelPoint = pixelPointerPosition(normalizedPointerPosition(event));
        const selectedLayer = getSelectedLayer();
        const handle = selectedLayer && findResizeHandleAt(pixelPoint, selectedLayer);
        if (handle) {
          canvas.style.cursor = handle.name === "nw" || handle.name === "se" ? "nwse-resize" : "nesw-resize";
        } else {
          canvas.style.cursor = findLayerAt(pixelPoint) ? "grab" : "default";
        }
      }
      return;
    }
    const point = pixelPointerPosition(normalizedPointerPosition(event));
    const layer = dragState.layer;
    if (dragState.mode === "resize") {
      const { x, y, width, height } = dragState.origin;
      const moveLeft = dragState.handle.includes("w");
      const moveTop = dragState.handle.includes("n");
      const minimumWidth = canvas.width * 0.04;
      const minimumHeight = canvas.height * 0.04;
      const left = moveLeft
        ? Math.max(0, Math.min(x + width - minimumWidth, point.x))
        : x;
      const top = moveTop
        ? Math.max(0, Math.min(y + height - minimumHeight, point.y))
        : y;
      const right = moveLeft
        ? x + width
        : Math.min(canvas.width, Math.max(x + minimumWidth, point.x));
      const bottom = moveTop
        ? y + height
        : Math.min(canvas.height, Math.max(y + minimumHeight, point.y));
      layer.x = left * 100 / canvas.width;
      layer.y = top * 100 / canvas.height;
      layer.width = (right - left) * 100 / canvas.width;
      layer.height = (bottom - top) * 100 / canvas.height;
    } else {
      layer.x = Math.max(0, Math.min(
        100 - layer.width,
        (point.x - dragState.offsetX) * 100 / canvas.width,
      ));
      layer.y = Math.max(0, Math.min(
        100 - layer.height,
        (point.y - dragState.offsetY) * 100 / canvas.height,
      ));
    }
    scheduleCanvasRender();
  });
  canvas.addEventListener("pointerup", finishCanvasAction);
  canvas.addEventListener("pointercancel", finishCanvasAction);

  function updateLayerFromControl(event) {
    const layer = getSelectedLayer();
    if (!layer) {
      return;
    }
    const control = event.currentTarget;
    if (control.id === "selected-layer-text") {
      layer.text = control.value;
      layer.label = control.value.trim() || "Texto";
      scheduleCanvasRender();
      return;
    }
    if (control.id === "layer-x") {
      layer.x = Math.min(Number(control.value), 100 - layer.width);
    } else if (control.id === "layer-y") {
      layer.y = Math.min(Number(control.value), 100 - layer.height);
    } else if (control.id === "layer-size") {
      if (layer.type === "text" || layer.type === "sticker") {
        layer.fontSize = Number(control.value);
      } else {
        const ratio = layer.height / Math.max(layer.width, 1);
        layer.width = Number(control.value);
        layer.height = Math.min(95, layer.width * ratio);
        layer.x = Math.min(layer.x, 100 - layer.width);
        layer.y = Math.min(layer.y, 100 - layer.height);
      }
    } else if (control.id === "layer-opacity") {
      layer.opacity = Number(control.value);
    } else if (control.id === "layer-align") {
      layer.align = control.value;
    } else if (control.id === "layer-font-family") {
      layer.fontFamily = control.value;
    } else if (control.id === "layer-font-weight") {
      layer.fontWeight = Number(control.value);
    } else if (control.id === "layer-font-style") {
      layer.fontStyle = control.value;
    } else if (control.id === "layer-color") {
      layer.color = control.value;
      setActiveColor(layer.color, true);
    }
    if (control.id === "layer-x" || control.id === "layer-y") {
      syncLayerPositionControls(layer);
    } else if (control.id === "layer-opacity") {
      document.querySelector("#layer-opacity-value").textContent = `${layer.opacity}%`;
    } else if (control.id === "layer-size") {
      const suffix = layer.type === "text" || layer.type === "sticker" ? " px" : "%";
      document.querySelector("#layer-size-value").textContent = `${control.value}${suffix}`;
    }
    scheduleCanvasRender();
  }

  function recordLayerEdit(event) {
    const layer = getSelectedLayer();
    if (layer) {
      renderLayerList();
      updatePageThumbnail(getActivePage());
      updateProjectSummary();
      recordAction("Propiedad de capa editada", {
        type: layer.type,
        label: layer.label,
        property: event.currentTarget.id,
      });
    }
  }

  function makeColorButton(color, recent) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "palette-swatch";
    button.style.backgroundColor = color;
    button.dataset.paletteColor = color;
    button.setAttribute("aria-label", `Usar color ${color}`);
    button.setAttribute("aria-pressed", String(color.toLowerCase() === activeColor.toLowerCase()));
    button.title = color;
    if (recent) {
      button.classList.add("recent-color-swatch");
    }
    return button;
  }

  function renderPalette() {
    const palette = document.querySelector("#color-palette");
    palette.replaceChildren();
    paletteGroups.forEach((group) => {
      const fieldset = document.createElement("fieldset");
      fieldset.className = "palette-group";
      const legend = document.createElement("legend");
      legend.textContent = group.name;
      const colors = document.createElement("div");
      colors.className = "palette-group-colors";
      group.colors.forEach((color) => colors.append(makeColorButton(color, false)));
      fieldset.append(legend, colors);
      palette.append(fieldset);
    });
    renderRecentColors();
    syncActiveColor();
  }

  document.querySelector("#color-palette").addEventListener("click", (event) => {
    const swatch = event.target.closest("[data-palette-color]");
    if (swatch) setActiveColor(swatch.dataset.paletteColor, true);
  });

  document.querySelector("#recent-colors").addEventListener("click", (event) => {
    const swatch = event.target.closest("[data-palette-color]");
    if (swatch) setActiveColor(swatch.dataset.paletteColor, true);
  });

  function renderRecentColors() {
    const recent = document.querySelector("#recent-colors");
    recent.replaceChildren();
    if (!project.recentColors.length) {
      const empty = document.createElement("span");
      empty.className = "recent-colors-empty";
      empty.textContent = "Aún no has usado otros tonos";
      recent.append(empty);
      return;
    }
    project.recentColors.forEach((color) => recent.append(makeColorButton(color, true)));
  }

  function syncActiveColor() {
    document.querySelector("#active-color-preview").style.backgroundColor = activeColor;
    document.querySelector("#custom-color").value = activeColor;
    document.querySelectorAll("[data-palette-color]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.paletteColor.toLowerCase() === activeColor.toLowerCase()));
    });
  }

  function setActiveColor(color, remember) {
    if (!/^#[0-9a-f]{6}$/i.test(color)) {
      return;
    }
    activeColor = color.toLowerCase();
    if (remember) {
      project.recentColors = [activeColor, ...project.recentColors.filter((recent) => recent !== activeColor)].slice(0, 10);
      renderRecentColors();
    }
    syncActiveColor();
  }

  function applyActiveColor() {
    const page = getActivePage();
    const target = document.querySelector("#color-target").value;
    if (target === "layer") {
      const layer = getSelectedLayer();
      if (!layer) {
        setStatus("Selecciona una capa para aplicarle el color.");
        return;
      }
      layer.color = activeColor;
      document.querySelector("#layer-color").value = activeColor;
      renderActivePage(false);
      setStatus(`Color ${activeColor} aplicado a ${describeLayer(layer)}.`);
      recordAction("Color aplicado a capa", { color: activeColor, label: layer.label });
      return;
    }
    if (target === "background") {
      page.backgroundOverride = activeColor;
      renderActivePage(false);
      setStatus(`Color ${activeColor} aplicado al fondo de la página.`);
      recordAction("Color aplicado al fondo", { color: activeColor });
      return;
    }
    setStatus(`Color ${activeColor} listo para el próximo trazo.`);
    recordAction("Color de trazo seleccionado", { color: activeColor });
  }

  function restoreBackground() {
    const page = getActivePage();
    page.backgroundOverride = "";
    renderActivePage(false);
    setStatus("Fondo eliminado; la página vuelve a ser transparente.");
    recordAction("Fondo de página eliminado", {});
  }

  function updateFilters(event, shouldRecord) {
    const input = event.currentTarget;
    const name = input.id.replace("filter-", "");
    const page = getActivePage();
    page.filters[name] = Number(input.value);
    const output = document.querySelector(`#${input.id}-value`);
    output.value = `${input.value}%`;
    output.textContent = `${input.value}%`;
    scheduleCanvasRender();
    if (shouldRecord) {
      updatePageThumbnail(page);
      recordAction("Filtro de página actualizado", { filter: name, value: page.filters[name] });
    }
  }

  function syncFilterControls(page) {
    Object.entries(page.filters).forEach(([name, value]) => {
      const input = document.querySelector(`#filter-${name}`);
      input.value = String(value);
      document.querySelector(`#filter-${name}-value`).textContent = `${value}%`;
    });
  }

  function applyTemplate(templateKey) {
    if (!Object.prototype.hasOwnProperty.call(templates, templateKey)) {
      return;
    }
    const page = getActivePage();
    page.templateKey = templateKey;
    page.backgroundOverride = "";
    page.layers = templates[templateKey].layers.map((layer) => makeLayer(layer));
    page.selectedLayerId = page.layers[0]?.id || "";
    releaseUnusedImages();
    document.querySelectorAll("[data-template]").forEach((button) => {
      const selected = button.dataset.template === templateKey;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    renderActivePage(false);
    setStatus(`Plantilla «${templates[templateKey].label}» aplicada. Los trazos se conservaron.`);
    recordAction("Plantilla aplicada a página", { template: templates[templateKey].label });
  }

  function renderPreview() {
    const page = getActivePage();
    const pendingImage = page.layers.some((layer) => {
      if (layer.type !== "image") return false;
      const image = imageCache.get(layer.src);
      return !image || !image.complete || !image.naturalWidth;
    });
    if (pendingImage) {
      setStatus("Espera a que termine de cargar la imagen local antes de exportar.");
      return;
    }
    const pageNumber = getActivePageIndex() + 1;
    renderComposition(canvas, page, false);
    const dataUrl = canvas.toDataURL("image/png");
    renderComposition(canvas, page, true);
    previewImage.src = dataUrl;
    previewImage.alt = `Vista previa de la página ${pageNumber} del proyecto ${project.name}`;
    document.querySelector("#studio-preview-title").textContent = `Página ${pageNumber} · ${pageFormats[page.format].label}`;
    downloadLink.href = dataUrl;
    downloadLink.download = `newsars-${project.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-") || "proyecto"}-pagina-${pageNumber}.png`;
    previewDialog.showModal();
    recordAction("Vista previa PNG", { format: pageFormats[page.format].label, mimeType: "image/png" });
  }

  async function publishToWall() {
    const page = getActivePage();
    const firstText = page.layers.find((layer) => layer.type === "text" && layer.text.trim());
    const pageNumber = getActivePageIndex() + 1;
    const title = firstText?.text || `${project.name} · Página ${pageNumber}`;
    const description = `Página ${pageNumber} · ${pageFormats[page.format].label} · ${page.layers.length} capas y ${page.strokes.length} trazos.`;
    if (window.newsArsSession.isApiMode()) {
      const publishButton = document.querySelector("#send-to-wall");
      publishButton.disabled = true;
      try {
        renderComposition(canvas, page, false);
        const imageBlob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
        renderComposition(canvas, page, true);
        if (!imageBlob) {
          throw new Error("No se pudo exportar la página como PNG.");
        }
        const result = await window.newsArsSession.apiRequest("publicaciones.php", {
          method: "POST",
          csrf: true,
          body: {
            accion: "crear",
            titulo: title,
            contenido: description,
            categoria: "arte",
            etiquetas: ["NewsArsStudio", "Creación"],
          },
        });
        try {
          const imageFile = new File([imageBlob], `newsars-estudio-${Date.now()}.png`, { type: "image/png" });
          await window.newsArsSession.uploadImage(imageFile, "publicacion", result.datos.publicacion.id);
          setStatus(`Página ${pageNumber} publicada en el muro con su imagen.`);
          window.showNewsArsToast("Diseño publicado en el muro.");
        } catch (error) {
          setStatus(`Publicación guardada, pero no se pudo subir la imagen: ${error.message}`);
          window.showNewsArsToast("La publicación se guardó, pero faltó subir la imagen.");
        }
      } catch (error) {
        setStatus(`No se pudo publicar el diseño: ${error.message}`);
        window.showNewsArsToast(error.message);
      } finally {
        publishButton.disabled = false;
      }
      return;
    }

    const now = new Date();
    const user = window.newsArsSession.getUser() || window.mockData.currentUser;
    recordAction("Publicación simulada desde estudio", {
      title,
      description,
      template: templates[page.templateKey]?.label || "Diseño libre",
      surface: "composición",
      createdAt: now.toISOString(),
      authorName: user.name,
      authorHandle: user.handle,
      authorInitials: user.initials,
      authorRole: user.role,
      format: page.format,
    });
    setStatus(`Página ${pageNumber} preparada para el muro en esta sesión de prueba.`);
    window.showNewsArsToast("Página preparada para el muro de prueba.");
  }

  const writingKinds = {
    texto: {
      category: "texto",
      feedType: "text",
      hint: "Comparte una idea, pregunta o reflexión con la comunidad.",
    },
    historia: {
      category: "historia",
      feedType: "story",
      hint: "Desarrolla personajes, escenas y mundos; puedes separar los párrafos con saltos de línea.",
    },
    comic: {
      category: "comic",
      feedType: "comic",
      hint: "Organiza tu guion por viñetas. Por ejemplo: «Viñeta 1: escena… / Diálogo: …».",
    },
    noticia: {
      category: "noticia",
      feedType: "news",
      hint: "Cuenta una novedad, plantea una pregunta o abre un debate.",
    },
    devlog: {
      category: "devlog",
      feedType: "devlog",
      hint: "Comparte avances, decisiones y aprendizajes de tu proceso creativo.",
    },
  };

  function updateWritingHint() {
    const kind = writingKinds[document.querySelector("#writing-post-type").value] || writingKinds.texto;
    document.querySelector("#writing-type-hint").textContent = kind.hint;
  }

  async function publishWrittenPost(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const kind = writingKinds[form.elements.type.value];
    if (!kind) {
      setStatus("Selecciona un tipo de publicación válido.");
      window.showNewsArsToast("Selecciona un tipo de publicación válido.");
      return;
    }
    const title = form.elements.title.value.trim();
    const content = form.elements.content.value.trim();
    if (title.length < 3) {
      setStatus("El título debe tener al menos 3 caracteres.");
      form.elements.title.focus();
      return;
    }
    if (!content) {
      setStatus("Escribe el contenido de tu publicación.");
      form.elements.content.focus();
      return;
    }
    const submitButton = document.querySelector("#publish-writing-post");
    const tags = form.elements.tags.value
      .split(/[,\s]+/)
      .map((tag) => tag.replace(/^#/, ""))
      .filter(Boolean);
    submitButton.disabled = true;
    try {
      if (window.newsArsSession.isApiMode()) {
        await window.newsArsSession.apiRequest("publicaciones.php", {
          method: "POST",
          csrf: true,
          body: {
            accion: "crear",
            titulo: title,
            contenido: content,
            categoria: kind.category,
            etiquetas: tags,
          },
        });
        setStatus("Tu publicación escrita ya está en el muro.");
        window.showNewsArsToast("Publicación escrita en el muro.");
      } else {
        const user = window.newsArsSession.getUser() || window.mockData.currentUser;
        recordAction("Publicación escrita desde estudio", {
          title,
          content,
          feedType: kind.feedType,
          tags: tags.map((tag) => `#${tag}`),
          authorName: user.name,
          authorHandle: user.handle,
          authorInitials: user.initials,
          authorRole: user.role,
          createdAt: new Date().toISOString(),
        });
        setStatus("Tu publicación escrita está lista en el muro de prueba.");
        window.showNewsArsToast("Publicación escrita en el muro de prueba.");
      }
      form.reset();
      updateWritingHint();
    } catch (error) {
      setStatus(`No se pudo publicar el texto: ${error.message}`);
      window.showNewsArsToast(error.message);
    } finally {
      submitButton.disabled = false;
    }
  }

  document.querySelectorAll("[data-studio-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      const writingMode = button.dataset.studioMode === "writing";
      document.querySelector("#studio-project-toolbar").hidden = writingMode;
      document.querySelector("#visual-workspace").hidden = writingMode;
      document.querySelector("#studio-writing-panel").hidden = !writingMode;
      document.querySelector(".studio-footer-note").hidden = writingMode;
      document.querySelectorAll("[data-studio-mode]").forEach((modeButton) => {
        const active = modeButton === button;
        modeButton.classList.toggle("is-active", active);
        modeButton.setAttribute("aria-pressed", String(active));
      });
      if (writingMode) document.querySelector("#writing-post-title").focus();
    });
  });
  document.querySelector("#writing-post-type").addEventListener("change", updateWritingHint);
  document.querySelector("#writing-post-form").addEventListener("submit", publishWrittenPost);

  function undoDrawing() {
    const page = getActivePage();
    if (!page.undoStack.length) {
      setStatus("No hay trazos para deshacer en esta página.");
      return;
    }
    pushHistorySnapshot(page.redoStack, page.strokes);
    page.strokes = page.undoStack.pop();
    renderActivePage(false);
    setStatus("Se deshizo el último trazo de esta página.");
    recordAction("Trazo deshecho", { remainingStrokes: page.strokes.length });
  }

  function redoDrawing() {
    const page = getActivePage();
    if (!page.redoStack.length) {
      setStatus("No hay trazos para rehacer en esta página.");
      return;
    }
    pushHistorySnapshot(page.undoStack, page.strokes);
    page.strokes = page.redoStack.pop();
    renderActivePage(false);
    setStatus("Se rehizo el último trazo de esta página.");
    recordAction("Trazo rehecho", { remainingStrokes: page.strokes.length });
  }

  function clearDrawing() {
    const page = getActivePage();
    if (!page.strokes.length) {
      return;
    }
    pushDrawingHistory(page);
    page.strokes = [];
    renderActivePage(false);
    setStatus("Trazos eliminados; las capas y el fondo siguen intactos. Puedes deshacer.");
    recordAction("Trazos de página limpiados", {});
  }

  document.querySelector("#project-name").addEventListener("input", (event) => {
    project.name = event.currentTarget.value.slice(0, 60);
  });
  document.querySelector("#project-name").addEventListener("change", () => {
    project.name = project.name.trim() || "Mi proyecto creativo";
    updateProjectSummary();
    recordAction("Nombre de proyecto editado", {});
  });

  document.querySelectorAll("[data-canvas-mode]").forEach((button) => {
    button.addEventListener("click", () => updateToolMode(button.dataset.canvasMode));
  });
  document.querySelector("#active-page-format").addEventListener("change", (event) => {
    const page = getActivePage();
    page.format = event.currentTarget.value;
    renderPageStrip();
    renderActivePage(false);
    setStatus(`Formato actualizado: ${pageFormats[page.format].label}.`);
    recordAction("Formato de página cambiado", { format: pageFormats[page.format].label });
  });

  document.querySelectorAll("[data-template]").forEach((button) => {
    button.addEventListener("click", () => applyTemplate(button.dataset.template));
  });
  document.querySelector("#add-text-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const text = event.currentTarget.elements.text.value.trim();
    if (!text) {
      event.currentTarget.elements.text.focus();
      return;
    }
    addLayer({
      type: "text",
      label: text,
      text,
      x: 12,
      y: 20,
      width: 72,
      height: 28,
      fontSize: 48,
      color: activeColor,
    });
    event.currentTarget.reset();
  });
  document.querySelector(".studio-control-group").addEventListener("click", (event) => {
    const elementButton = event.target.closest("[data-add-element]");
    if (elementButton) {
      const type = elementButton.dataset.addElement;
      const isCircle = type === "circle";
      const isEllipse = type === "ellipse";
      addLayer({
        type,
        label: type === "frame" ? "Marco decorativo" : "Forma decorativa",
        x: 38,
        y: 40,
        width: isCircle ? 22 : isEllipse ? 30 : type === "line" ? 42 : 32,
        height: isCircle ? 22 : isEllipse ? 18 : type === "line" ? 2 : 24,
        color: activeColor,
        opacity: type === "frame" ? 75 : 84,
      });
      return;
    }

    const stickerButton = event.target.closest("[data-add-sticker]");
    if (stickerButton) {
      addLayer({
        type: "sticker",
        label: "Sticker",
        text: stickerButton.dataset.addSticker,
        x: 45,
        y: 42,
        width: 16,
        height: 22,
        fontSize: 100,
        color: activeColor,
      });
    }
  });
  document.querySelector("#choose-local-image").addEventListener("click", () => {
    document.querySelector("#local-image-input").click();
  });
  document.querySelector("#local-image-input").addEventListener("change", (event) => {
    addLocalImage(event.currentTarget.files[0]);
    event.currentTarget.value = "";
  });

  document.querySelectorAll("[data-layer-move]").forEach((button) => {
    button.addEventListener("click", () => moveLayer(button.dataset.layerMove));
  });
  layerSelect.addEventListener("change", () => selectLayer(layerSelect.value));
  [
    "#selected-layer-text",
    "#layer-x",
    "#layer-y",
    "#layer-size",
    "#layer-opacity",
    "#layer-align",
    "#layer-color",
    "#layer-font-family",
    "#layer-font-weight",
    "#layer-font-style",
  ].forEach((selector) => {
    const input = document.querySelector(selector);
    input.addEventListener("input", updateLayerFromControl);
    input.addEventListener("change", recordLayerEdit);
  });
  document.querySelector("#duplicate-layer").addEventListener("click", duplicateLayer);
  document.querySelector("#delete-layer").addEventListener("click", deleteLayer);

  document.querySelector("#brush-size").addEventListener("input", (event) => {
    brushSize = Number(event.currentTarget.value);
    document.querySelector("#brush-size-value").textContent = `${brushSize} px`;
  });
  document.querySelector("#brush-type").addEventListener("change", (event) => {
    brushType = event.currentTarget.value;
  });
  document.querySelector("#undo-drawing").addEventListener("click", undoDrawing);
  document.querySelector("#redo-drawing").addEventListener("click", redoDrawing);
  document.querySelector("#clear-drawing").addEventListener("click", clearDrawing);
  document.querySelector("#color-target").addEventListener("change", (event) => {
    const needsLayer = event.currentTarget.value === "layer";
    document.querySelector("#apply-color").textContent = needsLayer ? "Aplicar a capa" : "Aplicar color";
  });
  document.querySelector("#apply-color").addEventListener("click", applyActiveColor);
  document.querySelector("#custom-color").addEventListener("input", (event) => setActiveColor(event.currentTarget.value, true));
  document.querySelector("#reset-background").addEventListener("click", restoreBackground);
  renderPalette();

  ["brightness", "contrast", "saturation", "grayscale"].forEach((name) => {
    const input = document.querySelector(`#filter-${name}`);
    input.addEventListener("input", (event) => updateFilters(event, false));
    input.addEventListener("change", (event) => updateFilters(event, true));
  });
  document.querySelector("#reset-filters").addEventListener("click", () => {
    const page = getActivePage();
    page.filters = { ...defaultFilters };
    syncFilterControls(page);
    renderActivePage(false);
    recordAction("Filtros de página restablecidos", {});
  });

  document.querySelector("#open-page-dialog").addEventListener("click", openPageDialog);
  document.querySelector("#new-pages-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) {
      return;
    }
    addPages(form.elements.quantity.value, form.elements.format.value);
  });
  document.querySelectorAll("[data-close-page-dialog]").forEach((button) => {
    button.addEventListener("click", closePageDialog);
  });
  document.querySelector("#page-dialog").addEventListener("click", (event) => {
    if (event.target === event.currentTarget) {
      closePageDialog();
    }
  });
  pageStrip.addEventListener("click", (event) => {
    const pageButton = event.target.closest("[data-select-page]");
    if (pageButton) {
      selectPage(pageButton.dataset.selectPage);
      return;
    }
    const button = event.target.closest("[data-page-action]");
    if (!button || button.disabled) {
      return;
    }
    const card = button.closest("[data-page-id]");
    const pageId = card.dataset.pageId;
    if (button.dataset.pageAction === "up") movePage(pageId, -1);
    else if (button.dataset.pageAction === "down") movePage(pageId, 1);
    else if (button.dataset.pageAction === "duplicate") duplicatePage(pageId);
    else if (button.dataset.pageAction === "delete") deletePage(pageId);
  });
  layerList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-layer-id]");
    if (button) selectLayer(button.dataset.layerId);
  });

  document.querySelector("#preview-export").addEventListener("click", renderPreview);
  document.querySelectorAll("[data-close-preview]").forEach((button) => {
    button.addEventListener("click", () => previewDialog.close());
  });
  previewDialog.addEventListener("click", (event) => {
    if (event.target === previewDialog) {
      previewDialog.close();
    }
  });
  previewDialog.addEventListener("close", () => previewImage.removeAttribute("src"));
  document.querySelector("#send-to-wall").addEventListener("click", publishToWall);
  document.querySelector("#save-studio-project").addEventListener("click", saveStudioProject);
  document.querySelector("#saved-projects").addEventListener("change", (event) => {
    document.querySelector("#load-saved-project").disabled = !event.currentTarget.value;
  });
  document.querySelector("#load-saved-project").addEventListener("click", openSavedProject);
  window.addEventListener("pagehide", () => {
    objectUrls.forEach((url) => URL.revokeObjectURL(url));
  }, { once: true });

  window.addEventListener("keydown", (event) => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey) {
      return;
    }
    const target = event.target;
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) {
      return;
    }
    if (event.key.toLowerCase() === "z" && event.shiftKey) {
      event.preventDefault();
      redoDrawing();
    } else if (event.key.toLowerCase() === "z") {
      event.preventDefault();
      undoDrawing();
    } else if (event.key.toLowerCase() === "y") {
      event.preventDefault();
      redoDrawing();
    }
  });

  const firstPage = makePage("post", "news");
  firstPage.selectedLayerId = firstPage.layers.find((layer) => layer.type === "text")?.id
    || firstPage.selectedLayerId;
  project.pages.push(firstPage);
  project.activePageId = firstPage.id;
  syncFilterControls(firstPage);
  renderWorkspace();
  if (window.newsArsSession.isApiMode()) {
    document.querySelector("#studio-project-persistence").hidden = false;
    document.querySelector("#studio-storage-status").textContent = "Proyecto sin guardar";
    document.querySelector(".studio-footer-note").textContent =
      "Guarda los cambios para asociar el proyecto y sus imágenes a tu cuenta NewsArs.";
    window.newsArsSession.whenReady()
      .then(() => {
        if (!window.newsArsSession.isAuthenticated()) {
          document.querySelector("#studio-storage-status").textContent =
            "Inicia sesión para consultar tus proyectos guardados.";
          return null;
        }
        return loadSavedProjectList();
      })
      .catch((error) => {
        setStatus(`No se pudo consultar la lista de proyectos: ${error.message}`);
        console.error("[NewsArs API] No se pudieron cargar los proyectos del estudio.", error);
      });
  } else {
    document.querySelector(".studio-footer-note").textContent =
      "En modo de prueba, las páginas y los trazos existen solo mientras esta pestaña permanezca abierta.";
  }
})();
