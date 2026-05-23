# Study Planner — Projet JavaScript

Application web de planification d'études développée en JavaScript vanilla.

---

##  Description

Study Planner est une application qui permet à un étudiant de :
- Gérer ses matières et son planning d'études
- Suivre sa progression heure par heure
- Utiliser un timer Pomodoro pour travailler efficacement
- Visualiser ses statistiques avec des graphiques
- Recevoir des citations motivantes depuis une API externe
- Consulter la météo de Tunis en temps réel

---

## Structure du projet

```
projet_simple/
├── index.html   → Structure de la page (HTML)
├── style.css    → Mise en forme (CSS)
└── script.js    → Toute la logique (JavaScript)
```

---

##  Concepts JavaScript utilisés

### 1.  Manipulation du DOM
Affichage dynamique des matières sans rechargement de la page.
```js
const li = document.createElement("li");
li.innerHTML = "...";
document.getElementById("subjectList").appendChild(li);
```

### 2.  Gestion des événements
Écoute des actions utilisateur avec addEventListener.
```js
document.getElementById("studyForm").addEventListener("submit", function(e) {
  e.preventDefault();
  ajouterMatiere();
});
```

### 3.  Structures de données JavaScript
Tableau d'objets pour stocker et manipuler les matières.
```js
let subjects = [];
subjects.push({ id: Date.now(), matiere: "Maths", heuresRequises: 20 });
subjects.filter(s => s.priorite === "High");
subjects.find(s => s.id === id);
subjects.sort((a, b) => new Date(a.dateExamen) - new Date(b.dateExamen));
subjects.reduce((somme, s) => somme + s.heuresEtudiees, 0);
```

### 4.  Organisation et modularité du code
Chaque fonction a un seul rôle précis.
```
ajouterMatiere()       → ajouter une matière
afficherMatieres()     → afficher la liste
supprimerMatiere(id)   → supprimer par id
filtrer(filtre, btn)   → filtrer la liste
afficherToast(msg)     → afficher une notification
togglePomodoro()       → démarrer/pauser le timer
```

### 5.  Validation et contrôle des données
Vérification de chaque champ avant d'ajouter une matière.
```js
if (!matiere)              { afficherToast("Champ requis", "error"); return; }
if (isNaN(heuresReq))      { afficherToast("Nombre invalide", "error"); return; }
if (heuresEtu > heuresReq) { afficherToast("Incohérent", "error"); return; }
if (!dateExamen)           { afficherToast("Date requise", "error"); return; }
```

### 6. Web Storage
Utilisation de localStorage et sessionStorage.
```js
// localStorage — données permanentes
localStorage.setItem("subjects", JSON.stringify(subjects));
localStorage.setItem("theme", "dark");
localStorage.setItem("pomSessions", pomSessions);

// sessionStorage — données temporaires
sessionStorage.setItem("filtre", filtre);
sessionStorage.setItem("citation", JSON.stringify(citation));
```

### 7 & 8.  fetch() + API REST + Données URL externes
Communication avec deux APIs externes.
```js
// API Citation — dummyjson.com
const reponse = await fetch("https://dummyjson.com/quotes/random");
const citation = await reponse.json();
document.getElementById("citationTexte").textContent = citation.quote;

// API Météo — open-meteo.com
const reponse = await fetch("https://api.open-meteo.com/v1/forecast?latitude=36.8065...");
const donnees = await reponse.json();
const temp = Math.round(donnees.current.temperature_2m);
```

### 9.  Gestion asynchrone — async/await + Promise
Deux syntaxes pour gérer l'asynchrone.
```js
// async/await
async function chargerCitation() {
  try {
    const reponse = await fetch("https://dummyjson.com/quotes/random");
    const citation = await reponse.json();
  } catch (erreur) {
    console.error("Erreur :", erreur);
  }
}

// Promise .then() .catch()
fetch("https://dummyjson.com/quotes/random")
  .then(reponse => reponse.json())
  .then(citation => { ... })
  .catch(erreur => { ... });
```

---

##  APIs utilisées

| API | URL | Utilisation |
|-----|-----|-------------|
| DummyJSON | `https://dummyjson.com/quotes/random` | Citations motivantes |
| Open-Meteo | `https://api.open-meteo.com/v1/forecast` | Météo de Tunis |

---

## Fonctionnalités

| Fonctionnalité | Description |
|----------------|-------------|
|  Ajouter une matière | Formulaire avec validation complète |
|  Modifier | Modal d'édition |
|  Supprimer | Suppression avec confirmation toast |
|  Filtrer | Par priorité ou urgence |
|  Rechercher | Recherche en temps réel |
|  Pomodoro | Timer 25 min avec compteur de sessions |
|  Statistiques | Graphiques Chart.js |
|  Thème | Clair / Sombre sauvegardé |
|  Export | Téléchargement CSV |

---

##  Lancer le projet

1. Télécharger les fichiers
2. Ouvrir `index.html` dans le navigateur
3. Aucune installation requise

---

##  Technologies utilisées

- **HTML5** — Structure
- **CSS3** — Mise en forme
- **JavaScript Vanilla** — Logique complète
- **Chart.js** — Graphiques
- **DummyJSON API** — Citations
- **Open-Meteo API** — Météo

---

##  Auteur

Projet réalisé dans le cadre du cours JavaScript.
