# RH & Pointage par reconnaissance faciale

Système de gestion du personnel avec pointage automatique par reconnaissance faciale.
Projet développé par Lyna Tiab (Master Génie Logiciel) — reconstruit ici en versions
successives pour un portfolio public. Voir [CHANGELOG.md](./CHANGELOG.md) pour le détail
des versions et la roadmap.

**→ [Essayer la démo en direct](https://rh-pointage-reconnaissance-faciale-flame.vercel.app/demo-pointage) : inscris-toi avec ta webcam et teste le pointage par reconnaissance faciale, sans créer de compte.**
Le premier chargement peut prendre jusqu'à une minute : l'hébergement gratuit met les services en veille après une période d'inactivité.

## Stack technique
- **Frontend** : React, React Router
- **Backend** : Node.js, Express, MongoDB (Mongoose), JWT
- **Reconnaissance faciale** : Python, Flask, DeepFace (ArcFace via ONNX Runtime, détection de visage OpenCV), comparaison par distance cosinus
- **Stockage des photos** : Cloudinary (fichiers chiggrésen AES-256-GCM )

## Structure du dépôt
```
backend/         → API Express + MongoDB + authentification JWT et droits par rôle
frontend/        → Application React (administration, espace employé, démo publique webcam)
pointagepython/  → Service Flask de reconnaissance faciale
```

## Rôles et droits d'accès
Les droits sont appliqués côté serveur (le frontend ne fait qu'adapter l'affichage).

| Rôle | Accès |
|---|---|
| `admin` | Administration complète : dashboard, employés, assiduité, écriture sur postes, structures et horaires |
| `employe`, `chefdeservice`, `chefdedepartement` | Sa propre fiche uniquement, et lecture des postes, structures et horaires |

Chaque utilisateur connecté peut pointer depuis son profil. La borne `/borne` permet de pointer sans connexion, avec la clé de l'appareil.

## Déploiement
- **Frontend** : Vercel
- **Backend Node et service de reconnaissance faciale** : Render (plan gratuit)
- **Base de données** : MongoDB Atlas
- **Photos des employes** : Cloudinary (plan gratuit)

## Démarrage en local

Les 3 services doivent tourner en parallèle, chacun dans son terminal. 

### Backend
```bash
cd backend
# copier .env.example en .env et renseigner MONGODB_URI + JWT_SECRET
npm install
npm start
# renseigner aussi CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
```

### Service de reconnaissance faciale
```bash
cd pointagepython
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
# copier .env.example en .env et renseigner MONGODB_URI (même base que le backend)
python app.py
```

### Frontend
```bash
cd frontend
# copier .env.example en .env (REACT_APP_API_URL + REACT_APP_PYTHON_URL)
npm install
npm start
```

## État actuel : v1.6
Le cœur du projet est fonctionnel de bout en bout : gestion des employés (CRUD + import en masse), droits d'accès par rôle, pointage par reconnaissance faciale (borne, profil employé et démo publique), chiffrement des données biométriques, tableau de bord et suivi d'assiduité.

### Points connus
- Les chefs de service et de département ont les droits d'un employé jusqu'aux modules
  Congés et Absences, qui leur donneront leur périmètre propre.
- L'assiduité estime les jours ouvrés (jours de semaine du mois) sans tenir compte des
  jours fériés ni des congés/absences : un employé en congé apparaît comme absent.
-- Les photos et empreintes sont chiffrées, mais le serveur détient la clé : un serveur compromis y aurait accès. Les anciennes photos locales ne sont pas chiffrées.
- Aucune détection du vivant : une photo présentée à la caméra peut tromper la reconnaissance.
- Le pointage depuis le profil n'est pas limité aux locaux de l'entreprise.
- Les routes `/encoder` et d'inscription à la démo sont publiques, sans limitation de débit.
- Le calcul des retards dépend du fuseau horaire du serveur (variable `TZ`).
- Les comptes créés via `/demo-pointage` (`est_test: true`) s'accumulent en base sans
  nettoyage automatique, et apparaissent dans la liste des employés de l'administration.
- Le thème (`/api/apparence/settings`) n'est pas encore implémenté : 404 silencieuse en
  console, sans impact (couleur par défaut appliquée).
  
