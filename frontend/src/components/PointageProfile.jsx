import { useEffect, useRef, useState } from "react";
import { FaCamera, FaSignInAlt, FaSignOutAlt, FaTimes } from "react-icons/fa";
import { servicePointage } from "../services/api";
import { useTheme } from "../context/ThemeContext";

const NUIT = "#1a2238";
const TONS = {
  ok: { background: "#ebfbee", color: "#2b8a3e" },
  alerte: { background: "#fff4e6", color: "#d9480f" },
  erreur: { background: "#fff5f5", color: "#c92a2a" },
};
const bouton = {
  display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 10,
  border: 0, borderRadius: 12, padding: "14px 24px", color: "#fff",
  fontWeight: 700, fontSize: "1rem", cursor: "pointer",
};

export default function PointageProfil({ employeId }) {
  const { couleur } = useTheme();
  const [ouvert, setOuvert] = useState(false);
  const [message, setMessage] = useState(null);
  const [occupe, setOccupe] = useState(false);
  const [maintenant, setMaintenant] = useState(new Date());
  const video = useRef(null);

  useEffect(() => {
    const t = setInterval(() => setMaintenant(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!ouvert) return;
    let flux, ferme = false;
    navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } })
      .then((s) => {
        if (ferme) return s.getTracks().forEach((t) => t.stop());
        flux = s;
        video.current.srcObject = s;
      })
      .catch(() => setMessage({ ton: "erreur", texte: "Autorisez l’accès à la caméra." }));
    const echap = (e) => e.key === "Escape" && setOuvert(false);
    window.addEventListener("keydown", echap);
    return () => {
      ferme = true;
      flux?.getTracks().forEach((t) => t.stop());
      window.removeEventListener("keydown", echap);
    };
  }, [ouvert]);

  const pointer = async (type) => {
    const v = video.current;
    if (!v?.videoWidth) return;
    setOccupe(true);
    setMessage(null);
    const canvas = document.createElement("canvas");
    canvas.width = v.videoWidth;
    canvas.height = v.videoHeight;
    canvas.getContext("2d").drawImage(v, 0, 0);
    const blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.9));
    const fd = new FormData();
    fd.append("type", type);
    fd.append("photo", blob, "pointage.jpg");
    try {
      const { data } = await servicePointage.pointerMoi(employeId, fd);
      const ton = data.pointe ? "ok" : data.reconnu ? "alerte" : "erreur";
      setMessage({ ton, texte: data.message });
    } catch (e) {
      setMessage({ ton: "erreur", texte: e.response?.data?.message || "Service indisponible." });
    } finally {
      setOccupe(false);
    }
  };

  return (
    <>
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap",
        gap: 16, padding: "20px 28px", marginBottom: 20, borderRadius: 16, color: "#fff",
        background: `linear-gradient(120deg, ${NUIT}, ${couleur})`,
      }}>
        <div>
          <div style={{ fontSize: "2.2rem", fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>
            {maintenant.toLocaleTimeString("fr-FR")}
          </div>
          <div style={{ opacity: 0.8 }}>
            {maintenant.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
          </div>
        </div>
        <button style={{ ...bouton, background: "#fff", color: NUIT }}
          onClick={() => { setMessage(null); setOuvert(true); }}>
          <FaCamera /> Pointer
        </button>
      </div>

      {ouvert && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 1000, display: "flex", padding: 16,
          overflowY: "auto", background: "rgba(26,34,56,.7)",
        }}>
          <div role="dialog" aria-modal="true" aria-label="Pointage"
            style={{ margin: "auto", width: "100%", maxWidth: 440, background: "#fff", borderRadius: 20, padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h3 style={{ margin: 0, color: NUIT }}>Placez votre visage dans le cadre</h3>
              <button aria-label="Fermer" onClick={() => setOuvert(false)}
                style={{ border: 0, background: "none", cursor: "pointer", color: "#888", fontSize: "1.2rem" }}>
                <FaTimes />
              </button>
            </div>

            <div style={{ position: "relative", overflow: "hidden", borderRadius: 14, background: NUIT, aspectRatio: "4 / 3" }}>
              <video ref={video} autoPlay playsInline muted
                style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scaleX(-1)" }} />
              <div style={{
                position: "absolute", top: "8%", bottom: "8%", left: "27%", right: "27%",
                borderRadius: "50%", border: `3px solid ${occupe ? couleur : "#fff"}`,
                boxShadow: "0 0 0 999px rgba(26,34,56,.45)",
              }} />
            </div>

            <p role="status" style={{
              minHeight: 44, margin: "12px 0", padding: 12, borderRadius: 10, textAlign: "center",
              fontWeight: 600, ...(message ? TONS[message.ton] : { color: "#888" }),
            }}>
              {occupe ? "Analyse en cours…" : message?.texte || "Choisissez entrée ou sortie."}
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, opacity: occupe ? 0.6 : 1 }}>
              <button disabled={occupe} onClick={() => pointer("entree")} style={{ ...bouton, background: "#2b8a3e" }}>
                <FaSignInAlt /> Entrée
              </button>
              <button disabled={occupe} onClick={() => pointer("sortie")} style={{ ...bouton, background: NUIT }}>
                <FaSignOutAlt /> Sortie
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}