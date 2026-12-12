// src/pages/MonProfil.jsx
//
// « Mon profil » : renvoie l'employé connecté vers sa propre fiche
// (/employes/<son id>), que le backend et PrivateRoute l'autorisent à lire.
import { Navigate } from "react-router-dom";
import { getUtilisateur } from "../utils/auth";

export default function MonProfil() {
  const user = getUtilisateur();
  return <Navigate to={`/employes/${user.id}`} replace />;
}