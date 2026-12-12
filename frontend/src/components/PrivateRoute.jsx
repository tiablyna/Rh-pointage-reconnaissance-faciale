// src/components/PrivateRoute.jsx
//
// Protège une route côté frontend.
//   <PrivateRoute>                               → tout employé connecté
//   <PrivateRoute roles={["admin"]}>             → admin uniquement
//   <PrivateRoute roles={["admin"]} soiMeme="id"> → admin, ou l'employé dont l'id
//                                                   est celui de l'URL (/employes/:id)
//
// Non connecté → page de connexion. Connecté sans les droits → « Accès refusé ».
// Ce n'est qu'un confort d'affichage : le contrôle réel est fait par le
// backend (authMiddleware : verifyToken + autoriser).
import { Navigate, useParams } from "react-router-dom";
import AccesRefuse from "../pages/AccesRefuse";
import { estConnecte, getUtilisateur } from "../utils/auth";

export default function PrivateRoute({ children, roles, soiMeme }) {
  const params = useParams();

  if (!estConnecte()) {
    return <Navigate to="/login" replace />;
  }

  const user = getUtilisateur();
  const roleAutorise = !roles || roles.includes(user.role);
  const estSoiMeme = Boolean(soiMeme) && params[soiMeme] === user.id;

  return roleAutorise || estSoiMeme ? children : <AccesRefuse />;
}