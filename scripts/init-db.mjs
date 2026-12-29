import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim().replace(/^\uFEFF/, "");
    const value = line.slice(eqIndex + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadEnvLocal();

const DB_HOST = process.env.DB_HOST || "127.0.0.1";
const DB_PORT = Number(process.env.DB_PORT || 3306);
const DB_USER = process.env.DB_USER || "root";
const DB_PASSWORD = process.env.DB_PASSWORD || "";
const DB_NAME = process.env.DB_NAME || "dental_clinic_db";

async function main() {
  console.log(`Connexion à MySQL ${DB_HOST}:${DB_PORT} (${DB_USER})...`);
  const connection = await mysql.createConnection({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    multipleStatements: false,
  });

  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await connection.changeUser({ database: DB_NAME });
  console.log(`Base '${DB_NAME}' prête.`);

  const ddlStatements = [
    `CREATE TABLE IF NOT EXISTS users (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(160) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      role ENUM('admin', 'secretaire') NOT NULL DEFAULT 'admin',
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      last_login_at DATETIME NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS clinic_settings (
      id INT UNSIGNED PRIMARY KEY,
      clinic_name VARCHAR(140) NOT NULL,
      tagline VARCHAR(220) NOT NULL,
      short_description TEXT NOT NULL,
      about_story TEXT NOT NULL,
      about_philosophy TEXT NOT NULL,
      about_environment TEXT NOT NULL,
      hero_eyebrow VARCHAR(120) NOT NULL,
      hero_title VARCHAR(200) NOT NULL,
      hero_description TEXT NOT NULL,
      hero_reassurance VARCHAR(200) NOT NULL,
      hero_image VARCHAR(255) NOT NULL,
      presentation_image VARCHAR(255) NOT NULL,
      approach_image VARCHAR(255) NOT NULL,
      logo_url VARCHAR(255) NULL,
      address_line VARCHAR(220) NOT NULL,
      district VARCHAR(120) NOT NULL,
      city VARCHAR(120) NOT NULL,
      country VARCHAR(100) NOT NULL,
      currency VARCHAR(20) NOT NULL DEFAULT 'FCFA',
      phone VARCHAR(60) NOT NULL,
      whatsapp_number VARCHAR(40) NOT NULL,
      email VARCHAR(160) NOT NULL,
      maps_embed_url TEXT NOT NULL,
      maps_directions_url TEXT NOT NULL,
      latitude VARCHAR(30) NOT NULL,
      longitude VARCHAR(30) NOT NULL,
      closed_days_note VARCHAR(180) NOT NULL,
      google_business_url VARCHAR(255) NULL,
      whatsapp_default_message TEXT NOT NULL,
      is_demo_notice_visible TINYINT(1) NOT NULL DEFAULT 1,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS services (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      slug VARCHAR(140) NOT NULL UNIQUE,
      title VARCHAR(160) NOT NULL,
      category VARCHAR(100) NOT NULL,
      short_description VARCHAR(320) NOT NULL,
      full_description TEXT NOT NULL,
      when_to_consult TEXT NOT NULL,
      care_process TEXT NOT NULL,
      practical_info TEXT NOT NULL,
      indicative_duration VARCHAR(80) NULL,
      indicative_price VARCHAR(80) NULL,
      image_url VARCHAR(255) NOT NULL,
      is_featured TINYINT(1) NOT NULL DEFAULT 0,
      is_published TINYINT(1) NOT NULL DEFAULT 1,
      display_order INT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS team_members (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      full_name VARCHAR(160) NOT NULL,
      role_title VARCHAR(160) NOT NULL,
      category ENUM('chirurgien_dentiste', 'assistant_dentaire', 'accueil', 'autre') NOT NULL DEFAULT 'chirurgien_dentiste',
      specialty VARCHAR(180) NULL,
      qualifications VARCHAR(255) NULL,
      experience_note VARCHAR(180) NULL,
      bio TEXT NOT NULL,
      photo_url VARCHAR(255) NOT NULL,
      is_placeholder TINYINT(1) NOT NULL DEFAULT 0,
      is_published TINYINT(1) NOT NULL DEFAULT 1,
      display_order INT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS appointments (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      reference_code VARCHAR(32) NOT NULL UNIQUE,
      patient_name VARCHAR(160) NOT NULL,
      phone VARCHAR(60) NOT NULL,
      email VARCHAR(160) NULL,
      service_id INT UNSIGNED NULL,
      service_label VARCHAR(160) NOT NULL,
      requested_date DATE NOT NULL,
      requested_period ENUM('matin', 'apres_midi', 'indifferent') NOT NULL DEFAULT 'matin',
      proposed_date DATE NULL,
      proposed_period ENUM('matin', 'apres_midi', 'indifferent') NULL,
      message TEXT NULL,
      status ENUM('en_attente', 'confirme', 'a_reprogrammer', 'annule', 'termine') NOT NULL DEFAULT 'en_attente',
      admin_note TEXT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_appointments_status (status),
      INDEX idx_appointments_requested_date (requested_date),
      CONSTRAINT fk_appointments_service FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS gallery (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(160) NOT NULL,
      caption VARCHAR(300) NULL,
      category ENUM('accueil', 'salles_soins', 'equipements', 'equipe', 'ambiance') NOT NULL DEFAULT 'accueil',
      image_url VARCHAR(255) NOT NULL,
      is_illustrative TINYINT(1) NOT NULL DEFAULT 1,
      is_primary TINYINT(1) NOT NULL DEFAULT 0,
      is_published TINYINT(1) NOT NULL DEFAULT 1,
      display_order INT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS testimonials (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      patient_name VARCHAR(140) NOT NULL,
      rating TINYINT UNSIGNED NULL,
      content TEXT NOT NULL,
      service_label VARCHAR(140) NULL,
      consent_verified TINYINT(1) NOT NULL DEFAULT 0,
      is_published TINYINT(1) NOT NULL DEFAULT 0,
      display_order INT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS opening_hours (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      day_of_week TINYINT UNSIGNED NOT NULL UNIQUE,
      day_label VARCHAR(30) NOT NULL,
      is_closed TINYINT(1) NOT NULL DEFAULT 0,
      open_morning VARCHAR(10) NULL,
      close_morning VARCHAR(10) NULL,
      open_afternoon VARCHAR(10) NULL,
      close_afternoon VARCHAR(10) NULL,
      display_order INT NOT NULL DEFAULT 0
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS messages (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      sender_name VARCHAR(160) NOT NULL,
      phone VARCHAR(60) NULL,
      email VARCHAR(160) NOT NULL,
      subject VARCHAR(200) NOT NULL,
      content TEXT NOT NULL,
      is_read TINYINT(1) NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS social_links (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      platform VARCHAR(60) NOT NULL UNIQUE,
      label VARCHAR(80) NOT NULL,
      url VARCHAR(255) NULL,
      is_active TINYINT(1) NOT NULL DEFAULT 0,
      display_order INT NOT NULL DEFAULT 0
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS admin_logs (
      id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      user_id INT UNSIGNED NULL,
      user_email VARCHAR(160) NOT NULL,
      action VARCHAR(120) NOT NULL,
      entity_type VARCHAR(80) NULL,
      entity_id VARCHAR(60) NULL,
      details VARCHAR(500) NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_admin_logs_created (created_at),
      CONSTRAINT fk_admin_logs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ];

  for (const sql of ddlStatements) {
    await connection.query(sql);
  }
  console.log("11 tables créées / vérifiées.");

  // Seed admin user
  const [existingUsers] = await connection.query(
    "SELECT id FROM users WHERE email = ?",
    ["admin@dentalclinic.bj"]
  );
  if (existingUsers.length === 0) {
    const hash = await bcrypt.hash("DentalAdmin2026!", 10);
    await connection.query(
      "INSERT INTO users (name, email, password_hash, role, is_active) VALUES (?, ?, ?, 'admin', 1)",
      ["Direction du cabinet", "admin@dentalclinic.bj", hash]
    );
    console.log("Compte administrateur initial créé : admin@dentalclinic.bj");
  }

  // Seed clinic_settings (id = 1)
  const [existingSettings] = await connection.query(
    "SELECT id FROM clinic_settings WHERE id = 1"
  );
  if (existingSettings.length === 0) {
    await connection.query(
      `INSERT INTO clinic_settings (
        id, clinic_name, tagline, short_description,
        about_story, about_philosophy, about_environment,
        hero_eyebrow, hero_title, hero_description, hero_reassurance,
        hero_image, presentation_image, approach_image, logo_url,
        address_line, district, city, country, currency,
        phone, whatsapp_number, email,
        maps_embed_url, maps_directions_url, latitude, longitude,
        closed_days_note, google_business_url, whatsapp_default_message,
        is_demo_notice_visible
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        1,
        "DENTAL CLINIC",
        "Votre sourire, notre priorité",
        "Cabinet dentaire moderne à Abomey-Calavi, conçu pour offrir des soins attentifs dans un cadre apaisant et respectueux de votre confort.",
        "DENTAL CLINIC est une identité de travail destinée à accueillir l'histoire officielle du cabinet dès sa validation par la direction. Cet espace présentera la genèse de l'établissement à Abomey-Calavi, l'évolution de sa pratique et son engagement envers les familles et adultes de la région.",
        "Nous privilégions une relation de confiance fondée sur l'écoute, des explications claires avant chaque soin et une prise en charge progressive, adaptée au rythme et aux besoins réels de chaque patient.",
        "Conçu autour de teintes lumineuses et naturelles, l'espace d'accueil et les salles de soins visent à réduire l'appréhension liée aux consultations dentaires tout en respectant des standards rigoureux d'hygiène et d'organisation.",
        "Votre sourire, notre priorité",
        "Prenez soin de votre sourire, en toute confiance.",
        "Un accompagnement dentaire attentif dans un environnement moderne à Abomey-Calavi, pensé pour votre confort et votre sérénité.",
        "Accueil sur rendez-vous · Adultes, enfants et familles",
        "/images/clinic/hero-dental.jpg",
        "/images/clinic/cabinet-interior.jpg",
        "/images/clinic/soin-consultation.jpg",
        null,
        "Quartier Tankpè, à proximité du carrefour IITA (adresse indicative à confirmer)",
        "Tankpè",
        "Abomey-Calavi",
        "Bénin",
        "FCFA",
        "+229 01 97 00 00 00",
        "2290197000000",
        "contact@dentalclinic.bj",
        "https://www.openstreetmap.org/export/embed.html?bbox=2.3257%2C6.4285%2C2.3857%2C6.4685&layer=mapnik&marker=6.4485%2C2.3557",
        "https://www.google.com/maps/search/?api=1&query=6.4485,2.3557",
        "6.4485",
        "2.3557",
        "Fermé le dimanche et les jours fériés",
        null,
        "Bonjour, je souhaite obtenir des informations sur vos prestations et prendre rendez-vous au cabinet.",
        1,
      ]
    );
    console.log("Paramètres du cabinet initialisés.");
  }

  // Seed opening_hours
  const [existingHours] = await connection.query("SELECT COUNT(*) AS cnt FROM opening_hours");
  if (existingHours[0].cnt === 0) {
    const hours = [
      [1, "Lundi", 0, "08:30", "13:00", "14:00", "18:30", 1],
      [2, "Mardi", 0, "08:30", "13:00", "14:00", "18:30", 2],
      [3, "Mercredi", 0, "08:30", "13:00", "14:00", "18:30", 3],
      [4, "Jeudi", 0, "08:30", "13:00", "14:00", "18:30", 4],
      [5, "Vendredi", 0, "08:30", "13:00", "14:00", "18:30", 5],
      [6, "Samedi", 0, "09:00", "14:00", null, null, 6],
      [0, "Dimanche", 1, null, null, null, null, 7],
    ];
    for (const h of hours) {
      await connection.query(
        `INSERT INTO opening_hours
          (day_of_week, day_label, is_closed, open_morning, close_morning, open_afternoon, close_afternoon, display_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        h
      );
    }
    console.log("Horaires d'ouverture initialisés.");
  }

  // Seed social_links
  const [existingSocial] = await connection.query("SELECT COUNT(*) AS cnt FROM social_links");
  if (existingSocial[0].cnt === 0) {
    const socials = [
      ["facebook", "Facebook", "https://facebook.com", 0, 1],
      ["instagram", "Instagram", "https://instagram.com", 0, 2],
      ["linkedin", "LinkedIn", "https://linkedin.com", 0, 3],
    ];
    for (const s of socials) {
      await connection.query(
        "INSERT INTO social_links (platform, label, url, is_active, display_order) VALUES (?, ?, ?, ?, ?)",
        s
      );
    }
    console.log("Liens réseaux sociaux initialisés.");
  }

  // Seed services (8 prestations du cahier des charges, chirurgie buccale désactivée par défaut)
  const [existingServices] = await connection.query("SELECT COUNT(*) AS cnt FROM services");
  if (existingServices[0].cnt === 0) {
    const services = [
      {
        slug: "consultation-et-diagnostic",
        title: "Consultation et diagnostic",
        category: "Bilan",
        short_description:
          "Examen bucco-dentaire complet, écoute de vos besoins et orientation personnalisée vers un plan de soins clair.",
        full_description:
          "La première consultation permet de faire un point serein sur votre santé bucco-dentaire. Le praticien prend le temps d'échanger sur vos attentes, d'effectuer un examen attentif des dents et des gencives, puis de vous présenter les options adaptées en toute transparence.",
        when_to_consult:
          "Bilan annuel de prévention, sensibilité ou gêne inhabituelle, première visite au cabinet ou demande d'avis avant d'envisager un traitement.",
        care_process:
          "Accueil et échange sur votre motif de visite, examen clinique doux, explication compréhensible des observations et proposition d'un calendrier de suivi ou de soins si nécessaire.",
        practical_info:
          "Aucune préparation particulière n'est requise. Si vous disposez d'anciens examens ou radiographies récentes, vous pouvez les apporter lors du rendez-vous.",
        indicative_duration: "30 à 45 min",
        indicative_price: "Sur demande (FCFA)",
        image_url: "/images/clinic/soin-consultation.jpg",
        is_featured: 1,
        is_published: 1,
        display_order: 1,
      },
      {
        slug: "detartrage-et-prevention",
        title: "Détartrage et prévention",
        category: "Hygiène & Prévention",
        short_description:
          "Entretien bucco-dentaire régulier, élimination douce du tartre et conseils pratiques pour préserver vos gencives.",
        full_description:
          "Le détartrage et les soins préventifs constituent la base d'une bouche saine dans la durée. Ils permettent d'éliminer les dépôts calcifiés difficiles à retirer par le brossage quotidien et d'accompagner les patients avec des gestes simples et adaptés.",
        when_to_consult:
          "Entretien périodique recommandé, saignement occasionnel des gencives au brossage, sensation de dents rugueuses ou souhait d'améliorer sa routine d'hygiène.",
        care_process:
          "Vérification de l'état des gencives, retrait progressif du tartre et des colorations superficielles, polissage doux et partage de conseils d'hygiène personnalisés.",
        practical_info:
          "La fréquence idéale dépend de chaque patient et est définie avec le praticien lors de la consultation.",
        indicative_duration: "30 à 45 min",
        indicative_price: "Sur demande (FCFA)",
        image_url: "/images/clinic/soin-hygiene.jpg",
        is_featured: 1,
        is_published: 1,
        display_order: 2,
      },
      {
        slug: "soins-des-caries",
        title: "Soins des caries",
        category: "Soins conservateurs",
        short_description:
          "Prise en charge douce et conservatrice des dents cariées ou fragilisées afin de préserver la dent naturelle.",
        full_description:
          "Les soins conservateurs visent à traiter les lésions carieuses dès leur détection et à restaurer la forme ainsi que la fonction de la dent avec des matériaux adaptés, dans le souci constant du confort du patient.",
        when_to_consult:
          "Sensibilité au chaud, au froid ou au sucré, gêne à la mastication, tache sombre ou petite cavité visible, ou dépistage lors d'une consultation de contrôle.",
        care_process:
          "Évaluation clinique de la dent concernée, explication du traitement retenu, soin réalisé dans des conditions d'hygiène rigoureuses et vérification du confort après la séance.",
        practical_info:
          "Selon l'étendue de la lésion, une ou plusieurs séances peuvent être envisagées par le praticien.",
        indicative_duration: "30 à 60 min",
        indicative_price: "Sur demande (FCFA)",
        image_url: "/images/clinic/soin-conservateur.jpg",
        is_featured: 1,
        is_published: 1,
        display_order: 3,
      },
      {
        slug: "orthodontie",
        title: "Orthodontie",
        category: "Alignement",
        short_description:
          "Évaluation et accompagnement des problèmes d'alignement dentaire pour enfants, adolescents et adultes.",
        full_description:
          "L'orthodontie vise à améliorer l'harmonie du sourire et l'équilibre de la mastication. Une première évaluation permet d'étudier la position des dents et des mâchoires et de déterminer si un accompagnement orthodontique est indiqué.",
        when_to_consult:
          "Dents qui se chevauchent ou présentent des espaces marqués, décalage à la fermeture des mâchoires, suivi de croissance dentaire chez l'enfant ou souhait d'alignement chez l'adulte.",
        care_process:
          "Bilan orthodontique initial, discussion des options réellement pratiquées au cabinet, plan de suivi régulier et recommandations d'entretien adaptées.",
        practical_info:
          "Les modalités et la durée d'un traitement varient sensiblement d'une situation à l'autre.",
        indicative_duration: "Bilan : 45 min",
        indicative_price: "Sur devis (FCFA)",
        image_url: "/images/clinic/soin-orthodontie.jpg",
        is_featured: 1,
        is_published: 1,
        display_order: 4,
      },
      {
        slug: "protheses-dentaires",
        title: "Prothèses dentaires",
        category: "Réhabilitation",
        short_description:
          "Solutions prothétiques fixes ou amovibles étudiées pour remplacer des dents abîmées ou manquantes.",
        full_description:
          "Les prothèses dentaires permettent de retrouver un confort de mastication et une esthétique équilibrée lorsqu'une ou plusieurs dents sont fortement abîmées ou absentes. Chaque projet fait l'objet d'une étude individualisée.",
        when_to_consult:
          "Dent fracturée ou fragilisée, remplacement d'une ou plusieurs dents manquantes, contrôle ou adaptation d'une prothèse existante.",
        care_process:
          "Consultation et étude personnalisée, choix de la solution prothétique appropriée avec le praticien, étapes d'essayage et ajustements fins pour un bon confort.",
        practical_info:
          "Un devis clair est établi après l'examen clinique complet. Les prestations affichées sont configurables par le cabinet.",
        indicative_duration: "Selon le projet",
        indicative_price: "Sur devis (FCFA)",
        image_url: "/images/clinic/soin-prothese.jpg",
        is_featured: 0,
        is_published: 1,
        display_order: 5,
      },
      {
        slug: "esthetique-dentaire",
        title: "Esthétique dentaire",
        category: "Esthétique",
        short_description:
          "Approches esthétiques respectueuses de l'émail et de la santé buccale pour un sourire naturel et harmonieux.",
        full_description:
          "L'esthétique dentaire s'inscrit toujours dans le respect de la santé des dents et des gencives. Les solutions envisagées privilégient un rendu naturel, équilibré et adapté au visage de chaque patient.",
        when_to_consult:
          "Coloration dentaire, usure légère, souhait d'harmoniser la forme ou la teinte de certaines dents après un bilan bucco-dentaire préalable.",
        care_process:
          "Bilan préalable de santé bucco-dentaire, échange sur vos attentes réalistes, présentation des options disponibles et accompagnement post-soin.",
        practical_info:
          "Tout geste esthétique est précédé d'un examen vérifiant l'absence de contre-indication clinique.",
        indicative_duration: "45 à 60 min",
        indicative_price: "Sur devis (FCFA)",
        image_url: "/images/clinic/soin-esthetique.jpg",
        is_featured: 0,
        is_published: 1,
        display_order: 6,
      },
      {
        slug: "soins-dentaires-enfants",
        title: "Soins dentaires pour enfants",
        category: "Pédiatrie",
        short_description:
          "Accueil bienveillant, prévention et prise en charge adaptée pour mettre les plus jeunes en confiance.",
        full_description:
          "Une première expérience positive chez le dentiste encourage de bonnes habitudes pour toute la vie. Notre approche pédiatrique repose sur la patience, des explications rassurantes et l'accompagnement des parents.",
        when_to_consult:
          "Première visite de découverte, suivi régulier des dents de lait et permanentes, conseils de brossage adaptés à l'âge ou gêne dentaire chez l'enfant.",
        care_process:
          "Accueil rassurant avec le parent, découverte progressive de la salle de soins, contrôle doux et conseils simples d'hygiène pour la maison.",
        practical_info:
          "Nous recommandons de privilégier un moment où l'enfant est reposé, généralement le matin.",
        indicative_duration: "25 à 40 min",
        indicative_price: "Sur demande (FCFA)",
        image_url: "/images/clinic/soin-enfant.jpg",
        is_featured: 0,
        is_published: 1,
        display_order: 7,
      },
      {
        slug: "chirurgie-buccale",
        title: "Chirurgie buccale",
        category: "Chirurgie",
        short_description:
          "Fiche modèle (désactivée par défaut) à activer uniquement si le cabinet propose des actes de chirurgie buccale.",
        full_description:
          "Cette fiche prestation est pré-créée et désactivée par défaut dans l'administration afin que la direction du cabinet active uniquement les actes effectivement pratiqués au sein de l'établissement.",
        when_to_consult:
          "À définir et valider par le chirurgien-dentiste responsable avant publication sur le site public.",
        care_process:
          "Contenu médical modèle à relire et adapter avant activation depuis l'espace d'administration.",
        practical_info:
          "Actuellement masquée du site public. Activez-la dans Administration > Prestations lorsqu'elle correspond à votre offre réelle.",
        indicative_duration: "À définir",
        indicative_price: "Sur devis (FCFA)",
        image_url: "/images/clinic/equipements.jpg",
        is_featured: 0,
        is_published: 0,
        display_order: 8,
      },
    ];

    for (const svc of services) {
      await connection.query(
        `INSERT INTO services (
          slug, title, category, short_description, full_description,
          when_to_consult, care_process, practical_info,
          indicative_duration, indicative_price, image_url,
          is_featured, is_published, display_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          svc.slug,
          svc.title,
          svc.category,
          svc.short_description,
          svc.full_description,
          svc.when_to_consult,
          svc.care_process,
          svc.practical_info,
          svc.indicative_duration,
          svc.indicative_price,
          svc.image_url,
          svc.is_featured,
          svc.is_published,
          svc.display_order,
        ]
      );
    }
    console.log("8 prestations créées (7 publiées, 1 désactivée par défaut).");
  }

  // Seed team_members (3 profils modèles honnêtes, sans faux noms ni faux diplômes)
  const [existingTeam] = await connection.query("SELECT COUNT(*) AS cnt FROM team_members");
  if (existingTeam[0].cnt === 0) {
    const team = [
      {
        full_name: "Chirurgien-Dentiste Titulaire",
        role_title: "Praticien responsable (profil modèle)",
        category: "chirurgien_dentiste",
        specialty: "Soins généraux, bilan & prévention",
        qualifications: "Diplômes et qualifications vérifiés à renseigner",
        experience_note: "Présentation modifiable depuis l'administration",
        bio: "Cet espace est réservé au portrait, au nom complet, aux diplômes vérifiés et au parcours réel du chirurgien-dentiste titulaire du cabinet, publiés avec son accord.",
        photo_url: "/images/clinic/equipe-portrait.jpg",
        is_placeholder: 1,
        is_published: 1,
        display_order: 1,
      },
      {
        full_name: "Assistant(e) Dentaire",
        role_title: "Assistance clinique & hygiène (profil modèle)",
        category: "assistant_dentaire",
        specialty: "Accompagnement au fauteuil & protocole d'hygiène",
        qualifications: "Formation à renseigner par le cabinet",
        experience_note: "Profil configurable",
        bio: "Fiche prête à accueillir la photographie et la présentation réelle de l'équipe d'assistance dentaire qui veille au confort des patients et à la préparation des salles de soins.",
        photo_url: "/images/clinic/soin-conservateur.jpg",
        is_placeholder: 1,
        is_published: 1,
        display_order: 2,
      },
      {
        full_name: "Accueil & Secrétariat",
        role_title: "Coordination des rendez-vous (profil modèle)",
        category: "accueil",
        specialty: "Accueil des patients, planning & orientation",
        qualifications: "Profil modifiable dans l'administration",
        experience_note: "Profil configurable",
        bio: "Votre premier point de contact au cabinet, par téléphone ou sur WhatsApp, pour planifier vos consultations et répondre à vos questions pratiques.",
        photo_url: "/images/clinic/cabinet-interior.jpg",
        is_placeholder: 1,
        is_published: 1,
        display_order: 3,
      },
    ];
    for (const member of team) {
      await connection.query(
        `INSERT INTO team_members (
          full_name, role_title, category, specialty, qualifications,
          experience_note, bio, photo_url, is_placeholder, is_published, display_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          member.full_name,
          member.role_title,
          member.category,
          member.specialty,
          member.qualifications,
          member.experience_note,
          member.bio,
          member.photo_url,
          member.is_placeholder,
          member.is_published,
          member.display_order,
        ]
      );
    }
    console.log("3 profils modèles de l'équipe créés.");
  }

  // Seed gallery (6 visuels répartis sur les 5 catégories, tous marqués is_illustrative = 1)
  const [existingGallery] = await connection.query("SELECT COUNT(*) AS cnt FROM gallery");
  if (existingGallery[0].cnt === 0) {
    const items = [
      {
        title: "Espace d'accueil lumineux",
        caption: "Visuel d'illustration — à remplacer par les photographies réelles de la réception du cabinet.",
        category: "accueil",
        image_url: "/images/clinic/cabinet-interior.jpg",
        is_primary: 1,
        display_order: 1,
      },
      {
        title: "Salle de soins moderne",
        caption: "Visuel d'illustration d'une salle de soins ergonomique et apaisante.",
        category: "salles_soins",
        image_url: "/images/clinic/salle-soins.jpg",
        is_primary: 0,
        display_order: 2,
      },
      {
        title: "Plateau technique et instruments",
        caption: "Visuel d'illustration illustrant la rigueur d'organisation et d'hygiène.",
        category: "equipements",
        image_url: "/images/clinic/equipements.jpg",
        is_primary: 0,
        display_order: 3,
      },
      {
        title: "Consultation & écoute patient",
        caption: "Visuel d'illustration représentant un temps d'échange privilégié avec le patient.",
        category: "equipe",
        image_url: "/images/clinic/soin-consultation.jpg",
        is_primary: 0,
        display_order: 4,
      },
      {
        title: "Atmosphère calme et rassurante",
        caption: "Visuel d'illustration mettant en avant un cadre lumineux dédié au confort.",
        category: "ambiance",
        image_url: "/images/clinic/hero-dental.jpg",
        is_primary: 0,
        display_order: 5,
      },
      {
        title: "Accompagnement personnalisé",
        caption: "Visuel d'illustration de soins attentifs adaptés à toute la famille.",
        category: "ambiance",
        image_url: "/images/clinic/soin-enfant.jpg",
        is_primary: 0,
        display_order: 6,
      },
    ];
    for (const item of items) {
      await connection.query(
        `INSERT INTO gallery (
          title, caption, category, image_url, is_illustrative, is_primary, is_published, display_order
        ) VALUES (?, ?, ?, ?, 1, ?, 1, ?)`,
        [
          item.title,
          item.caption,
          item.category,
          item.image_url,
          item.is_primary,
          item.display_order,
        ]
      );
    }
    console.log("6 visuels illustratifs ajoutés à la galerie.");
  }

  // Note : aucun faux avis n'est inséré dans `testimonials` conformément au cahier des charges.

  await connection.end();
  console.log("Initialisation MySQL terminée avec succès.");
}

main().catch((err) => {
  console.error("Erreur lors de l'initialisation MySQL :", err);
  process.exit(1);
});
