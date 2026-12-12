// src/pages/AccesRefuse.jsx
import { useNavigate } from "react-router-dom";
import { FaLock } from "react-icons/fa";
import { getUtilisateur, accueilPourRole } from "../utils/auth";

export default function AccesRefuse() {
  const navigate = useNavigate();
  const user = getUtilisateur();

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f6f7fb",
        fontFamily: "Segoe UI, sans-serif",
      }}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 16,
          padding: "40px 48px",
          textAlign: "center",
          boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
          maxWidth: 420,
        }}
      >
        <div style={{ fontSize: 34, color: "var(--orange, #e96b2b)", marginBottom: 12 }}>
          <FaLock />
        </div>
        <h2 style={{ margin: "0 0 8px" }}>Accès refusé</h2>
        <p style={{ color: "#777", margin: "0 0 24px" }}>
          Votre rôle ne vous permet pas d'accéder à cette page.
        </p>
        <button
          onClick={() => navigate(accueilPourRole(user?.role), { replace: true })}
          style={{
            background: "var(--orange, #e96b2b)",
            color: "#fff",
            border: "none",
            borderRadius: 10,
            padding: "10px 22px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Retour à mon espace
        </button>
      </div>
    </div>
  );
}