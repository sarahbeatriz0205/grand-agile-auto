const navigation = document.querySelector(".navigation");
const menuButton = document.querySelector(".nav-toggle");
const navLinks = document.querySelectorAll(".nav-links a");

menuButton?.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
  });
});

const viewButtons = document.querySelectorAll(".view-switch__button");
const diagramImage = document.querySelector("#diagram-image");

viewButtons.forEach((button) => {
  button.addEventListener("click", () => {
    viewButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle("active", selected);
      item.setAttribute("aria-selected", String(selected));
    });

    const isMap = button.dataset.view === "mapa";
    const nextSrc = isMap ? "assets/dd4cd.png" : "assets/diagrama.png";
    const nextAlt = isMap
      ? "Mapa do ciclo de atividades da metodologia"
      : "Diagrama visual das atividades da metodologia";

    // Troca com fade: esmaece, carrega a nova imagem e reaparece.
    diagramImage.classList.add("is-swapping");
    const preload = new Image();
    const reveal = () => {
      diagramImage.src = nextSrc;
      diagramImage.alt = nextAlt;
      requestAnimationFrame(() => diagramImage.classList.remove("is-swapping"));
    };
    const fadeDone = new Promise((resolve) => setTimeout(resolve, 350));
    const loaded = new Promise((resolve) => {
      preload.onload = preload.onerror = resolve;
    });
    preload.src = nextSrc;
    Promise.all([fadeDone, loaded]).then(reveal);
  });
});

/* =========================================================
   Animações: revelação ao rolar, parallax leve e link ativo
   ========================================================= */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const revealSelectors = [
  ".section-title", ".author-card", ".story__heading", ".story p",
  ".role-feature__content > *", ".role-card", ".activity > *",
  ".activity__details > div", ".view-switch", ".diagram__frame",
  ".glossary-card", ".document__panel > p", ".document__qr", "footer p", "footer a",
].join(", ");

const revealItems = document.querySelectorAll(revealSelectors);

// Atraso escalonado entre irmãos (cards, colunas, etc.)
const groups = new Map();
revealItems.forEach((el) => {
  const parent = el.parentElement;
  const index = groups.get(parent) ?? 0;
  groups.set(parent, index + 1);
  el.style.setProperty("--d", `${Math.min(index, 5) * 0.09}s`);
});

if ("IntersectionObserver" in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );
  revealItems.forEach((el) => revealObserver.observe(el));
} else {
  revealItems.forEach((el) => el.classList.add("is-visible"));
}

// Link do menu correspondente à seção visível
const sectionLinks = new Map();
navLinks.forEach((link) => {
  const target = document.querySelector(link.getAttribute("href"));
  if (target) sectionLinks.set(target, link);
});

if ("IntersectionObserver" in window) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => link.classList.remove("is-active"));
        sectionLinks.get(entry.target)?.classList.add("is-active");
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sectionLinks.forEach((_, section) => navObserver.observe(section));
}

// Parallax sutil no conteúdo do hero (o fundo não se move)
const heroContent = document.querySelector(".hero__content");
const hero = document.querySelector(".hero");

if (heroContent && hero && !reduceMotion) {
  let ticking = false;
  const updateHero = () => {
    const limit = hero.offsetHeight;
    const y = Math.min(window.scrollY, limit);
    heroContent.style.transform = `translateY(${y * 0.12}px)`;
    heroContent.style.opacity = String(Math.max(0, 1 - y / (limit * 0.9)));
    ticking = false;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateHero);
      }
    },
    { passive: true }
  );
}
