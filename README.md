# DENTAL CLINIC — Site vitrine premium & administration

Application web complète pour un cabinet dentaire moderne à **Abomey-Calavi (Bénin)**, conçue selon le cahier des charges fourni :

- **Identité visuelle** : Ivoire `#F8F7F3`, Champagne `#D8C9AE`, Vert sauge `#567C72`, Vert profond `#213A36`, Or doux `#B69A76`, typographies `Cormorant Garamond` et `Manrope`.
- **Site public** : Accueil, Le cabinet, Nos soins (+ fiches détaillées `/soins/[slug]`), Notre équipe, Galerie interactive avec Lightbox, Rendez-vous, Contact & localisation, Mentions légales et Politique de confidentialité.
- **Prise de rendez-vous double canal** : formulaire en ligne sans compte (enregistré en statut `en_attente` dans MySQL) + widget flottant WhatsApp avec 4 raccourcis configurables.
- **Administration privée** (`/admin`) : Tableau de bord connecté à MySQL, gestion des rendez-vous, prestations, équipe, galerie (avec upload sécurisé), avis patients (avec vérification du consentement), messages, informations du cabinet/horaires/réseaux et sécurité.

## Stack technique

- **Frontend & API** : Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Zod
- **Base de données** : MySQL 8 (`mysql2/promise`, requêtes paramétrées)
- **Sécurité** : `bcryptjs`, session cookie HttpOnly signée HMAC-SHA256, timeout d'inactivité (30 min), rate limiting, honeypot anti-spam, vérification Origin (CSRF), validation MIME + magic bytes pour les uploads.

## Installation et démarrage

1. Vérifier que le service MySQL (`wampmysqld64`) est démarré sur `127.0.0.1:3306`.
2. Vérifier la configuration dans `.env.local` (un modèle est disponible dans `.env.example`).
3. Installer les dépendances si nécessaire :
   ```bash
   npm install
   ```
4. Créer et initialiser la base MySQL `dental_clinic_db` (11 tables + seed initial) :
   ```bash
   npm run db:setup
   ```
5. Compiler et démarrer l'application :
   ```bash
   npm run build
   npm run start
   ```
   Ou en mode développement :
   ```bash
   npm run dev
   ```

## Accès administrateur initial

- URL : `http://localhost:3000/admin/login`
- E-mail : `admin@dentalclinic.bj`
- Mot de passe initial : `DentalAdmin2026!`

> Changez immédiatement ce mot de passe dans **Administration → Paramètres** après la première connexion.

## Informations réelles à personnaliser avant mise en ligne

Conformément au cahier des charges, aucun faux avis, aucun faux diplôme ni aucune fausse statistique n'est publié :

1. **Identité du cabinet** (`Administration → Informations du cabinet`) : nom officiel, logo, description, histoire, philosophie, adresse exacte à Abomey-Calavi, téléphone, numéro WhatsApp, e-mail, coordonnées/lien Google Maps et réseaux sociaux. Désactivez le bandeau « Version vitrine configurable » une fois prêt.
2. **Prestations** (`Administration → Prestations`) : activez uniquement les soins réellement pratiqués (la fiche « Chirurgie buccale » est désactivée par défaut) et faites relire les textes médicaux par le chirurgien-dentiste.
3. **Équipe** (`Administration → Équipe`) : remplacez les 3 profils modèles par les noms, photographies et diplômes vérifiés avec l'accord des collaborateurs.
4. **Galerie** (`Administration → Galerie`) : remplacez les visuels illustratifs par les photographies réelles de vos locaux.
5. **Avis patients** (`Administration → Avis`) : ajoutez uniquement les témoignages authentiques après consentement explicite.
6. **Mentions légales** : compléter le nom du directeur de publication et les informations d'enregistrement professionnel.
