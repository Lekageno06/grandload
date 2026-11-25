"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // src/shared/url-utils.ts
  function normalizeUrl(rawUrl, baseUrl) {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      return null;
    }
    try {
      const resolved = new URL(trimmed, baseUrl);
      if (!ALLOWED_PROTOCOLS.has(resolved.protocol.toLowerCase())) {
        return null;
      }
      resolved.hash = "";
      return resolved.toString();
    } catch {
      return null;
    }
  }
  function getBestSrcsetCandidate(srcset) {
    const parts = srcset.split(",");
    if (parts.length === 0) {
      return null;
    }
    let bestCandidate = null;
    for (const part of parts) {
      const trimmed = part.trim();
      if (!trimmed) {
        continue;
      }
      const tokens = trimmed.split(/\s+/);
      const url = tokens[0];
      if (!url) {
        continue;
      }
      const descriptor = tokens[1]?.toLowerCase() ?? "";
      const numericMatch = descriptor.match(/^(\d+(?:\.\d+)?)x$/i);
      const numericValue = numericMatch ? Number(numericMatch[1]) : 0;
      if (numericValue > (bestCandidate?.score ?? Number.NEGATIVE_INFINITY)) {
        bestCandidate = { url, score: numericValue };
      }
      if (!bestCandidate && url) {
        bestCandidate = { url, score: 1 };
      }
    }
    return bestCandidate?.url ?? null;
  }
  function getFileExtension(url) {
    try {
      const pathname = new URL(url).pathname;
      const match = pathname.match(/\.([A-Za-z0-9]+)(?:$|[?#])/u);
      return match?.[1]?.toLowerCase() ?? "";
    } catch {
      return "";
    }
  }
  function getBaseNameFromUrl(url) {
    try {
      const parsed = new URL(url);
      const pathname = globalThis.decodeURIComponent(parsed.pathname).split("/").filter(Boolean).pop();
      return pathname && pathname.trim() ? pathname : "download";
    } catch {
      return "download";
    }
  }
  var ALLOWED_PROTOCOLS;
  var init_url_utils = __esm({
    "src/shared/url-utils.ts"() {
      "use strict";
      ALLOWED_PROTOCOLS = /* @__PURE__ */ new Set(["http:", "https:"]);
    }
  });

  // src/core/errors.ts
  function toGrandloadError(error, fallbackCode = "UNKNOWN") {
    if (error instanceof GrandloadError) {
      return error;
    }
    if (error instanceof Error) {
      return new GrandloadError(fallbackCode, error.message);
    }
    if (typeof error === "string" && error.length > 0) {
      return new GrandloadError(fallbackCode, error);
    }
    return new GrandloadError(fallbackCode, "Une erreur inconnue est survenue.");
  }
  var GrandloadError;
  var init_errors = __esm({
    "src/core/errors.ts"() {
      "use strict";
      GrandloadError = class extends Error {
        code;
        constructor(code, message) {
          super(message);
          this.name = "GrandloadError";
          this.code = code;
        }
      };
    }
  });

  // src/content/scroll-loader.ts
  var scroll_loader_exports = {};
  __export(scroll_loader_exports, {
    autoScrollUntilStable: () => autoScrollUntilStable
  });
  function wait(ms) {
    return new Promise((resolve) => {
      globalThis.setTimeout(resolve, ms);
    });
  }
  async function autoScrollUntilStable(options) {
    const documentRef = options.document;
    const windowRef = options.windowRef ?? documentRef.defaultView ?? void 0;
    const pageCountProvider = options.pageCountProvider ?? (() => 0);
    const scrollStep = options.scrollStep ?? 600;
    const maxScrolls = options.maxScrolls ?? 8;
    const stabilizationWindow = options.stabilizationWindow ?? 2;
    const delayMs = options.delayMs ?? 200;
    const history = [];
    for (let step = 0; step < maxScrolls; step += 1) {
      if (options.signal?.aborted) return pageCountProvider();
      const count = pageCountProvider();
      history.push(count);
      options.onProgress?.(step + 1, count);
      if (history.length >= stabilizationWindow) {
        const lastValues = history.slice(-stabilizationWindow);
        if (lastValues.every((value) => value === lastValues[0])) {
          return count;
        }
      }
      if (!windowRef || typeof windowRef.scrollTo !== "function") {
        break;
      }
      const maxHeight = Math.max(
        documentRef.body?.scrollHeight ?? 0,
        documentRef.documentElement?.scrollHeight ?? 0,
        windowRef.scrollY ?? 0
      );
      const nextTop = Math.min((windowRef.scrollY ?? 0) + scrollStep, maxHeight);
      windowRef.scrollTo({ top: nextTop, behavior: "auto" });
      await wait(delayMs);
    }
    return pageCountProvider();
  }
  var init_scroll_loader = __esm({
    "src/content/scroll-loader.ts"() {
      "use strict";
    }
  });

  // src/adapters/wp-manga.ts
  function chapterNumber(url, pathPrefix) {
    let pathname;
    try {
      pathname = new URL(url).pathname;
    } catch {
      return null;
    }
    const escapedPrefix = pathPrefix.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
    const match = pathname.match(new RegExp(`^${escapedPrefix}/[^/]+/chapitre-(\\d+)(?:-(\\d+))?/?$`, "iu"));
    if (!match) return null;
    const number = Number(match[1]) + (match[2] ? Number(`0.${match[2]}`) : 0);
    return Number.isFinite(number) ? number : null;
  }
  function cleanTitle(value, suffix) {
    return value.replace(/\s+/gu, " ").trim().replace(/^Lire\s+/iu, "").replace(suffix, "").replace(/\s+(?:Scan\s+FR|Scan)\s*$/iu, "").trim();
  }
  function workTitle(doc, suffix) {
    const candidates = [
      doc.querySelector(".ori-lec-titre")?.textContent,
      doc.querySelector('[itemprop="name"]')?.textContent,
      doc.querySelector('meta[property="og:title"]')?.getAttribute("content")
    ];
    const title = candidates.map((value) => value ? cleanTitle(value, suffix) : "").find((value) => value && !/chapitre\s+\d/iu.test(value));
    return title || cleanTitle(doc.title, suffix) || "S\xE9rie";
  }
  function collectChapterAnchors(doc, config) {
    const scoped = Array.from(doc.querySelectorAll(`${config.seriesSelector} a[href]`));
    return scoped.length > 0 ? scoped : Array.from(doc.querySelectorAll("a[href]"));
  }
  function imageSources(image, baseUrl) {
    const values = [
      image.getAttribute("src"),
      image.getAttribute("data-src"),
      image.getAttribute("data-lazy-src"),
      image.getAttribute("data-original")
    ];
    const urls = [];
    for (const value of values) {
      const trimmed = value?.trim();
      if (trimmed) urls.push(trimmed);
    }
    for (const value of [image.getAttribute("data-srcset"), image.getAttribute("srcset")]) {
      if (!value) continue;
      const candidate = value.split(",").map((entry) => entry.trim().split(/\s+/u)[0] ?? "").filter(Boolean);
      urls.push(...candidate);
    }
    return urls.map((url) => normalizeUrl(url.trim(), baseUrl)).filter((url) => Boolean(url));
  }
  function createWpMangaAdapter(config) {
    const matchesHost = (hostname) => {
      const normalized = hostname.toLowerCase().replace(/^www\./u, "");
      return config.hosts.some((host) => host.replace(/^www\./u, "").toLowerCase() === normalized);
    };
    const classify = (url) => {
      const path = url.pathname.toLowerCase();
      if (chapterNumber(url.toString(), config.pathPrefix) !== null) return "chapter";
      if (new RegExp(`^${config.pathPrefix}/[^/]+/?$`, "iu").test(path)) return "series";
      return "other";
    };
    return {
      id: config.id,
      acquisition: "live-dom",
      matches: (url) => matchesHost(url.hostname),
      classify,
      ...config.extraOrigins ? { origins: config.extraOrigins } : {},
      excludePatterns: [/(?:banner|banniere|discord|logo|avatar|credit|recrutement|promo)/iu],
      autoExclude: (page) => {
        if (page.width !== void 0 && page.width > 0 && page.width < 200) {
          return "Largeur < 200 px (trop petite)";
        }
        if (/(?:banner|banniere|discord|logo|avatar|credit|recrutement|promo)/iu.test(page.url)) {
          return "Motif de banni\xC3\xA8re/promo d\xC3\xA9tect\xC3\xA9";
        }
        return null;
      },
      readSeries: (doc) => {
        const base = doc.baseURI && !/^about:blank$/iu.test(doc.baseURI) ? doc.baseURI : config.baseUrl;
        const chapters = /* @__PURE__ */ new Map();
        for (const anchor of collectChapterAnchors(doc, config)) {
          const href = anchor.getAttribute("href")?.trim();
          if (!href) continue;
          const url = normalizeUrl(href, base);
          const number = url ? chapterNumber(url, config.pathPrefix) : null;
          if (!url || number === null) continue;
          chapters.set(url.split("#")[0] ?? url, { series: workTitle(doc, config.titleSuffix), number, label: `Chapitre ${number}` });
        }
        return {
          title: workTitle(doc, config.titleSuffix),
          chapters: Array.from(chapters.values()).map(({ number, label, series: _series }, index) => ({ number, label, url: Array.from(chapters.keys())[index] ?? "" })).sort((left, right) => left.number - right.number)
        };
      },
      readChapterMeta: (doc, url) => {
        const number = chapterNumber(url, config.pathPrefix) ?? 0;
        return { series: workTitle(doc, config.titleSuffix), number, label: `Chapitre ${number}` };
      },
      readChapterPages: (doc) => {
        const primary = Array.from(doc.querySelectorAll(config.readerSelector));
        const fallbackSelector = config.fallbackReaderSelector ?? "img.wp-manga-chapter-img";
        const fallback = primary.length === 0 ? Array.from(doc.querySelectorAll(fallbackSelector)).filter(
          (image) => !image.closest("header, footer, nav, .main-navigation_wrap, .wrap_branding")
        ) : [];
        const images = primary.length > 0 ? primary : fallback;
        console.info(
          `[Grandload] Lecture chapitre: adaptateur=${config.id}; s\xE9lecteur="${primary.length > 0 ? config.readerSelector : fallbackSelector}"; r\xE9sultats=${images.length}; repli=${primary.length > 0 ? "non" : `oui (${config.readerSelector})`}`
        );
        if (images.length === 0) {
          throw new GrandloadError("ADAPTER_STRUCTURE", "Confirme l\u2019\xE2ge ou connecte-toi sur le site, puis relance l\u2019analyse.");
        }
        return images.flatMap((image, index) => {
          const url = imageSources(image, doc.baseURI && !/^about:blank$/iu.test(doc.baseURI) ? doc.baseURI : config.baseUrl)[0];
          if (!url) return [];
          return [{ index: index + 1, url, ext: getFileExtension(url), width: Number.parseInt(image.getAttribute("width") ?? "", 10) || image.naturalWidth || 0, height: Number.parseInt(image.getAttribute("height") ?? "", 10) || image.naturalHeight || 0 }];
        });
      },
      countChapterPageElements: (doc) => doc.querySelectorAll(config.readerSelector).length,
      prepareChapter: async (doc) => {
        const { autoScrollUntilStable: autoScrollUntilStable2 } = await Promise.resolve().then(() => (init_scroll_loader(), scroll_loader_exports));
        const windowRef = doc.defaultView;
        const count = await autoScrollUntilStable2({ document: doc, ...windowRef ? { windowRef } : {}, pageCountProvider: () => doc.querySelectorAll(config.readerSelector).length, scrollStep: 700, maxScrolls: 10, stabilizationWindow: 2, delayMs: 250 });
        if (count === 0) throw new GrandloadError("ADAPTER_STRUCTURE", "Confirme l\u2019\xE2ge ou connecte-toi sur le site, puis relance l\u2019analyse.");
      }
    };
  }
  var init_wp_manga = __esm({
    "src/adapters/wp-manga.ts"() {
      "use strict";
      init_errors();
      init_url_utils();
    }
  });

  // src/adapters/private/hentai-origines.ts
  var hentaiOriginesAdapter;
  var init_hentai_origines = __esm({
    "src/adapters/private/hentai-origines.ts"() {
      "use strict";
      init_wp_manga();
      hentaiOriginesAdapter = createWpMangaAdapter({
        id: "hentai-origines",
        hosts: ["hentai-origines.com"],
        baseUrl: "https://hentai-origines.com",
        pathPrefix: "/manga",
        seriesSelector: ".ori-chl-row",
        readerSelector: "main.ori-lec-scene .reading-content img.wp-manga-chapter-img",
        titleSuffix: /\s*-\s*Hentai\s+Origines\s*$/iu
      });
    }
  });

  // src/adapters/private/hentai-scantrad.ts
  var hentaiScantradAdapter;
  var init_hentai_scantrad = __esm({
    "src/adapters/private/hentai-scantrad.ts"() {
      "use strict";
      init_wp_manga();
      hentaiScantradAdapter = createWpMangaAdapter({
        id: "hentai-scantrad",
        hosts: ["hentai-scantrad.org"],
        baseUrl: "https://hentai-scantrad.org",
        pathPrefix: "/manga",
        seriesSelector: "li.wp-manga-chapter",
        readerSelector: "div.read-container .reading-content div.page-break.no-gaps img.wp-manga-chapter-img",
        titleSuffix: /\s*-\s*Hentai\s+Scantrad\s*$/iu,
        extraOrigins: () => ["https://*.hentai-scantrad.org/*"]
      });
    }
  });

  // src/adapters/private/index.ts
  var private_exports = {};
  __export(private_exports, {
    hentaiOriginesAdapter: () => hentaiOriginesAdapter,
    hentaiScantradAdapter: () => hentaiScantradAdapter
  });
  var init_private = __esm({
    "src/adapters/private/index.ts"() {
      "use strict";
      init_hentai_origines();
      init_hentai_scantrad();
    }
  });

  // src/core/registry.ts
  var adapters = /* @__PURE__ */ new Map();
  function registerAdapter(adapter) {
    adapters.set(adapter.id, adapter);
    return adapter;
  }
  function getAdapter(adapterOrUrl, diagnostics) {
    if (typeof adapterOrUrl === "string") return adapters.get(adapterOrUrl);
    const registered = listAdapters();
    const ordered = [
      ...registered.filter((adapter) => adapter.id !== "generic"),
      ...registered.filter((adapter) => adapter.id === "generic")
    ];
    const matches = ordered.map((adapter) => {
      let matched = false;
      try {
        matched = adapter.matches(adapterOrUrl);
      } catch {
        matched = false;
      }
      return { id: adapter.id, matched };
    });
    const selected = ordered.find((adapter, index) => matches[index]?.matched);
    if (diagnostics) {
      diagnostics.registered = registered.map((adapter) => adapter.id);
      diagnostics.matches = matches;
      diagnostics.selected = selected?.id ?? null;
    }
    return selected;
  }
  function listAdapters() {
    return Array.from(adapters.values());
  }

  // src/adapters/generic.ts
  init_url_utils();
  function parseChapterNumber(rawText) {
    const match = rawText.match(/(\d+)(?:[._-](\d+))?/u);
    if (!match) {
      return null;
    }
    const major = Number.parseFloat(match[1] ?? "0");
    const minor = match[2] ? Number.parseFloat(`0.${match[2]}`) : 0;
    return major + minor;
  }
  function cleanSeriesTitle(value) {
    return value.replace(/\s+/gu, " ").trim().replace(/^Lire\s+/iu, "").replace(/\s*-\s*Mangas?\s+Origines\s*$/iu, "").replace(/\s+(?:Scan\s+FR|Scan)\s*$/iu, "").trim();
  }
  function buildUrlFromAttribute(element, attributes) {
    for (const attribute of attributes) {
      const value = element.getAttribute(attribute);
      if (value) {
        const base = element.ownerDocument?.baseURI && !/^about:blank$/i.test(element.ownerDocument.baseURI) ? element.ownerDocument.baseURI : "https://example.invalid";
        const normalized = normalizeUrl(value, base);
        if (normalized) {
          return normalized;
        }
        try {
          return new URL(value, "https://example.invalid").toString();
        } catch {
          return null;
        }
      }
    }
    return null;
  }
  function getLargeImageCandidates(doc) {
    const ignoredSelector = "header, footer, nav, aside, svg, script, style, noscript, .ad, .advertisement, .sidebar, .promo";
    const candidates = Array.from(doc.querySelectorAll("img"));
    return candidates.filter((image) => {
      if (image.closest(ignoredSelector)) {
        return false;
      }
      const width = Number.parseInt(image.getAttribute("width") ?? "", 10) || image.naturalWidth || 0;
      const height = Number.parseInt(image.getAttribute("height") ?? "", 10) || image.naturalHeight || 0;
      const fallbackArea = width > 0 || height > 0;
      return fallbackArea || image.getAttribute("src") !== null || image.getAttribute("data-src") !== null;
    });
  }
  function chooseDominantContainer(doc) {
    const containers = /* @__PURE__ */ new Map();
    for (const image of getLargeImageCandidates(doc)) {
      const container = image.closest(
        "article, main, section, .reader, .chapter, .chapitre, .pages, .page, .manga, .entry-content, .content"
      );
      if (!container) {
        continue;
      }
      const count = containers.get(container) ?? 0;
      containers.set(container, count + 1);
    }
    if (containers.size === 0) {
      return doc.body ?? null;
    }
    const [bestContainer] = Array.from(containers.entries()).sort((left, right) => right[1] - left[1])[0] ?? [];
    return bestContainer ?? doc.body ?? null;
  }
  var genericAdapter = {
    id: "generic",
    acquisition: "live-dom",
    matches: (url) => /^https?:\/\//i.test(url.toString()),
    excludePatterns: [/(?:banner|banniere|discord|logo|avatar|credit|recrutement|promo)/iu],
    autoExclude: (page) => {
      if (page.width !== void 0 && page.width > 0 && page.width < 200) {
        return "Largeur < 200 px (trop petite)";
      }
      if (/(?:banner|banniere|discord|logo|avatar|credit|recrutement|promo)/iu.test(page.url)) {
        return "Motif de banni\xE8re/promo d\xE9tect\xE9";
      }
      return null;
    },
    classify: (url) => {
      const pathname = url.pathname.toLowerCase();
      if (/\/oeuvre\/[^/]+\/chapitre-[\d-]+\/?$/.test(pathname) || /\/chapter\/[\d.-]+\/?$/.test(pathname)) {
        return "chapter";
      }
      if (/\/oeuvre\/[^/]+\/?$/.test(pathname) || /\/(manga|manhwa|comic|chapters?)\/?$/.test(pathname)) {
        return "series";
      }
      return "other";
    },
    readSeries: (doc) => {
      const chapters = /* @__PURE__ */ new Map();
      for (const anchor of Array.from(doc.querySelectorAll("a[href]"))) {
        const href = anchor.getAttribute("href");
        const sourceUrl = href ? normalizeUrl(
          href,
          doc.baseURI && !/^about:blank$/i.test(doc.baseURI) ? doc.baseURI : "https://example.invalid"
        ) : null;
        if (!sourceUrl) {
          continue;
        }
        const number = parseChapterNumber(sourceUrl) ?? parseChapterNumber(anchor.textContent ?? "");
        if (number === null) {
          continue;
        }
        const label = anchor.textContent?.trim() || `Chapitre ${number}`;
        if (!chapters.has(sourceUrl)) {
          chapters.set(sourceUrl, { number, label, url: sourceUrl });
        }
      }
      return {
        title: cleanSeriesTitle(doc.querySelector('[itemprop="name"]')?.textContent || doc.title) || "S\xE9rie",
        chapters: Array.from(chapters.values()).sort((left, right) => left.number - right.number)
      };
    },
    readChapterMeta: (doc, url) => {
      const parsed = new URL(url);
      const match = parsed.pathname.match(/(?:chapitre|chapter)[-/](\d+)(?:[-.]([0-9]+))?/iu);
      const number = match?.[1] ? Number(match[1]) + (match[2] ? Number(`0.${match[2]}`) : 0) : 0;
      const cleaned = (doc.querySelector('[itemprop="name"]')?.textContent || doc.title || "S\xE9rie").replace(/\s+/gu, " ").trim().replace(/^Lire\s+/iu, "").replace(/\s+(?:Scan\s+FR|Scan)\s*$/iu, "").replace(/\s*-\s*Mangas?\s+Origines\s*$/iu, "").trim();
      return { series: cleaned || "S\xE9rie", number, label: `Chapitre ${number}` };
    },
    readChapterPages: (doc) => {
      const container = chooseDominantContainer(doc);
      const candidates = container ? Array.from(container.querySelectorAll("img")) : Array.from(doc.querySelectorAll("img"));
      const pages = candidates.filter(
        (image) => !image.closest(
          "header, footer, nav, aside, svg, script, style, noscript, .ad, .advertisement, .sidebar, .promo"
        )
      ).map((image) => {
        const sourceUrl = buildUrlFromAttribute(image, [
          "src",
          "data-src",
          "data-lazy-src",
          "data-original",
          "srcset"
        ]) ?? "";
        if (!sourceUrl) {
          return null;
        }
        const width = Number.parseInt(image.getAttribute("width") ?? "", 10) || image.naturalWidth || 0;
        if (width > 0 && width < 300 && !image.closest(".reader, .chapter, .chapitre, .page, .pages")) {
          return null;
        }
        return {
          index: 0,
          url: sourceUrl,
          ext: getFileExtension(sourceUrl),
          width,
          height: Number.parseInt(image.getAttribute("height") ?? "", 10) || image.naturalHeight || 0
        };
      }).filter((page) => page !== null);
      return pages.map((page, index) => ({ ...page, index }));
    },
    countChapterPageElements: (doc) => {
      const container = chooseDominantContainer(doc);
      return (container ?? doc).querySelectorAll("img").length;
    }
  };

  // src/adapters/mangas-origines.ts
  init_url_utils();
  init_errors();
  var READER_SELECTOR = "main.ori-lec-scene .reading-content img.wp-manga-chapter-img";
  var SCENE_SELECTOR = "main.ori-lec-scene img.wp-manga-chapter-img";
  var CLASS_FALLBACK_SELECTOR = "img.wp-manga-chapter-img";
  var EXCLUDED_ANCESTORS = "header, footer, nav, .main-navigation_wrap, .wrap_branding";
  function getChapterNumberFromUrl(url) {
    let pathname;
    try {
      pathname = new URL(url).pathname;
    } catch {
      return null;
    }
    const match = pathname.match(/^\/oeuvre\/[^/]+\/chapitre-(\d+)(?:-(\d+))?\/?$/iu);
    if (!match) {
      return null;
    }
    const major = Number(match[1]);
    const minor = match[2] ? Number(`0.${match[2]}`) : 0;
    const number = major + minor;
    return Number.isFinite(number) ? number : null;
  }
  function normalizeChapterLabel(value) {
    return value.replace(/\s+/gu, " ").trim().replace(/\s+Ch\.\s*\d+(?:[.-]\d+)?\s*$/iu, "").trim();
  }
  function cleanWorkTitle(value) {
    return value.replace(/\s+/gu, " ").trim().replace(/^Lire\s+/iu, "").replace(/\s*-\s*Mangas?\s+Origines\s*$/iu, "").replace(/\s+(?:Scan\s+FR|Scan)\s*$/iu, "").trim();
  }
  function readWorkTitle(doc) {
    const candidates = [
      doc.querySelector(".ori-lec-titre")?.textContent,
      doc.querySelector('[itemprop="name"]')?.textContent,
      doc.querySelector('meta[property="og:title"]')?.getAttribute("content")
    ];
    const title = candidates.map((value) => value ? cleanWorkTitle(value) : "").find((value) => value && !/chapitre\s+\d/iu.test(value));
    return title || cleanWorkTitle(doc.title) || "S\xE9rie";
  }
  function collectChapters(anchors, base) {
    const chapters = /* @__PURE__ */ new Map();
    for (const anchor of anchors) {
      const href = anchor.getAttribute("href");
      if (!href) {
        continue;
      }
      const normalized = normalizeUrl(href.trim(), base);
      if (!normalized) {
        continue;
      }
      const number = getChapterNumberFromUrl(normalized);
      if (number === null) {
        continue;
      }
      const chapter = chapters.get(normalized) ?? { number, labels: [], url: normalized };
      chapter.labels.push(normalizeChapterLabel(anchor.textContent ?? ""));
      chapters.set(normalized, chapter);
    }
    return chapters;
  }
  function selectReaderImages(doc) {
    const readerImages = Array.from(doc.querySelectorAll(READER_SELECTOR));
    if (readerImages.length > 0) {
      return { images: readerImages, selector: READER_SELECTOR };
    }
    const sceneImages = Array.from(doc.querySelectorAll(SCENE_SELECTOR));
    if (sceneImages.length > 0) {
      return {
        images: sceneImages,
        selector: SCENE_SELECTOR,
        fallbackReason: `aucune image avec le s\xE9lecteur ${READER_SELECTOR}`
      };
    }
    const fallbackImages = Array.from(
      doc.querySelectorAll(CLASS_FALLBACK_SELECTOR)
    ).filter((image) => !image.closest(EXCLUDED_ANCESTORS));
    return {
      images: fallbackImages,
      selector: CLASS_FALLBACK_SELECTOR,
      ...fallbackImages.length > 0 ? { fallbackReason: `aucune image dans ${SCENE_SELECTOR}` } : {
        fallbackReason: `aucune image dans ${SCENE_SELECTOR} ni avec ${CLASS_FALLBACK_SELECTOR}`
      }
    };
  }
  function getReaderImages(doc) {
    return selectReaderImages(doc).images;
  }
  function logReaderSelection(selection) {
    console.info(
      `[Grandload] Lecture chapitre: adaptateur=mangas-origines; s\xE9lecteur="${selection.selector}"; r\xE9sultats=${selection.images.length}; repli=${selection.fallbackReason ? `oui (${selection.fallbackReason})` : "non"}`
    );
  }
  function buildImageSources(image) {
    const sourceValues = [
      image.getAttribute("src"),
      image.getAttribute("data-src"),
      image.getAttribute("data-lazy-src"),
      image.getAttribute("data-original"),
      image.getAttribute("data-srcset") ?? "",
      image.getAttribute("srcset") ?? ""
    ];
    const urls = [];
    for (const value of sourceValues) {
      if (!value) {
        continue;
      }
      if (value.includes(",")) {
        const candidates = value.split(",");
        for (const candidate of candidates) {
          const maybeUrl = candidate.trim().split(/\s+/u)[0];
          if (maybeUrl) {
            urls.push(maybeUrl);
          }
        }
        continue;
      }
      urls.push(value);
    }
    return urls.map((rawUrl) => {
      const base = image.ownerDocument?.baseURI && !/^about:blank$/i.test(image.ownerDocument.baseURI) ? image.ownerDocument.baseURI : "https://mangas-origines.fr";
      return normalizeUrl(rawUrl, base);
    }).filter((value) => value !== null);
  }
  var mangasOriginesAdapter = {
    id: "mangas-origines",
    acquisition: "live-dom",
    countChapterPageElements: (doc) => getReaderImages(doc).length,
    matches: (url) => url.hostname.toLowerCase() === "mangas-origines.fr",
    excludePatterns: [/(?:banner|banniere|discord|logo|avatar|credit|recrutement|promo)/iu],
    autoExclude: (page) => {
      if (page.width !== void 0 && page.width > 0 && page.width < 200) {
        return "Largeur < 200 px (trop petite)";
      }
      if (/(?:banner|banniere|discord|logo|avatar|credit|recrutement|promo)/iu.test(page.url)) {
        return "Motif de banni\xE8re/promo d\xE9tect\xE9";
      }
      return null;
    },
    classify: (url) => {
      const pathname = url.pathname.toLowerCase();
      if (/^\/oeuvre\/[^/]+\/chapitre-\d+(?:-\d+)?\/?$/u.test(pathname)) {
        return "chapter";
      }
      if (/\/oeuvre\/[^/]+\/?$/.test(pathname)) {
        return "series";
      }
      return "other";
    },
    readSeries: (doc) => {
      const base = doc.baseURI && !/^about:blank$/i.test(doc.baseURI) ? doc.baseURI : "https://mangas-origines.fr";
      const rowAnchors = Array.from(doc.querySelectorAll(".ori-chl-row a[href]"));
      const rowChapters = collectChapters(rowAnchors, base);
      const chapters = rowChapters.size > 0 ? rowChapters : collectChapters(Array.from(doc.querySelectorAll("a[href]")), base);
      return {
        title: readWorkTitle(doc),
        chapters: Array.from(chapters.values()).map(({ number, labels, url }) => ({
          number,
          label: labels.find((label) => /^Chapitre\b/u.test(label)) || `Chapitre ${number}`,
          url
        })).sort((left, right) => left.number - right.number)
      };
    },
    readChapterMeta: (doc, url) => {
      const number = getChapterNumberFromUrl(url) ?? 0;
      return { series: readWorkTitle(doc), number, label: `Chapitre ${number}` };
    },
    readChapterPages: (doc) => {
      const selection = selectReaderImages(doc);
      logReaderSelection(selection);
      if (selection.images.length === 0) {
        throw new GrandloadError(
          "ADAPTER_STRUCTURE",
          "Structure de chapitre mangas-origines non reconnue : aucune planche dans le lecteur."
        );
      }
      const pages = selection.images.map((image, index) => {
        const sources = buildImageSources(image);
        if (sources.length === 0) {
          return null;
        }
        const url = sources[0];
        if (!url) {
          return null;
        }
        return {
          index,
          url,
          ext: getFileExtension(url),
          width: Number.parseInt(image.getAttribute("width") ?? "", 10) || image.naturalWidth || 0,
          height: Number.parseInt(image.getAttribute("height") ?? "", 10) || image.naturalHeight || 0
        };
      }).filter((page) => page !== null);
      return pages.map((page, index) => ({ ...page, index: index + 1 }));
    },
    prepareChapter: async (doc) => {
      const { autoScrollUntilStable: autoScrollUntilStable2 } = await Promise.resolve().then(() => (init_scroll_loader(), scroll_loader_exports));
      const windowRef = doc.defaultView;
      const count = await autoScrollUntilStable2({
        document: doc,
        ...windowRef ? { windowRef } : {},
        pageCountProvider: () => {
          return getReaderImages(doc).length;
        },
        scrollStep: 700,
        maxScrolls: 10,
        stabilizationWindow: 2,
        delayMs: 250
      });
      if (count === 0) {
        throw new Error("Aucune image d\xE9tect\xE9e dans le chapitre.");
      }
    }
  };

  // src/adapters/index.ts
  registerAdapter(genericAdapter);
  registerAdapter(mangasOriginesAdapter);
  var adaptersReady = true ? Promise.resolve().then(() => (init_private(), private_exports)).then(({ hentaiOriginesAdapter: hentaiOriginesAdapter2, hentaiScantradAdapter: hentaiScantradAdapter2 }) => {
    registerAdapter(hentaiOriginesAdapter2);
    registerAdapter(hentaiScantradAdapter2);
  }) : Promise.resolve();

  // src/content/content.ts
  init_errors();

  // src/modules/generic-scan/classify.ts
  init_url_utils();
  var imageExtensions = /* @__PURE__ */ new Set(["jpg", "jpeg", "png", "gif", "webp", "avif", "svg", "bmp", "ico"]);
  var videoExtensions = /* @__PURE__ */ new Set(["mp4", "webm", "mkv", "mov", "avi", "m3u8", "mpd"]);
  var audioExtensions = /* @__PURE__ */ new Set(["mp3", "wav", "ogg", "m4a", "flac", "aac"]);
  var documentExtensions = /* @__PURE__ */ new Set([
    "pdf",
    "doc",
    "docx",
    "xls",
    "xlsx",
    "ppt",
    "pptx",
    "txt",
    "csv"
  ]);
  var archiveExtensions = /* @__PURE__ */ new Set(["zip", "rar", "7z", "tar", "gz"]);
  function classifyResource(url, source = "other") {
    const ext = getFileExtension(url);
    if (ext) {
      if (imageExtensions.has(ext)) {
        return "image";
      }
      if (videoExtensions.has(ext)) {
        return "video";
      }
      if (audioExtensions.has(ext)) {
        return "audio";
      }
      if (documentExtensions.has(ext)) {
        return "document";
      }
      if (archiveExtensions.has(ext)) {
        return "archive";
      }
    }
    const normalizedSource = source.toLowerCase();
    if (normalizedSource === "a" || normalizedSource === "link" || normalizedSource === "iframe") {
      return "link";
    }
    if (normalizedSource === "img" || normalizedSource === "picture" || normalizedSource === "meta" || normalizedSource === "poster" || normalizedSource === "icon" || normalizedSource === "svg" || normalizedSource === "style") {
      return "image";
    }
    if (normalizedSource === "video" || normalizedSource === "source") {
      return "video";
    }
    if (normalizedSource === "audio") {
      return "audio";
    }
    return "other";
  }

  // src/content/dom-reader.ts
  init_url_utils();
  function getImageProvenance(image) {
    if (image.closest("header")) return "header";
    if (image.closest("footer")) return "footer";
    if (image.closest('nav, [role="navigation"], .main-navigation_wrap, .wrap_branding')) {
      return "navigation";
    }
    if (image.closest('main, [role="main"]')) return "main";
    return "content";
  }
  function addCandidate(items, rawUrl, source, pageUrl, overrideLabel, provenance, dimensions) {
    const normalized = normalizeUrl(rawUrl, pageUrl);
    if (!normalized) {
      return;
    }
    const ext = (normalized.split("?")[0] ?? normalized).split("/").pop() ?? "";
    const label = (overrideLabel ?? getBaseNameFromUrl(normalized) ?? ext) || "resource";
    items.set(normalized, {
      id: normalized,
      url: normalized,
      type: classifyResource(normalized, source),
      ext: ext.includes(".") ? ext.split(".").pop() ?? "" : "",
      label,
      source,
      ...provenance ? { provenance } : {},
      ...dimensions?.width ? { width: dimensions.width } : {},
      ...dimensions?.height ? { height: dimensions.height } : {}
    });
  }
  function readStyleUrls(node) {
    const matches = /* @__PURE__ */ new Set();
    const style = node.getAttribute("style") ?? "";
    const regex = /url\((['"]?)(.*?)\1\)/giu;
    for (const match of style.matchAll(regex)) {
      const value = match[2];
      if (value) {
        matches.add(value);
      }
    }
    return Array.from(matches);
  }
  function readComputedBackgroundUrls(node) {
    const view = node.ownerDocument?.defaultView;
    if (!view) return [];
    const style = view.getComputedStyle(node);
    if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") return [];
    return readStyleUrls({ getAttribute: () => style.backgroundImage });
  }
  function readSvgReference(node) {
    return node.getAttribute("href") ?? node.getAttribute("xlink:href");
  }
  function readPageAssets(doc, pageUrl) {
    const items = /* @__PURE__ */ new Map();
    for (const anchor of Array.from(doc.querySelectorAll("a[href]"))) {
      const href = anchor.getAttribute("href");
      if (!href) {
        continue;
      }
      addCandidate(items, href, "a", pageUrl, anchor.textContent?.trim() || getBaseNameFromUrl(href));
    }
    for (const img of Array.from(
      doc.querySelectorAll("img[src], img[data-src], img[data-original], img[data-lazy-src]")
    )) {
      const candidates = [
        img.getAttribute("srcset") ? getBestSrcsetCandidate(img.getAttribute("srcset") ?? "") : null,
        img.getAttribute("src"),
        img.getAttribute("data-src"),
        img.getAttribute("data-original"),
        img.getAttribute("data-lazy-src"),
        img.getAttribute("data-srcset") ? getBestSrcsetCandidate(img.getAttribute("data-srcset") ?? "") : null
      ];
      for (const candidate of candidates) {
        if (candidate) {
          addCandidate(
            items,
            candidate,
            "img",
            pageUrl,
            img.getAttribute("alt") || getBaseNameFromUrl(candidate),
            getImageProvenance(img),
            {
              width: Number(img.getAttribute("width")) || img.naturalWidth,
              height: Number(img.getAttribute("height")) || img.naturalHeight
            }
          );
        }
      }
    }
    for (const source of Array.from(
      doc.querySelectorAll(
        "source[src], source[data-src], source[data-srcset], picture source[srcset]"
      )
    )) {
      const rawSrcset = source.getAttribute("srcset") ?? source.getAttribute("src") ?? "";
      const best = rawSrcset.includes(",") ? getBestSrcsetCandidate(rawSrcset) : rawSrcset;
      if (best) {
        addCandidate(items, best, "picture", pageUrl, getBaseNameFromUrl(best), getImageProvenance(source));
      }
    }
    for (const media of Array.from(
      doc.querySelectorAll("video[src], audio[src], video source[src], audio source[src]")
    )) {
      const sourceUrl = media.getAttribute("src") ?? media.getAttribute("data-src") ?? "";
      if (sourceUrl) {
        addCandidate(
          items,
          sourceUrl,
          media.tagName.toLowerCase(),
          pageUrl,
          getBaseNameFromUrl(sourceUrl)
        );
      }
    }
    for (const video of Array.from(doc.querySelectorAll("video[poster]"))) {
      const poster = video.getAttribute("poster");
      if (poster) {
        addCandidate(items, poster, "poster", pageUrl, getBaseNameFromUrl(poster), getImageProvenance(video));
      }
    }
    for (const link of Array.from(doc.querySelectorAll("link[href]"))) {
      const href = link.getAttribute("href");
      if (href) {
        addCandidate(
          items,
          href,
          /(?:^|\s)icon(?:\s|$)/iu.test(link.getAttribute("rel") ?? "") ? "icon" : "link",
          pageUrl,
          link.getAttribute("rel") || getBaseNameFromUrl(href)
        );
      }
    }
    for (const reference of Array.from(doc.querySelectorAll("svg use[href], svg use[xlink\\:href]"))) {
      const href = readSvgReference(reference);
      if (href && !href.startsWith("#")) {
        addCandidate(items, href, "svg", pageUrl, getBaseNameFromUrl(href), getImageProvenance(reference));
      }
    }
    for (const meta of Array.from(
      doc.querySelectorAll(
        'meta[property="og:image"], meta[property="og:video"], meta[name="twitter:image"]'
      )
    )) {
      const content = meta.getAttribute("content");
      if (content) {
        addCandidate(items, content, "meta", pageUrl, "Meta media");
      }
    }
    for (const iframe of Array.from(doc.querySelectorAll("iframe[src]"))) {
      const src = iframe.getAttribute("src");
      if (src) {
        addCandidate(items, src, "iframe", pageUrl, "Iframe");
      }
    }
    for (const node of Array.from(doc.querySelectorAll("[style]"))) {
      for (const styleUrl of readStyleUrls(node)) {
        addCandidate(items, styleUrl, "style", pageUrl, "Background image");
      }
    }
    for (const node of Array.from(doc.querySelectorAll("*"))) {
      for (const backgroundUrl of readComputedBackgroundUrls(node)) {
        addCandidate(items, backgroundUrl, "style", pageUrl, "Background image", getImageProvenance(node));
      }
    }
    return Array.from(items.values());
  }

  // src/content/content.ts
  init_scroll_loader();
  var activeAssetScan;
  var activeScanId;
  var activeScanDebug = false;
  function debugScan(message, data = {}) {
    if (true) return;
    console.info("[Grandload][debug][scan]", message, data);
  }
  function emitScanEvent(type, payload) {
    try {
      chrome.runtime.sendMessage({ type, payload }, () => {
        const error = chrome.runtime.lastError;
        if (error) debugScan("fermeture du canal \xE9v\xE9nementiel", { type, cause: error.message });
      });
    } catch (error) {
      debugScan("exception pendant l\u2019\xE9mission d\u2019un \xE9v\xE9nement", {
        type,
        cause: error instanceof Error ? error.message : String(error)
      });
    }
  }
  function reply(sendResponse, response) {
    try {
      sendResponse(response);
    } catch (error) {
      debugScan("cause de fermeture du canal lors de sendResponse", {
        cause: error instanceof Error ? error.message : String(error)
      });
    } finally {
    }
  }
  function startGenericScan(scanId, pageUrl, loadLazy, debug) {
    activeAssetScan?.abort();
    const controller = new AbortController();
    activeAssetScan = controller;
    activeScanId = scanId;
    activeScanDebug = debug;
    const startedAt = performance.now();
    debugScan("d\xE9but du scan", { scanId, loadLazy });
    void (async () => {
      try {
        await adaptersReady;
        if (loadLazy) {
          await autoScrollUntilStable({
            document,
            ...document.defaultView ? { windowRef: document.defaultView } : {},
            pageCountProvider: () => readPageAssets(document, pageUrl).length,
            scrollStep: 700,
            maxScrolls: 20,
            stabilizationWindow: 2,
            delayMs: 150,
            signal: controller.signal,
            onProgress: (step, count) => emitScanEvent("SCAN_PROGRESS", { scanId, step, count })
          });
        }
        const items = readPageAssets(document, pageUrl);
        const cancelled = controller.signal.aborted;
        debugScan("fin du scan", {
          scanId,
          durationMs: Math.round(performance.now() - startedAt),
          images: items.filter((item) => item.type === "image").length,
          cancelled
        });
        emitScanEvent("SCAN_RESULT", {
          scanId,
          items,
          ...cancelled ? { warning: "Chargement des images paresseuses interrompu : r\xE9sultats partiels" } : {}
        });
      } catch (error) {
        debugScan("exception pendant le scan", {
          scanId,
          durationMs: Math.round(performance.now() - startedAt),
          cause: error instanceof Error ? error.message : String(error)
        });
        emitScanEvent("SCAN_RESULT", {
          scanId,
          error: error instanceof Error ? error.message : String(error)
        });
      } finally {
        if (activeScanId === scanId) {
          activeAssetScan = void 0;
          activeScanId = void 0;
        }
      }
    })();
  }
  function isContentRequest(value) {
    return typeof value === "object" && value !== null && "type" in value && typeof value.type === "string" && "payload" in value && typeof value.payload === "object" && value.payload !== null;
  }
  async function handleContentRequest(type, payload) {
    await adaptersReady;
    if (type === "STOP_PAGE_ASSETS") {
      activeAssetScan?.abort();
      return void 0;
    }
    if (type === "READ_PAGE_ASSETS") {
      const pagePayload = payload;
      activeAssetScan?.abort();
      activeAssetScan = new AbortController();
      if (pagePayload.loadLazy) {
        await autoScrollUntilStable({
          document,
          ...document.defaultView ? { windowRef: document.defaultView } : {},
          pageCountProvider: () => readPageAssets(document, pagePayload.pageUrl).length,
          scrollStep: 700,
          maxScrolls: 20,
          stabilizationWindow: 2,
          delayMs: 150,
          signal: activeAssetScan.signal,
          onProgress: (step, count) => {
            chrome.runtime.sendMessage({
              type: "GRANDLOAD_SCAN_PROGRESS",
              payload: { step, count }
            });
          }
        });
      }
      const result = readPageAssets(document, pagePayload.pageUrl);
      activeAssetScan = void 0;
      return result;
    }
    const adapter = getAdapter(
      payload.adapterId
    );
    if (!adapter) {
      throw new Error("Adaptateur inconnu.");
    }
    if (type === "READ_SERIES") {
      return adapter.readSeries(document);
    }
    if (type === "READ_CHAPTER_META") {
      return adapter.readChapterMeta(document, window.location.href);
    }
    if (adapter.prepareChapter) {
      await adapter.prepareChapter(document);
    }
    const pages = adapter.readChapterPages(document);
    if (pages.length === 0) {
      throw new Error("Aucune image d\xE9tect\xE9e dans le chapitre.");
    }
    return pages;
  }
  var contentGlobal = globalThis;
  var existingListenerCount = contentGlobal.__grandloadContentReader ? 1 : 0;
  if (false) {
    console.info("[Grandload][debug][scan] injection de content.js", {
      listenersAlreadyPresent: existingListenerCount,
      frame: 0
    });
  }
  if (!contentGlobal.__grandloadContentReader) {
    contentGlobal.__grandloadContentReader = true;
    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (!isContentRequest(message)) {
        return false;
      }
      if (message.type === "SCAN_START") {
        try {
          const payload = message.payload;
          if (typeof payload.scanId !== "string" || typeof payload.pageUrl !== "string") {
            throw new Error("Param\xE8tres de scan invalides.");
          }
          reply(sendResponse, { ok: true, data: { scanId: payload.scanId } });
          startGenericScan(payload.scanId, payload.pageUrl, payload.loadLazy === true, payload.debug === true);
        } catch (error) {
          debugScan("exception avant r\xE9ponse SCAN_START", {
            cause: error instanceof Error ? error.message : String(error)
          });
          reply(sendResponse, {
            ok: false,
            error: { code: "UNKNOWN", message: error instanceof Error ? error.message : String(error) }
          });
        }
        return false;
      }
      if (message.type === "SCAN_CANCEL") {
        try {
          const payload = message.payload;
          if (payload.scanId === activeScanId) activeAssetScan?.abort();
          reply(sendResponse, { ok: true, data: { ok: true } });
        } catch (error) {
          reply(sendResponse, { ok: false, error: { code: "UNKNOWN", message: error instanceof Error ? error.message : String(error) } });
        }
        return false;
      }
      if (message.type === "STOP_PAGE_ASSETS") {
        activeAssetScan?.abort();
        reply(sendResponse, { ok: true });
        return false;
      }
      if (message.type !== "READ_SERIES" && message.type !== "READ_CHAPTER_PAGES" && message.type !== "READ_CHAPTER_META" && message.type !== "READ_PAGE_ASSETS") {
        return false;
      }
      void handleContentRequest(
        message.type,
        message.payload
      ).then((data) => reply(sendResponse, { ok: true, data })).catch((error) => {
        const normalized = toGrandloadError(error, "ADAPTER_STRUCTURE");
        reply(sendResponse, {
          ok: false,
          error: { code: normalized.code, message: normalized.message }
        });
      });
      return true;
    });
  }
  try {
    chrome.runtime.sendMessage(
      {
        type: "CONTENT_READER_READY",
        payload: { listeners: existingListenerCount, frame: 0 }
      },
      () => {
        void chrome.runtime.lastError;
      }
    );
  } catch (error) {
    debugScan("exception pendant le journal de ready", {
      cause: error instanceof Error ? error.message : String(error)
    });
  }
  console.info("Grandload content reader ready.");
})();
