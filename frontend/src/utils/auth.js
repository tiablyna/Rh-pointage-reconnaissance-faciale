// src/utils/auth.js
//
// v1.5 — Aides pour lire l'utilisateur connecté (enregistré dans le
// localStorage à la connexion). Ces fonctions servent à adapter l'interface ;
// la vraie protection des données est faite côté backend (authMiddleware).

export function getUtilisateur() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
}

export function estConnecte() {
  return Boolean(localStorage.getItem("token")) && Boolean(getUtilisateur());
}

export function estAdmin() {
  return getUtilisateur()?.role === "admin";
}

// Page d'accueil de chaque rôle après la connexion.
export function accueilPourRole(role) {
  return role === "admin" ? "/dashboard" : "/mon-profil";
}