const photoPrincipale = document.querySelector("#photo-principale");
const vignettes = document.querySelectorAll(".vignette");
const flechePrecedente = document.querySelector("#fleche-gauche");
const flecheSuivante = document.querySelector("#fleche-droite");
const legende = document.querySelector("#legende-look");
const boutonDetails = document.querySelector("#btn-details");
const panneauDetails = document.querySelector("#panneau-details");
const boutonFavori = document.querySelector("#btn-favori");
const listeFavoris = document.querySelector("#liste-favoris");

const cadrePhoto = document.querySelector(".cadre-photo");
const carteDefile = document.querySelector(".carte-defile");
const barreLecture = document.querySelector("#barre-lecture");
const sectionParallaxe = document.querySelector(".section-parallaxe");
const fondParallaxe = sectionParallaxe.querySelector(".arriere-plan");
const texteParallaxe = sectionParallaxe.querySelector(".premier-plan");

const listeVignettes = Array.from(vignettes);

class Animateur {
  constructor(element) {
    this.el = element;
    this.posX = 0;
    this.animationId = null;
    this.mode = null;
  }

  deplacer() {
    this.el.style.transform = `translateX(${this.posX}px)`;
  }

  lerp(depart, arrivee, facteur = 0.1) {
    this.mode = "lerp";
    this.depart = depart;
    this.posX = depart;
    this.cible = arrivee;
    this.facteur = facteur;
    this.deplacer();
    return this;
  }

  friction(vitesse = 25, facteur = 0.92) {
    this.mode = "friction";
    this.vitesseInitiale = vitesse;
    this.vitesse = vitesse;
    this.facteur = facteur;
    return this;
  }

  boucler() {
    if (this.mode === "lerp") {
      this.posX += (this.cible - this.posX) * this.facteur;
      this.deplacer();
      if (Math.abs(this.cible - this.posX) > 0.1) {
        this.animationId = requestAnimationFrame(() => this.boucler());
      } else {
        this.posX = this.cible;
        this.deplacer();
        this.animationId = null;
      }
    } else if (this.mode === "friction") {
      this.posX += this.vitesse;
      this.vitesse *= this.facteur;
      this.deplacer();
      if (Math.abs(this.vitesse) > 0.1) {
        this.animationId = requestAnimationFrame(() => this.boucler());
      } else {
        this.animationId = null;
      }
    }
  }

  start() {
    this.stop();
    this.animationId = requestAnimationFrame(() => this.boucler());
    return this;
  }

  stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    return this;
  }
}

const animateurPhoto = new Animateur(photoPrincipale);

function afficherLook(vignette) {
  const ancienne = document.querySelector(".vignette.active");

  const sens =
    listeVignettes.indexOf(vignette) >= listeVignettes.indexOf(ancienne)
      ? 1
      : -1;

  ancienne.classList.remove("active");
  vignette.classList.add("active");

  photoPrincipale.src = vignette.src;
  photoPrincipale.alt = vignette.alt;

  legende.textContent = vignette.dataset.nom;

  photoPrincipale.animate(
    [
      { opacity: 0, offset: 0 },
      { opacity: 0.6, offset: 0.4 },
      { opacity: 1, offset: 1 },
    ],
    { duration: 500, easing: "ease-out" },
  );

  animateurPhoto.lerp(60 * sens, 0, 0.1).start();
}

vignettes.forEach((vignette) => {
  vignette.addEventListener("click", (event) => {
    afficherLook(event.currentTarget);
  });
});

flecheSuivante.addEventListener("click", () => {
  const actuel = document.querySelector(".vignette.active");

  const suivante =
    actuel.nextElementSibling || document.querySelector(".vignette");
  afficherLook(suivante);
});

flechePrecedente.addEventListener("click", () => {
  const actuel = document.querySelector(".vignette.active");

  const precedente =
    actuel.previousElementSibling ||
    document.querySelector(".vignette:last-child");
  afficherLook(precedente);
});

boutonDetails.addEventListener("click", () => {
  const estCache = panneauDetails.classList.toggle("hidden");
  boutonDetails.textContent = estCache
    ? "Voir les détails"
    : "Masquer les détails";
});

function afficherToast(message) {
  const ancien = document.querySelector(".toast");
  if (ancien) {
    ancien.remove();
  }

  const toast = document.createElement("aside");
  toast.className = "toast";
  toast.textContent = message;
  document.body.append(toast);

  const animation = toast.animate(
    [
      { opacity: 1, transform: "translateY(0)" },
      { opacity: 0, transform: "translateY(1rem)" },
    ],
    { duration: 400, delay: 2000, fill: "forwards" },
  );

  animation.finished.then(() => toast.remove());
}

boutonFavori.addEventListener("click", () => {
  const nom = document.querySelector(".vignette.active").dataset.nom;

  if (listeFavoris.querySelector(`[data-nom="${nom}"]`)) {
    afficherToast(nom + " est déjà dans tes favoris");
    return;
  }

  const favori = document.createElement("span");
  favori.className = "favori";
  favori.dataset.nom = nom;

  const texte = document.createElement("span");
  texte.textContent = nom;

  const boutonSupprimer = document.createElement("button");
  boutonSupprimer.type = "button";
  boutonSupprimer.className = "btn-supprimer";
  boutonSupprimer.textContent = "×";
  boutonSupprimer.setAttribute("aria-label", "Retirer " + nom);

  favori.append(texte, boutonSupprimer);
  listeFavoris.append(favori);

  const animateurFavori = new Animateur(favori);
  animateurFavori.posX = -79;
  animateurFavori.friction(8, 0.9).start();

  afficherToast(nom + " ajouté aux favoris");
});

listeFavoris.addEventListener("click", (event) => {
  const bouton = event.target.closest(".btn-supprimer");

  if (!bouton) {
    return;
  }

  bouton.closest(".favori").remove();
});

const angleMax = 10;

let targetRotX = 0;
let targetRotY = 0;
let currentRotX = 0;
let currentRotY = 0;

const facteurLissage = 0.1;
let tiltId = null;

cadrePhoto.addEventListener("pointermove", (event) => {
  const rect = cadrePhoto.getBoundingClientRect();

  const centreX = rect.left + rect.width / 2;
  const centreY = rect.top + rect.height / 2;

  const normX = Math.max(
    -1,
    Math.min(1, (event.clientX - centreX) / (rect.width / 2)),
  );
  const normY = Math.max(
    -1,
    Math.min(1, (event.clientY - centreY) / (rect.height / 2)),
  );

  targetRotX = -normY * angleMax;
  targetRotY = normX * angleMax;

  if (!tiltId) {
    updateTilt();
  }
});

cadrePhoto.addEventListener("pointerleave", () => {
  targetRotX = 0;
  targetRotY = 0;

  if (!tiltId) {
    updateTilt();
  }
});

function updateTilt() {
  currentRotX += (targetRotX - currentRotX) * facteurLissage;
  currentRotY += (targetRotY - currentRotY) * facteurLissage;

  const differenceX = Math.abs(targetRotX - currentRotX);
  const differenceY = Math.abs(targetRotY - currentRotY);

  if (differenceX > 0.01 || differenceY > 0.01) {
    cadrePhoto.style.transform = `rotateX(${currentRotX.toFixed(2)}deg) rotateY(${currentRotY.toFixed(2)}deg)`;
    tiltId = requestAnimationFrame(updateTilt);
  } else {
    currentRotX = targetRotX;
    currentRotY = targetRotY;
    cadrePhoto.style.transform = `rotateX(${currentRotX}deg) rotateY(${currentRotY}deg)`;
    tiltId = null;
  }
}

const observateurCarte = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.animate(
          [
            { opacity: 0, transform: "translateY(40px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          {
            duration: 600,
            easing: "ease-out",
            fill: "both",
          },
        );

        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 },
);

observateurCarte.observe(carteDefile);

const observateurBande = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
      } else {
        entry.target.classList.remove("is-visible");
      }
    });
  },
  { root: null, rootMargin: "0px 0px -40px 0px", threshold: 0.2 },
);

observateurBande.observe(sectionParallaxe);

function calculerRatioScroll() {
  const distanceMaximale =
    document.documentElement.scrollHeight - window.innerHeight;

  if (distanceMaximale <= 0) return 0;

  const ratio = window.scrollY / distanceMaximale;

  return Math.min(Math.max(ratio, 0), 1);
}

function calculerOffsetParallaxe(element) {
  const rect = element.getBoundingClientRect();
  const centreFenetre = window.innerHeight / 2;
  const centreElement = rect.top + rect.height / 2;

  return centreElement - centreFenetre;
}

let animationDemandee = false;

function mettreAJourScroll() {
  const ratio = calculerRatioScroll();
  const offset = calculerOffsetParallaxe(sectionParallaxe);

  barreLecture.style.transform = `scaleX(${ratio})`;
  fondParallaxe.style.transform = `translateY(${offset * 0.15}px)`;
  texteParallaxe.style.transform = `translateY(${offset * -0.05}px)`;

  animationDemandee = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (animationDemandee) return;

    animationDemandee = true;
    requestAnimationFrame(mettreAJourScroll);
  },
  { passive: true },
);

mettreAJourScroll();