const owner = "dperezcabrera";
const pages = `https://${owner}.github.io/`;
const status = document.querySelector("#status");
const list = document.querySelector("#games");
const player = document.querySelector("#player");
const playerTitle = document.querySelector("#player-title");
const frame = document.querySelector("#game-frame");
const openGame = document.querySelector("#open-game");
const proposal = document.querySelector("#proposal");
const proposalTrigger = document.querySelector("#proposal-trigger");
let playerTrigger;

proposalTrigger.addEventListener("click", () => proposal.showModal());
proposal.addEventListener("close", () => proposalTrigger.focus());
document.querySelector("#close-player").addEventListener("click", () => player.close());
player.addEventListener("close", () => {
  frame.removeAttribute("src");
  playerTrigger?.focus();
});

function play(game, trigger) {
  playerTrigger = trigger;
  playerTitle.textContent = game.title;
  frame.title = game.title;
  openGame.href = game.url;
  frame.src = game.url;
  player.showModal();
}

function webURL(value, base) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value, base);
    return ["https:", "http:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function gameTags(value) {
  if (!Array.isArray(value)) return [];
  const tags = value.filter(tag => typeof tag === "string").map(tag => tag.trim()).filter(Boolean);
  return [...new Set(tags)];
}

async function getJSON(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(url, { cache: "no-cache", signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status} en ${url}`);
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

async function discover() {
  const names = new Set();
  for (let page = 1; ; page++) {
    const repos = await getJSON(`https://api.github.com/users/${owner}/repos?per_page=100&page=${page}`);
    for (const repo of repos) {
      if (repo.has_pages && repo.topics?.includes("portal-game")) names.add(repo.name);
    }
    if (repos.length < 100) return names;
  }
}

function render(games) {
  list.replaceChildren(...games.map((game, index) => {
    const item = document.createElement("li");
    item.className = index === 0 ? "game featured" : "game";
    const art = document.createElement("div");
    art.className = "game-art";
    art.setAttribute("aria-hidden", "true");
    const still = document.createElement("div");
    still.className = "game-still";
    art.append(still);
    const showPlaceholder = () => {
      still.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.5 6h9a4 4 0 0 1 4 3.4l1 5.2a2.8 2.8 0 0 1-4.8 2.4l-2-2h-5.4l-2 2a2.8 2.8 0 0 1-4.8-2.4l1-5.2a4 4 0 0 1 4-3.4Zm0 2v2h-2v2h2v2h2v-2h2v-2h-2V8h-2Zm8.5 1a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm2 2a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z"/></svg>';
    };
    const cover = webURL(game.cover, document.baseURI);
    const video = webURL(game.video, document.baseURI);
    if (cover) {
      const image = document.createElement("img");
      image.alt = "";
      image.width = 1200;
      image.height = 675;
      image.loading = index === 0 ? "eager" : "lazy";
      image.addEventListener("error", showPlaceholder, { once: true });
      image.src = cover;
      still.append(image);
    } else {
      showPlaceholder();
    }
    if (video && /\.(mp4|webm|ogv|m4v)$/i.test(new URL(video).pathname)) {
      addVideoPreview(item, art, video);
    }

    const details = document.createElement("div");
    details.className = "game-details";
    const title = document.createElement("h2");
    const button = document.createElement("button");
    button.className = "game-launch";
    button.type = "button";
    button.textContent = game.title;
    button.setAttribute("aria-label", `Jugar a ${game.title}`);
    button.addEventListener("click", () => play(game, button));
    title.append(button);
    const category = document.createElement("small");
    category.className = "category";
    category.textContent = game.category;
    if (/^\+\d{1,2}$/.test(game.age ?? "")) {
      const age = document.createElement("span");
      age.className = "age";
      age.textContent = game.age;
      age.title = `Para mayores de ${game.age.slice(1)} años`;
      category.append(age);
    }
    details.append(category, title);
    const tags = gameTags(game.tags);
    if (tags.length) {
      const tagList = document.createElement("ul");
      tagList.className = "game-tags";
      tagList.setAttribute("aria-label", "Etiquetas");
      for (const tag of tags) {
        const label = document.createElement("li");
        label.textContent = tag;
        tagList.append(label);
      }
      details.append(tagList);
    }
    if (video) {
      const link = document.createElement("a");
      link.className = "game-video-link";
      link.href = video;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Ver vídeo";
      link.setAttribute("aria-label", `Ver vídeo de ${game.title}`);
      details.append(link);
    }
    item.append(art, details);
    return item;
  }));
}

function setupSearch(games) {
  const form = document.querySelector("#catalog-search");
  const search = document.querySelector("#search-games");
  const category = document.querySelector("#search-category");
  const searchStatus = document.querySelector("#search-status");
  const normalize = value => value.normalize("NFD").replace(/[\p{Diacritic}'’]/gu, "").toLocaleLowerCase("es");
  const cards = games.map((game, index) => ({
    element: list.children[index],
    category: game.category,
    text: normalize([game.title, game.category, ...gameTags(game.tags)].join(" ")),
  }));
  const categories = [...new Set(games.map(game => game.category))].sort((a, b) => a.localeCompare(b, "es"));
  category.append(...categories.map(name => new Option(name, name)));

  function filter() {
    const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    const selected = category.value;
    let matches = 0;
    for (const card of cards) {
      const visible = (!selected || card.category === selected) && terms.every(term => card.text.includes(term));
      card.element.hidden = !visible;
      if (visible) matches++;
    }
    cards[0].element.classList.toggle("featured", !selected && !terms.length);
    searchStatus.hidden = matches > 0;
    searchStatus.textContent = matches ? "" : "No se encontraron juegos.";
  }
  form.addEventListener("submit", event => event.preventDefault());
  search.addEventListener("input", filter);
  category.addEventListener("change", filter);
  search.disabled = false;
  category.disabled = false;
  filter();
}

function addVideoPreview(card, art, url) {
  const preview = document.createElement("video");
  preview.className = "game-preview";
  preview.muted = true;
  preview.loop = true;
  preview.playsInline = true;
  preview.preload = "none";
  art.append(preview);

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let active = false;
  function stopPreview() {
    active = false;
    art.classList.remove("is-previewing");
    preview.pause();
    preview.currentTime = 0;
  }
  preview.addEventListener("playing", () => {
    if (active) art.classList.add("is-previewing");
  });
  preview.addEventListener("error", stopPreview);
  card.addEventListener("pointerenter", event => {
    if (event.pointerType !== "mouse" || reducedMotion.matches) return;
    active = true;
    if (!preview.hasAttribute("src")) preview.src = url;
    preview.play().catch(() => {});
  });
  card.addEventListener("pointerleave", stopPreview);
  card.addEventListener("pointercancel", stopPreview);
}

function addExternalGames(games, catalog) {
  if (!Array.isArray(catalog?.games)) return false;
  let valid = true;
  for (const entry of catalog.games) {
    try {
      if (!entry || !["url", "title", "category"].every(
        field => typeof entry[field] === "string" && entry[field].trim()
      )) throw new Error("Ficha incompleta");
      const url = webURL(entry.url);
      if (!url) throw new Error("URL inválida");
      if (!games.has(url)) {
        games.set(url, { ...entry, url });
      }
    } catch {
      valid = false;
    }
  }
  return valid;
}

async function refresh() {
  const [backup, discovery, external] = await Promise.allSettled([
    getJSON("./games.json"),
    discover(),
    getJSON("./data/external/games.json"),
  ]);
  const games = new Map();
  if (backup.status === "fulfilled") {
    for (const game of backup.value.games) games.set(game.url, game);
  }
  const urls = new Set(games.keys());
  if (discovery.status === "fulfilled") {
    for (const name of discovery.value) urls.add(`${pages}${encodeURIComponent(name)}/`);
  }
  const results = await Promise.allSettled(Array.from(urls, async url => {
    const descriptor = await getJSON(new URL("game.json", url));
    for (const field of ["title", "category", "description"]) {
      if (typeof descriptor[field] !== "string" || !descriptor[field].trim()) {
        throw new Error("Ficha incompleta");
      }
    }
    const cover = webURL(descriptor.cover, url) ?? games.get(url)?.cover;
    const video = webURL(descriptor.video, url) ?? games.get(url)?.video;
    const tags = gameTags(descriptor.tags ?? games.get(url)?.tags);
    const author = descriptor.author ?? games.get(url)?.author;
    return { ...descriptor, cover, video, tags, author, url };
  }));
  let missing = false;
  Array.from(urls).forEach((url, i) => {
    if (results[i].status === "fulfilled") games.set(url, results[i].value);
    else if (!games.has(url)) missing = true;
  });
  const externalAvailable = external.status === "fulfilled" && addExternalGames(games, external.value);
  const catalog = [...games.values()];
  render(catalog);
  if (catalog.length) setupSearch(catalog);
  if (discovery.status === "rejected" || missing || backup.status === "rejected" || !externalAvailable) {
    status.textContent = games.size ? "Catálogo parcial. Algunas fuentes no han respondido." : "No se ha podido cargar el catálogo.";
  } else {
    status.textContent = games.size ? "" : "Todavía no hay juegos publicados.";
  }
}

refresh().catch(() => { status.textContent = "No se ha podido cargar el catálogo."; });
