// src/ui/icons.ts
var paths = {
  scan: '<circle cx="12" cy="12" r="7"/><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m3 17 5-5 4 4 2-2 5 5"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7L11 6"/><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7L13 18"/>',
  folder: '<path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  archive: '<path d="M4 5h16v15H4zM4 8h16M9 5v3M12 11v5M10 13h4"/>',
  download: '<path d="M12 3v12m0 0 4-4m-4 4-4-4M4 20h16"/>',
  cancel: '<circle cx="12" cy="12" r="9"/><path d="m8 8 8 8m0-8-8 8"/>',
  pause: '<rect x="7" y="5" width="3" height="14" rx="1"/><rect x="14" y="5" width="3" height="14" rx="1"/>',
  play: '<path d="m8 5 11 7-11 7Z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.1h-2.5V20a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1-1.8-1.8.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H6v-2.5h.1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.6V6h2.5v.1a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.1v2.5h-.1a1.7 1.7 0 0 0-1.6 1Z"/>',
  filter: '<path d="M4 6h16M7 12h10m-7 6h4"/>',
  sort: '<path d="M7 5v14m0 0-3-3m3 3 3-3M17 19V5m0 0-3 3m3-3 3 3"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="m6 6 12 12m0-12L6 18"/>',
  warning: '<path d="m12 3 9 17H3Z"/><path d="M12 9v4m0 3h.01"/>',
  eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>',
  copy: '<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14-4L4 9m0-4v4h4M4 13a8 8 0 0 0 14 4l2-2m0 4v-4h-4"/>',
  moon: '<path d="M20 15.5A8 8 0 0 1 8.5 4 8 8 0 1 0 20 15.5Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  logoGlyph: '<path d="M16.88 7.9A8.5 8.5 0 1 0 18.5 12"/><path d="M18.5 12H15.5M12 8.8v6.4m-1.9-1.9L12 15.2l1.9-1.9"/>'
};
function icon(name, label) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "18");
  svg.setAttribute("height", "18");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.75");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.innerHTML = paths[name];
  if (label) {
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", label);
  } else svg.setAttribute("aria-hidden", "true");
  return svg;
}

// src/ui/dom.ts
function h(tag, props = {}, ...children) {
  const element = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === null || value === void 0 || value === false) continue;
    if (key === "className") element.className = String(value);
    else if (key === "dataset" && typeof value === "object") Object.assign(element.dataset, value);
    else if (key.startsWith("on") && typeof value === "function") element.addEventListener(key.slice(2).toLowerCase(), value);
    else if (key in element) element[key] = value;
    else element.setAttribute(key, String(value));
  }
  for (const child of children) if (child !== null && child !== void 0 && child !== false) element.append(child instanceof Node ? child : document.createTextNode(String(child)));
  return element;
}

// src/ui/components/gallery.ts
function getVirtualWindow(total, start, size = 120) {
  const safeTotal = Math.max(0, total);
  const safeStart = Math.min(Math.max(0, start), safeTotal);
  return { start: safeStart, end: Math.min(safeTotal, safeStart + Math.max(1, size)) };
}
function filteredItems(items, state, ordered = false) {
  const query = state.search.trim().toLowerCase();
  const result = items.filter(
    (item) => (!query || `${item.label} ${item.url}`.toLowerCase().includes(query)) && (!state.provenance || item.provenance === state.provenance) && (!state.minWidth || (item.width ?? 0) >= state.minWidth) && (!state.minHeight || (item.height ?? 0) >= state.minHeight) && (!state.hideLikelyThumbnails || !item.likelyThumbnail) && (!state.hideDuplicates || (item.duplicateCount ?? 1) <= 1)
  );
  if (ordered) return result;
  return result.sort((left, right) => {
    const values = state.sort === "name" ? left.label.localeCompare(right.label) : state.sort === "width" ? (left.width ?? 0) - (right.width ?? 0) : state.sort === "height" ? (left.height ?? 0) - (right.height ?? 0) : state.sort === "surface" ? (left.width ?? 0) * (left.height ?? 0) - (right.width ?? 0) * (right.height ?? 0) : state.sort === "type" ? left.ext.localeCompare(right.ext) : Number(left.id) - Number(right.id);
    return state.descending ? -values : values;
  });
}
var ImageGallery = class {
  element;
  grid;
  items;
  state = {
    search: "",
    provenance: "",
    sort: "page",
    descending: false
  };
  windowStart = 0;
  windowSize = 120;
  observer;
  pendingImages = [];
  activeLoads = 0;
  onSelectionChange;
  onOpen;
  ordered;
  constructor(items, options = {}) {
    this.items = [...items];
    this.onSelectionChange = options.onSelectionChange;
    this.onOpen = options.onOpen;
    this.ordered = options.ordered ?? false;
    this.element = h("section", {
      className: "ui-image-gallery",
      "aria-label": "Galerie d\u2019images"
    });
    this.grid = h("div", { className: "ui-grid ui-image-gallery__grid" });
    this.element.append(this.grid);
    this.element.addEventListener("scroll", () => {
      if (this.items.length <= 300) return;
      const next = Math.floor(this.element.scrollTop / 240) * 6;
      if (next !== this.windowStart) {
        this.windowStart = next;
        this.render();
      }
    });
    this.render();
  }
  setItems(items) {
    this.items = [...items];
    this.windowStart = 0;
    this.render();
  }
  setFilters(state) {
    this.state = { ...this.state, ...state };
    this.windowStart = 0;
    this.render();
  }
  get filtered() {
    return filteredItems(this.items, this.state, this.ordered);
  }
  selectFiltered() {
    for (const item of this.filtered) item.selected = true;
    this.render();
    this.onSelectionChange?.(this.items.filter((entry) => entry.selected !== false));
  }
  render() {
    this.observer?.disconnect();
    this.pendingImages.length = 0;
    const filtered = this.filtered;
    const virtualized = filtered.length > 300;
    const window = virtualized ? getVirtualWindow(filtered.length, this.windowStart, this.windowSize) : { start: 0, end: filtered.length };
    this.element.dataset.virtualized = String(virtualized);
    this.grid.replaceChildren();
    if (virtualized && window.start > 0) {
      const spacer = h("div", { className: "ui-image-gallery__spacer" });
      spacer.style.height = `${window.start * 240}px`;
      this.grid.append(spacer);
    }
    for (const item of filtered.slice(window.start, window.end)) this.grid.append(this.card(item));
    if (virtualized && window.end < filtered.length) {
      const spacer = h("div", { className: "ui-image-gallery__spacer" });
      spacer.style.height = `${(filtered.length - window.end) * 240}px`;
      this.grid.append(spacer);
    }
    this.observeImages();
  }
  card(item) {
    const card = h("article", { className: "ui-gallery-card", "data-item-id": item.id });
    const check = h("button", {
      className: "ui-gallery-card__check",
      type: "button",
      "aria-label": `S\xE9lectionner ${item.label}`,
      "aria-pressed": String(item.selected !== false),
      "data-selected": String(item.selected !== false)
    });
    check.append(icon("check"));
    check.addEventListener("click", () => {
      item.selected = item.selected === false;
      check.setAttribute("aria-pressed", String(item.selected));
      check.dataset.selected = String(item.selected);
      this.onSelectionChange?.(this.items.filter((entry) => entry.selected !== false));
    });
    const image = h("img", {
      className: "ui-gallery-card__image",
      alt: item.label,
      loading: "lazy",
      "data-src": item.url
    });
    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.addEventListener("click", () => this.onOpen?.(item));
    image.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        this.onOpen?.(item);
      }
    });
    image.addEventListener("error", () => {
      image.dataset.preview = "failed";
      image.alt = "Aper\xE7u indisponible";
    });
    const body = h(
      "div",
      { className: "ui-gallery-card__body" },
      h("strong", {}, item.label),
      h(
        "small",
        { className: "ui-muted" },
        `${item.width ?? "?"} \xD7 ${item.height ?? "?"} \xB7 ${item.ext.toUpperCase()}`
      ),
      item.provenance ? h("span", { className: "ui-badge ui-badge--neutral" }, `Provenance : ${item.provenance}`) : null,
      item.badge ? h("span", { className: "ui-badge ui-badge--warning" }, item.badge) : null,
      item.duplicateCount && item.duplicateCount > 1 ? h("span", { className: "ui-badge ui-badge--neutral" }, `${item.duplicateCount} doublons`) : null
    );
    card.append(check, image, body);
    return card;
  }
  observeImages() {
    const images2 = [
      ...this.grid.querySelectorAll(".ui-gallery-card__image[data-src]")
    ];
    const load = (image) => {
      this.pendingImages.push(image);
      this.loadNext();
    };
    if (typeof IntersectionObserver === "undefined") {
      images2.slice(0, 6).forEach(load);
      return;
    }
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
          const image = entry.target;
          this.observer?.unobserve(image);
          load(image);
        });
      },
      { rootMargin: "240px" }
    );
    images2.forEach((image) => this.observer?.observe(image));
  }
  loadNext() {
    while (this.activeLoads < 6 && this.pendingImages.length > 0) {
      const image = this.pendingImages.shift();
      if (!image || image.dataset.loaded) continue;
      this.activeLoads += 1;
      image.dataset.loaded = "true";
      image.addEventListener(
        "load",
        () => {
          this.activeLoads -= 1;
          this.loadNext();
        },
        { once: true }
      );
      image.addEventListener(
        "error",
        () => {
          this.activeLoads -= 1;
          this.loadNext();
        },
        { once: true }
      );
      image.src = image.dataset.src ?? "";
    }
  }
};
var ImageToolbar = class {
  element;
  constructor(onChange) {
    const search = h("input", {
      className: "ui-input",
      type: "search",
      placeholder: "Rechercher une URL ou un nom",
      "aria-label": "Rechercher"
    });
    const provenance = h(
      "select",
      { className: "ui-select", "aria-label": "Filtrer par provenance" },
      h("option", { value: "" }, "Toutes les provenances"),
      h("option", { value: "header" }, "En-t\xEAte"),
      h("option", { value: "footer" }, "Pied de page"),
      h("option", { value: "navigation" }, "Navigation"),
      h("option", { value: "main" }, "Contenu principal")
    );
    const sort = h(
      "select",
      { className: "ui-select", "aria-label": "Trier" },
      h("option", { value: "page" }, "Ordre de la page"),
      h("option", { value: "name" }, "Nom"),
      h("option", { value: "width" }, "Largeur"),
      h("option", { value: "height" }, "Hauteur"),
      h("option", { value: "surface" }, "Surface"),
      h("option", { value: "type" }, "Type")
    );
    const minWidth = h("input", { className: "ui-input", type: "number", min: "0", placeholder: "Largeur min", "aria-label": "Largeur minimale" });
    const minHeight = h("input", { className: "ui-input", type: "number", min: "0", placeholder: "Hauteur min", "aria-label": "Hauteur minimale" });
    const hideThumbnails = h("input", { type: "checkbox", "aria-label": "Masquer les miniatures probables" });
    const hideDuplicates = h("input", { type: "checkbox", "aria-label": "Masquer les doublons" });
    const descending = h("input", { type: "checkbox", "aria-label": "Tri d\xE9croissant" });
    const size = h("input", {
      type: "range",
      min: "120",
      max: "260",
      value: "160",
      "aria-label": "Taille des vignettes"
    });
    const update = () => onChange({
      search: search.value,
      provenance: provenance.value,
      sort: sort.value,
      descending: descending.checked,
      minWidth: Number(minWidth.value) || 0,
      minHeight: Number(minHeight.value) || 0,
      hideLikelyThumbnails: hideThumbnails.checked,
      hideDuplicates: hideDuplicates.checked
    });
    search.addEventListener("input", update);
    provenance.addEventListener("change", update);
    sort.addEventListener("change", update);
    minWidth.addEventListener("input", update);
    minHeight.addEventListener("input", update);
    hideThumbnails.addEventListener("change", update);
    hideDuplicates.addEventListener("change", update);
    descending.addEventListener("change", update);
    size.addEventListener(
      "input",
      () => document.documentElement.style.setProperty("--gallery-min", `${size.value}px`)
    );
    this.element = h(
      "div",
      { className: "ui-image-toolbar" },
      h("label", { className: "ui-field" }, h("span", {}, "Recherche"), search),
      h("label", { className: "ui-field" }, h("span", {}, "Provenance"), provenance),
      h("label", { className: "ui-field" }, h("span", {}, "Tri"), sort),
      h("label", { className: "ui-field" }, h("span", {}, "Dimensions"), minWidth),
      h("label", { className: "ui-field" }, h("span", {}, " "), minHeight),
      h("label", { className: "ui-field" }, hideThumbnails, h("span", {}, "Masquer miniatures")),
      h("label", { className: "ui-field" }, hideDuplicates, h("span", {}, "Masquer doublons")),
      h("label", { className: "ui-field" }, descending, h("span", {}, "D\xE9croissant")),
      h("label", { className: "ui-field ui-image-toolbar__size" }, h("span", {}, "Taille"), size)
    );
  }
};
function selectionBar(selected, estimatedSize, onDownload) {
  const bar = h(
    "div",
    { className: "ui-actions ui-selection-bar" },
    h("span", {}, `${selected} s\xE9lectionn\xE9e${selected > 1 ? "s" : ""} \xB7 ${estimatedSize}`),
    h("button", { className: "ui-button ui-button--primary", type: "button" }, "T\xE9l\xE9charger")
  );
  bar.querySelector("button")?.addEventListener("click", onDownload);
  return bar;
}
function lightbox(item, onClose) {
  const dialog = h("dialog", { className: "ui-lightbox" });
  const close = h("button", {
    className: "ui-icon-button",
    type: "button",
    "aria-label": "Fermer"
  });
  close.append(icon("close"));
  close.addEventListener("click", onClose);
  dialog.append(
    h("div", { className: "ui-lightbox__toolbar" }, close),
    h("img", { src: item.url, alt: item.label })
  );
  return dialog;
}

// design/preview.ts
var root = document.documentElement;
for (const target of document.querySelectorAll("[data-icon]")) {
  target.replaceChildren(icon(target.dataset.icon));
}
for (const nav of document.querySelectorAll(".ui-tabs")) {
  const indicator = document.createElement("span");
  indicator.className = "ui-tabs__indicator";
  indicator.setAttribute("aria-hidden", "true");
  nav.prepend(indicator);
  const tabs = [...nav.querySelectorAll(".ui-tab")];
  const position = (selected2) => {
    indicator.style.width = `${selected2.offsetWidth}px`;
    indicator.style.transform = `translateX(${selected2.offsetLeft}px)`;
  };
  const select = (selected2) => {
    tabs.forEach((tab) => {
      const active = tab === selected2;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    position(selected2);
  };
  tabs.forEach((tab, index) => {
    tab.tabIndex = index === 0 ? 0 : -1;
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const next = tabs[(index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
      if (next) {
        select(next);
        next.focus();
      }
    });
  });
  const selected = tabs.find((tab) => tab.getAttribute("aria-selected") === "true") ?? tabs[0];
  if (selected) requestAnimationFrame(() => position(selected));
}
document.querySelector("#theme")?.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
});
document.querySelector("#dark-theme")?.addEventListener("click", () => {
  root.dataset.theme = "dark";
});
document.querySelector("#light-theme")?.addEventListener("click", () => {
  root.dataset.theme = "light";
});
var images = Array.from({ length: 24 }, (_, index) => ({
  id: String(index + 1),
  url: index === 7 ? "invalid-preview://image" : `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360"><rect width="480" height="360" fill="hsl(${220 + index * 18} 45% 28%)"/><circle cx="${100 + index * 12}" cy="120" r="72" fill="hsl(${35 + index * 12} 80% 68% / .8)"/><path d="M0 280 150 150l90 85 80-65 160 110v80H0Z" fill="hsl(${160 + index * 8} 45% 42%)"/></svg>`)}`,
  label: `planche-${String(index + 1).padStart(3, "0")}.jpg`,
  ext: "jpg",
  width: 1200 + index * 80,
  height: 1800 + index * 50,
  selected: index < 4,
  provenance: index % 5 === 0 ? "header" : "main"
}));
var gallery = document.querySelector("#gallery");
if (gallery) {
  const toolbar = new ImageToolbar((state) => galleryView.setFilters(state));
  gallery.parentElement?.insertBefore(toolbar.element, gallery);
  const galleryView = new ImageGallery(images, {
    onSelectionChange: (selected) => {
      selection.textContent = `${selected.length} s\xE9lectionn\xE9es`;
    }
  });
  gallery.replaceWith(galleryView.element);
  const selection = document.createElement("strong");
  selection.className = "ui-stat";
  selection.textContent = "4 s\xE9lectionn\xE9es";
  const bar = selectionBar(4, "8,4 Mo estim\xE9s", () => alert("Feuille de t\xE9l\xE9chargement fictive"));
  bar.querySelector("span")?.replaceChildren(selection, document.createTextNode(" \xB7 8,4 Mo estim\xE9s"));
  galleryView.element.after(bar);
  const twoThousand = document.createElement("button");
  twoThousand.className = "ui-button ui-button--secondary";
  twoThousand.type = "button";
  twoThousand.textContent = "Tester 2 000 vignettes";
  twoThousand.addEventListener(
    "click",
    () => galleryView.setItems(
      Array.from({ length: 2e3 }, (_, index) => ({
        ...images[index % images.length],
        id: String(index + 1),
        label: `planche-${index + 1}.jpg`
      }))
    )
  );
  toolbar.element.append(twoThousand);
  const lightboxButton = document.createElement("button");
  lightboxButton.className = "ui-button ui-button--ghost";
  lightboxButton.type = "button";
  lightboxButton.textContent = "Ouvrir la lightbox";
  lightboxButton.addEventListener("click", () => {
    const dialog = lightbox(images[0], () => dialog.close());
    document.body.append(dialog);
    dialog.showModal();
  });
  toolbar.element.append(lightboxButton);
}
