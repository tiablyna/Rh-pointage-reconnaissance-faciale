// src/App.js
import "./App.css";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";

import Login from "./components/Login";
import PrivateRoute from "./components/PrivateRoute";
import ListeEmployes from "./pages/Listeemployes";
import EmployeDetail from "./pages/Employedetail";
import CreerEmploye from "./pages/Creeremploye";
import ModifierEmploye from "./pages/ModifierEmploye";
import ImporterEmployes from "./pages/ImporterEmployes";
import PointageDemo from "./pages/PointageDemo";
import Dashboard from "./pages/Dashboard";
import Assiduite from "./pages/Assiduite";
import MonProfil from "./pages/MonProfil";
import Borne from "./pages/Borne";
import { estConnecte, getUtilisateur, accueilPourRole } from "./utils/auth";

const ADMIN = ["admin"];

// "/" renvoie chacun vers son espace : connexion si non connecté, tableau de
// bord pour l'admin, "Mon profil" pour les autres rôles.
function RedirectionAccueil() {
  const destination = estConnecte() ? accueilPourRole(getUtilisateur().role) : "/login";
  return <Navigate to={destination} replace />;
}

// v1.5 — droits d'accès par rôle :
//   admin  : toute l'administration (dashboard, employés, assiduité) ;
//   autres : leur propre fiche uniquement (/employes/<leur id>).
// Les modules RH à venir (pointage employé, congés, absences...) ouvriront
// leurs propres pages aux employés et aux chefs.
function App() {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          {/* Pages publiques */}
          <Route path="/login" element={<Login />} />
          <Route path="/demo-pointage" element={<PointageDemo />} />
          <Route path="/" element={<RedirectionAccueil />} />

          {/* Administration */}
          <Route path="/dashboard" element={<PrivateRoute roles={ADMIN}><Dashboard /></PrivateRoute>} />
          <Route path="/assiduite" element={<PrivateRoute roles={ADMIN}><Assiduite /></PrivateRoute>} />
          <Route path="/employes" element={<PrivateRoute roles={ADMIN}><ListeEmployes /></PrivateRoute>} />
          <Route path="/employes/creer" element={<PrivateRoute roles={ADMIN}><CreerEmploye /></PrivateRoute>} />
          <Route path="/employes/import" element={<PrivateRoute roles={ADMIN}><ImporterEmployes /></PrivateRoute>} />
          <Route path="/employes/:id/modifier" element={<PrivateRoute roles={ADMIN}><ModifierEmploye /></PrivateRoute>} />

          {/* Fiche employé : l'admin, ou l'employé concerné */}
          <Route path="/employes/:id" element={<PrivateRoute roles={ADMIN} soiMeme="id"><EmployeDetail /></PrivateRoute>} />

          {/* Espace employé */}
          <Route path="/mon-profil" element={<PrivateRoute><MonProfil /></PrivateRoute>} />

          <Route path="*" element={<div>Page non trouvée</div>} />
          <Route path="/borne" element={<Borne />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;