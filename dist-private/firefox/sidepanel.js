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
  var url_utils_exports = {};
  __export(url_utils_exports, {
    dedupeUrls: () => dedupeUrls,
    getBaseNameFromUrl: () => getBaseNameFromUrl,
    getBestSrcsetCandidate: () => getBestSrcsetCandidate,
    getFileExtension: () => getFileExtension,
    isAllowedUrl: () => isAllowedUrl,
    normalizeUrl: () => normalizeUrl,
    sanitizeDownloadFolder: () => sanitizeDownloadFolder,
    sanitizeFileName: () => sanitizeFileName,
    stripFragment: () => stripFragment,
    validateDownloadFolder: () => validateDownloadFolder
  });
  function isAllowedUrl(url) {
    try {
      const parsed = typeof url === "string" ? new URL(url) : new URL(url.toString());
      return ALLOWED_PROTOCOLS.has(parsed.protocol.toLowerCase());
    } catch {
      return false;
    }
  }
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
  function stripFragment(url) {
    try {
      const parsed = new URL(url);
      parsed.hash = "";
      return parsed.toString();
    } catch {
      return url;
    }
  }
  function dedupeUrls(urls) {
    const deduped = /* @__PURE__ */ new Set();
    for (const url of urls) {
      const candidate = normalizeUrl(url, "https://example.invalid");
      const key = candidate ? stripFragment(candidate) : stripFragment(url);
      if (!key) {
        continue;
      }
      deduped.add(key);
    }
    return Array.from(deduped);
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
  function sanitizeFileName(fileName, fallback = "download") {
    const base = fileName.trim() || fallback;
    const decoded = globalThis.decodeURIComponent(base).replace(INVALID_FILENAME_CHARS, "_");
    const cleaned = decoded.replace(/\.+/gu, ".").replace(/\s+/gu, " ").trim();
    const withoutDotDot = cleaned.replace(/\.{2,}/gu, ".");
    const safe = withoutDotDot.length > 150 ? withoutDotDot.slice(0, 150) : withoutDotDot;
    return safe === "" ? fallback : safe;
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
  function validateDownloadFolder(folder) {
    const trimmed = folder.trim();
    if (!trimmed) {
      return { valid: false, error: "Le nom du dossier ne peut pas \xEAtre vide." };
    }
    let decoded;
    try {
      decoded = globalThis.decodeURIComponent(trimmed);
    } catch {
      return { valid: false, error: "Le nom du dossier contient un encodage URL invalide." };
    }
    if (decoded.length > 150) {
      return { valid: false, error: "Le nom du dossier ne peut pas d\xE9passer 150 caract\xE8res (RG-32)." };
    }
    if (/^[/\\]|^[a-zA-Z]:/u.test(decoded)) {
      return { valid: false, error: "Les chemins absolus sont interdits (RG-32)." };
    }
    if (/\.\./u.test(decoded)) {
      return { valid: false, error: 'La s\xE9quence ".." est interdite dans le nom de dossier (RG-32).' };
    }
    if (/[\\/:*?"<>|]/u.test(decoded)) {
      return {
        valid: false,
        error: 'Le nom du dossier contient des caract\xE8res interdits (\\ / : * ? " < > |) (RG-32).'
      };
    }
    return { valid: true };
  }
  function sanitizeDownloadFolder(folder, fallback = "Grandload") {
    const validation = validateDownloadFolder(folder);
    if (!validation.valid) {
      return fallback;
    }
    const sanitized = sanitizeFileName(folder, fallback);
    return validateDownloadFolder(sanitized).valid ? sanitized : fallback;
  }
  var ALLOWED_PROTOCOLS, INVALID_FILENAME_CHARS;
  var init_url_utils = __esm({
    "src/shared/url-utils.ts"() {
      "use strict";
      ALLOWED_PROTOCOLS = /* @__PURE__ */ new Set(["http:", "https:"]);
      INVALID_FILENAME_CHARS = /[\\/:*?"<>|]/g;
    }
  });

  // src/core/errors.ts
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

  // src/destinations/template.ts
  var template_exports = {};
  __export(template_exports, {
    destinationTemplateValues: () => destinationTemplateValues,
    expandDestinationTemplate: () => expandDestinationTemplate,
    validateDestinationTemplate: () => validateDestinationTemplate
  });
  function validateDestinationTemplate(template) {
    const value = template.trim();
    if (!value) return { valid: true };
    if (/^(?:[a-z]:|[/\\])/iu.test(value) || value.includes("..")) {
      return { valid: false, error: "Le gabarit ne peut pas contenir de chemin absolu ni \xAB .. \xBB." };
    }
    if (/[*?:"<>|]/u.test(value)) {
      return { valid: false, error: "Le gabarit contient un caract\xE8re interdit (RG-32)." };
    }
    for (const segment of value.split("/")) {
      if (segment && sanitizeFileName(segment).length > 150) {
        return { valid: false, error: "Chaque segment du gabarit est limit\xE9 \xE0 150 caract\xE8res." };
      }
    }
    return { valid: true };
  }
  function expandDestinationTemplate(template, values) {
    const validation = validateDestinationTemplate(template);
    if (!validation.valid) throw new Error(validation.error ?? "Gabarit de destination invalide.");
    return template.trim().split("/").filter(Boolean).map((segment) => {
      const expanded = segment.replace(TOKEN_PATTERN, (_, token) => values[token] ?? "");
      return sanitizeFileName(expanded, "");
    }).filter(Boolean).join("/");
  }
  function destinationTemplateValues(input) {
    let domain = "";
    if (input.sourceUrl) {
      try {
        domain = new URL(input.sourceUrl).hostname;
      } catch {
        domain = "";
      }
    }
    const date = input.date ?? /* @__PURE__ */ new Date();
    return {
      ...input.series ? { serie: input.series } : {},
      ...input.chapter ? { chapitre: input.chapter } : {},
      ...domain ? { domaine: domain } : {},
      ...input.title ? { titre: input.title } : {},
      date: date.toISOString().slice(0, 10)
    };
  }
  var TOKEN_PATTERN;
  var init_template = __esm({
    "src/destinations/template.ts"() {
      "use strict";
      init_url_utils();
      TOKEN_PATTERN = /\{(serie|chapitre|domaine|titre|date)\}/gu;
    }
  });

  // src/core/registry.ts
  var modules = /* @__PURE__ */ new Map();
  var adapters = /* @__PURE__ */ new Map();
  function registerModule(module) {
    modules.set(module.id, module);
    return module;
  }
  function listModules() {
    return Array.from(modules.values()).sort((left, right) => right.priority - left.priority);
  }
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

  // src/core/permissions.ts
  function getOriginPattern(url) {
    const target = typeof url === "string" ? new URL(url) : new URL(url.toString());
    return `${target.protocol}//${target.hostname}/*`;
  }
  async function hasHostAccess(url, additionalOrigins = []) {
    const origins = [getOriginPattern(url), ...additionalOrigins];
    if (typeof chrome === "undefined" || !chrome.permissions || typeof chrome.permissions.contains !== "function") {
      return true;
    }
    const granted = await chrome.permissions.contains({ origins });
    return granted;
  }
  async function requestHostAccess(url, additionalOrigins = []) {
    const origins = [getOriginPattern(url), ...additionalOrigins];
    if (typeof chrome === "undefined" || !chrome.permissions || typeof chrome.permissions.request !== "function") {
      return true;
    }
    const result = await chrome.permissions.request({ origins });
    return result;
  }

  // src/core/messaging.ts
  init_errors();
  function normalizeMessageResponse(response) {
    if (typeof response === "object" && response !== null && "ok" in response) {
      const typed = response;
      if (typed.ok === true) {
        return {
          ok: true,
          data: typed.data
        };
      }
      return {
        ok: false,
        error: {
          code: typed.error?.code ?? "UNKNOWN",
          message: typed.error?.message ?? "Erreur inconnue."
        }
      };
    }
    return {
      ok: false,
      error: {
        code: "UNKNOWN",
        message: "Aucune r\xE9ponse valide n\u2019a \xE9t\xE9 re\xE7ue."
      }
    };
  }
  async function send(type, payload) {
    if (typeof chrome === "undefined" || !chrome.runtime || typeof chrome.runtime.sendMessage !== "function") {
      return {
        ok: false,
        error: {
          code: "RUNTIME_UNAVAILABLE",
          message: "Le runtime Chrome n\u2019est pas disponible."
        }
      };
    }
    return await new Promise((resolve) => {
      chrome.runtime.sendMessage({ type, payload }, (response) => {
        resolve(normalizeMessageResponse(response));
      });
    });
  }

  // src/core/storage.ts
  init_errors();
  var DEFAULT_EXCLUSION_MEMORY = {
    lastPage: false,
    urlPatterns: []
  };
  var JOB_STATES = [
    "queued",
    "running",
    "paused",
    "needs-permission",
    "done",
    "failed",
    "ignored",
    "cancelled"
  ];
  function migrateJobsRecord(input, now = Date.now()) {
    const jobs = {};
    let migrated = 0;
    let purged = 0;
    for (const [key, value] of Object.entries(input)) {
      if (typeof value !== "object" || value === null) {
        purged += 1;
        continue;
      }
      const candidate = value;
      if (typeof candidate.id !== "string" || candidate.id !== key || candidate.kind !== "chapter" && candidate.kind !== "series" && candidate.kind !== "links" || !JOB_STATES.includes(candidate.state) || typeof candidate.params !== "object" || candidate.params === null) {
        purged += 1;
        continue;
      }
      const progress = candidate.progress;
      const normalizedProgress = progress && Number.isFinite(progress.done) && Number.isFinite(progress.total) ? { done: Math.max(0, progress.done), total: Math.max(0, progress.total) } : { done: 0, total: 0 };
      const normalized = {
        ...candidate,
        progress: normalizedProgress,
        createdAt: typeof candidate.createdAt === "number" ? candidate.createdAt : now
      };
      if (normalized.createdAt !== candidate.createdAt || !progress || normalizedProgress.done !== progress.done || normalizedProgress.total !== progress.total) {
        migrated += 1;
      }
      jobs[key] = normalized;
    }
    return { jobs, migrated, purged };
  }
  var STORAGE_KEYS = {
    runtime: "runtime",
    jobs: "jobs",
    prefs: "prefs",
    history: (seriesId) => `history:${seriesId}`,
    exclusions: (adapterId) => `exclusions:${adapterId}`,
    requestedDownloadNames: "requestedDownloadNames",
    seriesTemporaryTabLock: "seriesTemporaryTabLock"
  };
  var DEFAULT_PREFS = {
    theme: "dark",
    destination: { mode: "browser", subfolderTemplate: "Grandload", customFolderName: "" },
    format: "cbz",
    concurrency: 1,
    requestDelayMs: 1500,
    modulesEnabled: {},
    autoOpenDownloads: false,
    autoExclude: true,
    downloadFolder: "Grandload",
    acquisitionStrategy: "auto",
    debugLogging: false
  };
  function getStorageArea(areaName) {
    if (typeof chrome === "undefined" || !chrome.storage) {
      return void 0;
    }
    const area = chrome.storage[areaName];
    if (!area) {
      return void 0;
    }
    return area;
  }
  async function readStorage(areaName, key) {
    const area = getStorageArea(areaName);
    if (!area) {
      return void 0;
    }
    return await new Promise((resolve, reject) => {
      area.get(key, (items) => {
        if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.lastError) {
          reject(
            new GrandloadError(
              "STORAGE_READ_FAILED",
              chrome.runtime.lastError.message ?? "\xC9chec de la lecture du stockage."
            )
          );
          return;
        }
        const value = items[key];
        resolve(value);
      });
    });
  }
  async function writeStorage(areaName, key, value) {
    const area = getStorageArea(areaName);
    if (!area) {
      return;
    }
    await new Promise((resolve, reject) => {
      area.set({ [key]: value }, () => {
        if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.lastError) {
          reject(
            new GrandloadError(
              "STORAGE_WRITE_FAILED",
              chrome.runtime.lastError.message ?? "\xC9chec de l\u2019\xE9criture du stockage."
            )
          );
          return;
        }
        resolve();
      });
    });
  }
  async function getPrefs() {
    const stored = await readStorage("local", STORAGE_KEYS.prefs) ?? {};
    const destination = {
      ...DEFAULT_PREFS.destination,
      ...stored.destination ?? {},
      ...stored.destination === void 0 && typeof stored.downloadFolder === "string" ? { subfolderTemplate: stored.downloadFolder } : {}
    };
    return {
      ...DEFAULT_PREFS,
      ...stored,
      modulesEnabled: {
        ...DEFAULT_PREFS.modulesEnabled,
        ...stored.modulesEnabled ?? {}
      },
      destination
    };
  }
  async function setPrefs(updates) {
    const current = await getPrefs();
    const next = {
      ...current,
      ...updates,
      modulesEnabled: {
        ...current.modulesEnabled,
        ...updates.modulesEnabled ?? {}
      }
    };
    await writeStorage("local", STORAGE_KEYS.prefs, next);
    return next;
  }
  var jobsQueue = Promise.resolve();
  function serializeJobs(operation) {
    const result = jobsQueue.then(operation, operation);
    jobsQueue = result.then(
      () => void 0,
      () => void 0
    );
    return result;
  }
  function getJobs() {
    return serializeJobs(async () => {
      const raw = await readStorage("local", STORAGE_KEYS.jobs) ?? {};
      const result = migrateJobsRecord(raw);
      if (result.migrated > 0 || result.purged > 0) {
        await writeStorage("local", STORAGE_KEYS.jobs, result.jobs);
      }
      return result.jobs;
    });
  }
  async function clearDownloadHistoryAndJobs() {
    const localArea = getStorageArea("local");
    const sessionArea = getStorageArea("session");
    await new Promise((resolve, reject) => {
      if (!localArea && !sessionArea) {
        resolve();
        return;
      }
      const pending = [];
      if (localArea) {
        pending.push(new Promise((localResolve, localReject) => {
          localArea.get(null, (items) => {
            if (typeof chrome !== "undefined" && chrome.runtime?.lastError) {
              localReject(new GrandloadError("STORAGE_READ_FAILED", chrome.runtime.lastError.message ?? "Lecture impossible."));
              return;
            }
            const keys = Object.keys(items).filter((key) => key === STORAGE_KEYS.jobs || key.startsWith("history:"));
            if (keys.length === 0) {
              localResolve();
              return;
            }
            localArea.remove(keys, () => {
              if (typeof chrome !== "undefined" && chrome.runtime?.lastError) {
                localReject(new GrandloadError("STORAGE_WRITE_FAILED", chrome.runtime.lastError.message ?? "Suppression impossible."));
                return;
              }
              localResolve();
            });
          });
        }));
      }
      if (sessionArea) {
        pending.push(new Promise((sessionResolve, sessionReject) => {
          sessionArea.remove([STORAGE_KEYS.requestedDownloadNames, STORAGE_KEYS.seriesTemporaryTabLock], () => {
            if (typeof chrome !== "undefined" && chrome.runtime?.lastError) {
              sessionReject(new GrandloadError("STORAGE_WRITE_FAILED", chrome.runtime.lastError.message ?? "Suppression impossible."));
              return;
            }
            sessionResolve();
          });
        }));
      }
      void Promise.all(pending).then(() => resolve(), reject);
    });
  }
  function updateJobs(update) {
    return serializeJobs(async () => {
      const jobs = await readStorage("local", STORAGE_KEYS.jobs) ?? {};
      const updated = update(jobs);
      await writeStorage("local", STORAGE_KEYS.jobs, updated);
      return updated;
    });
  }
  var requestedNamesQueue = Promise.resolve();
  async function getExclusions(adapterId) {
    const stored = await readStorage(
      "local",
      STORAGE_KEYS.exclusions(adapterId)
    );
    return {
      ...DEFAULT_EXCLUSION_MEMORY,
      ...stored,
      urlPatterns: stored?.urlPatterns ? [...stored.urlPatterns] : []
    };
  }
  async function setExclusions(adapterId, updates) {
    const current = await getExclusions(adapterId);
    const next = {
      ...current,
      ...updates,
      urlPatterns: updates.urlPatterns !== void 0 ? [...updates.urlPatterns] : current.urlPatterns
    };
    await writeStorage("local", STORAGE_KEYS.exclusions(adapterId), next);
    return next;
  }

  // src/destinations/custom-folder.ts
  init_url_utils();
  var DATABASE = "grandload-destinations";
  var STORE = "handles";
  var HANDLE_KEY = "custom-folder";
  function openDatabase() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") {
        reject(new Error("Le stockage local des dossiers est indisponible."));
        return;
      }
      const request = indexedDB.open(DATABASE, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error("Impossible d\u2019ouvrir le stockage local."));
    });
  }
  async function withStore(mode, operation) {
    const database = await openDatabase();
    return await new Promise((resolve, reject) => {
      const request = operation(database.transaction(STORE, mode).objectStore(STORE));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error("\xC9chec du stockage du dossier."));
    }).finally(() => database.close());
  }
  function isCustomFolderAvailable() {
    return typeof globalThis.showDirectoryPicker === "function";
  }
  function isDirectoryPickerCancellation(error) {
    if (typeof error !== "object" || error === null) return false;
    const candidate = error;
    return candidate.name === "AbortError" || typeof candidate.message === "string" && /user aborted (a request|the request)/iu.test(candidate.message);
  }
  async function chooseAndStoreCustomFolder() {
    const picker = globalThis.showDirectoryPicker;
    if (!picker) throw new Error("Non disponible dans ce navigateur.");
    const handle = await picker({ mode: "readwrite" });
    await withStore("readwrite", (store) => store.put(handle, HANDLE_KEY));
    return handle;
  }
  async function getCustomFolderHandle() {
    return await withStore("readonly", (store) => store.get(HANDLE_KEY));
  }

  // src/destinations/picker.ts
  function createDestinationPicker(initial) {
    const element = document.createElement("fieldset");
    element.className = "border rounded p-2 d-grid gap-2";
    const legend = document.createElement("legend");
    legend.className = "float-none w-auto px-1 small mb-0";
    legend.textContent = "Destination";
    const mode = document.createElement("select");
    mode.className = "form-select form-select-sm";
    for (const option2 of [
      ["browser", "Dossier du navigateur"],
      ["custom-folder", "Dossier personnalis\xE9"],
      ["ask-each-time", "Demander \xE0 chaque fois"]
    ]) {
      const item = document.createElement("option");
      item.value = option2[0];
      item.textContent = option2[1];
      mode.append(item);
    }
    mode.value = initial.mode;
    const template = document.createElement("input");
    template.type = "text";
    template.className = "form-control form-control-sm";
    template.value = initial.subfolderTemplate;
    template.placeholder = "Sous-dossier (vide = T\xE9l\xE9chargements)";
    const choose = document.createElement("button");
    choose.type = "button";
    choose.className = "btn btn-outline-secondary btn-sm";
    choose.textContent = "Choisir un dossier\u2026";
    const status = document.createElement("small");
    status.className = "text-body-secondary";
    let userInteracted = false;
    const option = mode.querySelector('[value="custom-folder"]');
    if (!isCustomFolderAvailable() && option) {
      option.disabled = true;
      option.title = "Non disponible dans ce navigateur";
      if (mode.value === "custom-folder") mode.value = "browser";
      status.textContent = "Dossier personnalis\xE9 : non disponible dans ce navigateur.";
      choose.disabled = true;
    } else {
      void getCustomFolderHandle().then((handle) => {
        if (handle) status.textContent = `Dossier : ${handle.name}`;
      });
    }
    mode.addEventListener("change", () => {
      userInteracted = true;
    });
    choose.addEventListener("click", () => {
      userInteracted = true;
      choose.disabled = true;
      void chooseAndStoreCustomFolder().then((handle) => {
        mode.value = "custom-folder";
        status.textContent = `Dossier : ${handle.name}`;
      }).catch(async (error) => {
        if (isDirectoryPickerCancellation(error)) {
          const previousHandle = await getCustomFolderHandle();
          if (previousHandle) {
            status.textContent = `Dossier : ${previousHandle.name} (s\xE9lection conserv\xE9e)`;
          } else {
            mode.value = "ask-each-time";
            status.textContent = "S\xE9lection annul\xE9e. Le chemin sera demand\xE9 pour chaque archive.";
          }
          return;
        }
        status.textContent = error instanceof Error ? error.message : "S\xE9lection impossible.";
      }).finally(() => {
        choose.disabled = !isCustomFolderAvailable();
      });
    });
    element.append(legend, mode, template, choose, status);
    return {
      element,
      getSettings: () => ({
        mode: mode.value,
        subfolderTemplate: template.value.trim(),
        customFolderName: status.textContent.startsWith("Dossier : ") ? status.textContent.slice("Dossier : ".length) : initial.customFolderName
      }),
      setSettings: (settings) => {
        if (userInteracted) return;
        mode.value = settings.mode === "custom-folder" && option?.disabled ? "browser" : settings.mode;
        template.value = settings.subfolderTemplate;
      }
    };
  }

  // src/modules/chapter-download/exclusions.ts
  function evaluateAutoExclusion(page, previousPage, adapter) {
    if (previousPage && page.url === previousPage.url) {
      return {
        excluded: true,
        reason: "Doublon cons\xE9cutif exact"
      };
    }
    if (page.width !== void 0 && page.width > 0 && page.width < 200) {
      return {
        excluded: true,
        reason: "Largeur inf\xE9rieure \xE0 200 px"
      };
    }
    if (adapter) {
      if (adapter.autoExclude) {
        const adapterReason = adapter.autoExclude(page);
        if (adapterReason) {
          return {
            excluded: true,
            reason: adapterReason
          };
        }
      }
      if (adapter.excludePatterns) {
        for (const pattern of adapter.excludePatterns) {
          if (pattern.test(page.url)) {
            return {
              excluded: true,
              reason: `Motif d'URL (${pattern.source})`
            };
          }
        }
      }
    }
    return { excluded: false };
  }
  function evaluateMemorizedExclusion(page, index, totalPages, memory) {
    if (!memory) {
      return { excluded: false };
    }
    if (memory.lastPage && index === totalPages - 1) {
      return {
        excluded: false,
        isSuggestedExclusion: true,
        reason: "Suggestion m\xE9moris\xE9e : derni\xE8re planche"
      };
    }
    if (memory.urlPatterns && memory.urlPatterns.length > 0) {
      for (const pattern of memory.urlPatterns) {
        if (pattern && page.url.toLowerCase().includes(pattern.toLowerCase())) {
          return {
            excluded: false,
            isSuggestedExclusion: true,
            reason: `Exclusion m\xE9moris\xE9e : motif "${pattern}"`
          };
        }
      }
    }
    return { excluded: false };
  }
  function processPageExclusions(pages, adapter, autoExcludeEnabled = true, memory) {
    return pages.map((page, index) => {
      const previous = index > 0 ? pages[index - 1] : void 0;
      if (autoExcludeEnabled) {
        const autoResult = evaluateAutoExclusion(page, previous, adapter);
        if (autoResult.excluded) {
          const item = {
            ...page,
            excluded: true,
            isAutoExcluded: true
          };
          if (autoResult.reason !== void 0) {
            item.reason = autoResult.reason;
          }
          return item;
        }
      }
      const memResult = evaluateMemorizedExclusion(page, index, pages.length, memory);
      if (memResult.isSuggestedExclusion) {
        return {
          ...page,
          excluded: false,
          isSuggestedExclusion: true,
          ...memResult.reason ? { reason: memResult.reason } : {}
        };
      }
      return {
        ...page,
        excluded: false
      };
    });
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
  function logoImage(variant = "logo-g-seul", label = "Grandload") {
    const image = document.createElement("img");
    const extensionUrl = typeof chrome !== "undefined" && chrome.runtime?.getURL ? chrome.runtime.getURL(`ui/assets/${variant}.svg`) : `./assets/${variant}.svg`;
    image.src = extensionUrl;
    image.alt = label;
    return image;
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
      const window2 = virtualized ? getVirtualWindow(filtered.length, this.windowStart, this.windowSize) : { start: 0, end: filtered.length };
      this.element.dataset.virtualized = String(virtualized);
      this.grid.replaceChildren();
      if (virtualized && window2.start > 0) {
        const spacer = h("div", { className: "ui-image-gallery__spacer" });
        spacer.style.height = `${window2.start * 240}px`;
        this.grid.append(spacer);
      }
      for (const item of filtered.slice(window2.start, window2.end)) this.grid.append(this.card(item));
      if (virtualized && window2.end < filtered.length) {
        const spacer = h("div", { className: "ui-image-gallery__spacer" });
        spacer.style.height = `${(filtered.length - window2.end) * 240}px`;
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
      const images = [
        ...this.grid.querySelectorAll(".ui-gallery-card__image[data-src]")
      ];
      const load = (image) => {
        this.pendingImages.push(image);
        this.loadNext();
      };
      if (typeof IntersectionObserver === "undefined") {
        images.slice(0, 6).forEach(load);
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
      images.forEach((image) => this.observer?.observe(image));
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

  // src/sidepanel/i18n.ts
  var messages = {
    chapterTitle: "T\xE9l\xE9charger le chapitre",
    noImages: "Aucune image d\xE9tect\xE9e sur cette page ou chapitre vide.",
    orderedGallery: "Galerie ordonn\xE9e du chapitre",
    autoExclusions: "Pr\xE9-exclusions automatiques",
    remember: "M\xE9moriser",
    included: "incluses",
    excluded: "exclues",
    download: "T\xE9l\xE9charger",
    cancel: "Annuler",
    format: "Format",
    filename: "Nom de l\u2019archive",
    suggestion: "Suggestion m\xE9moris\xE9e",
    manualExclusion: "Exclusion manuelle",
    emptyState: "Aucun r\xE9sultat."
  };
  function t(key) {
    return messages[key];
  }

  // src/modules/chapter-download/index.ts
  function formatChapterSource(url, maxLength = 72) {
    try {
      const parsed = new URL(url);
      const source = `${parsed.hostname}${parsed.pathname}${parsed.search}`;
      return source.length > maxLength ? `${source.slice(0, maxLength - 1)}\u2026` : source;
    } catch {
      return "Source indisponible";
    }
  }
  function getChapterSelectionCounts(items) {
    const included = items.filter((item) => item.selected).length;
    return { included, excluded: items.length - included };
  }
  function getExclusionBadgeText(item) {
    if (item.isSuggestedExclusion) return item.excludeReason || "Suggestion m\xE9moris\xE9e";
    if (!item.selected) return item.excludeReason || "Exclusion manuelle";
    return null;
  }
  function sendContentRequest(tabId, type, adapterId) {
    return new Promise((resolve, reject) => {
      chrome.tabs.sendMessage(
        tabId,
        { type, payload: { adapterId } },
        (response) => {
          const runtimeError = chrome.runtime.lastError;
          if (runtimeError) {
            reject(new Error(runtimeError.message ?? "Lecture de la page impossible."));
            return;
          }
          if (response?.ok && response.data !== void 0) {
            resolve(response.data);
            return;
          }
          reject(new Error(response?.error?.message ?? "Lecture du chapitre impossible."));
        }
      );
    });
  }
  function injectContentReader(tabId) {
    return new Promise((resolve, reject) => {
      chrome.scripting.executeScript({ target: { tabId }, files: ["content.js"] }, () => {
        const error = chrome.runtime.lastError;
        if (error) {
          reject(new Error(error.message ?? "Impossible de lire cette page."));
          return;
        }
        resolve();
      });
    });
  }
  function collectChapterImages(tabId, adapterId) {
    if (typeof chrome === "undefined" || !chrome.tabs || typeof chrome.tabs.sendMessage !== "function") {
      return Promise.resolve({ pages: [], seriesTitle: "S\xE9rie", chapterLabel: "" });
    }
    return injectContentReader(tabId).then(
      () => Promise.all([
        sendContentRequest(tabId, "READ_CHAPTER_PAGES", adapterId),
        sendContentRequest(tabId, "READ_CHAPTER_META", adapterId)
      ])
    ).then(([pages, meta]) => ({
      pages: pages.map((page) => ({
        ...page,
        id: `${page.index}-${page.url}`,
        label: page.url.split("/").filter(Boolean).pop() ?? `Page ${page.index}`,
        selected: true
      })),
      seriesTitle: meta.series,
      chapterLabel: meta.label
    })).catch(() => ({ pages: [], seriesTitle: "S\xE9rie", chapterLabel: "" }));
  }
  function createActionButton(label, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-sm btn-outline-secondary";
    button.textContent = label;
    button.addEventListener("click", onClick);
    return button;
  }
  function buildEmptyState() {
    const message = document.createElement("div");
    message.className = "alert alert-warning mb-0";
    message.textContent = "Aucune image d\xE9tect\xE9e sur cette page ou chapitre vide.";
    return message;
  }
  var chapterDownloadModule = {
    id: "chapter-download",
    title: "T\xE9l\xE9charger le chapitre",
    priority: 100,
    requiredPermissions: ["activeTab"],
    canHandle: (ctx) => ctx.kind === "chapter",
    mountPanel: (root, ctx, api) => {
      const state = {
        items: [],
        chapterData: { pages: [], seriesTitle: "S\xE9rie", chapterLabel: "" },
        jobId: "",
        busy: false,
        autoExcludeEnabled: true,
        exclusionsMemory: void 0
      };
      const panel = document.createElement("div");
      panel.className = "d-grid gap-3";
      root.appendChild(panel);
      const heading = document.createElement("div");
      heading.className = "fw-semibold";
      heading.textContent = t("chapterTitle");
      panel.appendChild(heading);
      const meta = document.createElement("div");
      meta.className = "small text-muted";
      meta.textContent = `Source : ${formatChapterSource(ctx.url)}`;
      panel.appendChild(meta);
      const optionsRow = document.createElement("div");
      optionsRow.className = "d-flex align-items-center justify-content-between py-1 border-bottom";
      const autoExcludeLabel = document.createElement("label");
      autoExcludeLabel.className = "form-check form-switch mb-0 small";
      const autoExcludeInput = document.createElement("input");
      autoExcludeInput.type = "checkbox";
      autoExcludeInput.className = "form-check-input";
      autoExcludeInput.checked = true;
      autoExcludeInput.setAttribute("role", "switch");
      const autoExcludeText = document.createElement("span");
      autoExcludeText.className = "form-check-label ms-1";
      autoExcludeText.textContent = t("autoExclusions");
      autoExcludeLabel.append(autoExcludeInput, autoExcludeText);
      optionsRow.appendChild(autoExcludeLabel);
      const memorizeButton = document.createElement("button");
      memorizeButton.type = "button";
      memorizeButton.className = "btn btn-sm btn-outline-secondary";
      memorizeButton.title = "M\xE9moriser les exclusions (derni\xE8re planche ou motifs) pour ce site";
      memorizeButton.textContent = t("remember");
      optionsRow.appendChild(memorizeButton);
      panel.appendChild(optionsRow);
      const actionRow = document.createElement("div");
      actionRow.className = "d-flex flex-wrap gap-2";
      panel.appendChild(actionRow);
      const grid = document.createElement("div");
      grid.className = "d-grid gap-2";
      panel.appendChild(grid);
      const formatLabel = document.createElement("label");
      formatLabel.className = "d-grid gap-1 small";
      formatLabel.textContent = t("format");
      const formatSelect = document.createElement("select");
      formatSelect.className = "form-select form-select-sm";
      for (const format of [
        { value: "cbz", label: "CBZ" },
        { value: "zip", label: "ZIP" },
        { value: "folder", label: "Dossier d\u2019images" }
      ]) {
        const option = document.createElement("option");
        option.value = format.value;
        option.textContent = format.label;
        formatSelect.appendChild(option);
      }
      formatLabel.appendChild(formatSelect);
      panel.appendChild(formatLabel);
      const archiveNameLabel = document.createElement("label");
      archiveNameLabel.className = "d-grid gap-1 small";
      archiveNameLabel.textContent = t("filename");
      const archiveNameInput = document.createElement("input");
      archiveNameInput.type = "text";
      archiveNameInput.className = "form-control form-control-sm";
      archiveNameInput.placeholder = "Automatique : \u0153uvre - chapitre";
      archiveNameInput.maxLength = 150;
      archiveNameLabel.appendChild(archiveNameInput);
      panel.appendChild(archiveNameLabel);
      const destinationPicker = createDestinationPicker({ mode: "browser", subfolderTemplate: "Grandload", customFolderName: "" });
      void getPrefs().then((prefs) => destinationPicker.setSettings(prefs.destination));
      panel.appendChild(destinationPicker.element);
      const progressContainer = document.createElement("div");
      progressContainer.className = "d-grid gap-1";
      progressContainer.hidden = true;
      const progress = document.createElement("progress");
      progress.className = "w-100";
      progress.max = 1;
      progress.value = 0;
      const progressText = document.createElement("span");
      progressText.className = "small text-muted";
      progressText.textContent = "En attente";
      progressContainer.append(progress, progressText);
      panel.appendChild(progressContainer);
      const jobsSection = document.createElement("section");
      jobsSection.className = "d-grid gap-2 border-top pt-2";
      const jobsHeading = document.createElement("h2");
      jobsHeading.className = "h6 mb-0";
      jobsHeading.textContent = "T\xE9l\xE9chargements";
      const jobsList = document.createElement("div");
      jobsList.className = "d-grid gap-2";
      const clearHistory = document.createElement("button");
      clearHistory.type = "button";
      clearHistory.className = "btn btn-sm btn-outline-secondary";
      clearHistory.textContent = "Effacer l\u2019historique";
      clearHistory.hidden = true;
      jobsSection.append(jobsHeading, jobsList, clearHistory);
      panel.appendChild(jobsSection);
      const counterText = document.createElement("div");
      counterText.className = "small text-muted text-center py-1";
      counterText.textContent = "0 planche incluse / 0 exclue";
      panel.appendChild(counterText);
      const buttonDownload = document.createElement("button");
      buttonDownload.type = "button";
      buttonDownload.className = "btn btn-primary w-100";
      buttonDownload.disabled = true;
      buttonDownload.textContent = t("download");
      panel.appendChild(buttonDownload);
      const buttonCancel = document.createElement("button");
      buttonCancel.type = "button";
      buttonCancel.className = "btn btn-outline-danger w-100";
      buttonCancel.textContent = t("cancel");
      buttonCancel.hidden = true;
      panel.appendChild(buttonCancel);
      const renderGrid = () => {
        grid.replaceChildren();
        if (state.items.length === 0) {
          grid.appendChild(buildEmptyState());
          return;
        }
        const galleryItems = state.items.map((item) => ({
          id: item.id,
          url: item.url,
          label: item.label,
          ext: item.ext,
          ...item.width ? { width: item.width } : {},
          ...item.height ? { height: item.height } : {},
          selected: item.selected,
          ...getExclusionBadgeText(item) ? { badge: getExclusionBadgeText(item) } : {}
        }));
        const gallery = new ImageGallery(galleryItems, {
          ordered: true,
          onSelectionChange: (selected) => {
            const selectedIds = new Set(selected.map((item) => item.id));
            state.items.forEach((item) => {
              setItemSelection(item, selectedIds.has(item.id));
            });
            renderGrid();
            updateActions();
          }
        });
        gallery.element.setAttribute("aria-label", t("orderedGallery"));
        grid.appendChild(gallery.element);
      };
      const setItemSelection = (item, selected) => {
        item.selected = selected;
        if (selected) {
          delete item.isAutoExcluded;
          delete item.isSuggestedExclusion;
          delete item.excludeReason;
        } else if (!item.excludeReason || item.isSuggestedExclusion) {
          item.isSuggestedExclusion = false;
          item.excludeReason = "Exclusion manuelle";
        }
      };
      const updateActions = () => {
        const counts = getChapterSelectionCounts(state.items);
        counterText.textContent = `${counts.included} planche${counts.included > 1 ? "s" : ""} incluse${counts.included > 1 ? "s" : ""} / ${counts.excluded} exclue${counts.excluded > 1 ? "s" : ""}`;
        buttonDownload.disabled = state.busy || counts.included === 0;
        buttonDownload.textContent = counts.included === 0 ? "T\xE9l\xE9charger" : `T\xE9l\xE9charger (${counts.included})`;
        formatSelect.disabled = state.busy;
        archiveNameInput.disabled = state.busy;
        buttonCancel.hidden = !state.busy;
      };
      const setBusy = (busy) => {
        state.busy = busy;
        buttonCancel.disabled = false;
        progressContainer.hidden = !busy;
        updateActions();
        renderGrid();
      };
      const showUpdate = (payload) => {
        if (payload.jobId !== state.jobId) {
          return;
        }
        progress.max = Math.max(1, payload.progress.total);
        progress.value = payload.progress.done;
        progressText.textContent = `${payload.progress.done} / ${payload.progress.total} planches`;
        if (payload.state === "done") {
          setBusy(false);
          progressText.textContent = "T\xE9l\xE9chargement termin\xE9.";
          api.setStatus?.("Chapitre t\xE9l\xE9charg\xE9.");
        } else if (payload.state === "failed") {
          setBusy(false);
          progressText.textContent = payload.error?.message ?? "\xC9chec du t\xE9l\xE9chargement.";
          api.setStatus?.(progressText.textContent);
        } else if (payload.state === "cancelled") {
          setBusy(false);
          progressText.textContent = "Annul\xE9";
          api.setStatus?.("Annul\xE9");
        } else {
          progressContainer.hidden = false;
          api.setStatus?.(
            `${payload.state === "queued" ? "En attente" : "T\xE9l\xE9chargement"} : ${payload.progress.done}/${payload.progress.total}`
          );
        }
        if (payload.warning) {
          progressText.textContent = `Le fichier a \xE9t\xE9 enregistr\xE9 sous ${payload.warning.actual} (nom demand\xE9 : ${payload.warning.requested}). Une autre extension ou un r\xE9glage du navigateur a peut-\xEAtre modifi\xE9 le nom.`;
          api.setStatus?.(progressText.textContent);
        }
        void refreshJobs();
      };
      const isTerminal = (job) => job.state === "done" || job.state === "failed" || job.state === "cancelled";
      const warningText = (job) => {
        if (!job.warning) {
          return "";
        }
        return job.warning.message || `Le fichier a \xE9t\xE9 enregistr\xE9 sous ${job.warning.actual} (nom demand\xE9 : ${job.warning.requested}). Une autre extension ou un r\xE9glage du navigateur a peut-\xEAtre modifi\xE9 le nom.`;
      };
      const jobTitle = (job) => {
        const meta2 = job.params.meta;
        if (typeof meta2 === "object" && meta2 !== null && "chapter" in meta2) {
          const chapter = meta2.chapter;
          if (typeof chapter === "object" && chapter !== null && "label" in chapter && typeof chapter.label === "string") {
            return chapter.label;
          }
        }
        return "Chapitre";
      };
      async function refreshJobs() {
        const jobs = Object.values(await getJobs()).filter((job) => job.kind === "chapter").sort((left, right) => right.createdAt - left.createdAt);
        const activeJobs = jobs.filter((job) => !isTerminal(job));
        const recentJobs = jobs.filter(isTerminal).slice(0, 8);
        const visibleJobs = [...activeJobs, ...recentJobs];
        jobsList.replaceChildren();
        for (const job of visibleJobs) {
          const row = document.createElement("div");
          row.className = "d-grid gap-1 border rounded p-2";
          const title = document.createElement("strong");
          title.className = "small";
          title.textContent = jobTitle(job);
          const status = document.createElement("span");
          status.className = "small text-body-secondary";
          const stateLabel = job.state === "cancelled" ? "Annul\xE9" : job.state === "done" ? "Termin\xE9" : job.state === "failed" ? "\xC9chec" : job.state === "queued" ? "En attente" : "En cours";
          status.textContent = `${stateLabel} \xB7 ${job.progress.done}/${job.progress.total} planches`;
          row.append(title, status);
          if (job.error) {
            const error = document.createElement("span");
            error.className = "small text-danger";
            error.textContent = job.error.message;
            row.appendChild(error);
          }
          const warning = warningText(job);
          if (warning) {
            const warningNode = document.createElement("span");
            warningNode.className = "small text-warning-emphasis";
            warningNode.textContent = warning;
            row.appendChild(warningNode);
          }
          if (!isTerminal(job)) {
            const cancel = document.createElement("button");
            cancel.type = "button";
            cancel.className = "btn btn-sm btn-outline-danger";
            cancel.textContent = "Annuler";
            cancel.addEventListener("click", () => {
              cancel.disabled = true;
              void send("JOB_CONTROL", { jobId: job.id, action: "cancel" }).then((response) => {
                if (!response.ok || !response.data.ok) {
                  cancel.disabled = false;
                  api.setStatus?.(
                    response.ok ? "Impossible d\u2019annuler le job." : response.error.message
                  );
                } else {
                  api.setStatus?.("Annul\xE9");
                }
              });
            });
            row.appendChild(cancel);
          }
          jobsList.appendChild(row);
        }
        if (visibleJobs.length === 0) {
          const empty = document.createElement("span");
          empty.className = "small text-body-secondary";
          empty.textContent = "Aucun t\xE9l\xE9chargement r\xE9cent.";
          jobsList.appendChild(empty);
        }
        clearHistory.hidden = !jobs.some(isTerminal);
      }
      if (typeof chrome !== "undefined" && chrome.runtime?.onMessage) {
        chrome.runtime.onMessage.addListener((message) => {
          if (typeof message === "object" && message !== null && "type" in message && message.type === "JOB_UPDATE" && "payload" in message && typeof message.payload === "object" && message.payload !== null) {
            showUpdate(
              message.payload
            );
          }
        });
      }
      buttonDownload.addEventListener("click", () => {
        void (async () => {
          const selected = state.items.filter((item) => item.selected);
          if (selected.length === 0) {
            return;
          }
          const origins = Array.from(
            new Set(
              selected.map((page) => {
                const url = new URL(page.url);
                return `${url.protocol}//${url.host}/*`;
              })
            )
          );
          const adapter = getAdapter(ctx.adapterId);
          const adapterOrigins = adapter?.origins?.(new URL(ctx.url)) ?? [];
          if (!await requestHostAccess(ctx.url, [...adapterOrigins, ...origins])) {
            api.setStatus?.("Acc\xE8s aux images refus\xE9. Autorise le domaine puis r\xE9essaie.");
            return;
          }
          const chapterNumber2 = (() => {
            const match = new URL(ctx.url).pathname.match(/\/chapitre-(\d+)(?:-(\d+))?\/?$/u);
            return match?.[1] ? Number(match[1]) + (match[2] ? Number(`0.${match[2]}`) : 0) : 0;
          })();
          const chapterLabel = state.chapterData.chapterLabel || `Chapitre ${chapterNumber2}`;
          const prefs = await getPrefs();
          const destination = destinationPicker.getSettings();
          const meta2 = {
            series: state.chapterData.seriesTitle,
            chapter: { number: chapterNumber2, label: chapterLabel, url: ctx.url },
            pageCount: selected.length,
            sourceUrl: ctx.url
          };
          const response = await send("JOB_CREATE", {
            kind: "chapter",
            params: {
              pages: selected.map(({ id: _id, label: _label, selected: _selected, ...page }) => page),
              packagerId: formatSelect.value,
              meta: meta2,
              options: {
                downloadFolder: prefs.downloadFolder,
                destinationMode: destination.mode,
                destinationTemplate: destination.subfolderTemplate,
                ...archiveNameInput.value.trim() ? { archiveName: archiveNameInput.value.trim() } : {}
              }
            }
          });
          if (!response.ok) {
            api.setStatus?.(response.error.message);
            return;
          }
          state.jobId = response.data.jobId;
          progress.max = selected.length;
          progress.value = 0;
          progressText.textContent = "Pr\xE9paration de l\u2019archive\u2026";
          setBusy(true);
          void refreshJobs();
        })().catch((error) => {
          const message = error instanceof Error ? error.message : "Le t\xE9l\xE9chargement du chapitre a \xE9chou\xE9.";
          api.setStatus?.(message);
        });
      });
      buttonCancel.addEventListener("click", () => {
        if (!state.jobId) {
          return;
        }
        buttonCancel.disabled = true;
        void send("JOB_CONTROL", { jobId: state.jobId, action: "cancel" }).then((response) => {
          if (!response.ok || !response.data.ok) {
            buttonCancel.disabled = false;
            api.setStatus?.(response.ok ? "Impossible d\u2019annuler le job." : response.error.message);
          }
        });
      });
      clearHistory.addEventListener("click", () => {
        void updateJobs(
          (jobs) => Object.fromEntries(Object.entries(jobs).filter(([, job]) => !isTerminal(job)))
        ).then(() => refreshJobs());
      });
      if (typeof chrome !== "undefined" && chrome.storage?.onChanged) {
        chrome.storage.onChanged.addListener((_changes, areaName) => {
          if (areaName === "local") {
            void refreshJobs();
          }
        });
      }
      void refreshJobs();
      actionRow.appendChild(
        createActionButton("Tout", () => {
          state.items.forEach((item) => {
            setItemSelection(item, true);
          });
          renderGrid();
          updateActions();
        })
      );
      actionRow.appendChild(
        createActionButton("Aucune", () => {
          state.items.forEach((item) => {
            setItemSelection(item, false);
          });
          renderGrid();
          updateActions();
        })
      );
      actionRow.appendChild(
        createActionButton("Inverser", () => {
          state.items.forEach((item) => {
            setItemSelection(item, !item.selected);
          });
          renderGrid();
          updateActions();
        })
      );
      actionRow.appendChild(
        createActionButton("Exclure avant", () => {
          const selected = state.items.filter((item) => item.selected);
          const lastSelected = selected.at(-1);
          const cursor = lastSelected ? state.items.indexOf(lastSelected) : 0;
          state.items.forEach((item, index) => {
            setItemSelection(item, index >= cursor);
          });
          renderGrid();
          updateActions();
        })
      );
      actionRow.appendChild(
        createActionButton("Exclure apr\xE8s", () => {
          const selected = state.items.filter((item) => item.selected);
          const firstSelected = selected[0];
          const cursor = firstSelected ? state.items.indexOf(firstSelected) : state.items.length - 1;
          state.items.forEach((item, index) => {
            setItemSelection(item, index <= cursor);
          });
          renderGrid();
          updateActions();
        })
      );
      const applyExclusionRules = () => {
        const adapter = getAdapter(ctx.adapterId);
        const rawPages = state.chapterData.pages.map((p) => {
          const ref = {
            index: p.index,
            url: p.url,
            ext: p.ext
          };
          if (p.width !== void 0) ref.width = p.width;
          if (p.height !== void 0) ref.height = p.height;
          return ref;
        });
        const processed = processPageExclusions(
          rawPages,
          adapter,
          state.autoExcludeEnabled,
          state.exclusionsMemory
        );
        state.items = state.chapterData.pages.map((orig, i) => {
          const proc = processed[i];
          const isExcluded = proc?.excluded ?? false;
          const pageItem = {
            ...orig,
            selected: !isExcluded
          };
          if (proc?.reason !== void 0) {
            pageItem.excludeReason = proc.reason;
          }
          if (proc?.isAutoExcluded !== void 0) {
            pageItem.isAutoExcluded = proc.isAutoExcluded;
          }
          if (proc?.isSuggestedExclusion !== void 0) {
            pageItem.isSuggestedExclusion = proc.isSuggestedExclusion;
          }
          return pageItem;
        });
        renderGrid();
        updateActions();
      };
      autoExcludeInput.addEventListener("change", () => {
        state.autoExcludeEnabled = autoExcludeInput.checked;
        applyExclusionRules();
      });
      memorizeButton.addEventListener("click", () => {
        void (async () => {
          const currentExclusions = await getExclusions(ctx.adapterId) ?? {
            lastPage: false,
            urlPatterns: []
          };
          const lastItem = state.items.at(-1);
          const lastIsExcluded = Boolean(lastItem && !lastItem.selected);
          const excludedItems = state.items.filter((item) => !item.selected);
          const patterns = new Set(currentExclusions.urlPatterns);
          for (const item of excludedItems) {
            const match = item.url.match(
              /(?:banner|banniere|discord|credit|promo|recrutement|fin)/iu
            );
            if (match) {
              patterns.add(match[0].toLowerCase());
            }
          }
          const updated = await setExclusions(ctx.adapterId, {
            lastPage: lastIsExcluded || currentExclusions.lastPage,
            urlPatterns: Array.from(patterns)
          });
          state.exclusionsMemory = updated;
          memorizeButton.textContent = "M\xE9moris\xE9 !";
          memorizeButton.classList.remove("btn-outline-secondary");
          memorizeButton.classList.add("btn-success");
          setTimeout(() => {
            memorizeButton.textContent = "M\xE9moriser";
            memorizeButton.classList.remove("btn-success");
            memorizeButton.classList.add("btn-outline-secondary");
          }, 1500);
          api.setStatus?.("Exclusions m\xE9moris\xE9es pour ce site.");
        })();
      });
      void Promise.all([
        getPrefs(),
        getExclusions(ctx.adapterId),
        collectChapterImages(ctx.tabId, ctx.adapterId)
      ]).then(([prefs, memory, chapterData]) => {
        state.autoExcludeEnabled = prefs.autoExclude ?? true;
        autoExcludeInput.checked = state.autoExcludeEnabled;
        state.exclusionsMemory = memory;
        state.chapterData = chapterData;
        formatSelect.value = prefs.format || "cbz";
        applyExclusionRules();
      });
    }
  };
  registerModule(chapterDownloadModule);
  var chapter_download_default = chapterDownloadModule;

  // src/modules/generic-scan/exports.ts
  function escapeCsvValue(value) {
    if (value.includes('"') || value.includes(",") || value.includes("\n") || value.includes("\r")) {
      return `"${value.replace(/"/gu, '""')}"`;
    }
    return value;
  }
  function exportTxt(items) {
    return items.map((item) => item.url).join("\n");
  }
  function exportJson(items) {
    return JSON.stringify(items, null, 2);
  }
  function exportCsv(items) {
    const rows = ["url,type,ext,source,label"];
    for (const item of items) {
      const row = [
        escapeCsvValue(item.url),
        escapeCsvValue(item.type),
        escapeCsvValue(item.ext),
        escapeCsvValue(item.source),
        escapeCsvValue(item.label)
      ].join(",");
      rows.push(row);
    }
    return rows.join("\n");
  }

  // src/modules/generic-scan/filters.ts
  function filterScanItems(items, filters) {
    let filtered = [...items];
    if (filters.type !== "all") {
      filtered = filtered.filter((item) => item.type === filters.type);
    }
    if (filters.extension.trim().length > 0) {
      const desiredExtension = filters.extension.trim().toLowerCase();
      filtered = filtered.filter((item) => item.ext.toLowerCase() === desiredExtension);
    }
    const normalizedText = filters.text.trim().toLowerCase();
    if (normalizedText.length > 0) {
      filtered = filtered.filter((item) => {
        return item.label.toLowerCase().includes(normalizedText) || item.url.toLowerCase().includes(normalizedText) || item.source.toLowerCase().includes(normalizedText);
      });
    }
    return filtered;
  }
  function getTypeCounts(items) {
    const counts = {
      image: 0,
      video: 0,
      audio: 0,
      document: 0,
      archive: 0,
      link: 0,
      other: 0
    };
    for (const item of items) {
      counts[item.type] = (counts[item.type] ?? 0) + 1;
    }
    return counts;
  }

  // src/modules/generic-scan/state.ts
  function isScanStopVisible(state) {
    return state === "loading";
  }
  function estimateArchiveBytes(items) {
    return items.reduce((total, item) => {
      if (item.type !== "image" || !item.width || !item.height) return total;
      return total + item.width * item.height * 4;
    }, 0);
  }
  function archiveWarning(items) {
    if (items.length > 50) return "Vous allez t\xE9l\xE9charger plus de 50 fichiers.";
    if (estimateArchiveBytes(items) > 300 * 1024 * 1024) {
      return "La taille estim\xE9e d\xE9passe 300 Mo.";
    }
    return void 0;
  }
  function getScanStateMessage(state, count = 0) {
    switch (state) {
      case "loading":
        return "Scan en cours\u2026";
      case "results":
        return `${count} ressource(s) d\xE9tect\xE9e(s).`;
      case "empty":
        return "Aucun r\xE9sultat.";
      case "permission":
        return "Autorisation requise pour lire cet onglet.";
      case "error":
        return "Erreur pendant le scan.";
      default:
        return "Aucun scan lanc\xE9.";
    }
  }

  // src/ui/components/components.ts
  function tabs(labels) {
    const nav = h("div", { className: "ui-tabs", role: "tablist" });
    const indicator = h("span", { className: "ui-tabs__indicator", "aria-hidden": "true" });
    nav.append(indicator);
    labels.forEach((label, index) => {
      const tab = h("button", { className: "ui-tab", role: "tab", "aria-selected": index === 0 ? "true" : "false", type: "button", tabIndex: index === 0 ? 0 : -1 }, label);
      tab.addEventListener("click", () => selectTab(nav, tab));
      tab.addEventListener("keydown", (event) => moveTab(event, nav, tab));
      nav.append(tab);
    });
    requestAnimationFrame(() => positionIndicator(nav));
    return nav;
  }
  function selectTab(nav, selected) {
    for (const tab of nav.querySelectorAll(".ui-tab")) {
      const active = tab === selected;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    }
    positionIndicator(nav);
  }
  function positionIndicator(nav) {
    const selected = nav.querySelector('.ui-tab[aria-selected="true"]');
    const indicator = nav.querySelector(".ui-tabs__indicator");
    if (selected && indicator) {
      indicator.style.width = `${selected.offsetWidth}px`;
      indicator.style.transform = `translateX(${selected.offsetLeft}px)`;
    }
  }
  function moveTab(event, nav, current) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const tabs2 = [...nav.querySelectorAll(".ui-tab")];
    const index = tabs2.indexOf(current);
    const next = tabs2[(index + (event.key === "ArrowRight" ? 1 : -1) + tabs2.length) % tabs2.length];
    if (next) {
      selectTab(nav, next);
      next.focus();
    }
  }
  function emptyState(message) {
    const section = h("div", { className: "ui-empty" });
    const logo = logoImage();
    logo.className = "ui-empty-logo";
    section.append(logo, h("p", {}, message));
    return section;
  }

  // src/modules/generic-scan/index.ts
  var typeOptions = [
    "all",
    "image",
    "video",
    "audio",
    "document",
    "archive",
    "link",
    "other"
  ];
  function isCurrentScanEvent(eventScanId, currentScanId, eventTabId, currentTabId) {
    return eventScanId === currentScanId && eventTabId === currentTabId;
  }
  function injectContentReader2(tabId) {
    return new Promise((resolve, reject) => {
      if (false) {
        console.info("[Grandload][debug][scan] injection content.js", { tabId, frame: 0 });
      }
      chrome.scripting.executeScript({ target: { tabId }, files: ["content.js"] }, () => {
        const error = chrome.runtime.lastError;
        if (error) {
          reject(new Error(error.message ?? "Impossible de lire cette page."));
          return;
        }
        resolve();
      });
    });
  }
  function scanCurrentPageInTab(tabId, pageUrl, loadLazy, scanId, onProgress, debug) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const startedAt = performance.now();
      const finish = (callback) => {
        if (settled) return;
        settled = true;
        chrome.runtime.onMessage.removeListener(onEvent);
        callback();
      };
      const onEvent = (message, sender) => {
        if (sender.tab?.id !== tabId || typeof message !== "object" || message === null || !("type" in message)) return;
        const typed = message;
        const payload = typed.payload;
        if (!payload || !isCurrentScanEvent(String(payload.scanId ?? ""), scanId, sender.tab?.id, tabId)) return;
        if (typed.type === "SCAN_PROGRESS") {
          onProgress(Number(payload.step) || 0, Number(payload.count) || 0);
          return;
        }
        if (typed.type !== "SCAN_RESULT") return;
        if (typeof payload.error === "string") {
          console.info("[Grandload][debug][scan] fermeture/\xE9chec du scan", { tabId, scanId, cause: payload.error });
          finish(() => reject(new Error(payload.error)));
          return;
        }
        const items = Array.isArray(payload.items) ? payload.items : [];
        console.info("[Grandload][debug][scan] r\xE9sultat re\xE7u", { tabId, scanId, durationMs: Math.round(performance.now() - startedAt), images: items.filter((item) => item.type === "image").length });
        finish(() => resolve({ items, ...typeof payload.warning === "string" ? { warning: payload.warning } : {} }));
      };
      chrome.runtime.onMessage.addListener(onEvent);
      void injectContentReader2(tabId).then(() => {
        chrome.tabs.sendMessage(
          tabId,
          { type: "SCAN_START", payload: { scanId, pageUrl, loadLazy, debug } },
          (response) => {
            const runtimeError = chrome.runtime.lastError;
            if (runtimeError) {
              console.info("[Grandload][debug][scan] fermeture du canal de d\xE9marrage", { tabId, scanId, cause: runtimeError.message });
              if (loadLazy && /channel closed|message port closed|returning true/iu.test(runtimeError.message ?? "")) {
                finish(() => {
                  void scanCurrentPageInTab(tabId, pageUrl, false, scanId, onProgress, debug).then((result) => resolve({
                    ...result,
                    warning: "Chargement des images paresseuses interrompu : r\xE9sultats partiels"
                  })).catch(reject);
                });
              } else {
                finish(() => reject(new Error(runtimeError.message ?? "Lecture de la page impossible.")));
              }
              return;
            }
            if (!response?.ok || response.data?.scanId !== scanId) {
              finish(() => reject(new Error(response?.error?.message ?? "Le scan n\u2019a pas pu d\xE9marrer.")));
            }
          }
        );
      }).catch((error) => finish(() => reject(error)));
    });
  }
  function isPermissionError(error) {
    const message = error instanceof Error ? error.message : String(error);
    return /permission|access|autorisation|not allowed|cannot access/iu.test(message);
  }
  async function requestGenericSiteAccess(pageUrl) {
    if (!chrome.permissions?.request) return false;
    const parsed = new URL(pageUrl);
    const origin = `${parsed.protocol}//${parsed.host}/*`;
    return await new Promise((resolve) => {
      chrome.permissions.request({ origins: [origin] }, resolve);
    });
  }
  function buildPopupCard(root, ctx, api) {
    const state = {
      items: [],
      selectedIds: /* @__PURE__ */ new Set(),
      filters: { type: "all", extension: "", text: "" }
    };
    let activeScanId;
    let loadSequence = 0;
    const wrapper = document.createElement("div");
    wrapper.className = "ui-stack generic-scan-panel";
    root.appendChild(wrapper);
    const tabs2 = tabs(["Images", "Liens et m\xE9dias"]);
    const [imagesTab, linksTab] = [...tabs2.querySelectorAll(".ui-tab")];
    if (!imagesTab || !linksTab) return;
    wrapper.appendChild(tabs2);
    let activeView = "images";
    const emptyMessage = emptyState("Aucune ressource d\xE9tect\xE9e sur cette page.");
    emptyMessage.classList.add("alert", "alert-info", "mb-0");
    emptyMessage.hidden = true;
    wrapper.appendChild(emptyMessage);
    const scanState = document.createElement("p");
    scanState.className = "ui-scan-state ui-muted mb-0";
    scanState.textContent = getScanStateMessage("idle");
    wrapper.appendChild(scanState);
    const progressListener = (message, sender) => {
      if (!message || typeof message !== "object" || message.type !== "GRANDLOAD_SCAN_PROGRESS" || sender.tab?.id !== ctx.tabId) return;
      const payload = message.payload;
      scanState.textContent = `Scan en cours\u2026 \xE9tape ${payload?.step ?? 0}, ${payload?.count ?? 0} ressource(s) d\xE9tect\xE9e(s).`;
    };
    chrome.runtime.onMessage?.addListener(progressListener);
    chrome.runtime.onMessage?.addListener((message, sender) => {
      if (typeof message === "object" && message !== null && "type" in message && message.type === "CONTENT_READER_READY" && sender.tab?.id === ctx.tabId) {
        const payload = "payload" in message && typeof message.payload === "object" && message.payload !== null ? message.payload : {};
        console.info("[Grandload][debug][scan] content.js pr\xEAt", {
          tabId: ctx.tabId,
          frame: payload.frame ?? 0,
          listeners: payload.listeners ?? 0
        });
      }
    });
    const stopScanButton = document.createElement("button");
    stopScanButton.type = "button";
    stopScanButton.className = "btn btn-outline-danger";
    stopScanButton.textContent = "Arr\xEAter";
    stopScanButton.hidden = true;
    wrapper.appendChild(stopScanButton);
    const lazyLabel = document.createElement("label");
    lazyLabel.className = "form-check d-flex align-items-center gap-2 mb-0";
    const lazyCheckbox = document.createElement("input");
    lazyCheckbox.type = "checkbox";
    lazyCheckbox.className = "form-check-input";
    lazyCheckbox.checked = true;
    const lazyText = document.createElement("span");
    lazyText.textContent = "Charger les images paresseuses";
    lazyLabel.append(lazyCheckbox, lazyText);
    wrapper.appendChild(lazyLabel);
    const filterPanel = document.createElement("div");
    filterPanel.className = "row g-2 generic-scan-filter-panel";
    wrapper.appendChild(filterPanel);
    const typeFilter = document.createElement("select");
    typeFilter.className = "form-select form-select-sm";
    for (const option of typeOptions) {
      const optionElement = document.createElement("option");
      optionElement.value = option;
      optionElement.textContent = option === "all" ? "Tous les types" : option;
      typeFilter.appendChild(optionElement);
    }
    typeFilter.value = "all";
    const extensionFilter = document.createElement("input");
    extensionFilter.type = "text";
    extensionFilter.placeholder = "Extension";
    extensionFilter.className = "form-control form-control-sm";
    const textFilter = document.createElement("input");
    textFilter.type = "search";
    textFilter.placeholder = "Filtrer par texte";
    textFilter.className = "form-control form-control-sm";
    const controls = [
      { element: typeFilter, className: "col-4" },
      { element: extensionFilter, className: "col-3" },
      { element: textFilter, className: "col-5" }
    ];
    for (const item of controls) {
      const field = document.createElement("div");
      field.className = item.className;
      field.appendChild(item.element);
      filterPanel.appendChild(field);
    }
    const actionRow = document.createElement("div");
    actionRow.className = "ui-actions ui-row";
    wrapper.appendChild(actionRow);
    const selectAllButton = document.createElement("button");
    selectAllButton.type = "button";
    selectAllButton.className = "btn btn-sm btn-outline-primary";
    selectAllButton.textContent = "Tout";
    const selectNoneButton = document.createElement("button");
    selectNoneButton.type = "button";
    selectNoneButton.className = "btn btn-sm btn-outline-secondary";
    selectNoneButton.textContent = "Aucun";
    const invertButton = document.createElement("button");
    invertButton.type = "button";
    invertButton.className = "btn btn-sm btn-outline-warning";
    invertButton.textContent = "Inverser";
    const downloadButton = document.createElement("button");
    downloadButton.type = "button";
    downloadButton.className = "btn btn-sm btn-primary";
    downloadButton.textContent = "T\xE9l\xE9charger la s\xE9lection";
    downloadButton.disabled = true;
    const copyButton = document.createElement("button");
    copyButton.type = "button";
    copyButton.className = "btn btn-sm btn-outline-primary";
    copyButton.textContent = "Copier les URL";
    copyButton.disabled = true;
    const csvButton = document.createElement("button");
    csvButton.type = "button";
    csvButton.className = "btn btn-sm btn-outline-success";
    csvButton.textContent = "CSV";
    csvButton.disabled = true;
    const jsonButton = document.createElement("button");
    jsonButton.type = "button";
    jsonButton.className = "btn btn-sm btn-outline-secondary";
    jsonButton.textContent = "JSON";
    jsonButton.disabled = true;
    const txtButton = document.createElement("button");
    txtButton.type = "button";
    txtButton.className = "btn btn-sm btn-outline-secondary";
    txtButton.textContent = "TXT";
    txtButton.disabled = true;
    const rescanButton = document.createElement("button");
    rescanButton.type = "button";
    rescanButton.className = "btn";
    rescanButton.textContent = "Rescanner";
    for (const button of [
      selectAllButton,
      selectNoneButton,
      invertButton,
      downloadButton,
      copyButton,
      csvButton,
      jsonButton,
      txtButton,
      rescanButton
    ]) {
      actionRow.appendChild(button);
    }
    const downloadSheet = document.createElement("section");
    downloadSheet.className = "ui-download-sheet generic-scan-download-sheet border rounded p-3 d-grid gap-2";
    const downloadSheetTitle = document.createElement("strong");
    downloadSheetTitle.textContent = "T\xE9l\xE9chargement";
    const formatSelect = document.createElement("select");
    formatSelect.className = "form-select form-select-sm";
    for (const [value, label] of [
      ["zip", "ZIP"],
      ["cbz", "CBZ"],
      ["folder", "Dossier"]
    ]) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      formatSelect.appendChild(option);
    }
    const archiveName = document.createElement("input");
    archiveName.type = "text";
    archiveName.className = "form-control form-control-sm";
    archiveName.value = document.title.trim() || new URL(ctx.url).hostname;
    archiveName.maxLength = 150;
    archiveName.placeholder = "Nom de l\u2019archive";
    const archiveEstimate = document.createElement("small");
    archiveEstimate.className = "text-muted";
    archiveEstimate.textContent = "Le format et le nom s\u2019appliquent aux images s\xE9lectionn\xE9es.";
    const destinationPicker = createDestinationPicker({ mode: "browser", subfolderTemplate: "Grandload", customFolderName: "" });
    void getPrefs().then((prefs) => destinationPicker.setSettings(prefs.destination));
    downloadSheet.append(downloadSheetTitle, formatSelect, archiveName, destinationPicker.element, archiveEstimate);
    wrapper.appendChild(downloadSheet);
    const badges = document.createElement("div");
    badges.className = "d-flex flex-wrap gap-2";
    wrapper.appendChild(badges);
    const list = document.createElement("ul");
    list.className = "ui-resource-list";
    wrapper.appendChild(list);
    const imageSection = document.createElement("section");
    imageSection.className = "ui-scan-gallery";
    imageSection.hidden = true;
    wrapper.appendChild(imageSection);
    let gallery;
    let gallerySummary;
    let gallerySelectAll;
    let galleryDownload;
    const renderSkeletons = () => {
      imageSection.replaceChildren();
      imageSection.hidden = false;
      const grid = document.createElement("div");
      grid.className = "ui-grid";
      for (let index = 0; index < 6; index += 1) {
        const skeleton = document.createElement("div");
        skeleton.className = "ui-card ui-skeleton";
        skeleton.setAttribute("aria-hidden", "true");
        grid.appendChild(skeleton);
      }
      imageSection.appendChild(grid);
    };
    const renderView = () => {
      const showingImages = activeView === "images";
      imageSection.hidden = !showingImages;
      list.hidden = showingImages;
      imagesTab.setAttribute("aria-selected", String(showingImages));
      linksTab.setAttribute("aria-selected", String(!showingImages));
    };
    imagesTab.addEventListener("click", () => {
      activeView = "images";
      renderView();
    });
    linksTab.addEventListener("click", () => {
      activeView = "links";
      renderView();
    });
    const renderGallery = () => {
      const imageItems = state.items.filter((item) => item.type === "image").map((item) => ({
        id: item.id,
        url: item.url,
        label: item.label,
        ext: item.ext,
        ...item.width ? { width: item.width } : {},
        ...item.height ? { height: item.height } : {},
        ...item.provenance ? { provenance: item.provenance } : {},
        selected: state.selectedIds.has(item.id),
        ...item.width !== void 0 && item.height !== void 0 ? { likelyThumbnail: item.width < 200 || item.height < 200 } : {},
        ...item.width !== void 0 && item.height !== void 0 && (item.width < 200 || item.height < 200) ? { badge: "Miniature probable" } : {}
      }));
      imageSection.replaceChildren();
      if (imageItems.length === 0) {
        imageSection.hidden = true;
        gallery = void 0;
        gallerySummary = void 0;
        gallerySelectAll = void 0;
        galleryDownload = void 0;
        return;
      }
      imageSection.hidden = false;
      const toolbar = new ImageToolbar((filters) => gallery?.setFilters(filters));
      gallery = new ImageGallery(imageItems, {
        onSelectionChange: (selected) => {
          const imageIds = new Set(imageItems.map((item) => item.id));
          state.selectedIds = /* @__PURE__ */ new Set([
            ...Array.from(state.selectedIds).filter((id) => !imageIds.has(id)),
            ...selected.map((item) => item.id)
          ]);
          updateButtons();
        },
        onOpen: (item) => {
          const dialog = lightbox(item, () => {
            dialog.close();
            dialog.remove();
          });
          document.body.appendChild(dialog);
          if (typeof dialog.showModal === "function") dialog.showModal();
        }
      });
      imageSection.append(toolbar.element, gallery.element);
      gallerySummary = document.createElement("span");
      gallerySummary.className = "ui-gallery-actions__summary";
      gallerySelectAll = document.createElement("button");
      gallerySelectAll.type = "button";
      gallerySelectAll.className = "ui-button ui-button--secondary";
      gallerySelectAll.textContent = "Tout s\xE9lectionner";
      galleryDownload = document.createElement("button");
      galleryDownload.type = "button";
      galleryDownload.className = "ui-button ui-button--primary";
      galleryDownload.textContent = "T\xE9l\xE9charger";
      const galleryActions = document.createElement("div");
      galleryActions.className = "ui-selection-bar ui-gallery-actions";
      galleryActions.append(gallerySummary, gallerySelectAll, galleryDownload);
      gallery.element.appendChild(galleryActions);
      gallerySelectAll.addEventListener("click", () => gallery?.selectFiltered());
      galleryDownload.addEventListener("click", () => downloadButton.click());
    };
    const updateButtons = () => {
      const selectedCount = state.selectedIds.size;
      downloadButton.disabled = selectedCount === 0;
      copyButton.disabled = selectedCount === 0;
      csvButton.disabled = selectedCount === 0;
      jsonButton.disabled = selectedCount === 0;
      txtButton.disabled = selectedCount === 0;
      const selectedImages = state.items.filter(
        (item) => item.type === "image" && state.selectedIds.has(item.id)
      );
      archiveEstimate.textContent = selectedImages.length ? `${selectedImages.length} image(s) s\xE9lectionn\xE9e(s) pour l\u2019archive.` : "Le format et le nom s\u2019appliquent aux images s\xE9lectionn\xE9es.";
      if (gallerySummary) {
        const visibleCount = gallery?.filtered.length ?? 0;
        gallerySummary.textContent = `${selectedImages.length} s\xE9lectionn\xE9e(s) \xB7 ${visibleCount} affich\xE9e(s)`;
      }
      if (gallerySelectAll) gallerySelectAll.disabled = (gallery?.filtered.length ?? 0) === 0;
      if (galleryDownload) galleryDownload.disabled = selectedCount === 0;
    };
    const renderBadges = () => {
      const counts = getTypeCounts(state.items);
      badges.innerHTML = "";
      for (const [type, count] of Object.entries(counts)) {
        const badge = document.createElement("span");
        badge.className = "badge text-bg-light border";
        badge.textContent = `${type}: ${count}`;
        badges.appendChild(badge);
      }
    };
    const renderList = () => {
      const filtered = filterScanItems(state.items, state.filters);
      list.replaceChildren();
      if (filtered.length === 0) {
        emptyMessage.hidden = false;
        return;
      }
      emptyMessage.hidden = true;
      for (const item of filtered) {
        const row = document.createElement("li");
        row.className = "ui-resource-item";
        const labelBox = document.createElement("div");
        labelBox.className = "ui-resource-item__content";
        const title = document.createElement("div");
        title.className = "ui-resource-item__title";
        title.textContent = item.label;
        const meta = document.createElement("small");
        meta.className = "ui-resource-item__meta";
        meta.textContent = `${item.type} \xB7 ${item.ext || "no ext"} \xB7 ${item.source}`;
        labelBox.appendChild(title);
        labelBox.appendChild(meta);
        if (item.type === "image" && item.provenance) {
          const provenance = document.createElement("span");
          provenance.className = "ui-badge ui-badge--neutral";
          provenance.textContent = `Provenance : ${item.provenance}`;
          labelBox.appendChild(provenance);
        }
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "ui-resource-item__check";
        checkbox.checked = state.selectedIds.has(item.id);
        checkbox.addEventListener("change", () => {
          if (checkbox.checked) {
            state.selectedIds.add(item.id);
          } else {
            state.selectedIds.delete(item.id);
          }
          updateButtons();
        });
        row.appendChild(labelBox);
        row.appendChild(checkbox);
        list.appendChild(row);
      }
    };
    const refresh = () => {
      renderBadges();
      renderList();
      renderGallery();
      updateButtons();
      renderView();
    };
    const syncFilters = () => {
      state.filters = {
        type: typeFilter.value,
        extension: extensionFilter.value,
        text: textFilter.value
      };
      refresh();
    };
    typeFilter.addEventListener("change", syncFilters);
    extensionFilter.addEventListener("input", syncFilters);
    textFilter.addEventListener("input", syncFilters);
    selectAllButton.addEventListener("click", () => {
      const filtered = filterScanItems(state.items, state.filters);
      for (const item of filtered) {
        state.selectedIds.add(item.id);
      }
      refresh();
    });
    selectNoneButton.addEventListener("click", () => {
      state.selectedIds.clear();
      refresh();
    });
    invertButton.addEventListener("click", () => {
      const filtered = filterScanItems(state.items, state.filters);
      const filteredIds = new Set(filtered.map((item) => item.id));
      const next = /* @__PURE__ */ new Set();
      for (const item of state.items) {
        if (filteredIds.has(item.id) && !state.selectedIds.has(item.id)) {
          next.add(item.id);
        }
        if (!filteredIds.has(item.id) && state.selectedIds.has(item.id)) {
          next.add(item.id);
        }
      }
      state.selectedIds = next;
      refresh();
    });
    downloadButton.addEventListener("click", async () => {
      const selected = state.items.filter((item) => state.selectedIds.has(item.id));
      if (selected.length === 0) {
        return;
      }
      const imageSelection = selected.filter((item) => item.type === "image");
      const warning = archiveWarning(imageSelection);
      if (warning) {
        const confirmed = window.confirm(`${warning} Confirmez le t\xE9l\xE9chargement ?`);
        if (!confirmed) return;
      }
      if (imageSelection.length > 0) {
        const pages = imageSelection.map((item, index) => ({
          index,
          url: item.url,
          ext: item.ext || "jpg",
          ...item.width ? { width: item.width } : {},
          ...item.height ? { height: item.height } : {}
        }));
        const destination = destinationPicker.getSettings();
        const response2 = await send("JOB_CREATE", {
          kind: "chapter",
          params: {
            pages,
            packagerId: formatSelect.value,
            meta: {
              series: "Liens et m\xE9dias",
              chapter: { number: 0, label: "Scan de la page", url: ctx.url },
              pageCount: pages.length,
              sourceUrl: ctx.url
            },
            options: {
              archiveName: archiveName.value,
              destinationMode: destination.mode,
              destinationTemplate: destination.subfolderTemplate
            }
          }
        });
        api.setStatus?.(
          response2.ok ? `Archive en pr\xE9paration : ${pages.length} image(s).` : response2.error?.message ?? "Le t\xE9l\xE9chargement a \xE9chou\xE9."
        );
        return;
      }
      if (selected.length > 50) {
        const confirmed = window.confirm("Vous allez t\xE9l\xE9charger plus de 50 fichiers. Confirmez ?");
        if (!confirmed) {
          return;
        }
      }
      const response = await send("JOB_CREATE", {
        kind: "links",
        params: {
          items: selected.map((item) => ({
            id: item.id,
            url: item.url,
            label: item.label,
            type: item.type,
            ext: item.ext
          }))
        }
      });
      if (response.ok) {
        api.setStatus?.(`T\xE9l\xE9chargement d\xE9marr\xE9 : ${selected.length} fichier(s) en attente.`);
      } else {
        api.setStatus?.(response.error?.message ?? "Le t\xE9l\xE9chargement a \xE9chou\xE9.");
      }
    });
    copyButton.addEventListener("click", async () => {
      const selected = state.items.filter((item) => state.selectedIds.has(item.id));
      const urls = selected.map((item) => item.url).join("\n");
      await navigator.clipboard.writeText(urls);
      api.setStatus?.(`${selected.length} URL(s) copi\xE9es.`);
    });
    const buildExport = (content, extension, mimeType, fileName) => {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${fileName}.${extension}`;
      anchor.click();
      URL.revokeObjectURL(url);
    };
    csvButton.addEventListener("click", () => {
      const selected = state.items.filter((item) => state.selectedIds.has(item.id));
      buildExport(exportCsv(selected), "csv", "text/csv;charset=utf-8", "grandload-export");
    });
    jsonButton.addEventListener("click", () => {
      const selected = state.items.filter((item) => state.selectedIds.has(item.id));
      buildExport(exportJson(selected), "json", "application/json;charset=utf-8", "grandload-export");
    });
    txtButton.addEventListener("click", () => {
      const selected = state.items.filter((item) => state.selectedIds.has(item.id));
      buildExport(exportTxt(selected), "txt", "text/plain;charset=utf-8", "grandload-export");
    });
    const load = async () => {
      if (!/^https?:\/\//i.test(ctx.url)) {
        emptyMessage.hidden = false;
        emptyMessage.textContent = "Cette page ne peut pas \xEAtre analys\xE9e.";
        emptyMessage.classList.add("alert-danger");
        downloadButton.disabled = true;
        copyButton.disabled = true;
        csvButton.disabled = true;
        jsonButton.disabled = true;
        txtButton.disabled = true;
        return;
      }
      const setScanState = (viewState, count = 0) => {
        scanState.textContent = viewState === "error" ? "" : getScanStateMessage(viewState, count);
        scanState.dataset.state = viewState;
        scanState.className = `ui-scan-state ui-muted mb-0${viewState === "error" || viewState === "permission" ? " text-danger" : ""}`;
        stopScanButton.hidden = !isScanStopVisible(viewState);
      };
      setScanState("loading");
      renderSkeletons();
      emptyMessage.hidden = true;
      stopScanButton.disabled = false;
      wrapper.querySelector(".generic-scan-partial-warning")?.remove();
      const sequence = ++loadSequence;
      const scanId = `scan-${Date.now()}-${sequence}`;
      activeScanId = scanId;
      try {
        const prefs = await getPrefs();
        const debug = prefs.debugLogging === true;
        const result = await scanCurrentPageInTab(
          ctx.tabId,
          ctx.url,
          lazyCheckbox.checked,
          scanId,
          (step, count) => {
            if (sequence === loadSequence) {
              scanState.textContent = `Scan en cours\u2026 \xE9tape ${step}, ${count} ressource(s) d\xE9tect\xE9e(s).`;
            }
          },
          debug
        );
        if (sequence !== loadSequence || activeScanId !== scanId) return;
        const results = result.items;
        state.items = results;
        renderBadges();
        renderList();
        renderGallery();
        updateButtons();
        setScanState(results.length === 0 ? "empty" : "results", results.length);
        if (result.warning) {
          const warning = document.createElement("p");
          warning.className = "alert alert-warning mb-0 generic-scan-partial-warning";
          warning.textContent = result.warning;
          wrapper.insertBefore(warning, filterPanel);
        }
      } catch (error) {
        if (sequence !== loadSequence || activeScanId !== scanId) return;
        const permission = isPermissionError(error);
        setScanState(permission ? "permission" : "error");
        emptyMessage.hidden = false;
        emptyMessage.className = "alert alert-danger mb-0";
        emptyMessage.replaceChildren();
        const message = document.createElement("p");
        message.textContent = permission ? `Grandload a besoin d\u2019un acc\xE8s temporaire \xE0 ${new URL(ctx.url).hostname} pour lire cette page.` : `Le scan a \xE9chou\xE9 : ${error instanceof Error ? error.message : String(error)}`;
        emptyMessage.appendChild(message);
        if (permission) {
          const authorize = document.createElement("button");
          authorize.type = "button";
          authorize.className = "ui-button ui-button--secondary";
          authorize.textContent = "Autoriser sur ce site";
          authorize.addEventListener("click", () => {
            authorize.disabled = true;
            void requestGenericSiteAccess(ctx.url).then((granted) => {
              if (granted) {
                void load();
                return;
              }
              authorize.disabled = false;
              api.setStatus?.("Autorisation non accord\xE9e pour ce site.");
            });
          });
          emptyMessage.appendChild(authorize);
        } else {
          const retry = document.createElement("button");
          retry.type = "button";
          retry.className = "ui-button ui-button--secondary";
          retry.textContent = "R\xE9essayer";
          retry.addEventListener("click", () => void load());
          emptyMessage.appendChild(retry);
        }
        updateButtons();
      }
    };
    stopScanButton.addEventListener("click", () => {
      stopScanButton.disabled = true;
      if (activeScanId) {
        chrome.tabs.sendMessage(ctx.tabId, { type: "SCAN_CANCEL", payload: { scanId: activeScanId } });
        activeScanId = void 0;
        stopScanButton.hidden = true;
      }
      api.setStatus?.("Arr\xEAt du chargement des images demand\xE9.");
    });
    rescanButton.addEventListener("click", () => {
      void load();
    });
    renderView();
    void load();
  }
  var genericScanModule = {
    id: "generic-scan",
    title: "Scan",
    priority: 10,
    canHandle: (ctx) => /^https?:\/\//.test(ctx.url),
    mountPanel: (root, ctx, api) => {
      buildPopupCard(root, ctx, api);
    },
    requiredPermissions: ["activeTab", "scripting"]
  };
  var generic_scan_default = genericScanModule;

  // src/modules/preferences/index.ts
  var preferencesModule = {
    id: "preferences",
    title: "Pr\xE9f\xE9rences",
    priority: 10,
    canHandle: () => true,
    // Toujours disponible
    mountPanel: (root, context, api) => {
      const panel = document.createElement("div");
      panel.className = "d-grid gap-3";
      root.appendChild(panel);
      const closeButton = document.createElement("button");
      closeButton.type = "button";
      closeButton.className = "ui-button ui-button--secondary";
      closeButton.textContent = "Fermer les pr\xE9f\xE9rences";
      closeButton.addEventListener("click", () => api.onClose?.());
      panel.appendChild(closeButton);
      const heading = document.createElement("div");
      heading.className = "fw-semibold";
      heading.textContent = "Pr\xE9f\xE9rences g\xE9n\xE9rales";
      panel.appendChild(heading);
      const responsibleUse = document.createElement("p");
      responsibleUse.className = "small text-body-secondary mb-0";
      responsibleUse.textContent = "Respectez les droits d\u2019auteur et les conditions d\u2019utilisation des sites.";
      panel.appendChild(responsibleUse);
      const clearButton = document.createElement("button");
      clearButton.type = "button";
      clearButton.className = "ui-button ui-button--danger";
      clearButton.textContent = "Vider l\u2019historique, le cache et les t\xE2ches";
      clearButton.addEventListener("click", () => {
        if (!window.confirm("Effacer l\u2019historique des t\xE9l\xE9chargements, le cache de nommage et toutes les t\xE2ches ?")) return;
        clearButton.disabled = true;
        void clearDownloadHistoryAndJobs().then(() => {
          api.refreshJobs?.();
          api.setStatus?.("Historique, cache et t\xE2ches effac\xE9s.");
        }).catch((error) => {
          api.setStatus?.(error instanceof Error ? error.message : "Impossible d\u2019effacer les donn\xE9es.");
        }).finally(() => {
          clearButton.disabled = false;
        });
      });
      panel.appendChild(clearButton);
      const themeRow = document.createElement("label");
      themeRow.className = "d-grid gap-1";
      themeRow.textContent = "Th\xE8me";
      const themeSelect = document.createElement("select");
      themeSelect.className = "form-select form-select-sm";
      for (const option of [
        { value: "auto", label: "Auto" },
        { value: "light", label: "Clair" },
        { value: "dark", label: "Sombre" }
      ]) {
        const element = document.createElement("option");
        element.value = option.value;
        element.textContent = option.label;
        themeSelect.appendChild(element);
      }
      themeRow.appendChild(themeSelect);
      panel.appendChild(themeRow);
      const formatRow = document.createElement("div");
      formatRow.className = "d-grid gap-1";
      const formatLabel = document.createElement("label");
      formatLabel.className = "small fw-bold";
      formatLabel.textContent = "Format d\u2019archive par d\xE9faut (RG-300, 704)";
      const formatSelect = document.createElement("select");
      formatSelect.className = "form-select form-select-sm";
      for (const opt of [
        { value: "cbz", label: "CBZ (par d\xE9faut)" },
        { value: "zip", label: "ZIP" },
        { value: "folder", label: "Dossier d\u2019images" }
      ]) {
        const option = document.createElement("option");
        option.value = opt.value;
        option.textContent = opt.label;
        formatSelect.appendChild(option);
      }
      formatRow.append(formatLabel, formatSelect);
      panel.appendChild(formatRow);
      const concurrencyRow = document.createElement("div");
      concurrencyRow.className = "d-grid gap-1";
      const concurrencyLabel = document.createElement("label");
      concurrencyLabel.className = "small fw-bold";
      concurrencyLabel.textContent = "T\xE9l\xE9chargements simultan\xE9s (1\u20136) (RG-30, 704)";
      const concurrencyInput = document.createElement("input");
      concurrencyInput.type = "number";
      concurrencyInput.min = "1";
      concurrencyInput.max = "6";
      concurrencyInput.className = "form-control form-control-sm";
      concurrencyRow.append(concurrencyLabel, concurrencyInput);
      panel.appendChild(concurrencyRow);
      const delayRow = document.createElement("div");
      delayRow.className = "d-grid gap-1";
      const delayLabel = document.createElement("label");
      delayLabel.className = "small fw-bold";
      delayLabel.textContent = "D\xE9lai entre requ\xEAtes s\xE9rie (ms) (RG-206, 704)";
      const delayInput = document.createElement("input");
      delayInput.type = "number";
      delayInput.min = "500";
      delayInput.step = "250";
      delayInput.className = "form-control form-control-sm";
      delayRow.append(delayLabel, delayInput);
      panel.appendChild(delayRow);
      const folderRow = document.createElement("div");
      folderRow.className = "d-grid gap-1";
      const folderLabel = document.createElement("label");
      folderLabel.className = "small fw-bold";
      folderLabel.textContent = "Sous-dossier de t\xE9l\xE9chargement (RG-31, 32, 704)";
      const folderInput = document.createElement("input");
      folderInput.type = "text";
      folderInput.className = "form-control form-control-sm";
      const folderError = document.createElement("div");
      folderError.className = "small text-danger";
      folderError.hidden = true;
      folderRow.append(folderLabel, folderInput, folderError);
      panel.appendChild(folderRow);
      const destinationModeLabel = document.createElement("label");
      destinationModeLabel.className = "d-grid gap-1";
      destinationModeLabel.textContent = "Mode de destination";
      const destinationMode = document.createElement("select");
      destinationMode.className = "form-select form-select-sm";
      for (const option of [
        { value: "browser", label: "Dossier du navigateur" },
        { value: "custom-folder", label: "Dossier personnalis\xE9" },
        { value: "ask-each-time", label: "Demander \xE0 chaque fois" }
      ]) {
        const element = document.createElement("option");
        element.value = option.value;
        element.textContent = option.label;
        destinationMode.appendChild(element);
      }
      panel.appendChild(destinationModeLabel);
      destinationModeLabel.appendChild(destinationMode);
      const customFolderStatus = document.createElement("div");
      customFolderStatus.className = "small text-body-secondary";
      const chooseFolderButton = document.createElement("button");
      chooseFolderButton.type = "button";
      chooseFolderButton.className = "btn btn-outline-secondary btn-sm";
      chooseFolderButton.textContent = "Choisir un dossier\u2026";
      panel.append(customFolderStatus, chooseFolderButton);
      const customFolderAvailable = isCustomFolderAvailable();
      const customFolderOption = destinationMode.querySelector('[value="custom-folder"]');
      if (!customFolderAvailable && customFolderOption) {
        customFolderOption.disabled = true;
        customFolderOption.title = "Non disponible dans ce navigateur";
        destinationMode.value = "browser";
        customFolderStatus.textContent = "Dossier personnalis\xE9 : non disponible dans ce navigateur.";
        chooseFolderButton.disabled = true;
      }
      chooseFolderButton.addEventListener("click", () => {
        chooseFolderButton.disabled = true;
        void chooseAndStoreCustomFolder().then((handle) => {
          customFolderInput.value = handle.name;
          customFolderStatus.textContent = `Dossier s\xE9lectionn\xE9 : ${handle.name}`;
          destinationMode.value = "custom-folder";
        }).catch(async (error) => {
          if (isDirectoryPickerCancellation(error)) {
            const previousHandle = await getCustomFolderHandle();
            customFolderStatus.textContent = previousHandle ? `Dossier s\xE9lectionn\xE9 : ${previousHandle.name} (s\xE9lection conserv\xE9e)` : "S\xE9lection annul\xE9e. Aucun dossier personnalis\xE9 n\u2019est enregistr\xE9.";
            return;
          }
          customFolderStatus.textContent = error instanceof Error ? error.message : "S\xE9lection impossible.";
        }).finally(() => {
          chooseFolderButton.disabled = !customFolderAvailable;
        });
      });
      const templateRow = document.createElement("label");
      templateRow.className = "d-grid gap-1";
      templateRow.textContent = "Gabarit de sous-dossier";
      const templateInput = document.createElement("input");
      templateInput.type = "text";
      templateInput.className = "form-control form-control-sm";
      templateInput.placeholder = "Grandload/{serie}/{chapitre}";
      templateRow.appendChild(templateInput);
      panel.appendChild(templateRow);
      const customFolderRow = document.createElement("label");
      customFolderRow.className = "d-grid gap-1";
      customFolderRow.textContent = "Nom du dossier personnalis\xE9";
      const customFolderInput = document.createElement("input");
      customFolderInput.type = "text";
      customFolderInput.className = "form-control form-control-sm";
      customFolderRow.appendChild(customFolderInput);
      panel.appendChild(customFolderRow);
      const strategyRow = document.createElement("div");
      strategyRow.className = "d-grid gap-1";
      const strategyLabel = document.createElement("label");
      strategyLabel.className = "small fw-bold";
      strategyLabel.textContent = "Strat\xE9gie d\u2019acquisition (RG-205)";
      const strategySelect = document.createElement("select");
      strategySelect.className = "form-select form-select-sm";
      for (const opt of [
        { value: "auto", label: "Auto (d\xE9faut selon le site)" },
        { value: "live-dom", label: "Toujours onglet inactif (live-dom)" },
        { value: "html-parse", label: "Toujours sans onglet (html-parse)" }
      ]) {
        const option = document.createElement("option");
        option.value = opt.value;
        option.textContent = opt.label;
        strategySelect.appendChild(option);
      }
      strategyRow.append(strategyLabel, strategySelect);
      panel.appendChild(strategyRow);
      const debugRow = document.createElement("label");
      debugRow.className = "form-check form-switch";
      const debugInput = document.createElement("input");
      debugInput.type = "checkbox";
      debugInput.className = "form-check-input";
      debugInput.id = "pref-debug-logging";
      const debugLabel = document.createElement("span");
      debugLabel.className = "form-check-label small";
      debugLabel.textContent = "Activer les journaux de diagnostic (d\xE9veloppement uniquement)";
      debugRow.append(debugInput, debugLabel);
      panel.appendChild(debugRow);
      const autoExcludeRow = document.createElement("div");
      autoExcludeRow.className = "form-check form-switch";
      const autoExcludeInput = document.createElement("input");
      autoExcludeInput.type = "checkbox";
      autoExcludeInput.className = "form-check-input";
      autoExcludeInput.id = "pref-auto-exclude";
      autoExcludeInput.setAttribute("role", "switch");
      const autoExcludeLabel = document.createElement("label");
      autoExcludeLabel.className = "form-check-label small";
      autoExcludeLabel.htmlFor = "pref-auto-exclude";
      autoExcludeLabel.textContent = "Activer les pr\xE9-exclusions automatiques (RG-106)";
      autoExcludeRow.append(autoExcludeInput, autoExcludeLabel);
      panel.appendChild(autoExcludeRow);
      const modulesSection = document.createElement("div");
      modulesSection.className = "d-grid gap-2 border-top pt-2";
      const modulesHeading = document.createElement("div");
      modulesHeading.className = "small fw-bold";
      modulesHeading.textContent = "Activation des modules (RG-503)";
      modulesSection.appendChild(modulesHeading);
      const modulesList = document.createElement("div");
      modulesList.className = "d-grid gap-1";
      modulesSection.appendChild(modulesList);
      panel.appendChild(modulesSection);
      const diagnosticSection = document.createElement("section");
      diagnosticSection.className = "d-grid gap-2 border-top pt-2";
      const diagnosticHeading = document.createElement("div");
      diagnosticHeading.className = "small fw-bold";
      diagnosticHeading.textContent = "Diagnostic";
      const diagnosticButton = document.createElement("button");
      diagnosticButton.type = "button";
      diagnosticButton.className = "btn btn-outline-secondary btn-sm";
      diagnosticButton.textContent = "Copier le diagnostic";
      const diagnosticOutput = document.createElement("pre");
      diagnosticOutput.className = "small text-body-secondary";
      diagnosticOutput.hidden = true;
      diagnosticOutput.style.whiteSpace = "pre-wrap";
      diagnosticSection.append(diagnosticHeading, diagnosticButton, diagnosticOutput);
      panel.appendChild(diagnosticSection);
      diagnosticButton.addEventListener("click", () => {
        void (async () => {
          const adapter = getAdapter(context.adapterId);
          const panelAdapter = (() => {
            try {
              return getAdapter(new URL(context.url));
            } catch {
              return void 0;
            }
          })();
          const hostAccess = await hasHostAccess(context.url, adapter?.origins?.(new URL(context.url)) ?? []);
          const modules2 = listModules().map((module) => {
            let reason = "applicable";
            if (module.id !== "preferences" && !module.canHandle(context)) reason = "canHandle faux";
            else if (module.id !== "preferences" && prefsSnapshot.modulesEnabled[module.id] === false) reason = "module d\xE9sactiv\xE9";
            else if (!hostAccess && module.id !== "preferences") reason = "permission d\u2019h\xF4te manquante";
            return `${module.id}: ${reason}`;
          });
          const diagnostic = [
            `URL: ${context.url}`,
            `Domaine: ${(() => {
              try {
                return new URL(context.url).hostname;
              } catch {
                return "inconnu";
              }
            })()}`,
            `PageContext: kind=${context.kind}, adapterId=${context.adapterId}`,
            `Adaptateurs: ${listAdapters().map((item) => item.id).join(", ")}`,
            `Modules: ${modules2.join("; ")}`,
            `Permissions d\u2019h\xF4te: ${hostAccess ? "accord\xE9es" : "manquantes"}`,
            `Adaptateurs vus par le Service Worker: ${context.serviceWorkerDiagnostics?.registered.join(", ") ?? "non disponible"}`,
            `R\xE9solution SW: ${context.serviceWorkerDiagnostics?.matches.map((item) => `${item.id}=${item.matched ? "match" : "non"}`).join(", ") ?? "non disponible"} \u2192 ${context.serviceWorkerDiagnostics?.selected ?? context.adapterId}`,
            `\xC9cart SW / panneau: ${panelAdapter?.id === context.adapterId ? "aucun" : `SW=${context.adapterId}, panneau=${panelAdapter?.id ?? "inconnu"}`}`,
            `Registre priv\xE9 pr\xEAt dans le SW: ${context.serviceWorkerDiagnostics?.registryReady === true ? "oui" : "non/inconnu"}`,
            `Build: ${true ? "priv\xE9" : "public"}`,
            `Version: ${chrome.runtime?.getManifest?.().version ?? "inconnue"}`
          ].join("\n");
          diagnosticOutput.textContent = diagnostic;
          diagnosticOutput.hidden = false;
          try {
            await navigator.clipboard?.writeText(diagnostic);
            diagnosticButton.textContent = "Diagnostic copi\xE9";
          } catch {
            diagnosticButton.textContent = "Diagnostic affich\xE9";
          }
        })();
      });
      const saveButton = document.createElement("button");
      saveButton.type = "button";
      saveButton.className = "btn btn-primary btn-sm w-100";
      saveButton.textContent = "Enregistrer les pr\xE9f\xE9rences";
      panel.appendChild(saveButton);
      const moduleToggles = {};
      let prefsSnapshot = {
        theme: "dark",
        destination: { mode: "browser", subfolderTemplate: "Grandload", customFolderName: "" },
        format: "cbz",
        concurrency: 1,
        requestDelayMs: 1500,
        modulesEnabled: {},
        autoOpenDownloads: false,
        autoExclude: true,
        downloadFolder: "Grandload",
        acquisitionStrategy: "auto",
        debugLogging: false
      };
      void getPrefs().then((prefs) => {
        prefsSnapshot = prefs;
        themeSelect.value = prefs.theme || "dark";
        formatSelect.value = prefs.format || "cbz";
        concurrencyInput.value = String(prefs.concurrency || 1);
        delayInput.value = String(prefs.requestDelayMs || 1500);
        folderInput.value = prefs.downloadFolder || "Grandload";
        destinationMode.value = prefs.destination.mode;
        templateInput.value = prefs.destination.subfolderTemplate;
        customFolderInput.value = prefs.destination.customFolderName;
        void getCustomFolderHandle().then((handle) => {
          if (handle) customFolderStatus.textContent = `Dossier s\xE9lectionn\xE9 : ${handle.name}`;
          if (prefs.destination.mode === "custom-folder" && !handle) {
            customFolderStatus.textContent = "Le dossier m\xE9moris\xE9 est indisponible. Choisissez-en un autre avant de continuer.";
            destinationMode.value = "browser";
          }
        });
        strategySelect.value = prefs.acquisitionStrategy || "auto";
        debugInput.checked = prefs.debugLogging === true;
        autoExcludeInput.checked = prefs.autoExclude ?? true;
        const allModules = listModules();
        modulesList.replaceChildren();
        for (const m of allModules) {
          const row = document.createElement("div");
          row.className = "form-check form-switch";
          const checkbox = document.createElement("input");
          checkbox.type = "checkbox";
          checkbox.className = "form-check-input";
          checkbox.id = `mod-${m.id}`;
          if (m.id === "preferences") {
            checkbox.checked = true;
            checkbox.disabled = true;
          } else {
            checkbox.checked = prefs.modulesEnabled[m.id] !== false;
            moduleToggles[m.id] = checkbox;
          }
          const label = document.createElement("label");
          label.className = "form-check-label small";
          label.htmlFor = `mod-${m.id}`;
          label.textContent = m.id === "preferences" ? `${m.title} (indispensable, non d\xE9sactivable)` : m.title;
          row.append(checkbox, label);
          modulesList.appendChild(row);
        }
      });
      saveButton.addEventListener("click", () => {
        void (async () => {
          folderError.hidden = true;
          folderError.textContent = "";
          const rawFolder = folderInput.value;
          const { validateDownloadFolder: validateDownloadFolder2 } = await Promise.resolve().then(() => (init_url_utils(), url_utils_exports));
          const validation = validateDownloadFolder2(rawFolder);
          if (!validation.valid) {
            folderError.textContent = validation.error ?? "Dossier invalide.";
            folderError.hidden = false;
            folderInput.focus();
            return;
          }
          const concurrency = Math.min(6, Math.max(1, Number(concurrencyInput.value) || 1));
          const requestDelayMs = Math.max(0, Number(delayInput.value) || 1500);
          const { sanitizeDownloadFolder: sanitizeDownloadFolder2 } = await Promise.resolve().then(() => (init_url_utils(), url_utils_exports));
          const downloadFolder = sanitizeDownloadFolder2(rawFolder);
          const format = formatSelect.value || "cbz";
          const acquisitionStrategy = strategySelect.value || "auto";
          const autoExclude = autoExcludeInput.checked;
          const destinationTemplate = templateInput.value.trim();
          const { validateDestinationTemplate: validateDestinationTemplate2 } = await Promise.resolve().then(() => (init_template(), template_exports));
          const templateValidation = validateDestinationTemplate2(destinationTemplate);
          if (!templateValidation.valid) {
            folderError.textContent = templateValidation.error ?? "Gabarit de destination invalide.";
            folderError.hidden = false;
            templateInput.focus();
            return;
          }
          const destination = {
            mode: destinationMode.value,
            subfolderTemplate: destinationTemplate,
            customFolderName: customFolderInput.value.trim()
          };
          const modulesEnabled = {};
          for (const [id, input] of Object.entries(moduleToggles)) {
            modulesEnabled[id] = input.checked;
          }
          await setPrefs({
            theme: themeSelect.value,
            format,
            concurrency,
            requestDelayMs,
            downloadFolder,
            acquisitionStrategy,
            autoExclude,
            modulesEnabled,
            destination,
            debugLogging: debugInput.checked
          });
          saveButton.textContent = "Pr\xE9f\xE9rences enregistr\xE9es !";
          saveButton.classList.remove("btn-primary");
          saveButton.classList.add("btn-success");
          setTimeout(() => {
            saveButton.textContent = "Enregistrer les pr\xE9f\xE9rences";
            saveButton.classList.remove("btn-success");
            saveButton.classList.add("btn-primary");
          }, 1500);
          api.setStatus?.("Pr\xE9f\xE9rences enregistr\xE9es.");
        })();
      });
    }
  };
  registerModule(preferencesModule);
  var preferences_default = preferencesModule;

  // src/modules/series-download/index.ts
  var SERIES_CONFIRMATION_THRESHOLD = 20;
  function requiresSeriesConfirmation(selectedCount) {
    return selectedCount > SERIES_CONFIRMATION_THRESHOLD;
  }
  function selectChaptersInRange(chapters, from, to) {
    const minimum = Math.min(from, to);
    const maximum = Math.max(from, to);
    return chapters.filter((chapter) => chapter.number >= minimum && chapter.number <= maximum).sort((left, right) => left.number - right.number);
  }
  function selectUndownloadedChapters(chapters, downloadedUrls) {
    return chapters.filter((chapter) => !downloadedUrls.has(chapter.url));
  }
  function injectContentReader3(tabId) {
    return new Promise((resolve, reject) => {
      chrome.scripting.executeScript({ target: { tabId }, files: ["content.js"] }, () => {
        const error = chrome.runtime.lastError;
        if (error) {
          reject(new Error(error.message ?? "Impossible de lire cette page."));
          return;
        }
        resolve();
      });
    });
  }
  function sendToTab(tabId, type, adapterId) {
    return new Promise((resolve, reject) => {
      chrome.tabs.sendMessage(tabId, { type, payload: { adapterId } }, (response) => {
        const runtimeError = chrome.runtime.lastError;
        if (runtimeError) {
          reject(new Error(runtimeError.message ?? "Le lecteur de page ne r\xE9pond pas."));
          return;
        }
        if (typeof response !== "object" || response === null || !("ok" in response)) {
          reject(new Error("R\xE9ponse invalide du lecteur de page."));
          return;
        }
        const typed = response;
        if (!typed.ok) {
          reject(new Error(typed.error.message));
          return;
        }
        resolve(typed.data);
      });
    });
  }
  function readSeries(tabId, adapterId) {
    return injectContentReader3(tabId).then(
      () => sendToTab(tabId, "READ_SERIES", adapterId)
    );
  }
  function chapterNumberLabel(chapter) {
    return String(chapter.number);
  }
  function getSeriesId(url) {
    const parsed = new URL(url);
    return `${parsed.hostname}${parsed.pathname.replace(/\/$/u, "")}`;
  }
  function getParentSeriesId(job) {
    const seriesId = job.params.seriesId;
    return typeof seriesId === "string" ? seriesId : void 0;
  }
  function seriesSummary(children) {
    return {
      done: children.filter((job) => job.state === "done").length,
      failed: children.filter((job) => job.state === "failed").length,
      ignored: children.filter((job) => job.state === "ignored").length,
      cancelled: children.filter((job) => job.state === "cancelled").length
    };
  }
  function formatJobChapter(job) {
    const chapter = job.params.chapter;
    if (typeof chapter === "object" && chapter !== null && "label" in chapter && typeof chapter.label === "string") {
      return chapter.label;
    }
    return "Chapitre";
  }
  var seriesDownloadModule = {
    id: "series-download",
    title: "T\xE9l\xE9charger la s\xE9rie",
    priority: 90,
    requiredPermissions: ["activeTab", "scripting"],
    canHandle: (context) => context.kind === "series",
    mountPanel: (root, context, api) => {
      const panel = document.createElement("div");
      panel.className = "d-grid gap-3";
      root.appendChild(panel);
      const heading = document.createElement("h2");
      heading.className = "h6 mb-0";
      heading.textContent = "Chapitres de la s\xE9rie";
      panel.appendChild(heading);
      const status = document.createElement("p");
      status.className = "small text-body-secondary mb-0";
      status.setAttribute("aria-live", "polite");
      status.textContent = "Lecture des chapitres\u2026";
      panel.appendChild(status);
      const selectionActions = document.createElement("div");
      selectionActions.className = "d-flex gap-2 align-items-end";
      panel.appendChild(selectionActions);
      const allButton = document.createElement("button");
      allButton.type = "button";
      allButton.className = "btn btn-sm btn-outline-secondary";
      allButton.textContent = "Tout";
      selectionActions.appendChild(allButton);
      const rangeFromLabel = document.createElement("label");
      rangeFromLabel.className = "small";
      rangeFromLabel.textContent = "De";
      const rangeFrom = document.createElement("input");
      rangeFrom.type = "number";
      rangeFrom.step = "any";
      rangeFrom.className = "form-control form-control-sm";
      rangeFromLabel.appendChild(rangeFrom);
      selectionActions.appendChild(rangeFromLabel);
      const rangeToLabel = document.createElement("label");
      rangeToLabel.className = "small";
      rangeToLabel.textContent = "\xC0";
      const rangeTo = document.createElement("input");
      rangeTo.type = "number";
      rangeTo.step = "any";
      rangeTo.className = "form-control form-control-sm";
      rangeToLabel.appendChild(rangeTo);
      selectionActions.appendChild(rangeToLabel);
      const rangeButton = document.createElement("button");
      rangeButton.type = "button";
      rangeButton.className = "btn btn-sm btn-outline-secondary";
      rangeButton.textContent = "Plage";
      selectionActions.appendChild(rangeButton);
      const downloadedLabel = document.createElement("label");
      downloadedLabel.className = "form-check small mb-0";
      const downloadedOnly = document.createElement("input");
      downloadedOnly.type = "checkbox";
      downloadedOnly.className = "form-check-input";
      const downloadedText = document.createElement("span");
      downloadedText.className = "form-check-label";
      downloadedText.textContent = "Non t\xE9l\xE9charg\xE9s seulement";
      downloadedLabel.append(downloadedOnly, downloadedText);
      panel.appendChild(downloadedLabel);
      const chapterList = document.createElement("div");
      chapterList.className = "d-grid gap-1";
      chapterList.style.maxHeight = "260px";
      chapterList.style.overflowY = "auto";
      chapterList.setAttribute("aria-label", "Liste des chapitres");
      chapterList.setAttribute("aria-busy", "true");
      panel.appendChild(chapterList);
      const formatLabel = document.createElement("label");
      formatLabel.className = "d-grid gap-1 small";
      formatLabel.textContent = "Format";
      const formatSelect = document.createElement("select");
      formatSelect.className = "form-select form-select-sm";
      for (const format of [
        { value: "cbz", label: "CBZ" },
        { value: "zip", label: "ZIP" },
        { value: "folder", label: "Dossier d\u2019images" }
      ]) {
        const option = document.createElement("option");
        option.value = format.value;
        option.textContent = format.label;
        formatSelect.appendChild(option);
      }
      formatLabel.appendChild(formatSelect);
      panel.appendChild(formatLabel);
      const destinationPicker = createDestinationPicker({ mode: "browser", subfolderTemplate: "Grandload", customFolderName: "" });
      void getPrefs().then((prefs) => destinationPicker.setSettings(prefs.destination));
      panel.appendChild(destinationPicker.element);
      const startButton = document.createElement("button");
      startButton.type = "button";
      startButton.className = "btn btn-primary";
      startButton.textContent = "T\xE9l\xE9charger la s\xE9lection";
      startButton.disabled = true;
      panel.appendChild(startButton);
      const jobsArea = document.createElement("section");
      jobsArea.className = "d-grid gap-2 border-top pt-2";
      const jobsHeading = document.createElement("h3");
      jobsHeading.className = "h6 mb-0";
      jobsHeading.textContent = "File de t\xE9l\xE9chargement";
      const jobsList = document.createElement("div");
      jobsList.className = "d-grid gap-2";
      jobsList.setAttribute("aria-live", "polite");
      jobsArea.append(jobsHeading, jobsList);
      panel.appendChild(jobsArea);
      const state = {
        chapters: [],
        seriesInfo: { title: "S\xE9rie", chapters: [] },
        seriesId: getSeriesId(context.url),
        downloadedUrls: /* @__PURE__ */ new Set(),
        loading: true,
        busy: false
      };
      const renderChapters = () => {
        chapterList.replaceChildren();
        for (const chapter of state.chapters) {
          const row = document.createElement("label");
          row.className = "d-flex gap-2 align-items-center border-bottom py-1";
          const checkbox = document.createElement("input");
          checkbox.type = "checkbox";
          checkbox.checked = chapter.selected;
          checkbox.disabled = state.busy;
          checkbox.addEventListener("change", () => {
            chapter.selected = checkbox.checked;
            updateStartButton();
          });
          const label = document.createElement("span");
          label.className = "small text-truncate";
          label.textContent = chapter.label;
          const number = document.createElement("span");
          number.className = "small text-body-secondary ms-auto";
          number.textContent = chapter.downloaded ? `${chapterNumberLabel(chapter)} \xB7 t\xE9l\xE9charg\xE9` : chapterNumberLabel(chapter);
          if (chapter.downloaded) {
            number.title = "D\xE9j\xE0 t\xE9l\xE9charg\xE9";
          }
          row.append(checkbox, label, number);
          chapterList.appendChild(row);
        }
      };
      const updateStartButton = () => {
        const count = state.chapters.filter((chapter) => chapter.selected).length;
        startButton.disabled = state.loading || state.busy || count === 0;
        startButton.textContent = count > 0 ? `T\xE9l\xE9charger la s\xE9lection (${count})` : "T\xE9l\xE9charger la s\xE9lection";
      };
      const refreshJobs = async () => {
        const jobs = Object.values(await getJobs()).filter((job) => job.kind === "series" && getParentSeriesId(job) === state.seriesId).sort((left, right) => right.createdAt - left.createdAt);
        jobsList.replaceChildren();
        const visible = jobs.slice(0, 5);
        state.busy = jobs.some(
          (job) => job.state === "queued" || job.state === "running" || job.state === "paused"
        );
        updateStartButton();
        for (const parent of visible) {
          const allJobs = await getJobs();
          const children = (parent.children ?? []).map((id) => allJobs[id]).filter((job) => Boolean(job));
          const counts = seriesSummary(children);
          const card = document.createElement("div");
          card.className = "d-grid gap-1 border rounded p-2";
          const title = document.createElement("strong");
          title.className = "small";
          title.textContent = state.seriesInfo.title || "S\xE9rie";
          const progress = document.createElement("span");
          progress.className = "small text-body-secondary";
          const stateLabel = parent.state === "paused" ? "En pause" : parent.state === "running" ? "En cours" : parent.state === "done" ? "Termin\xE9" : parent.state === "failed" ? "\xC9chec" : parent.state === "cancelled" ? "Annul\xE9" : "En attente";
          progress.textContent = `${stateLabel} \xB7 ${parent.progress.done}/${parent.progress.total} chapitres`;
          card.append(title, progress);
          const overall = document.createElement("progress");
          overall.max = Math.max(1, parent.progress.total);
          overall.value = parent.progress.done;
          overall.setAttribute("aria-label", "Progression globale de la s\xE9rie");
          card.appendChild(overall);
          const summary = document.createElement("span");
          summary.className = "small";
          summary.textContent = `R\xE9ussis ${counts.done} \xB7 \xC9checs ${counts.failed} \xB7 Ignor\xE9s ${counts.ignored}`;
          card.appendChild(summary);
          const currentChildId = parent.params.currentChildId;
          const currentChild = typeof currentChildId === "string" ? allJobs[currentChildId] : void 0;
          if (currentChild) {
            const childProgress = document.createElement("span");
            childProgress.className = "small text-body-secondary";
            childProgress.textContent = `${formatJobChapter(currentChild)} \xB7 ${currentChild.progress.done}/${currentChild.progress.total} planches`;
            card.appendChild(childProgress);
          }
          for (const child of children) {
            if (child.warning) {
              const warning = document.createElement("span");
              warning.className = "small text-warning-emphasis";
              warning.textContent = child.warning.message || `Le fichier a \xE9t\xE9 enregistr\xE9 sous ${child.warning.actual} (nom demand\xE9 : ${child.warning.requested}). Une autre extension ou un r\xE9glage du navigateur a peut-\xEAtre modifi\xE9 le nom.`;
              card.appendChild(warning);
            }
          }
          const controls = document.createElement("div");
          controls.className = "d-flex gap-2 flex-wrap";
          if (parent.state === "running" || parent.state === "queued") {
            controls.appendChild(createJobButton("Pause", () => controlJob(parent.id, "pause")));
          } else if (parent.state === "paused") {
            controls.appendChild(createJobButton("Reprendre", () => controlJob(parent.id, "resume")));
          }
          if (parent.state === "running" || parent.state === "queued" || parent.state === "paused") {
            controls.appendChild(createJobButton("Annuler", () => controlJob(parent.id, "cancel")));
          }
          if (counts.failed > 0 && (parent.state === "done" || parent.state === "failed")) {
            controls.appendChild(
              createJobButton("Relancer les \xE9checs", () => controlJob(parent.id, "retry"))
            );
          }
          if (controls.childElementCount > 0) {
            card.appendChild(controls);
          }
          const chapterStatuses = document.createElement("div");
          chapterStatuses.className = "d-grid gap-1";
          for (const child of children) {
            const childStatus = document.createElement("span");
            childStatus.className = "small text-body-secondary";
            const label = child.state === "queued" ? "En attente" : child.state === "running" ? "En cours" : child.state === "done" ? "Termin\xE9" : child.state === "failed" ? "\xC9chec" : child.state === "ignored" ? "Ignor\xE9" : child.state === "cancelled" ? "Annul\xE9" : "En pause";
            const reason = child.error?.message ? ` \xB7 ${child.error.message}` : "";
            const strategy = child.params.strategyUsed === "html-parse" ? " [sans onglet]" : child.params.strategyUsed === "live-dom" ? " [onglet inactif]" : "";
            childStatus.textContent = `${formatJobChapter(child)} : ${label}${strategy}${reason}`;
            chapterStatuses.appendChild(childStatus);
          }
          card.appendChild(chapterStatuses);
          jobsList.appendChild(card);
        }
      };
      function createJobButton(label, onClick) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn btn-sm btn-outline-secondary";
        button.textContent = label;
        button.addEventListener("click", onClick);
        return button;
      }
      function controlJob(jobId, action) {
        void send("JOB_CONTROL", { jobId, action }).then((response) => {
          if (!response.ok || !response.data.ok) {
            api.setStatus?.(response.ok ? "Contr\xF4le impossible." : response.error.message);
          } else {
            void refreshJobs();
          }
        });
      }
      allButton.addEventListener("click", () => {
        state.chapters.forEach((chapter) => {
          chapter.selected = true;
        });
        renderChapters();
        updateStartButton();
      });
      rangeButton.addEventListener("click", () => {
        if (rangeFrom.value.trim() === "" || rangeTo.value.trim() === "") {
          api.setStatus?.("Saisis les deux bornes de la plage.");
          return;
        }
        const from = Number(rangeFrom.value);
        const to = Number(rangeTo.value);
        if (!Number.isFinite(from) || !Number.isFinite(to)) {
          api.setStatus?.("Saisis les deux bornes de la plage.");
          return;
        }
        const range = new Set(
          selectChaptersInRange(state.chapters, from, to).map((chapter) => chapter.url)
        );
        state.chapters.forEach((chapter) => {
          chapter.selected = range.has(chapter.url);
        });
        renderChapters();
        updateStartButton();
      });
      downloadedOnly.addEventListener("change", () => {
        if (downloadedOnly.checked) {
          const undownloaded = new Set(
            selectUndownloadedChapters(state.chapters, state.downloadedUrls).map(
              (chapter) => chapter.url
            )
          );
          state.chapters.forEach((chapter) => {
            chapter.selected = undownloaded.has(chapter.url);
          });
        } else {
          state.chapters.forEach((chapter) => {
            chapter.selected = true;
          });
        }
        renderChapters();
        updateStartButton();
      });
      startButton.addEventListener("click", () => {
        void (async () => {
          const selected = state.chapters.filter((chapter) => chapter.selected);
          if (selected.length === 0) {
            return;
          }
          if (requiresSeriesConfirmation(selected.length) && !window.confirm(`T\xE9l\xE9charger ${selected.length} chapitres ?`)) {
            return;
          }
          const adapter = getAdapter(context.adapterId);
          const adapterOrigins = adapter?.origins?.(new URL(context.url)) ?? [];
          if (!await requestHostAccess(context.url, adapterOrigins)) {
            api.setStatus?.("Acc\xE8s au site refus\xE9. Autorise le domaine puis r\xE9essaie.");
            return;
          }
          const prefs = await getPrefs();
          const destination = destinationPicker.getSettings();
          const response = await send("JOB_CREATE", {
            kind: "series",
            params: {
              seriesId: state.seriesId,
              seriesTitle: state.seriesInfo.title,
              sourceUrl: context.url,
              adapterId: context.adapterId,
              packagerId: formatSelect.value,
              requestDelayMs: prefs.requestDelayMs,
              downloadFolder: prefs.downloadFolder,
              destinationMode: destination.mode,
              destinationTemplate: destination.subfolderTemplate,
              chapters: selected.map(
                ({ selected: _selected, downloaded: _downloaded, ...chapter }) => chapter
              )
            }
          });
          if (!response.ok) {
            api.setStatus?.(response.error.message);
            return;
          }
          state.busy = true;
          updateStartButton();
          api.setStatus?.("T\xE9l\xE9chargement de la s\xE9rie lanc\xE9.");
          await refreshJobs();
        })().catch((error) => {
          api.setStatus?.(error instanceof Error ? error.message : "Impossible de lancer la s\xE9rie.");
        });
      });
      if (typeof chrome !== "undefined" && chrome.runtime?.onMessage) {
        chrome.runtime.onMessage.addListener((message) => {
          if (typeof message === "object" && message !== null && "type" in message && message.type === "JOB_UPDATE") {
            void refreshJobs();
          }
        });
      }
      if (typeof chrome !== "undefined" && chrome.storage?.onChanged) {
        chrome.storage.onChanged.addListener((_changes, areaName) => {
          if (areaName === "local") void refreshJobs();
        });
      }
      void (async () => {
        try {
          const [info, history] = await Promise.all([
            readSeries(context.tabId, context.adapterId),
            readStorage(
              "local",
              STORAGE_KEYS.history(state.seriesId)
            )
          ]);
          state.seriesInfo = info;
          state.downloadedUrls = new Set(Object.values(history ?? {}).map((item) => item.url));
          state.chapters = info.chapters.map((chapter) => ({
            ...chapter,
            downloaded: state.downloadedUrls.has(chapter.url),
            selected: !state.downloadedUrls.has(chapter.url)
          }));
          chapterList.setAttribute("aria-busy", "false");
          status.textContent = `${info.title} \xB7 ${info.chapters.length} chapitres`;
          renderChapters();
          updateStartButton();
          await refreshJobs();
        } catch (error) {
          chapterList.setAttribute("aria-busy", "false");
          chapterList.classList.add("alert", "alert-danger");
          status.textContent = error instanceof Error ? error.message : "Lecture de la s\xE9rie impossible.";
          api.setStatus?.(status.textContent);
        } finally {
          state.loading = false;
          updateStartButton();
        }
      })();
    }
  };
  registerModule(seriesDownloadModule);
  var series_download_default = seriesDownloadModule;

  // src/modules/index.ts
  registerModule(generic_scan_default);
  registerModule(chapter_download_default);
  registerModule(series_download_default);
  registerModule(preferences_default);

  // src/sidepanel/job-labels.ts
  function formatJobLabel(params) {
    const chapter = params.chapter;
    const meta = params.meta;
    const series = typeof params.seriesTitle === "string" ? params.seriesTitle : typeof meta === "object" && meta !== null && "series" in meta && typeof meta.series === "string" ? meta.series : "";
    const chapterLabel = typeof chapter === "object" && chapter !== null && "label" in chapter && typeof chapter.label === "string" ? chapter.label : typeof meta === "object" && meta !== null && "chapter" in meta && typeof meta.chapter === "object" && meta.chapter !== null && "label" in meta.chapter && typeof meta.chapter.label === "string" ? meta.chapter.label : "";
    return series && chapterLabel ? `${series} \xB7 ${chapterLabel}` : "T\xE9l\xE9chargement Grandload";
  }

  // src/sidepanel/module-visibility.ts
  function getVisibleModules(modules2, context, prefs) {
    return modules2.filter((module) => {
      if (module.id !== "preferences" && !module.canHandle(context)) return false;
      return module.id === "preferences" || prefs.modulesEnabled[module.id] !== false;
    });
  }

  // src/sidepanel/main.ts
  var refreshSequence = 0;
  var refreshTimer;
  function node(id) {
    return document.getElementById(id);
  }
  function setStatus(message) {
    const target = node("status");
    if (target) target.textContent = message;
  }
  function renderPanelLogo() {
    const target = node("panel-logo-glyph");
    if (target) target.replaceChildren(icon("logoGlyph"));
  }
  function applyTheme(theme) {
    const resolved = theme === "auto" ? globalThis.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light" : theme;
    document.documentElement.dataset.theme = resolved;
  }
  function renderBuildInfo() {
    const version = node("app-version");
    const build = node("build-info");
    if (version && chrome.runtime?.getManifest)
      version.textContent = `v${chrome.runtime.getManifest().version}`;
    if (build) {
      const visibility = true ? "build priv\xE9" : "build public";
      build.textContent = `${visibility} \xB7 ${(/* @__PURE__ */ new Date("2026-11-25T09:48:40.385Z")).toLocaleString("fr-FR")}`;
    }
  }
  function renderJobs() {
    void getJobs().then((jobs) => {
      const list = node("job-list");
      const count = node("task-count");
      if (!list || !count) return;
      const active = Object.values(jobs).filter(
        (job) => !["done", "cancelled", "ignored"].includes(job.state)
      );
      count.textContent = String(active.length);
      list.replaceChildren();
      if (active.length === 0) {
        const logo = logoImage();
        logo.className = "ui-empty-logo";
        list.append(logo);
        const empty = document.createElement("p");
        empty.className = "ui-muted";
        empty.textContent = "Aucune t\xE2che en cours.";
        list.append(empty);
        return;
      }
      for (const job of active) {
        const item = document.createElement("article");
        item.className = "job-item";
        const title = document.createElement("div");
        title.className = "job-item__title";
        title.textContent = formatJobLabel(job.params);
        const state = document.createElement("div");
        state.className = "job-item__meta";
        const labels = {
          queued: "En attente",
          running: "En cours",
          paused: "En pause",
          "needs-permission": "Autorisation requise",
          done: "Termin\xE9",
          failed: "\xC9chec",
          ignored: "Ignor\xE9",
          cancelled: "Annul\xE9"
        };
        state.textContent = labels[job.state];
        const progress = document.createElement("div");
        progress.className = "job-item__meta";
        progress.textContent = `${job.progress.done}/${job.progress.total} planches`;
        const progressBar = document.createElement("progress");
        progressBar.max = Math.max(1, job.progress.total);
        progressBar.value = job.progress.done;
        progressBar.setAttribute("aria-label", "Progression de la t\xE2che");
        item.append(title, state, progress, progressBar);
        if (job.error || job.warning) {
          const details = document.createElement("details");
          const summary = document.createElement("summary");
          summary.textContent = "D\xE9tails";
          const message = document.createElement("p");
          message.className = "job-item__meta";
          message.textContent = job.error?.message ?? job.warning?.message ?? "";
          details.append(summary, message);
          item.append(details);
        }
        if (job.state === "needs-permission") {
          const authorize = document.createElement("button");
          authorize.type = "button";
          authorize.className = "ui-button ui-button--secondary";
          authorize.textContent = "Autoriser \xE0 nouveau";
          authorize.addEventListener("click", () => {
            authorize.disabled = true;
            void chooseAndStoreCustomFolder().then(() => {
              void send("JOB_CONTROL", { jobId: job.id, action: "resume" }).then(() => renderJobs());
            }).catch((error) => {
              authorize.disabled = false;
              setStatus(isDirectoryPickerCancellation(error) ? "S\xE9lection annul\xE9e : choisissez un dossier pour reprendre la t\xE2che." : error instanceof Error ? error.message : "Impossible d\u2019autoriser le dossier personnalis\xE9.");
            });
          });
          item.append(authorize);
        }
        const cancel = document.createElement("button");
        cancel.type = "button";
        cancel.className = "btn btn-outline-danger";
        cancel.textContent = "Annuler";
        cancel.addEventListener("click", () => {
          cancel.disabled = true;
          void send("JOB_CONTROL", { jobId: job.id, action: "cancel" }).then(() => renderJobs());
        });
        item.append(cancel);
        list.append(item);
      }
    }).catch(() => void 0);
  }
  async function getActiveTab() {
    if (typeof chrome === "undefined" || !chrome.tabs?.query) return void 0;
    const tabs2 = await new Promise(
      (resolve) => chrome.tabs.query({ active: true, lastFocusedWindow: true }, resolve)
    );
    const tab = tabs2[0];
    if (!tab || typeof tab.id !== "number" || typeof tab.url !== "string" || tab.url.length === 0)
      return void 0;
    try {
      const parsed = new URL(tab.url);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return void 0;
    } catch {
      return void 0;
    }
    return tab;
  }
  function showEmptyState(message, action) {
    const container = node("module-list");
    if (!container) return;
    container.replaceChildren();
    const empty = document.createElement("section");
    empty.className = "panel-empty";
    const logo = logoImage();
    logo.className = "ui-empty-logo";
    const text = document.createElement("p");
    text.textContent = message;
    empty.append(logo, text);
    if (action) {
      const button = document.createElement("button");
      button.className = "ui-button ui-button--secondary";
      button.type = "button";
      button.textContent = action.label;
      button.addEventListener("click", action.handler);
      empty.append(button);
    }
    container.append(empty);
  }
  function showPermissionMessage(tab) {
    const permission = node("permission-state");
    if (!permission) return;
    permission.hidden = false;
    permission.replaceChildren();
    permission.className = "panel-permission";
    const message = document.createElement("p");
    message.textContent = `Grandload peut analyser ${new URL(tab.url).hostname} apr\xE8s votre autorisation.`;
    const button = document.createElement("button");
    button.className = "ui-button ui-button--secondary";
    button.type = "button";
    button.textContent = "Autoriser sur ce site";
    button.addEventListener("click", () => {
      void requestSiteAccess(tab.url);
    });
    permission.append(message, button);
  }
  async function requestSiteAccess(url) {
    const parsed = new URL(url);
    const origin = `${parsed.protocol}//${parsed.host}/*`;
    const granted = await new Promise(
      (resolve) => chrome.permissions.request({ origins: [origin] }, resolve)
    );
    if (granted) void initializePanel();
    else setStatus("Autorisation non accord\xE9e.");
  }
  function renderModules(context, prefs, sequence) {
    const container = node("module-list");
    if (!container || sequence !== refreshSequence) return;
    const modules2 = getVisibleModules(listModules(), context, prefs);
    const preferences = modules2.find((module) => module.id === "preferences");
    const featureModules = modules2.filter((module) => module.id !== "preferences");
    const preferencesButton = node("preferences-button");
    if (preferencesButton instanceof HTMLButtonElement) {
      preferencesButton.replaceChildren(icon("settings"));
      preferencesButton.onclick = () => {
        if (!preferences) return;
        container.replaceChildren();
        const content2 = document.createElement("section");
        content2.className = "panel-content";
        const panel = document.createElement("div");
        content2.append(panel);
        container.append(content2);
        preferences.mountPanel(panel, context, {
          setStatus,
          setBusy: (busy) => {
            preferencesButton.disabled = busy;
          },
          onClose: () => {
            preferencesButton.focus();
            void initializePanel();
          },
          refreshJobs: renderJobs
        });
      };
    }
    container.replaceChildren();
    if (featureModules.length === 0) {
      showEmptyState("Aucun module applicable sur cette page.");
      return;
    }
    const tabs2 = document.createElement("nav");
    tabs2.className = "ui-tabs panel-tabs";
    tabs2.setAttribute("aria-label", "Modules Grandload");
    const indicator = document.createElement("span");
    indicator.className = "ui-tabs__indicator";
    indicator.setAttribute("aria-hidden", "true");
    tabs2.append(indicator);
    const content = document.createElement("section");
    content.className = "panel-content";
    const mount = (module, active) => {
      for (const tab of tabs2.querySelectorAll(".panel-tab"))
        tab.className = "ui-button ui-button--ghost panel-tab";
      active.className = "ui-button ui-button--secondary ui-tab panel-tab";
      content.replaceChildren();
      indicator.style.width = `${active.offsetWidth}px`;
      indicator.style.transform = `translateX(${active.offsetLeft}px)`;
      const panel = document.createElement("div");
      content.append(panel);
      module.mountPanel(panel, context, {
        setStatus,
        setBusy: (busy) => {
          active.disabled = busy;
        }
      });
    };
    featureModules.forEach((module, index) => {
      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = `ui-button ui-tab panel-tab ${index === 0 ? "ui-button--secondary" : "ui-button--ghost"}`;
      tab.textContent = module.title;
      tab.addEventListener("click", () => mount(module, tab));
      tabs2.append(tab);
    });
    container.append(tabs2, content);
    const first = tabs2.querySelector(".panel-tab");
    if (first) requestAnimationFrame(() => mount(featureModules[0], first));
    setStatus("");
  }
  async function initializePanel() {
    renderPanelLogo();
    await adaptersReady;
    const sequence = ++refreshSequence;
    renderBuildInfo();
    renderJobs();
    const permission = node("permission-state");
    if (permission) permission.hidden = true;
    const tab = await getActiveTab();
    if (sequence !== refreshSequence) return;
    if (!tab) {
      setStatus("Cliquez sur l\u2019ic\xF4ne Grandload pour analyser cet onglet.");
      showEmptyState(
        "L\u2019URL de l\u2019onglet est indisponible. Le panneau ne peut pas demander d\u2019autorisation sans conna\xEEtre le domaine."
      );
      return;
    }
    const domain = node("page-domain");
    if (domain) domain.textContent = new URL(tab.url).hostname;
    const response = await send("PAGE_CONTEXT", { tabId: tab.id });
    if (!response.ok) {
      setStatus("Impossible d\u2019obtenir le contexte de l\u2019onglet.");
      showPermissionMessage(tab);
      return;
    }
    const context = response.data;
    if (!context.url) {
      showPermissionMessage(tab);
      setStatus("Le domaine est connu, mais le contexte n\u2019est pas encore accessible.");
      return;
    }
    const prefs = await getPrefs();
    applyTheme(prefs.theme);
    renderModules(context, prefs, sequence);
  }
  function scheduleRefresh() {
    if (refreshTimer) clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => {
      void initializePanel();
    }, 150);
  }
  if (chrome.tabs?.onActivated) chrome.tabs.onActivated.addListener(scheduleRefresh);
  if (chrome.tabs?.onUpdated)
    chrome.tabs.onUpdated.addListener((_tabId, changeInfo) => {
      if (changeInfo.url) scheduleRefresh();
    });
  if (chrome.storage?.onChanged)
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "local" && "prefs" in changes) scheduleRefresh();
    });
  void initializePanel();
})();
