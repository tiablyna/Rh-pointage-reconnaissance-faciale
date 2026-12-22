# À lancer une fois depuis pointagepython/ : python patch_app.py
from pathlib import Path

p = Path("app.py")
s = p.read_text(encoding="utf-8")

def remplacer(ancien, nouveau):
    global s
    assert s.count(ancien) == 1, f"Introuvable : {ancien}"
    s = s.replace(ancien, nouveau)

remplacer("load_dotenv()\n", '''load_dotenv()

import hmac
from chiffrement import dechiffrer_vecteur

CLE_BORNE = os.environ.get("CLE_BORNE", "")
''')
remplacer("def charger_embeddings_connus():", "def charger_embeddings_connus(test):")
remplacer('''col_employes.find({"encodages_faciaux": {"$exists": True, "$ne": []}}):''',
'''col_employes.find({
        "encodages_faciaux": {"$exists": True, "$ne": []},
        "est_test": True if test else {"$ne": True},
    }):''')
remplacer('''            vecteur = enc.get("encodage")
''', '''            try:
                vecteur = dechiffrer_vecteur(enc["encodage_chiffre"], emp["_id"])
            except Exception:
                continue  # absent, altéré ou chiffré avec une autre clé
''')
remplacer('''    try:
        embedding_capture''', '''    # Avec la clé de borne : vrais employés. Sans clé : comptes de démo uniquement.
    cle = request.headers.get("X-Cle-Borne")
    if cle is not None and not (CLE_BORNE and hmac.compare_digest(cle.encode(), CLE_BORNE.encode())):
        return jsonify({"message": "Clé de borne incorrecte."}), 401

    try:
        embedding_capture''')
remplacer("charger_embeddings_connus()\n    if not", "charger_embeddings_connus(test=cle is None)\n    if not")
p.write_text(s, encoding="utf-8")
print("app.py mis à jour")
