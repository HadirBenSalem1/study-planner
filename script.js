// ============================================================
//  script.js — Study Planner
//  Toutes les fonctionnalités demandées par la prof
// ============================================================


// ============================================================
//  1. STRUCTURES DE DONNÉES
//  On charge les matières depuis localStorage (tableau d'objets)
// ============================================================

let subjects = JSON.parse(localStorage.getItem("subjects")) || [];
let editingId = null;
let currentFilter = "all";
let pomTimer = null;
let pomRunning = false;
let pomSeconds = 25 * 60;
let pomSessions = parseInt(localStorage.getItem("pomSessions")) || 0;
let chart = null;
let priorityChart = null;


// ============================================================
//  2. GESTION DES ÉVÉNEMENTS
//  On écoute les événements utilisateur avec addEventListener
// ============================================================

// Événement "submit" sur le formulaire
document.getElementById("studyForm").addEventListener("submit", function(e) {
  e.preventDefault(); // Empêche le rechargement de la page
  ajouterMatiere();
});

// Fermer le modal en cliquant en dehors
document.getElementById("editModal").addEventListener("click", function(e) {
  if (e.target === this) fermerModal();
});

// Touche Échap pour fermer le modal
document.addEventListener("keydown", function(e) {
  if (e.key === "Escape") fermerModal();
});

// Événement "input" sur la barre de recherche
document.getElementById("searchInput").addEventListener("input", function() {
  afficherMatieres();
});


// ============================================================
//  3. INITIALISATION AU CHARGEMENT DE LA PAGE
// ============================================================

// Afficher la date du jour (manipulation du DOM)
document.getElementById("dateDisplay").textContent =
  new Date().toLocaleDateString("fr-FR", {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  });

// Restaurer le thème depuis localStorage
const themeSauvegarde = localStorage.getItem("theme") || "light";
document.documentElement.setAttribute("data-theme", themeSauvegarde);
document.getElementById("themeIcon").textContent = themeSauvegarde === "dark" ? "☀️" : "🌙";

// Afficher les matières au démarrage
afficherMatieres();
updatePomDisplay();
remplirSelectPomodoro();
document.getElementById("pomCount").textContent = pomSessions;

// Charger les données depuis l'API (fetch + async/await)
chargerCitation();
chargerMeteo();


// ============================================================
//  4. WEB STORAGE — localStorage + sessionStorage
// ============================================================

// Sauvegarder les matières dans localStorage (persistant entre sessions)
function sauvegarder() {
  localStorage.setItem("subjects", JSON.stringify(subjects));
}

// Sauvegarder le filtre actif dans sessionStorage (perdu à la fermeture)
function sauvegarderFiltre(filtre) {
  sessionStorage.setItem("filtre", filtre);
}

// Lire le filtre depuis sessionStorage
function lireFiltre() {
  return sessionStorage.getItem("filtre") || "all";
}


// ============================================================
//  5. COMMUNICATION AVEC API REST — fetch() + async/await
//  Récupération de données depuis des URL externes
// ============================================================

// Liste de citations de secours (utilisées si l'API est indisponible)
const citationsSecours = [
  { content: "Le succès, c'est tomber sept fois et se relever huit.", author: "Proverbe japonais" },
  { content: "L'éducation est l'arme la plus puissante pour changer le monde.", author: "Nelson Mandela" },
  { content: "Investir dans la connaissance paie le meilleur intérêt.", author: "Benjamin Franklin" },
  { content: "La connaissance s'acquiert par l'expérience, tout le reste n'est qu'information.", author: "Albert Einstein" },
  { content: "Chaque expert a été un jour un débutant.", author: "Helen Hayes" }
];

// Charger une citation motivante depuis l'API dummyjson (fonctionne sans serveur)
async function chargerCitation() {
  try {
    // fetch() envoie une requête HTTP GET à une URL externe
    const reponse = await fetch("https://dummyjson.com/quotes/random");

    // Vérifier que la requête a réussi
    if (!reponse.ok) {
      throw new Error("Erreur réseau : " + reponse.status);
    }

    // Convertir la réponse JSON en objet JavaScript
    const citation = await reponse.json();

    // Mettre à jour le DOM avec la citation reçue
    document.getElementById("citationTexte").textContent = '"' + citation.quote + '"';
    document.getElementById("citationAuteur").textContent = "— " + citation.author;

    // Mettre en cache dans sessionStorage (pas besoin de re-fetch dans la même session)
    sessionStorage.setItem("citation", JSON.stringify(citation));

  } catch (erreur) {
    // Gérer l'erreur si l'API est indisponible : afficher une citation locale
    console.error("API citation indisponible :", erreur);
    const aleatoire = citationsSecours[Math.floor(Math.random() * citationsSecours.length)];
    document.getElementById("citationTexte").textContent = '"' + aleatoire.content + '"';
    document.getElementById("citationAuteur").textContent = "— " + aleatoire.author;
  }
}

// Charger la météo depuis Open-Meteo (API gratuite, sans clé, fonctionne partout)
async function chargerMeteo() {
  try {
    // Coordonnées de Tunis
    const url = "https://api.open-meteo.com/v1/forecast?latitude=36.8065&longitude=10.1815&current=temperature_2m,weathercode&timezone=Africa%2FTunis";

    const reponse = await fetch(url);
    if (!reponse.ok) throw new Error("Erreur météo");

    const donnees = await reponse.json();
    const temp = Math.round(donnees.current.temperature_2m);
    const code = donnees.current.weathercode;

    // Convertir le code météo en texte lisible
    let emoji = "🌡️";
    if (code === 0) emoji = "☀️";
    else if (code <= 3) emoji = "⛅";
    else if (code <= 67) emoji = "🌧️";
    else if (code <= 77) emoji = "🌨️";
    else emoji = "⛈️";

    document.getElementById("meteoInfo").textContent = emoji + " Tunis : " + temp + "°C";

  } catch (erreur) {
    console.error("API météo indisponible :", erreur);
    document.getElementById("meteoInfo").textContent = "🌡️ Météo indisponible";
  }
}

// Bouton pour obtenir une nouvelle citation (syntaxe Promise .then/.catch)
function nouvelleCitation() {
  document.getElementById("citationTexte").textContent = "Chargement...";
  document.getElementById("citationAuteur").textContent = "";

  // Utilisation d'une Promise avec .then() et .catch() (alternative à async/await)
  fetch("https://dummyjson.com/quotes/random")
    .then(function(reponse) {
      return reponse.json(); // Retourne une Promise avec les données JSON
    })
    .then(function(citation) {
      document.getElementById("citationTexte").textContent = '"' + citation.quote + '"';
      document.getElementById("citationAuteur").textContent = "— " + citation.author;
      sessionStorage.setItem("citation", JSON.stringify(citation));
    })
    .catch(function(erreur) {
      // En cas d'erreur, afficher une citation locale
      const aleatoire = citationsSecours[Math.floor(Math.random() * citationsSecours.length)];
      document.getElementById("citationTexte").textContent = '"' + aleatoire.content + '"';
      document.getElementById("citationAuteur").textContent = "— " + aleatoire.author;
    });
}


// ============================================================
//  6. MANIPULATION DU DOM — Afficher les matières
// ============================================================

function afficherMatieres() {
  const recherche = document.getElementById("searchInput").value.toLowerCase();
  const tri = document.getElementById("sortSelect").value;

  // Filtrer le tableau selon le filtre actif et la recherche
  let liste = subjects.filter(function(s) {
    const correspondRecherche = s.matiere.toLowerCase().includes(recherche);
    if (currentFilter === "all") return correspondRecherche;
    if (currentFilter === "urgent") {
      const jours = joursRestants(s.dateExamen);
      return correspondRecherche && jours >= 0 && jours <= 7;
    }
    return correspondRecherche && s.priorite === currentFilter;
  });

  // Trier le tableau
  liste.sort(function(a, b) {
    if (tri === "date")     return new Date(a.dateExamen) - new Date(b.dateExamen);
    if (tri === "nom")      return a.matiere.localeCompare(b.matiere);
    if (tri === "priorite") {
      const ordre = { High: 0, Medium: 1, Low: 2 };
      return ordre[a.priorite] - ordre[b.priorite];
    }
    if (tri === "progress") return (b.heuresEtudiees / b.heuresRequises) - (a.heuresEtudiees / a.heuresRequises);
    return 0;
  });

  // Cibler l'élément <ul> dans le DOM
  const liste_dom = document.getElementById("subjectList");
  liste_dom.innerHTML = ""; // Vider la liste

  // Si aucune matière, afficher un message vide
  if (liste.length === 0) {
    liste_dom.innerHTML = '<li style="text-align:center;padding:40px;color:#888;">📭 Aucune matière trouvée.</li>';
    updateHeaderStats();
    return;
  }

  // Créer un élément <li> pour chaque matière
  liste.forEach(function(s) {
    const jours = joursRestants(s.dateExamen);
    const restant = Math.max(s.heuresRequises - s.heuresEtudiees, 0);
    const progression = Math.min((s.heuresEtudiees / s.heuresRequises) * 100, 100);

    // Choisir la couleur de la barre de progression
    let couleur = "green";
    if (progression < 50) couleur = "red";
    else if (progression < 80) couleur = "yellow";

    // Badge pour les jours restants
    let badgeJours = "";
    if (jours < 0)            badgeJours = '<span class="badge badge-done">✅ Passé</span>';
    else if (jours <= 7)      badgeJours = '<span class="badge badge-urgent">⚠️ ' + jours + 'j</span>';
    else                      badgeJours = '<span class="badge badge-days">📅 ' + jours + 'j</span>';

    // Créer l'élément avec createElement (manipulation du DOM)
    const li = document.createElement("li");
    li.className = "subject-item";
    li.innerHTML =
      '<div class="subject-header">' +
        '<div class="subject-name">' + s.matiere + '</div>' +
        '<div class="subject-badges">' +
          '<span class="badge badge-' + s.priorite.toLowerCase() + '">' + s.priorite + '</span>' +
          badgeJours +
        '</div>' +
      '</div>' +
      '<div class="subject-info">' +
        '<span>📖 ' + s.heuresRequises + 'h requises</span>' +
        '<span>✅ ' + s.heuresEtudiees + 'h étudiées</span>' +
        '<span>⏳ ' + restant + 'h restantes</span>' +
        '<span>📆 ' + formaterDate(s.dateExamen) + '</span>' +
      '</div>' +
      '<div class="progress-wrap">' +
        '<div class="progress-label"><span>Progression</span><span>' + Math.round(progression) + '%</span></div>' +
        '<div class="progress-track"><div class="progress-fill ' + couleur + '" style="width:' + progression + '%"></div></div>' +
      '</div>' +
      '<div class="subject-actions">' +
        '<button class="btn-action btn-edit" onclick="ouvrirModal(' + s.id + ')">✏️ Modifier</button>' +
        '<button class="btn-action btn-delete" onclick="supprimerMatiere(' + s.id + ')">🗑️ Supprimer</button>' +
      '</div>';

    liste_dom.appendChild(li); // Insérer dans le DOM
  });

  updateHeaderStats();
}


// ============================================================
//  7. VALIDATION ET CONTRÔLE DES DONNÉES
// ============================================================

function ajouterMatiere() {
  // Récupérer les valeurs du formulaire
  const matiere       = document.getElementById("subject").value.trim();
  const heuresReq     = parseInt(document.getElementById("hoursRequired").value);
  const heuresEtu     = parseInt(document.getElementById("hoursStudied").value);
  const dateExamen    = document.getElementById("examDate").value;
  const priorite      = document.getElementById("priority").value;

  // Validation des données
  if (!matiere) {
    afficherToast("⚠️ Le nom de la matière est requis.", "error");
    return;
  }
  if (isNaN(heuresReq) || heuresReq < 1) {
    afficherToast("⚠️ Les heures requises doivent être ≥ 1.", "error");
    return;
  }
  if (isNaN(heuresEtu) || heuresEtu < 0) {
    afficherToast("⚠️ Les heures étudiées ne peuvent pas être négatives.", "error");
    return;
  }
  if (heuresEtu > heuresReq) {
    afficherToast("⚠️ Les heures étudiées dépassent les heures requises.", "error");
    return;
  }
  if (!dateExamen) {
    afficherToast("⚠️ La date d'examen est requise.", "error");
    return;
  }

  // Créer l'objet matière et l'ajouter au tableau
  const nouvelleMatiere = {
    id: Date.now(),           // Identifiant unique basé sur le timestamp
    matiere: matiere,
    heuresRequises: heuresReq,
    heuresEtudiees: heuresEtu,
    dateExamen: dateExamen,
    priorite: priorite
  };

  subjects.push(nouvelleMatiere);  // Ajouter au tableau
  sauvegarder();                   // Sauvegarder dans localStorage
  document.getElementById("studyForm").reset();
  afficherMatieres();
  remplirSelectPomodoro();
  afficherToast('✅ "' + matiere + '" ajouté !', "success");
}


// ============================================================
//  8. MODAL D'ÉDITION — Manipulation du DOM
// ============================================================

function ouvrirModal(id) {
  const s = subjects.find(function(x) { return x.id === id; });
  if (!s) return;

  editingId = id;

  // Remplir les champs du modal avec les données de la matière
  document.getElementById("editSubject").value  = s.matiere;
  document.getElementById("editRequired").value = s.heuresRequises;
  document.getElementById("editStudied").value  = s.heuresEtudiees;
  document.getElementById("editDate").value     = s.dateExamen;
  document.getElementById("editPriority").value = s.priorite;

  // Afficher le modal (manipulation classList)
  document.getElementById("editModal").classList.remove("hidden");
}

function fermerModal() {
  document.getElementById("editModal").classList.add("hidden");
  editingId = null;
}

function sauvegarderModification() {
  if (!editingId) return;

  const heuresReq = parseInt(document.getElementById("editRequired").value);
  const heuresEtu = parseInt(document.getElementById("editStudied").value);

  // Validation
  if (heuresEtu > heuresReq) {
    afficherToast("⚠️ Les heures étudiées dépassent les heures requises.", "error");
    return;
  }

  // Trouver et mettre à jour la matière dans le tableau
  const s = subjects.find(function(x) { return x.id === editingId; });
  s.matiere        = document.getElementById("editSubject").value.trim() || s.matiere;
  s.heuresRequises = heuresReq;
  s.heuresEtudiees = heuresEtu;
  s.dateExamen     = document.getElementById("editDate").value;
  s.priorite       = document.getElementById("editPriority").value;

  fermerModal();
  sauvegarder();
  afficherMatieres();
  remplirSelectPomodoro();
  afficherToast('✅ "' + s.matiere + '" mis à jour !', "success");
}

function supprimerMatiere(id) {
  const s = subjects.find(function(x) { return x.id === id; });
  subjects = subjects.filter(function(x) { return x.id !== id; }); // Filtrer le tableau
  sauvegarder();
  afficherMatieres();
  remplirSelectPomodoro();
  afficherToast('🗑️ "' + s.matiere + '" supprimé.', "info");
}


// ============================================================
//  9. FILTRES ET TRI
// ============================================================

function filtrer(filtre, btn) {
  currentFilter = filtre;
  sauvegarderFiltre(filtre); // Sauvegarder dans sessionStorage

  // Mettre à jour les boutons actifs (manipulation classList)
  document.querySelectorAll(".filter-btn").forEach(function(b) {
    b.classList.remove("active");
  });
  btn.classList.add("active");

  afficherMatieres();
}

function trier() {
  afficherMatieres();
}


// ============================================================
//  10. STATISTIQUES EN-TÊTE
// ============================================================

function updateHeaderStats() {
  const total    = subjects.length;
  const etudiees = subjects.reduce(function(s, x) { return s + x.heuresEtudiees; }, 0);
  const requises = subjects.reduce(function(s, x) { return s + x.heuresRequises; }, 0);
  const pct      = requises ? Math.round((etudiees / requises) * 100) : 0;
  const urgents  = subjects.filter(function(s) {
    const j = joursRestants(s.dateExamen);
    return j >= 0 && j <= 7;
  }).length;

  document.getElementById("hstat1").textContent = "📚 " + total + " matière" + (total !== 1 ? "s" : "");
  document.getElementById("hstat2").textContent = "⏱ " + etudiees + "h / " + requises + "h";
  document.getElementById("hstat3").textContent = urgents > 0
    ? "⚠️ " + urgents + " urgent" + (urgents > 1 ? "s" : "")
    : "🎯 " + pct + "% complété";
}


// ============================================================
//  11. ONGLETS — Gestion des tabs
// ============================================================

function switchTab(tab, btn) {
  document.querySelectorAll(".tab-content").forEach(function(t) { t.classList.remove("active"); });
  document.querySelectorAll(".nav-item").forEach(function(b) { b.classList.remove("active"); });
  document.getElementById("tab-" + tab).classList.add("active");
  btn.classList.add("active");

  if (tab === "stats") {
    afficherGraphiques();
    afficherStatBoxes();
  }
}


// ============================================================
//  12. GRAPHIQUES — Chart.js
// ============================================================

function afficherGraphiques() {
  // --- Graphique en barres : progression par matière ---
  if (chart) chart.destroy(); // Détruire l'ancien graphique avant d'en créer un nouveau

  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const couleurTexte = isDark ? "#8b95b0" : "#6b7280";
  const couleurGrille = isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)";

  chart = new Chart(document.getElementById("progressChart"), {
    type: "bar",
    data: {
      labels: subjects.map(function(s) { return s.matiere; }),
      datasets: [
        {
          label: "Heures étudiées",
          data: subjects.map(function(s) { return s.heuresEtudiees; }),
          backgroundColor: "rgba(67,233,123,0.75)",
          borderRadius: 8
        },
        {
          label: "Heures restantes",
          data: subjects.map(function(s) { return Math.max(s.heuresRequises - s.heuresEtudiees, 0); }),
          backgroundColor: "rgba(255,107,107,0.65)",
          borderRadius: 8
        }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend: { labels: { color: couleurTexte } } },
      scales: {
        x: { grid: { color: couleurGrille }, ticks: { color: couleurTexte } },
        y: { beginAtZero: true, grid: { color: couleurGrille }, ticks: { color: couleurTexte } }
      }
    }
  });

  // --- Graphique en donut : répartition des priorités ---
  if (priorityChart) priorityChart.destroy();

  priorityChart = new Chart(document.getElementById("priorityChart"), {
    type: "doughnut",
    data: {
      labels: ["Haute", "Moyenne", "Basse"],
      datasets: [{
        data: [
          subjects.filter(function(s) { return s.priorite === "High"; }).length,
          subjects.filter(function(s) { return s.priorite === "Medium"; }).length,
          subjects.filter(function(s) { return s.priorite === "Low"; }).length
        ],
        backgroundColor: ["rgba(255,107,107,0.8)", "rgba(255,169,77,0.8)", "rgba(67,233,123,0.8)"],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      cutout: "65%",
      plugins: { legend: { position: "bottom", labels: { color: couleurTexte } } }
    }
  });
}

function afficherStatBoxes() {
  const total    = subjects.length;
  const etudiees = subjects.reduce(function(s, x) { return s + x.heuresEtudiees; }, 0);
  const requises = subjects.reduce(function(s, x) { return s + x.heuresRequises; }, 0);
  const restant  = Math.max(requises - etudiees, 0);
  const urgents  = subjects.filter(function(s) {
    const j = joursRestants(s.dateExamen);
    return j >= 0 && j <= 7;
  }).length;

  document.getElementById("statTotal").innerHTML  = '<div class="stat-num">' + total    + '</div><div class="stat-label">Matières</div>';
  document.getElementById("statDone").innerHTML   = '<div class="stat-num">' + etudiees + '</div><div class="stat-label">Heures étudiées</div>';
  document.getElementById("statLeft").innerHTML   = '<div class="stat-num">' + restant  + '</div><div class="stat-label">Heures restantes</div>';
  document.getElementById("statUrgent").innerHTML = '<div class="stat-num">' + urgents  + '</div><div class="stat-label">Examens urgents</div>';
}


// ============================================================
//  13. POMODORO TIMER
// ============================================================

function togglePomodoro() {
  if (pomRunning) {
    // Mettre en pause
    clearInterval(pomTimer);
    pomRunning = false;
    document.getElementById("pomStartBtn").textContent = "▶ Reprendre";
  } else {
    // Démarrer
    pomRunning = true;
    document.getElementById("pomStartBtn").textContent = "⏸ Pause";

    pomTimer = setInterval(function() {
      pomSeconds--;
      updatePomDisplay();

      if (pomSeconds <= 0) {
        clearInterval(pomTimer);
        pomRunning = false;
        document.getElementById("pomStartBtn").textContent = "▶ Démarrer";

        // Session terminée : incrémenter le compteur
        pomSessions++;
        localStorage.setItem("pomSessions", pomSessions); // Sauvegarder dans localStorage
        document.getElementById("pomCount").textContent = pomSessions;

        // Ajouter 0.5h à la matière sélectionnée
        const idChoisi = parseInt(document.getElementById("pomSubject").value);
        if (idChoisi) {
          const s = subjects.find(function(x) { return x.id === idChoisi; });
          if (s) {
            s.heuresEtudiees = Math.min(s.heuresEtudiees + 0.5, s.heuresRequises);
            sauvegarder();
            afficherMatieres();
            afficherToast('✅ +0.5h ajouté à "' + s.matiere + '"', "success");
          }
        }

        afficherToast("🎉 Session Pomodoro terminée !", "success");
        resetPomodoro();
      }
    }, 1000); // setInterval toutes les 1 seconde
  }
}

function resetPomodoro() {
  clearInterval(pomTimer);
  pomRunning = false;
  pomSeconds = 25 * 60;
  document.getElementById("pomStartBtn").textContent = "▶ Démarrer";
  updatePomDisplay();
}

function updatePomDisplay() {
  const minutes = Math.floor(pomSeconds / 60).toString().padStart(2, "0");
  const secondes = (pomSeconds % 60).toString().padStart(2, "0");
  document.getElementById("pomDisplay").textContent = minutes + ":" + secondes;

  // Mettre à jour l'anneau SVG
  const circonference = 2 * Math.PI * 88;
  const progres = pomSeconds / (25 * 60);
  document.getElementById("pomCircle").style.strokeDashoffset = circonference * (1 - progres);
}

function remplirSelectPomodoro() {
  const sel = document.getElementById("pomSubject");
  const valeurActuelle = sel.value;
  sel.innerHTML = '<option value="">— Choisir —</option>';
  subjects.forEach(function(s) {
    const opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = s.matiere;
    if (s.id == valeurActuelle) opt.selected = true;
    sel.appendChild(opt);
  });
}


// ============================================================
//  14. THÈME CLAIR / SOMBRE — localStorage
// ============================================================

function toggleTheme() {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const nouveauTheme = isDark ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", nouveauTheme);
  document.getElementById("themeIcon").textContent = isDark ? "🌙" : "☀️";
  localStorage.setItem("theme", nouveauTheme); // Sauvegarder dans localStorage
}


// ============================================================
//  15. EXPORT CSV
// ============================================================

function exportCSV() {
  if (subjects.length === 0) {
    afficherToast("Aucune donnée à exporter.", "error");
    return;
  }

  const entetes = ["Matiere", "Heures requises", "Heures etudiees", "Date examen", "Priorite"];
  const lignes = subjects.map(function(s) {
    return [s.matiere, s.heuresRequises, s.heuresEtudiees, s.dateExamen, s.priorite];
  });

  const csv = [entetes, ...lignes].map(function(r) { return r.join(","); }).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "planning_etudes.csv";
  a.click();
  URL.revokeObjectURL(url);
  afficherToast("📥 Export CSV réussi !", "success");
}


// ============================================================
//  16. TOAST NOTIFICATIONS
// ============================================================

function afficherToast(message, type) {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = "toast " + type;
  toast.textContent = message;
  container.appendChild(toast);

  // Supprimer le toast après 3 secondes (setTimeout)
  setTimeout(function() {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(20px)";
    toast.style.transition = "0.3s ease";
    setTimeout(function() { toast.remove(); }, 300);
  }, 3000);
}


// ============================================================
//  FONCTIONS UTILITAIRES
// ============================================================

function joursRestants(dateStr) {
  const aujourd = new Date(); aujourd.setHours(0, 0, 0, 0);
  const examen  = new Date(dateStr); examen.setHours(0, 0, 0, 0);
  return Math.ceil((examen - aujourd) / (1000 * 60 * 60 * 24));
}

function formaterDate(dateStr) {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("fr-FR", {
    day: "2-digit", month: "short", year: "numeric"
  });
}
