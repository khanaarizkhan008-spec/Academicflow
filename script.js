const SECTION_IDS = ["home", "about", "skills", "projects", "contact"];

function setCurrentYear() {
  const yearEl = document.querySelector("[data-year]");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

function setupRevealAnimations() {
  const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
  revealEls.forEach((el) => {
    const delay = el.getAttribute("data-delay");
    if (delay) el.style.setProperty("--reveal-delay", `${delay}ms`);
  });

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const io = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.18 },
  );

  revealEls.forEach((el) => io.observe(el));
}

function setupSkillProgress() {
  const skillCards = Array.from(document.querySelectorAll("[data-skill]"));
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  const fillBars = (card) => {
    const level = Number(card.getAttribute("data-level") || "0");
    const bar = card.querySelector("[data-progress]");
    if (!bar) return;
    bar.style.width = `${Math.max(0, Math.min(level, 100))}%`;
    if (prefersReducedMotion) bar.style.transitionDuration = "0ms";
  };

  if (prefersReducedMotion) {
    skillCards.forEach(fillBars);
    return;
  }

  const io = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        fillBars(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.35 },
  );

  skillCards.forEach((card) => io.observe(card));
}

function setupActiveTabOnScroll() {
  const tabs = Array.from(document.querySelectorAll("[data-tabs] .tab"));
  const tabById = new Map(
    tabs.map((a) => [a.getAttribute("href")?.replace("#", ""), a]),
  );

  const setActive = (id) => {
    tabs.forEach((a) => {
      a.classList.remove("is-active");
      a.removeAttribute("aria-current");
    });
    const active = tabById.get(id);
    if (active) {
      active.classList.add("is-active");
      active.setAttribute("aria-current", "page");
    }
  };

  const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(
    Boolean,
  );

  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => (b.intersectionRatio || 0) - (a.intersectionRatio || 0));
      if (visible[0]?.target?.id) setActive(visible[0].target.id);
    },
    { rootMargin: "-35% 0px -55% 0px", threshold: [0.1, 0.2, 0.35, 0.5] },
  );

  sections.forEach((s) => io.observe(s));
}

function setupSmoothAnchors() {
  document.addEventListener("click", (event) => {
    const anchor = event.target instanceof Element ? event.target.closest("a") : null;
    if (!anchor) return;
    const href = anchor.getAttribute("href") || "";
    if (!href.startsWith("#")) return;
    const id = href.slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    closeMobileMenu();
  });
}

let lastFocusedBeforeMenu = null;
function openMobileMenu() {
  const menu = document.querySelector("[data-mobile-menu]");
  const toggle = document.querySelector("[data-menu-toggle]");
  if (!(menu instanceof HTMLElement)) return;
  lastFocusedBeforeMenu = document.activeElement;
  menu.hidden = false;
  menu.classList.add("is-open");
  if (toggle) {
    toggle.setAttribute("aria-expanded", "true");
    toggle.classList.add("is-open");
  }
  const firstLink = menu.querySelector("a, button");
  if (firstLink instanceof HTMLElement) firstLink.focus();
  document.body.style.overflow = "hidden";
}

function closeMobileMenu() {
  const menu = document.querySelector("[data-mobile-menu]");
  const toggle = document.querySelector("[data-menu-toggle]");
  if (!(menu instanceof HTMLElement)) return;
  if (menu.hidden) return;
  menu.classList.remove("is-open");
  if (toggle) {
    toggle.setAttribute("aria-expanded", "false");
    toggle.classList.remove("is-open");
  }
  document.body.style.overflow = "";
  window.setTimeout(() => {
    menu.hidden = true;
    if (lastFocusedBeforeMenu instanceof HTMLElement) lastFocusedBeforeMenu.focus();
    lastFocusedBeforeMenu = null;
  }, 220);
}

function setupMobileMenu() {
  const toggle = document.querySelector("[data-menu-toggle]");
  const closeBtns = Array.from(document.querySelectorAll("[data-menu-close]"));
  if (toggle) toggle.addEventListener("click", openMobileMenu);
  closeBtns.forEach((btn) => btn.addEventListener("click", closeMobileMenu));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMobileMenu();
  });
}

let lastFocusedBeforeSearch = null;
function openSearch() {
  const searchbar = document.querySelector("[data-searchbar]");
  const toggle = document.querySelector("[data-search-toggle]");
  if (!(searchbar instanceof HTMLElement)) return;
  lastFocusedBeforeSearch = document.activeElement;
  searchbar.hidden = false;
  if (toggle) toggle.setAttribute("aria-expanded", "true");
  const input = searchbar.querySelector("input");
  if (input instanceof HTMLInputElement) input.focus();
}

function closeSearch() {
  const searchbar = document.querySelector("[data-searchbar]");
  const toggle = document.querySelector("[data-search-toggle]");
  if (!(searchbar instanceof HTMLElement)) return;
  if (searchbar.hidden) return;
  searchbar.hidden = true;
  if (toggle) toggle.setAttribute("aria-expanded", "false");
  if (lastFocusedBeforeSearch instanceof HTMLElement) lastFocusedBeforeSearch.focus();
  lastFocusedBeforeSearch = null;
}

function setupSearch() {
  const toggle = document.querySelector("[data-search-toggle]");
  const closeBtn = document.querySelector("[data-search-close]");
  const searchbar = document.querySelector("[data-searchbar]");
  const input = searchbar?.querySelector("input");

  if (toggle) {
    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      if (expanded) closeSearch();
      else openSearch();
    });
  }

  if (closeBtn) closeBtn.addEventListener("click", closeSearch);

  if (input instanceof HTMLInputElement) {
    input.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeSearch();
        return;
      }

      if (event.key !== "Enter") return;
      const query = input.value.trim().toLowerCase();
      const id = SECTION_IDS.find((s) => s.includes(query));
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      closeSearch();
      input.value = "";
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeSearch();
  });
}

setCurrentYear();
setupRevealAnimations();
setupSkillProgress();
setupActiveTabOnScroll();
setupMobileMenu();
setupSearch();
setupSmoothAnchors();

