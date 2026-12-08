
import {
  animate,
  stagger,
  inView,
  scroll,
} from "https://cdn.jsdelivr.net/npm/motion@latest/+esm";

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
const sectionParallaxe = document.querySelector(".section-parallaxe");
const iconeCoeur = boutonFavori.querySelector("svg path");

// =====================================
// GALERIE DE PHOTOS
// =====================================

const listeVignettes = Array.from(vignettes);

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
    { duration: 500, easing: "ease-out" }
  );

  animate(
    photoPrincipale,
    { x: [60 * sens, 0] },
    {
      type: "spring",
      stiffness: 200,
      damping: 20,
      mass: 1,
    }
  );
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

// =====================================
// PANNEAU DE DETAILS
// =====================================

boutonDetails.addEventListener("click", () => {
  const estCache = panneauDetails.classList.toggle("hidden");

  boutonDetails.textContent = estCache
    ? "Voir les détails"
    : "Masquer les détails";
});

// =====================================
// NOTIFICATIONS
// =====================================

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
    {
      duration: 400,
      delay: 2000,
      fill: "forwards",
    }
  );

  animation.finished.then(() => toast.remove());
}

// =====================================
// SYSTEME DE FAVORIS
// =====================================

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

  animate(
    favori,
    {
      opacity: [0, 1],
      scale: [0.6, 1],
    },
    {
      type: "spring",
      stiffness: 400,
      damping: 15,
    }
  );

  // Animation du coeur au clic
  animate(
    iconeCoeur,
    {
      fill: [
        "rgba(177, 31, 50, 0)",
        "#b11f32",
      ],
      scale: [1, 1.2, 1],
    },
    {
      type: "spring",
      stiffness: 400,
      damping: 12,
    }
  );

  afficherToast(nom + " ajouté aux favoris");
});

listeFavoris.addEventListener("click", (event) => {
  const bouton = event.target.closest(".btn-supprimer");

  if (!bouton) {
    return;
  }

  bouton.closest(".favori").remove();
});

// =====================================
// ANIMATION DU COEUR AU SURVOL
// =====================================

boutonFavori.addEventListener("pointerenter", () => {
  animate(
    iconeCoeur,
    {
      scale: 1.25,
      rotate: 15,
    },
    {
      type: "spring",
      stiffness: 400,
      damping: 10,
    }
  );
});

boutonFavori.addEventListener("pointerleave", () => {
  animate(
    iconeCoeur,
    {
      scale: 1,
      rotate: 0,
    },
    {
      type: "spring",
      stiffness: 400,
      damping: 10,
    }
  );
});

// =====================================
// EFFET 3D SUR LA PHOTO
// =====================================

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
    Math.min(1, (event.clientX - centreX) / (rect.width / 2))
  );

  const normY = Math.max(
    -1,
    Math.min(1, (event.clientY - centreY) / (rect.height / 2))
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
    cadrePhoto.style.transform =
      `rotateX(${currentRotX.toFixed(2)}deg) rotateY(${currentRotY.toFixed(2)}deg)`;

    tiltId = requestAnimationFrame(updateTilt);
  } else {
    currentRotX = targetRotX;
    currentRotY = targetRotY;

    cadrePhoto.style.transform =
      `rotateX(${currentRotX}deg) rotateY(${currentRotY}deg)`;

    tiltId = null;
  }
}

// =====================================
// ANIMATIONS D'ENTREE
// =====================================

animate(
  ".menu-lien",
  {
    opacity: [0, 1],
    y: [-10, 0],
  },
  {
    duration: 0.5,
    delay: stagger(0.1, {
      startDelay: 0.2,
      from: "first",
    }),
  }
);

const sequenceEntree = [
  [
    ".titre",
    { opacity: [0, 1], y: [-20, 0] },
    { duration: 0.6 },
  ],
  [
    ".sous-titre",
    { opacity: [0, 1] },
    { duration: 0.5, at: "-0.3" },
  ],
  [
    ".visionneuse",
    { opacity: [0, 1], scale: [0.95, 1] },
    { duration: 0.6, at: "-0.2" },
  ],
  [
    ".legende-look",
    { opacity: [0, 1] },
    { duration: 0.4, at: "<" },
  ],
];

const animationEntree = animate(sequenceEntree, {
  defaultTransition: {
    ease: "easeOut",
  },
});

animationEntree.finished.then(() => {
  afficherToast("Bienvenue au défilé");
});

// =====================================
// ANIMATION DES FAVORIS AU SCROLL
// =====================================

inView(".favoris", (element) => {
  animate(
    element,
    {
      opacity: [0, 1],
      y: [20, 0],
    },
    {
      duration: 0.6,
      ease: "easeOut",
    }
  );
});

// =====================================
// ANIMATION DU CADRE SVG ET PARALLAXE
// =====================================

inView(
  ".section-parallaxe",
  (element) => {
    animate(
      element,
      {
        opacity: [0, 1],
        y: [40, 0],
      },
      {
        type: "spring",
        stiffness: 300,
        damping: 15,
      }
    );

    animate([
      [
        "#cadre-path",
        {
          pathLength: [0, 1],
          pathSpacing: 1,
          stroke: "#ffffff",
        },
        {
          duration: 1,
        },
      ],
      [
        "#cadre-path",
        {
          fill: [
            "rgba(255, 255, 255, 0)",
            "rgba(255, 255, 255, 0.12)",
          ],
        },
        {
          duration: 0.5,
          at: "-0.2",
        },
      ],
    ]);

    return () => {
      animate(
        element,
        {
          opacity: 0,
          y: 40,
        },
        {
          duration: 0.2,
        }
      );
    };
  },
  {
    amount: 0.3,
  }
);

// =====================================
// ANIMATION DU TRAIT LUMINEUX
// =====================================

const animationLumiere = animate(
  "#lumiere-path",
  {
    pathLength: 0.3,
    pathSpacing: 0.7,
    pathOffset: [0, 1],
  },
  {
    duration: 4,
    repeat: Infinity,
    ease: "linear",
  }
);

sectionParallaxe.addEventListener("pointerenter", () => {
  animationLumiere.pause();
});

sectionParallaxe.addEventListener("pointerleave", () => {
  animationLumiere.speed = 1;
  animationLumiere.play();
});

// =====================================
// BARRE DE PROGRESSION DU SCROLL
// =====================================

scroll(
  animate(
    "#barre-lecture",
    {
      scaleX: [0, 1],
    },
    {
      ease: "linear",
    }
  )
);

// =====================================
// EFFET PARALLAXE AU DEFILEMENT
// =====================================

scroll(
  animate(
    ".arriere-plan",
    {
      y: [-40, 40],
    },
    {
      ease: "linear",
    }
  ),
  {
    target: sectionParallaxe,
    offset: ["start end", "end start"],
  }
);

scroll(
  animate(
    ".premier-plan",
    {
      y: [20, -20],
    },
    {
      ease: "linear",
    }
  ),
  {
    target: sectionParallaxe,
    offset: ["start end", "end start"],
  }
);

// =====================================
// NOUVELLE PARTIE : DESSIN DU LOGO GUCCI
// =====================================

const sectionLogo = document.querySelector(".section-logo");
const logoGucci = document.querySelector("#logo-gucci");

const cheminsLogo = logoGucci.querySelectorAll("path");

// On prépare les tracés du logo
cheminsLogo.forEach((chemin) => {
  chemin.style.fill = "transparent";
  chemin.style.stroke = "#111111";
  chemin.style.strokeWidth = "2";
  chemin.style.strokeLinecap = "round";
  chemin.style.strokeLinejoin = "round";
});

// On ignore le premier petit tracé isolé du fichier SVG
const cheminsVisibles = Array.from(cheminsLogo).slice(1);

// On déclenche l'animation lorsque le logo arrive à l'écran
inView(
  sectionLogo,
  () => {
    // Première étape : les contours se dessinent
    animate(
      cheminsVisibles,
      {
        pathLength: [0, 1],
      },
      {
        duration: 1.8,
        delay: stagger(0.35),
        ease: "easeInOut",
      }
    );

    // Deuxième étape : les lettres se remplissent en noir
    animate(
      cheminsVisibles,
      {
        fill: [
          "rgba(17, 17, 17, 0)",
          "rgba(17, 17, 17, 1)",
        ],
      },
      {
        duration: 0.8,
        delay: stagger(0.35, {
          startDelay: 1.5,
        }),
        ease: "easeOut",
      }
    );

    // Animation du titre
    animate(
      ".titre-logo",
      {
        opacity: [0, 1],
        y: [20, 0],
      },
      {
        duration: 0.8,
        ease: "easeOut",
      }
    );

    animate(
      ".legende-logo",
      {
        opacity: [0, 1],
      },
      {
        duration: 0.8,
        delay: 2,
      }
    );
  },
  {
    amount: 0.4,
    once: true,
  }
);
