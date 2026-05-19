# Snapshoot — Documentation du projet

## Présentation

Snapshoot est une application mobile sociale permettant de :
- Envoyer des messages texte et photos à des personnes ou des groupes
- Publier des **stories** (photos avec légende, durée 24h) visibles selon la localisation GPS
- Découvrir des utilisateurs à proximité

Cible : 16–35 ans. Comparable à Snapchat / BeReal.

---

## Architecture

L'application utilise **Ionic React** avec **Capacitor** pour le déploiement natif Android.

Une **Fake API** in-memory simule une base de données : toutes les données vivent dans la mémoire de l'application. Cette approche permet de démontrer l'ensemble des fonctionnalités sans infrastructure backend.

```
┌──────────────────────────────────┐
│         Ionic React App          │
│  ┌────────────┐ ┌──────────────┐ │
│  │   Pages UI  │ │  Fake API    │ │
│  │  (React)    │ │  (in-memory) │ │
│  └─────┬───────┘ └──────┬───────┘ │
│        │                │         │
│  ┌─────▼────────────────▼───────┐ │
│  │       AuthContext (React)     │ │
│  └──────────────────────────────┘ │
│                                   │
│  Capacitor Geolocation (GPS)      │
│  Capacitor Camera / File Input    │
└──────────────────────────────────┘
```

---

## Fonctionnalités

### Gestion des utilisateurs
- Inscription avec email, nom d'utilisateur et mot de passe
- Connexion / déconnexion
- Modification du profil (nom, bio, photo)
- Suppression du compte
- Recherche par nom ou email (`/discover`)
- Ajout d'un utilisateur par email → redirection vers la messagerie

### Messagerie directe
- Envoi de messages texte
- Envoi d'images (sélection fichier ou caméra)
- Liste des conversations triée par date, avec aperçu et badge non-lu
- Actualisation automatique (polling 2s)

### Messagerie de groupe
- Création d'un groupe avec sélection de membres
- Envoi de texte et images dans le groupe
- Affichage du nom et avatar de l'expéditeur

### Stories (géolocalisées)
- Publication d'une photo avec légende
- Localisation GPS automatique via Capacitor Geolocation
- Affichage filtré par rayon de 50 km autour de l'utilisateur
- Viewer plein écran avec navigation entre stories
- Durée de vie : 24 heures

---

## Installation et lancement

### Pré-requis
- Node.js 18+
- npm 9+

### Lancer en mode navigateur web

```bash
cd snapshoot
npm install
npx ionic serve
```

L'application est accessible sur `http://localhost:8100`

### Build Android

```bash
# Compiler
npm run build

# Synchroniser Capacitor
npx cap sync android

# Ouvrir dans Android Studio
npx cap open android
```

Dans Android Studio, cliquer **Run ▶** pour lancer sur émulateur ou appareil physique.

---

## Comptes de démonstration

| Email | Mot de passe |
|---|---|
| alice@snapshoot.com | password123 |
| bob@snapshoot.com | password123 |
| clara@snapshoot.com | password123 |
| david@snapshoot.com | password123 |
| eva@snapshoot.com | password123 |

Les utilisateurs ont des conversations, groupes et stories pré-remplies au démarrage.

---

## Choix techniques

| Sujet | Choix | Justification |
|---|---|---|
| Framework | Ionic React | Une seule codebase pour web + Android |
| Données | Fake API in-memory | Pas d'infrastructure backend requise |
| GPS | Capacitor Geolocation | API native sur Android, fallback browser |
| Médias | FileReader → base64 | Pas besoin de serveur de stockage |
| Distance | Algorithme Haversine | Calcul précis de distance GPS en km |
| Temps réel | Polling 2s | Simple et efficace pour une démo |
