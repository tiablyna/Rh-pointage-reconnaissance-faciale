// Borne de pointage (route /borne) : employés sans compte, protégée par une clé.
import { useEffect, useRef, useState } from "react";
import { serviceReconnaissance } from "../services/api";

export default function Borne() {
  const [cle, setCle] = useState(() => localStorage.getItem("cleBorne") || "");
  const [saisie, setSaisie] = useState("");
  const [message, setMessage] = useState(null); // { ok, texte }
  const [occupe, setOccupe] = useState(false);
  const video = useRef(null);

  useEffect(() => {
    if (!cle) return;
    let flux, ferme = false;
    navigator.mediaDevices
      .getUserMedia({ video: { width: 640, height: 480 } })
      .then((s) => {
        if (ferme) return s.getTracks().forEach((t) => t.stop());
        flux = s;
        video.current.srcObject = s;
      })
      .catch(() => setMessage({ ok: false, texte: "Autorisez l’accès à la caméra, puis rechargez la page." }));
    return () => { ferme = true; flux?.getTracks().forEach((t) => t.stop()); };
  }, [cle]);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(null), 5000);
    return () => clearTimeout(t);
  }, [message]);

  const enregistrerCle = (e) => {
    e.preventDefault();
    localStorage.setItem("cleBorne", saisie.trim());
    setCle(saisie.trim());
  };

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
    fd.append("photo", blob, "pointage.jpg");
    fd.append("type", type);
    try {
      const { data } = await serviceReconnaissance.reconnaitre(fd, cle);
      setMessage({ ok: data.pointe === true, texte: data.message });
    } catch (e) {
      if (e.response?.status === 401) {
        localStorage.removeItem("cleBorne");
        setCle("");
      }
      setMessage({ ok: false, texte: e.response?.data?.message || "Service indisponible. Réessayez." });
    } finally {
      setOccupe(false);
    }
  };

  const page = { maxWidth: 640, margin: "0 auto", padding: 24, textAlign: "center", color: "#1a2238" };
  const bouton = (fond) => ({ flex: 1, padding: 20, fontSize: 20, fontWeight: 700, color: "#fff",
    background: fond, border: 0, borderRadius: 10, cursor: "pointer", opacity: occupe ? 0.6 : 1 });

  return (
    <main style={page}>
      <h1>Pointage</h1>
      {!cle ? (
        <form onSubmit={enregistrerCle}>
          <p>Saisissez la clé de cette borne (à faire une seule fois).</p>
          <input type="password" aria-label="Clé de borne" required value={saisie}
            onChange={(e) => setSaisie(e.target.value)} style={{ padding: 12, marginRight: 8 }} />
          <button style={{ padding: 12 }}>Activer la borne</button>
        </form>
      ) : (
        <>
          <p>Placez votre visage face à la caméra.</p>
          <video ref={video} autoPlay playsInline muted
            style={{ width: "100%", borderRadius: 10, background: "#000", transform: "scaleX(-1)" }} />
          <div style={{ display: "flex", gap: 16, marginTop: 16 }}>
            <button disabled={occupe} onClick={() => pointer("entree")} style={bouton("#2b8a3e")}>Entrée</button>
            <button disabled={occupe} onClick={() => pointer("sortie")} style={bouton("#1a2238")}>Sortie</button>
          </div>
        </>
      )}
      <p role="status" style={{ fontSize: 22, color: message?.ok ? "#2b8a3e" : "#c92a2a" }}>
        {occupe ? "Analyse en cours…" : message?.texte}
      </p>
    </main>
  );
}
