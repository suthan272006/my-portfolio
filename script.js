// Mobile navigation and theme controls.
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const themeToggle = document.querySelector(".theme-toggle");
const themeIcon = document.querySelector(".theme-icon");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
    });
  });
}

// Keep the selected theme between visits.
if (themeToggle && themeIcon) {
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
  }

  const updateThemeButton = () => {
    const isDark = document.body.classList.contains("dark-mode");
    themeIcon.textContent = isDark ? "☀" : "☾";
    themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  };

  updateThemeButton();
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    localStorage.setItem("portfolio-theme", document.body.classList.contains("dark-mode") ? "dark" : "light");
    updateThemeButton();
  });
}

const projectGalleries = [
  {
    title: "Nike Sales & Loss Dashboard",
    images: [
      { src: "images/1_Nike_Sales_Profit_Dashboard.png", alt: "Nike Sales & Profit Dashboard in Excel" },
      { src: "images/1_Nike_Loss_Analysis_Dashboard.png", alt: "Nike Loss Analysis Dashboard in Excel" },
      { src: "images/1_Nike_Monthly_Profit_View.png", alt: "Nike Monthly Profit View in Excel" }
    ]
  },
  {
    title: "Flight Fare Intelligence Dashboard",
    images: [
      { src: "images/2_Flight_Fare_Overview.png", alt: "Flight Fare Intelligence Dashboard overview in Tableau" },
      { src: "images/2_Flight_Fare_Advanced_Insights.png", alt: "Flight Fare Intelligence Dashboard advanced insights in Tableau" }
    ]
  },
  {
    title: "Netflix Content Analysis Dashboard",
    images: [
      { src: "images/3_Netflix_Content_Overview.png", alt: "Netflix Content Analysis Dashboard overview in Power BI" },
      { src: "images/3_Netflix_Content_Deep_Dive.png", alt: "Netflix Content Analysis Dashboard deep dive in Power BI" }
    ]
  },
  {
    title: "Photography Booking Management System",
    images: [
      { src: "images/4_PhotoBook_Booking_System.png", alt: "Photography Booking Management System" }
    ]
  }
];

// Show a visible path when a project screenshot has not been added or cannot load.
document.querySelectorAll(".project-image img").forEach((image) => {
  image.addEventListener("error", () => {
    image.hidden = true;
    const message = image.parentElement.querySelector(".screenshot-missing");
    message.textContent = `Screenshot unavailable: ${image.getAttribute("src")}`;
    message.hidden = false;
  }, { once: true });

  if (image.complete && image.naturalWidth === 0) {
    image.hidden = true;
    const message = image.parentElement.querySelector(".screenshot-missing");
    message.textContent = `Screenshot unavailable: ${image.getAttribute("src")}`;
    message.hidden = false;
  }
});

const galleryDialog = document.querySelector(".gallery-dialog");
const galleryTitle = document.querySelector(".gallery-title");
const galleryCounter = document.querySelector(".gallery-counter");
const galleryImage = document.querySelector(".gallery-image");
const galleryError = document.querySelector(".gallery-error");
const galleryTriggers = document.querySelectorAll(".project-card-trigger");
const galleryClose = document.querySelector(".gallery-close");
const galleryPrevious = document.querySelector(".gallery-previous");
const galleryNext = document.querySelector(".gallery-next");
let activeProjectIndex = 0;
let activeImageIndex = 0;
let lastGalleryTrigger = null;
let touchStart = null;

const renderGalleryImage = () => {
  const project = projectGalleries[activeProjectIndex];
  const image = project.images[activeImageIndex];
  galleryTitle.textContent = project.title;
  galleryCounter.textContent = `Screenshot ${activeImageIndex + 1} of ${project.images.length}`;
  galleryPrevious.disabled = project.images.length < 2;
  galleryNext.disabled = project.images.length < 2;
  galleryError.hidden = true;
  galleryImage.hidden = false;
  galleryImage.alt = image.alt;
  galleryImage.onerror = () => {
    galleryImage.hidden = true;
    galleryError.textContent = `Screenshot unavailable: ${image.src}`;
    galleryError.hidden = false;
  };
  galleryImage.src = image.src;
};

const changeGalleryImage = (direction) => {
  const imageCount = projectGalleries[activeProjectIndex].images.length;
  activeImageIndex = (activeImageIndex + direction + imageCount) % imageCount;
  renderGalleryImage();
};

galleryTriggers.forEach((trigger) => {
  trigger.addEventListener("click", () => {
    activeProjectIndex = Number(trigger.dataset.projectIndex);
    activeImageIndex = 0;
    lastGalleryTrigger = trigger;
    renderGalleryImage();
    galleryDialog.showModal();
  });
});

galleryClose.addEventListener("click", () => galleryDialog.close());
galleryPrevious.addEventListener("click", () => changeGalleryImage(-1));
galleryNext.addEventListener("click", () => changeGalleryImage(1));

galleryDialog.addEventListener("close", () => {
  galleryImage.removeAttribute("src");
  if (lastGalleryTrigger) {
    lastGalleryTrigger.focus();
  }
});

galleryDialog.addEventListener("click", (event) => {
  if (event.target === galleryDialog) {
    galleryDialog.close();
  }
});

galleryDialog.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    changeGalleryImage(-1);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    changeGalleryImage(1);
  } else if (event.key === "Escape") {
    event.preventDefault();
    galleryDialog.close();
  }
});

galleryDialog.addEventListener("touchstart", (event) => {
  const touch = event.changedTouches[0];
  touchStart = { x: touch.clientX, y: touch.clientY };
}, { passive: true });

galleryDialog.addEventListener("touchend", (event) => {
  if (touchStart === null) {
    return;
  }

  const touch = event.changedTouches[0];
  const deltaX = touch.clientX - touchStart.x;
  const deltaY = touch.clientY - touchStart.y;
  if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
    changeGalleryImage(deltaX > 0 ? -1 : 1);
  }
  touchStart = null;
}, { passive: true });
