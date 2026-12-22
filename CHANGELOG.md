# Changelog

Toutes les versions notables de ce projet sont documentées ici.

## [v1.6] — Pointage des employés et chiffrement biométrique
- Borne de pointage (`/borne`), accessible depuis la page de connexion et protégée par une clé : les employés pointent leur entrée ou leur sortie par reconnaissance faciale, sans se connecter.
- Pointage depuis « Mon profil » : le visage n'est comparé qu'à celui de l'employé connecté (`POST /api/pointages/employe/:id`).
- Les empreintes faciales des employés sont calculées à partir de leurs photos à la création, à la modification et à l'import.
- Chiffrement AES-256-GCM des empreintes et des photos. Les photos sont affichées via une route protégée qui les déchiffre (admin ou employé concerné).
- Script `scripts/chiffrerDonnees.js` pour chiffrer les données existantes (simulation par défaut).
- Correctif de sécurité : la démo publique ne compare plus les visages qu'aux comptes de test, et non plus aux vrais employés.
- Nouvelles variables d'environnement : `FACE_KEY`, `CLE_BORNE`, `PYTHON_URL`.

## [v1.5.1] — Stockage persistant des photos
- Les photos des employés sont envoyées vers Cloudinary et enregistrées en base sous forme d'URL permanente, au lieu du disque éphémère de l'hébergeur : elles ne disparaissent plus à chaque redéploiement.
- Les photos sont reçues en mémoire et envoyées en dernier, après toutes les validations : un formulaire refusé ne laisse aucune photo orpheline. Si l'enregistrement échoue, les photos déjà envoyées sont retirées.
- Modification : les anciennes photos ne sont supprimées qu'une fois la fiche enregistrée. Suppression d'un employé : ses photos sont supprimées de Cloudinary. Import en masse : mêmes garanties, ligne par ligne.
- Démo publique : les photos des visiteurs ne sont plus transmises au backend ni conservées ; seules les empreintes calculées sont enregistrées.
- Script `scripts/migrerPhotosVersCloudinary.js` pour migrer les photos locales existantes (simulation par défaut).
- Les anciennes photos locales restent lisibles et supprimables ; celles déjà perdues affichent un placeholder jusqu'à un nouvel envoi.


## [v1.5] — Droits d'accès par rôle
- Contrôle d'accès côté serveur (`autoriser`) : l'écriture sur employés, postes, structures et horaires, la liste complète des employés, le dashboard et l'assiduité sont réservés à l'admin ; un employé ne peut lire que sa propre fiche.
- Le rôle est relu en base à chaque requête : un compte rétrogradé ou supprimé perd ses droits immédiatement, sans attendre l'expiration du token.
- Frontend : routes protégées par rôle, page « Accès refusé », menu adapté au rôle, redirection après connexion selon le rôle, « Mon profil » pour les non-admins.
- Les empreintes faciales ne sont plus envoyées au navigateur.
- Les rôles « chef de service » et « chef de département » ont pour l'instant les droits d'un employé ; leurs droits propres arriveront avec les modules Congés et Absences.


## [v1.4] — Tableau de bord admin et assiduité
- Tableau de bord (`/dashboard`) : nombre d'employés, présents aujourd'hui, en retard aujourd'hui, nouveaux employés du mois, et les 10 derniers pointages.
- Tableau d'assiduité mensuel (`/assiduite`) : par employé, jours présents, jours absents, retards et taux d'assiduité, avec sélecteur de mois et d'année. Un retard est un pointage d'entrée après l'heure de début de l'horaire de l'employé plus la tolérance ; sans horaire assigné, aucun retard n'est calculé.
- Nouvelles routes protégées par JWT : `GET /api/dashboard/stats` et `GET /api/pointages/assiduite`.
- Les comptes de démo (`est_test`) sont exclus des statistiques et de l'assiduité ; ils restent visibles, avec un badge « test », dans la liste des derniers pointages.
- Limite connue : les jours ouvrés sont estimés (jours de semaine du mois). Les jours fériés et les congés/absences ne sont pas encore pris en compte, un employé en congé apparaît donc comme absent. À corriger avec les modules Congés, Absences et Jours fériés.

## [v1.3.1] — Correctifs de mise en production
- Nouveau composant `PhotoAvecSecours` : affiche un placeholder neutre à la place de l'icône d'image cassée quand une photo d'employé ne charge pas (miniatures de la fiche détail, photos existantes en modification). Contexte : le disque de l'hébergeur gratuit est éphémère, les photos uploadées en ligne disparaissent à chaque redéploiement ou redémarrage.
- Service de reconnaissance faciale allégé : l'inférence ArcFace passe par ONNX Runtime au lieu de TensorFlow, et la détection de visage utilise OpenCV par défaut (au lieu de MTCNN). Même modèle ArcFace, mais un pic mémoire mesuré d'environ 380 Mo, contre un dépassement des 512 Mo du plan gratuit de Render avec TensorFlow.
- Détecteur de visage configurable via la variable d'environnement `FACE_DETECTOR`.

## [v1.3] — Pointage en direct + démo publique
- Intégration webcam côté frontend : capture de photos via `getUserMedia`, sans dépendance externe.
- Page publique `/demo-pointage` (sans authentification) : un visiteur peut s'inscrire avec sa webcam (3 photos → empreintes ArcFace) puis tester le pointage par reconnaissance faciale en direct.
- Nouveau flux "employé de test" (`est_test: true`) côté backend, isolé des vrais employés : poste/structure "Démo" créés automatiquement, endpoint public dédié protégé par ce flag.
- Liste des derniers pointages (`GET /api/pointages`) — version simple ; le calcul de retard/assiduité (lié aux modules Horaire par équipes, Congés, Absences, Jours fériés) est réservé à la v1.4+.
- Le frontend attend que le service Python ait fini de charger son modèle (`GET /health`) avant d'activer la webcam, avec un message explicite plutôt qu'un échec silencieux.

## [v1.2] — Service de reconnaissance faciale
- Nouveau service Python (`pointagepython/`), API Flask autonome.
- Pipeline MTCNN (détection de visage) + ArcFace (empreinte biométrique à 512 dimensions) + comparaison par distance cosinus (seuil 0.50).
- `POST /encoder` — génère l'empreinte d'un visage à partir d'une photo.
- `POST /reconnaitre` — reconnaît un visage et enregistre le pointage (entrée/sortie) directement en base, avec anti-doublon (5 min).
- `GET /health` — permet au frontend de savoir si le modèle est chargé (utile au réveil d'un service hébergé gratuitement).
- Adapté du script original (caméras physiques + fenêtre OpenCV) en API HTTP sans état, pensée pour recevoir une photo capturée depuis le navigateur.

## [v1.1] — Authentification JWT
- `POST /api/auth/login` : connexion par email/mot de passe, retourne un token JWT (24h).
- `authMiddleware` remplacé : vrai contrôle JWT au lieu du passthrough temporaire de la v1.0 — toutes les routes employés/postes/structures/horaires sont désormais protégées.
- Frontend : page de connexion (`Login.jsx`), routes protégées côté client (`PrivateRoute`), déconnexion.
- Pas encore de distinction de droits par rôle (admin vs employé) — tout compte authentifié a accès à tout.

## [v1.0] — Socle RH de base
- API Express + MongoDB : employés, postes, structures, horaires.
- CRUD complet des employés (création, modification, suppression, recherche, filtrage par département).
- Import en masse d'employés (fichier Excel + archive ZIP de photos).
- Frontend React : liste des employés, fiche détail, création, modification, import en masse.

# À venir

- **v1.7 → v2.0** — Modules RH complémentaires : congés, absences, heures supplémentaires, jours fériés, horaires par équipes, notifications, puis tableau de bord complet avec graphiques.
