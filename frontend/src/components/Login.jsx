// src/components/Login.jsx
import "./login.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { FiMail, FiLock, FiAlertCircle } from "react-icons/fi";
import { appearanceService, serviceAuth } from "../services/api";
import { accueilPourRole } from "../utils/auth";

const LOGO_PAR_DEFAUT = `${process.env.PUBLIC_URL}/logo.png`;

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [chargement, setChargement] = useState(false);
  const [appearance, setAppearance] = useState({ background: null, logo: null });
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Argus";
    const loadAppearance = async () => {
      try {
        const response = await appearanceService.getSettings();
        setAppearance({
          background: response.data.loginBackground
            ? `${process.env.REACT_APP_API_URL}${response.data.loginBackground}`
            : null,
          logo: response.data.loginLogo
            ? `${process.env.REACT_APP_API_URL}${response.data.loginLogo}`
            : null,
        });
      } catch (error) {
        // Valeurs par défaut (logo.png + dégradé du CSS)
      }
    };
    loadAppearance();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setChargement(true);
    try {
      const response = await serviceAuth.login(email, password);
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      navigate(accueilPourRole(response.data.user.role));
    } catch (err) {
      console.error("Erreur login:", err);
      const status = err.response?.status;
      if (status === 401) {
        setError("Email ou mot de passe incorrect. Veuillez réessayer.");
      } else if (status === 500) {
        setError("Erreur serveur. Veuillez réessayer plus tard.");
      } else if (!err.response) {
        setError("Impossible de contacter le serveur. Vérifiez votre connexion.");
      } else {
        setError(err.response?.data?.message || "Erreur de connexion.");
      }
    } finally {
      setChargement(false);
    }
  };

  const logo = appearance.logo || LOGO_PAR_DEFAUT;

  return (
    <div className="lg-page">
      {/* ── Panneau gauche : marque ── */}
      <div className="lg-brand-shadow-wrap">
        <aside
          className="lg-brand"
          style={appearance.background ? { backgroundImage: `linear-gradient(rgba(26,34,56,.82), rgba(26,34,56,.82)), url(${appearance.background})` } : undefined}
        >
          <div className="lg-brand-content">
            <img src={logo} alt="Argus" className="lg-brand-logo" />
            <h1>Argus</h1>
            <p>Gestion des ressources humaines, pointage et suivi des présences.</p>
          </div>
          <span className="lg-brand-foot">© {new Date().getFullYear()} Argus</span>
        </aside>
      </div>
      {/* ── Panneau droit : formulaire ── */}
      <main className="lg-form-zone">
        <form className="lg-card" onSubmit={handleSubmit} noValidate>
          <img src={logo} alt="Argus" className="lg-mobile-logo" />

          <h2>Connexion</h2>
          <p className="lg-subtitle">Veuillez entrer vos coordonnées</p>

          {error && (
            <p role="alert" className="lg-error">
              <FiAlertCircle /> {error}
            </p>
          )}

          <label htmlFor="login-email">Email</label>
          <div className="lg-input">
            <FiMail className="lg-input-icon" />
            <input
              id="login-email"
              name="email"
              type="email"
              placeholder="prenom.nom@exemple.com"
              value={email}
              required
              autoComplete="email"
              onChange={(e) => { setEmail(e.target.value); setError(""); }}
            />
          </div>

          <label htmlFor="login-password">Mot de passe</label>
          <div className="lg-input">
            <FiLock className="lg-input-icon" />
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              required
              autoComplete="current-password"
              onChange={(e) => { setPassword(e.target.value); setError(""); }}
            />
            <button
              type="button"
              className="lg-eye"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

          <button type="submit" className="lg-submit" disabled={chargement}>
            {chargement ? "Connexion..." : "Se connecter"}
          </button>
          <p className="lg-demo">
            Employé ? <a href="/borne">Pointer maintenant</a>
          </p>
          <p className="lg-demo">
            Pas de compte ? <a href="/demo-pointage">Essayer la démo de pointage par webcam</a>
          </p>
        </form>
      </main>
    </div>
  );
}

export default Login;