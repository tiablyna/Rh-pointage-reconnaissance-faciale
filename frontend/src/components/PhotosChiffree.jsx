import { useEffect, useState } from "react";
import { serviceEmployes } from "../services/api";

// Affiche une photo chiffrée (.enc) via le backend ; les initiales si elle ne charge pas.
export default function PhotoChiffree({ employeId, index = 0, url, initiales, style, ...props }) {
  const [src, setSrc] = useState(null);
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    let local, annule = false;
    setErreur(false);
    if (!url?.endsWith(".enc")) {
      setSrc(url);
      return;
    }
    setSrc(null);
    serviceEmployes.obtenirPhoto(employeId, index)
      .then(({ data }) => { if (!annule) setSrc((local = URL.createObjectURL(data))); })
      .catch(() => { if (!annule) setErreur(true); });
    return () => { annule = true; if (local) URL.revokeObjectURL(local); };
  }, [employeId, index, url]);

  if (!src || erreur) {
    return (
      <span {...props} style={{
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        flexShrink: 0, background: "#8159e7", color: "#fff",
        fontWeight: 700, textTransform: "uppercase",
        ...style,
        ...(style?.color && { color: "#fff", background: style.color }),
      }}>
        {initiales}
      </span>
    );
  }

  return <img alt="" {...props} style={style} src={src} onError={() => setErreur(true)} />;
}