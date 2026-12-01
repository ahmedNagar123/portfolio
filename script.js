const root = document.documentElement;
const year = document.querySelector("#year");
const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".nav-links");

if (year) year.textContent = String(new Date().getFullYear());
root.classList.add("js-ready");
requestAnimationFrame(() => root.classList.add("page-ready"));

menuButton?.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
  navigation?.classList.toggle("open", !isOpen);
});

navigation?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuButton?.setAttribute("aria-expanded", "false");
    menuButton?.setAttribute("aria-label", "Open navigation");
    navigation.classList.remove("open");
  });
});

const closeNavigation = () => {
  menuButton?.setAttribute("aria-expanded", "false");
  menuButton?.setAttribute("aria-label", "Open navigation");
  navigation?.classList.remove("open");
};

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeNavigation();
});
document.addEventListener("click", (event) => {
  if (navigation?.classList.contains("open") && !header?.contains(event.target)) closeNavigation();
});

const revealGroups = [
  [".section-heading", 0],
  [".project-card", 85],
  [".principles > div", 105],
  [".toolkit-title", 0],
  [".tool-group", 90],
  [".experience-list article", 80],
  [".education-card", 0],
];

const revealItems = [];
for (const [selector, stagger] of revealGroups) {
  document.querySelectorAll(selector).forEach((element, index) => {
    element.classList.add("reveal-item");
    element.style.setProperty("--reveal-delay", `${Math.min(index * stagger, 360)}ms`);
    revealItems.push(element);
  });
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if ("IntersectionObserver" in window && !reducedMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12, rootMargin: "0px 0px -7% 0px" });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const sectionLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
const observedSections = sectionLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

const setActiveLink = (id) => {
  for (const link of sectionLinks) {
    const isActive = link.getAttribute("href") === `#${id}`;
    link.classList.toggle("is-active", isActive);
    if (isActive) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
};

setActiveLink("about");

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    const current = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (current) setActiveLink(current.target.id);
  }, { threshold: [0, 0.15, 0.35], rootMargin: "-20% 0px -65% 0px" });
  observedSections.forEach((section) => sectionObserver.observe(section));
}

let scrollFrame = 0;
const updateHeader = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 24);
  scrollFrame = 0;
};
window.addEventListener("scroll", () => {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(updateHeader);
}, { passive: true });
updateHeader();

if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
  let cursorFrame = 0;
  let cursorX = 0;
  let cursorY = 0;

  window.addEventListener("pointermove", (event) => {
    cursorX = event.clientX;
    cursorY = event.clientY;
    if (cursorFrame) return;
    cursorFrame = requestAnimationFrame(() => {
      root.style.setProperty("--cursor-x", `${cursorX}px`);
      root.style.setProperty("--cursor-y", `${cursorY}px`);
      cursorFrame = 0;
    });
  }, { passive: true });

  document.querySelectorAll(".project-media").forEach((media) => {
    media.addEventListener("pointermove", (event) => {
      const bounds = media.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      media.style.setProperty("--tilt-x", `${(x * 5).toFixed(2)}deg`);
      media.style.setProperty("--tilt-y", `${(-y * 5).toFixed(2)}deg`);
    }, { passive: true });
    media.addEventListener("pointerleave", () => {
      media.style.setProperty("--tilt-x", "0deg");
      media.style.setProperty("--tilt-y", "0deg");
    });
  });
}
