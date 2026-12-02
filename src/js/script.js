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
    diagramImage.src = isMap ? "assets/dd4cd.png" : "assets/diagrama.png";
    diagramImage.alt = isMap
      ? "Mapa do ciclo de atividades da metodologia"
      : "Diagrama visual das atividades da metodologia";
  });
});