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
    const nextSrc = isMap ? "assets/mapa.png" : "assets/atividades.png";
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


/* =========================================================
   Papéis: clicar num card amplia o papel no banner
   ========================================================= */
const roleCards = [...document.querySelectorAll(".role-card")];
const roleFeature = document.querySelector(".role-feature");

if (roleFeature && roleCards.length) {
  const featureContent = roleFeature.querySelector(".role-feature__content");
  const featureTitle = featureContent.querySelector("h3");
  const featureText = featureContent.querySelector("p");
  const featureParts = [featureTitle, featureText];
  const springEase = "cubic-bezier(.22, 1, .36, 1)";

  let currentCard = roleCards[0];
  let currentBg = roleCards[0].querySelector("img").getAttribute("src");
  let roleToken = 0;
  roleCards[0].classList.add("is-selected");

  const bringBannerIntoView = () => {
    const navHeight = navigation ? navigation.offsetHeight : 72;
    roleFeature.style.scrollMarginTop = `${navHeight}px`;
    const rect = roleFeature.getBoundingClientRect();
    const visible = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, navHeight);
    if (visible < rect.height * 0.6) {
      roleFeature.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  };

  const selectRole = (card) => {
    if (card === currentCard) {
      bringBannerIntoView();
      return;
    }

    const token = ++roleToken;
    const nextTitle = card.querySelector("h3").textContent.trim().toUpperCase();
    const nextText = card.dataset.featureText || card.querySelector("p").textContent.trim();
    const nextBg = card.querySelector("img").getAttribute("src");

    // Estado "selecionado" nos cards
    currentCard.classList.remove("is-selected");
    currentCard.setAttribute("aria-pressed", "false");
    card.classList.add("is-selected");
    card.setAttribute("aria-pressed", "true");
    currentCard = card;

    // Consolida qualquer transição anterior que ainda esteja rodando
    roleFeature.style.backgroundImage = `url("${currentBg}")`;
    roleFeature.querySelectorAll(".role-feature__fade").forEach((el) => el.remove());
    currentBg = nextBg;

    bringBannerIntoView();

    if (reduceMotion) {
      roleFeature.style.backgroundImage = `url("${nextBg}")`;
      featureTitle.textContent = nextTitle;
      featureText.textContent = nextText;
      return;
    }

    // Imagem: crossfade por cima da atual
    const preload = new Image();
    preload.onload = preload.onerror = () => {
      if (token !== roleToken) return;
      const layer = document.createElement("div");
      layer.className = "role-feature__fade";
      layer.style.backgroundImage = `url("${nextBg}")`;
      roleFeature.prepend(layer);
      layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: "ease", fill: "forwards" })
        .finished.then(() => {
          if (token !== roleToken) return;
          roleFeature.style.backgroundImage = `url("${nextBg}")`;
          layer.remove();
        })
        .catch(() => {});
    };
    preload.src = nextBg;

    // Texto: sai, troca e entra
    const leaving = featureParts.map((el) =>
      el.animate(
        [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-10px)" }],
        { duration: 260, easing: "ease", fill: "forwards" }
      )
    );
    Promise.all(leaving.map((a) => a.finished))
      .then(() => {
        if (token !== roleToken) return;
        featureTitle.textContent = nextTitle;
        featureText.textContent = nextText;
        featureParts.forEach((el, i) => {
          leaving[i].cancel();
          el.animate(
            [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }],
            { duration: 650, delay: i * 90, easing: springEase, fill: "backwards" }
          );
        });
      })
      .catch(() => {});
  };

  roleCards.forEach((card) => {
    card.addEventListener("click", () => selectRole(card));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectRole(card);
      }
    });
  });
}

/* =========================================================
   Ciclo de vida: carrossel de atividades
   ========================================================= */
const carouselPanel = document.querySelector(".lifecycle__panel");

if (carouselPanel) {
  const track = carouselPanel.querySelector(".carousel-track");
  const slides = [...track.querySelectorAll(".activity")];
  const DEFAULT_IMAGE = "assets/093dc.png";

const shade = document.createElement("div");
shade.className = "lifecycle__shade";

const backgrounds = slides.map((slide) => {
  const layer = document.createElement("div");
  layer.className = "lifecycle__bg";
  layer.setAttribute("aria-hidden", "true");
  layer.style.backgroundImage = `url("${slide.dataset.image || DEFAULT_IMAGE}")`;
  return layer;
});

carouselPanel.prepend(...backgrounds, shade);
  const prevButton = carouselPanel.querySelector(".carousel-arrow--prev");
  const nextButton = carouselPanel.querySelector(".carousel-arrow--next");
  let slideIndex = 0;

  const syncHeight = () => {
    track.style.height = `${slides[slideIndex].offsetHeight}px`;
  };

  const renderSlides = () => {
    slides.forEach((slide, i) => {
      slide.classList.toggle("is-active", i === slideIndex);
      slide.classList.toggle("is-before", i < slideIndex);
      slide.classList.toggle("is-after", i > slideIndex);
      slide.setAttribute("aria-hidden", String(i !== slideIndex));
      slide.inert = i !== slideIndex;
      backgrounds.forEach((bg, i) => {
      bg.classList.toggle("is-visible", i === slideIndex);
    });
    });
    prevButton.disabled = slideIndex === 0;
    nextButton.disabled = slideIndex === slides.length - 1;
    syncHeight();
  };

  const goTo = (target) => {
    const next = Math.max(0, Math.min(slides.length - 1, target));
    if (next === slideIndex) return;
    slideIndex = next;
    renderSlides();
  };

  prevButton.addEventListener("click", () => goTo(slideIndex - 1));
  nextButton.addEventListener("click", () => goTo(slideIndex + 1));

  carouselPanel.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") goTo(slideIndex - 1);
    if (event.key === "ArrowRight") goTo(slideIndex + 1);
  });

  // Deslizar no celular
  let touchStartX = null;
  let touchStartY = null;
  track.addEventListener("touchstart", (event) => {
    touchStartX = event.touches[0].clientX;
    touchStartY = event.touches[0].clientY;
  }, { passive: true });
  track.addEventListener("touchend", (event) => {
    if (touchStartX === null) return;
    const dx = event.changedTouches[0].clientX - touchStartX;
    const dy = event.changedTouches[0].clientY - touchStartY;
    touchStartX = touchStartY = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) goTo(slideIndex + (dx < 0 ? 1 : -1));
  }, { passive: true });

  if (slides.length < 2) {
    prevButton.hidden = nextButton.hidden = true;
  }

  // Mantém a altura do painel acompanhando a atividade visível
  if ("ResizeObserver" in window) {
    const heightObserver = new ResizeObserver(syncHeight);
    slides.forEach((slide) => heightObserver.observe(slide));
  }
  window.addEventListener("resize", syncHeight);

  renderSlides();
  // Só passa a posicionar em absoluto depois da primeira medição (evita salto)
  requestAnimationFrame(() => track.classList.add("is-ready"));
}
