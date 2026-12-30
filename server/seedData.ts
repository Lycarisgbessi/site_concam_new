export interface SeedMedia {
  id: string;
  type: 'image' | 'video';
  url: string;
  storage_key: string;
  nom_fichier: string;
  texte_alternatif: string;
  largeur: number;
  hauteur: number;
  poids: number;
}

export interface SeedFamily {
  id: string;
  slug: string;
  nom: string;
  pole: 'Création et Design' | 'Marquage et Impression';
  position: number;
  resume: string;
  description_longue: string;
  media_couverture_id: string;
}

export interface SeedSubService {
  familleSlug: string;
  slug: string;
  nom: string;
  description: string;
  options: Array<{ label: string; valeurs: string[] }>;
  usages: string[];
}

export const SEED_MEDIA: SeedMedia[] = [
  {
    // Ancien recadrage tronqué du bandeau (texte « communication » coupé) : l'entrée
    // conserve son identifiant pour les références existantes mais sert désormais
    // une vraie photo nette — l'image d'origine n'a plus lieu d'être sur le site.
    id: '11111111-1111-4111-8111-111111111101',
    type: 'image',
    url: '/src/assets/photos/service-habillage-de-bureaux-et-open-space.jpg',
    storage_key: 'seed/service-habillage-de-bureaux-et-open-space.jpg',
    nom_fichier: 'habillage-bureaux-open-space-concam.jpg',
    texte_alternatif: 'Habillage de bureaux et open-space personnalisé réalisé par l’Agence CONCAM',
    largeur: 1400,
    hauteur: 933,
    poids: 164930,
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    type: 'image',
    url: '/src/assets/photos/concam-creation-design-flyer.jpg',
    storage_key: 'seed/concam-creation-design-flyer.jpg',
    nom_fichier: 'flyer-creation-design-concam.jpg',
    texte_alternatif: 'Flyer « Création & Design » conçu par l’Agence CONCAM : identité visuelle, supports print et direction artistique',
    largeur: 508,
    hauteur: 720,
    poids: 58654,
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    type: 'image',
    url: '/src/assets/photos/concam-textile-sacs-sweats.jpg',
    storage_key: 'seed/concam-textile-sacs-sweats.jpg',
    nom_fichier: 'objets-textiles-concam.jpg',
    texte_alternatif: 'Sacs en toile, sweats à capuche et bandanas personnalisés aux couleurs CONCAM',
    largeur: 1536,
    hauteur: 1024,
    poids: 167219,
  },
  {
    id: '11111111-1111-4111-8111-111111111107',
    type: 'image',
    url: '/src/assets/photos/concam-stylos.jpg',
    storage_key: 'seed/concam-stylos.jpg',
    nom_fichier: 'stylos-personnalises-concam.jpg',
    texte_alternatif: 'Stylos personnalisés CONCAM, écriture fluide et finitions chromées',
    largeur: 1536,
    hauteur: 1024,
    poids: 123865,
  },
  {
    id: '11111111-1111-4111-8111-111111111108',
    type: 'image',
    url: '/src/assets/photos/concam-cles-usb.jpg',
    storage_key: 'seed/concam-cles-usb.jpg',
    nom_fichier: 'cles-usb-personnalisees-concam.jpg',
    texte_alternatif: 'Clés USB personnalisées CONCAM, 8 à 64 Go, boîtier métal brossé rouge',
    largeur: 1536,
    hauteur: 1024,
    poids: 174337,
  },
  {
    id: '11111111-1111-4111-8111-111111111109',
    type: 'image',
    url: '/src/assets/photos/concam-carnets.jpg',
    storage_key: 'seed/concam-carnets.jpg',
    nom_fichier: 'carnets-personnalises-concam.jpg',
    texte_alternatif: 'Carnets personnalisés CONCAM, couverture rigide et spirale',
    largeur: 1536,
    hauteur: 1024,
    poids: 167219,
  },
  {
    id: '11111111-1111-4111-8111-111111111110',
    type: 'image',
    url: '/src/assets/photos/concam-bandeau-officiel.jpg',
    storage_key: 'seed/concam-bandeau-officiel.jpg',
    nom_fichier: 'bandeau-officiel-concam.jpg',
    texte_alternatif: 'Bandeau officiel CONCAM : ampoule en éclats multicolores et signature « Pour une communication bien orchestrée »',
    largeur: 1600,
    hauteur: 593,
    poids: 61365,
  },
  {
    // Ancien recadrage « motifs » du bandeau (fragment de texte + faible résolution,
    // flou une fois étiré en plein écran) : l'entrée sert désormais une illustration
    // nette grand format ; les motifs officiels vivent dans src/assets/brand/*.png.
    id: '11111111-1111-4111-8111-111111111104',
    type: 'image',
    url: '/src/assets/photos/service-affiches-grand-format.jpg',
    storage_key: 'seed/service-affiches-grand-format.jpg',
    nom_fichier: 'affiches-grand-format-concam.jpg',
    texte_alternatif: 'Affiches et impressions grand format haute définition réalisées par CONCAM',
    largeur: 1400,
    hauteur: 1050,
    poids: 182873,
  },
  {
    // Ancien second recadrage du bandeau : conservé pour compatibilité des
    // références, mais pointé vers une vraie photo d'enseignes nette.
    id: '11111111-1111-4111-8111-111111111105',
    type: 'image',
    url: '/src/assets/photos/service-enseignes-lumineuses-led.jpg',
    storage_key: 'seed/service-enseignes-lumineuses-led.jpg',
    nom_fichier: 'enseignes-lumineuses-led-concam.jpg',
    texte_alternatif: 'Enseignes lumineuses LED et lettres boîtiers fabriquées par CONCAM',
    largeur: 1400,
    hauteur: 933,
    poids: 120927,
  },
  // Illustrations des 3 nouvelles familles (conseil, audiovisuel, digital) : conçues dans la charte.
  {
    id: '11111111-1111-4111-8111-111111111521',
    type: 'image',
    url: '/src/assets/photos/service-conseil-en-communication.jpg',
    storage_key: 'seed/service-conseil-en-communication.jpg',
    nom_fichier: 'illustration-conseil-en-communication',
    texte_alternatif: 'Illustration conseil en communication CONCAM',
    largeur: 1400,
    hauteur: 933,
    poids: 40000,
  },
  {
    id: '11111111-1111-4111-8111-111111111522',
    type: 'image',
    url: '/src/assets/photos/service-creation-contenu-audiovisuel.jpg',
    storage_key: 'seed/service-creation-contenu-audiovisuel.jpg',
    nom_fichier: 'illustration-creation-contenu-audiovisuel',
    texte_alternatif: 'Illustration création de contenu audiovisuel CONCAM',
    largeur: 1400,
    hauteur: 933,
    poids: 40000,
  },
  {
    id: '11111111-1111-4111-8111-111111111523',
    type: 'image',
    url: '/src/assets/photos/service-services-digitaux.jpg',
    storage_key: 'seed/service-services-digitaux.jpg',
    nom_fichier: 'illustration-services-digitaux',
    texte_alternatif: 'Illustration services digitaux CONCAM',
    largeur: 1400,
    hauteur: 933,
    poids: 40000,
  },
  {
    id: '11111111-1111-4111-8111-111111111524',
    type: 'image',
    url: '/src/assets/photos/service-plan-de-communication.jpg',
    storage_key: 'seed/service-plan-de-communication.jpg',
    nom_fichier: 'illustration-plan-de-communication',
    texte_alternatif: 'Élaboration du plan de communication — illustration CONCAM',
    largeur: 1400,
    hauteur: 933,
    poids: 40000,
  },
  {
    id: '11111111-1111-4111-8111-111111111525',
    type: 'image',
    url: '/src/assets/photos/service-elaboration-strategie-communication.jpg',
    storage_key: 'seed/service-elaboration-strategie-communication.jpg',
    nom_fichier: 'illustration-elaboration-strategie-communication',
    texte_alternatif: 'Élaboration de la stratégie de communication — illustration CONCAM',
    largeur: 1400,
    hauteur: 933,
    poids: 40000,
  },
  {
    id: '11111111-1111-4111-8111-111111111526',
    type: 'image',
    url: '/src/assets/photos/service-gestion-image-personnalite.jpg',
    storage_key: 'seed/service-gestion-image-personnalite.jpg',
    nom_fichier: 'illustration-gestion-image-personnalite',
    texte_alternatif: 'Gestion de l’image de personnalité — illustration CONCAM',
    largeur: 1400,
    hauteur: 933,
    poids: 40000,
  },
  {
    id: '11111111-1111-4111-8111-111111111527',
    type: 'image',
    url: '/src/assets/photos/service-gestion-image-produit-marque.jpg',
    storage_key: 'seed/service-gestion-image-produit-marque.jpg',
    nom_fichier: 'illustration-gestion-image-produit-marque',
    texte_alternatif: 'Gestion de l’image de produit et de marque — illustration CONCAM',
    largeur: 1400,
    hauteur: 933,
    poids: 40000,
  },
  {
    id: '11111111-1111-4111-8111-111111111528',
    type: 'image',
    url: '/src/assets/photos/service-capsules-video-institutionnelles.jpg',
    storage_key: 'seed/service-capsules-video-institutionnelles.jpg',
    nom_fichier: 'illustration-capsules-video-institutionnelles',
    texte_alternatif: 'Capsules vidéo institutionnelles — illustration CONCAM',
    largeur: 1400,
    hauteur: 933,
    poids: 40000,
  },
  {
    id: '11111111-1111-4111-8111-111111111529',
    type: 'image',
    url: '/src/assets/photos/service-clips-spots-publicitaires.jpg',
    storage_key: 'seed/service-clips-spots-publicitaires.jpg',
    nom_fichier: 'illustration-clips-spots-publicitaires',
    texte_alternatif: 'Clips et spots publicitaires — illustration CONCAM',
    largeur: 1400,
    hauteur: 933,
    poids: 40000,
  },
  {
    id: '11111111-1111-4111-8111-111111111530',
    type: 'image',
    url: '/src/assets/photos/service-couverture-audiovisuelle-evenements.jpg',
    storage_key: 'seed/service-couverture-audiovisuelle-evenements.jpg',
    nom_fichier: 'illustration-couverture-audiovisuelle-evenements',
    texte_alternatif: 'Couverture audiovisuelle d’événements — illustration CONCAM',
    largeur: 1400,
    hauteur: 933,
    poids: 40000,
  },
  {
    id: '11111111-1111-4111-8111-111111111531',
    type: 'image',
    url: '/src/assets/photos/service-motion-design-et-animation.jpg',
    storage_key: 'seed/service-motion-design-et-animation.jpg',
    nom_fichier: 'illustration-motion-design-et-animation',
    texte_alternatif: 'Motion design et animation — illustration CONCAM',
    largeur: 1400,
    hauteur: 933,
    poids: 40000,
  },
  {
    id: '11111111-1111-4111-8111-111111111532',
    type: 'image',
    url: '/src/assets/photos/service-photographie-professionnelle.jpg',
    storage_key: 'seed/service-photographie-professionnelle.jpg',
    nom_fichier: 'illustration-photographie-professionnelle',
    texte_alternatif: 'Photographie professionnelle — illustration CONCAM',
    largeur: 1400,
    hauteur: 933,
    poids: 40000,
  },
  {
    id: '11111111-1111-4111-8111-111111111533',
    type: 'image',
    url: '/src/assets/photos/service-montage-et-post-production.jpg',
    storage_key: 'seed/service-montage-et-post-production.jpg',
    nom_fichier: 'illustration-montage-et-post-production',
    texte_alternatif: 'Montage et post-production — illustration CONCAM',
    largeur: 1400,
    hauteur: 933,
    poids: 40000,
  },
  {
    id: '11111111-1111-4111-8111-111111111534',
    type: 'image',
    url: '/src/assets/photos/service-sites-web-sur-mesure-full-stack.jpg',
    storage_key: 'seed/service-sites-web-sur-mesure-full-stack.jpg',
    nom_fichier: 'illustration-sites-web-sur-mesure-full-stack',
    texte_alternatif: 'Sites web sur mesure et plateformes full stack — illustration CONCAM',
    largeur: 1400,
    hauteur: 933,
    poids: 40000,
  },
  {
    id: '11111111-1111-4111-8111-111111111535',
    type: 'image',
    url: '/src/assets/photos/service-applications-mobiles.jpg',
    storage_key: 'seed/service-applications-mobiles.jpg',
    nom_fichier: 'illustration-applications-mobiles',
    texte_alternatif: 'Applications mobiles — illustration CONCAM',
    largeur: 1400,
    hauteur: 933,
    poids: 40000,
  },
  {
    id: '11111111-1111-4111-8111-111111111536',
    type: 'image',
    url: '/src/assets/photos/service-logiciels-gestion-interne.jpg',
    storage_key: 'seed/service-logiciels-gestion-interne.jpg',
    nom_fichier: 'illustration-logiciels-gestion-interne',
    texte_alternatif: 'Logiciels de gestion interne et institutionnels — illustration CONCAM',
    largeur: 1400,
    hauteur: 933,
    poids: 40000,
  },
  {
    id: '11111111-1111-4111-8111-111111111537',
    type: 'image',
    url: '/src/assets/photos/service-workflows-internes-automatisation.jpg',
    storage_key: 'seed/service-workflows-internes-automatisation.jpg',
    nom_fichier: 'illustration-workflows-internes-automatisation',
    texte_alternatif: 'Systèmes de workflow interne et automatisation — illustration CONCAM',
    largeur: 1400,
    hauteur: 933,
    poids: 40000,
  },
  // Illustrations « produits vierges » (sans marquage) : conçues dans la charte
  // graphique CONCAM pour représenter les articles vendus prêts à être brandés.
  {
    id: '11111111-1111-4111-8111-111111111511',
    type: 'image',
    url: '/src/assets/photos/produit-stylos-vierge.jpg',
    storage_key: 'seed/produit-stylos-vierge.jpg',
    nom_fichier: 'produit-stylos-vierge.jpg',
    texte_alternatif: 'Stylos vierges sans marquage, prêts à recevoir le logo du client',
    largeur: 1400,
    hauteur: 933,
    poids: 32768,
  },
  {
    id: '11111111-1111-4111-8111-111111111512',
    type: 'image',
    url: '/src/assets/photos/produit-mugs-vierge.jpg',
    storage_key: 'seed/produit-mugs-vierge.jpg',
    nom_fichier: 'produit-mugs-vierge.jpg',
    texte_alternatif: 'Mug blanc vierge sans marquage, prêt à être personnalisé',
    largeur: 1400,
    hauteur: 933,
    poids: 32768,
  },
  {
    id: '11111111-1111-4111-8111-111111111513',
    type: 'image',
    url: '/src/assets/photos/produit-tshirts-vierge.jpg',
    storage_key: 'seed/produit-tshirts-vierge.jpg',
    nom_fichier: 'produit-tshirts-vierge.jpg',
    texte_alternatif: 'T-shirt rouge vierge sans insigne, prêt à recevoir votre marquage',
    largeur: 1400,
    hauteur: 933,
    poids: 35840,
  },
  {
    id: '11111111-1111-4111-8111-111111111514',
    type: 'image',
    url: '/src/assets/photos/produit-casquettes-vierge.jpg',
    storage_key: 'seed/produit-casquettes-vierge.jpg',
    nom_fichier: 'produit-casquettes-vierge.jpg',
    texte_alternatif: 'Casquette bleue vierge sans badge, prête à être brodée',
    largeur: 1400,
    hauteur: 933,
    poids: 33792,
  },
  {
    id: '11111111-1111-4111-8111-111111111515',
    type: 'image',
    url: '/src/assets/photos/produit-sacs-vierge.jpg',
    storage_key: 'seed/produit-sacs-vierge.jpg',
    nom_fichier: 'produit-sacs-vierge.jpg',
    texte_alternatif: 'Sac tote bag vierge sans marquage, prêt à être imprimé',
    largeur: 1400,
    hauteur: 933,
    poids: 35840,
  },
  {
    id: '11111111-1111-4111-8111-111111111516',
    type: 'image',
    url: '/src/assets/photos/produit-cles-usb-vierge.jpg',
    storage_key: 'seed/produit-cles-usb-vierge.jpg',
    nom_fichier: 'produit-cles-usb-vierge.jpg',
    texte_alternatif: 'Clés USB vierges sans gravure, prêtes à recevoir votre logo',
    largeur: 1400,
    hauteur: 933,
    poids: 35840,
  },
  {
    id: '11111111-1111-4111-8111-111111111517',
    type: 'image',
    url: '/src/assets/photos/produit-carnets-vierge.jpg',
    storage_key: 'seed/produit-carnets-vierge.jpg',
    nom_fichier: 'produit-carnets-vierge.jpg',
    texte_alternatif: 'Carnet vierge couverture rigide, prêt à être personnalisé',
    largeur: 1400,
    hauteur: 933,
    poids: 37888,
  },
  // Couvertures réelles du magazine « Réussite » (extraites des PDF d'édition de
  // l'agence) : utilisées par le carrousel rotatif et la frise historique.
  {
    id: '11111111-1111-4111-8111-111111111501',
    type: 'image',
    url: '/src/assets/photos/reussite-couverture-n2.jpg',
    storage_key: 'seed/reussite-couverture-n2.jpg',
    nom_fichier: 'reussite-couverture-n1-octobre-2016.jpg',
    texte_alternatif: 'Couverture du Magazine Réussite N° 001, octobre 2016 — « Ces jeunes millionnaires africains »',
    largeur: 720,
    hauteur: 1005,
    poids: 142360,
  },
  {
    id: '11111111-1111-4111-8111-111111111502',
    type: 'image',
    url: '/src/assets/photos/reussite-couverture-n4.jpg',
    storage_key: 'seed/reussite-couverture-n4.jpg',
    nom_fichier: 'reussite-couverture-n4.jpg',
    texte_alternatif: 'Couverture du Magazine Réussite N° 004 — « Une femme noire émancipée »',
    largeur: 720,
    hauteur: 1018,
    poids: 119788,
  },
  {
    id: '11111111-1111-4111-8111-111111111503',
    type: 'image',
    url: '/src/assets/photos/reussite-couverture-n5.jpg',
    storage_key: 'seed/reussite-couverture-n5.jpg',
    nom_fichier: 'reussite-couverture-n5-2018.jpg',
    texte_alternatif: 'Couverture du Magazine Réussite N° 005, 2018 — « Trois leaders africains »',
    largeur: 720,
    hauteur: 1018,
    poids: 135404,
  },
  {
    id: '11111111-1111-4111-8111-111111111504',
    type: 'image',
    url: '/src/assets/photos/reussite-couverture-n8.jpg',
    storage_key: 'seed/reussite-couverture-n8.jpg',
    nom_fichier: 'reussite-couverture-n8-mars-2020.jpg',
    texte_alternatif: 'Couverture du Magazine Réussite N° 008, mars 2020 — « La jeunesse africaine à la conquête du pouvoir »',
    largeur: 720,
    hauteur: 1005,
    poids: 117867,
  },
  {
    id: '11111111-1111-4111-8111-111111111505',
    type: 'image',
    url: '/src/assets/photos/reussite-couverture-n10.jpg',
    storage_key: 'seed/reussite-couverture-n10.jpg',
    nom_fichier: 'reussite-couverture-n10-avril-2021.jpg',
    texte_alternatif: 'Couverture du Magazine Réussite N° 010, avril 2021 — « Des visionnaires pour de nouveaux défis »',
    largeur: 720,
    hauteur: 1005,
    poids: 130053,
  },
  {
    id: '11111111-1111-4111-8111-111111111106',
    type: 'image',
    url: '/src/assets/photos/concam-logo-rouge.jpg',
    storage_key: 'seed/concam-logo-rouge.jpg',
    nom_fichier: 'logo-concam-rouge.jpg',
    texte_alternatif: 'Logo CONCAM blanc sur fond rouge — marque de l’agence de communication 360°',
    largeur: 960,
    hauteur: 960,
    poids: 16505,
  },
  {
    id: '11111111-1111-4111-8111-111111111201',
    type: 'video',
    url: '/videos/concam-atelier-showreel.mp4',
    storage_key: 'seed/concam-atelier-showreel.mp4',
    nom_fichier: 'concam-atelier-showreel.mp4',
    texte_alternatif: 'Showreel vidéo panoramique des réalisations et ateliers de l’Agence CONCAM à Conakry',
    largeur: 1280,
    hauteur: 720,
    poids: 1240000,
  },
  {
    id: '11111111-1111-4111-8111-111111111202',
    type: 'video',
    url: '/videos/concam-motion-portrait-1.mp4',
    storage_key: 'seed/concam-motion-portrait-1.mp4',
    nom_fichier: 'concam-motion-portrait-1.mp4',
    texte_alternatif: 'Vidéo motion design portrait — Pôle Création, Signalétique et Identité Visuelle CONCAM',
    largeur: 540,
    hauteur: 960,
    poids: 252000,
  },
  {
    id: '11111111-1111-4111-8111-111111111203',
    type: 'video',
    url: '/videos/concam-motion-portrait-2.mp4',
    storage_key: 'seed/concam-motion-portrait-2.mp4',
    nom_fichier: 'concam-motion-portrait-2.mp4',
    texte_alternatif: 'Vidéo motion design portrait — Pôle Marquage, Objets Publicitaires et Magazine Réussite',
    largeur: 540,
    hauteur: 960,
    poids: 245000,
  },
];


/**
 * Illustrations des sous-services : images fournies par l'agence (dossier « exemples concam »),
 * optimisées (1400 px, JPEG). Chaque sous-service concerné affiche l'image de son produit.
 */
export const SEED_MEDIA_SERVICES: SeedMedia[] = [
  {
    id: '11111111-1111-4111-8111-111111111401',
    type: 'image',
    url: '/src/assets/photos/service-stylos-personnalises.jpg',
    storage_key: 'seed/service-stylos-personnalises.jpg',
    nom_fichier: 'illustration-stylos-personnalises.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Stylos personnalisés',
    largeur: 1400,
    hauteur: 1400,
    poids: 89224,
  },
  {
    id: '11111111-1111-4111-8111-111111111402',
    type: 'image',
    url: '/src/assets/photos/service-porte-cles-publicitaires.jpg',
    storage_key: 'seed/service-porte-cles-publicitaires.jpg',
    nom_fichier: 'illustration-porte-cles-publicitaires.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Porte-clés publicitaires',
    largeur: 1400,
    hauteur: 1400,
    poids: 126653,
  },
  {
    id: '11111111-1111-4111-8111-111111111403',
    type: 'image',
    url: '/src/assets/photos/service-cles-usb-personnalisees.jpg',
    storage_key: 'seed/service-cles-usb-personnalisees.jpg',
    nom_fichier: 'illustration-cles-usb-personnalisees.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Clés USB personnalisées',
    largeur: 1400,
    hauteur: 1400,
    poids: 104964,
  },
  {
    id: '11111111-1111-4111-8111-111111111404',
    type: 'image',
    url: '/src/assets/photos/service-mugs-et-tasses-personnalises.jpg',
    storage_key: 'seed/service-mugs-et-tasses-personnalises.jpg',
    nom_fichier: 'illustration-mugs-et-tasses-personnalises.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Mugs et tasses personnalisés',
    largeur: 1400,
    hauteur: 1400,
    poids: 99339,
  },
  {
    id: '11111111-1111-4111-8111-111111111405',
    type: 'image',
    url: '/src/assets/photos/service-t-shirts-et-polos-personnalises.jpg',
    storage_key: 'seed/service-t-shirts-et-polos-personnalises.jpg',
    nom_fichier: 'illustration-t-shirts-et-polos-personnalises.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : T-shirts et polos personnalisés',
    largeur: 1400,
    hauteur: 1400,
    poids: 135905,
  },
  {
    id: '11111111-1111-4111-8111-111111111406',
    type: 'image',
    url: '/src/assets/photos/service-casquettes-et-chapeaux-publicitaires.jpg',
    storage_key: 'seed/service-casquettes-et-chapeaux-publicitaires.jpg',
    nom_fichier: 'illustration-casquettes-et-chapeaux-publicitaires.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Casquettes et chapeaux publicitaires',
    largeur: 1400,
    hauteur: 1400,
    poids: 121215,
  },
  {
    id: '11111111-1111-4111-8111-111111111407',
    type: 'image',
    url: '/src/assets/photos/service-sacs-shopping-et-tote-bags.jpg',
    storage_key: 'seed/service-sacs-shopping-et-tote-bags.jpg',
    nom_fichier: 'illustration-sacs-shopping-et-tote-bags.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Sacs shopping et tote bags',
    largeur: 1400,
    hauteur: 1400,
    poids: 138436,
  },
  {
    id: '11111111-1111-4111-8111-111111111408',
    type: 'image',
    url: '/src/assets/photos/service-agendas-et-carnets-de-notes.jpg',
    storage_key: 'seed/service-agendas-et-carnets-de-notes.jpg',
    nom_fichier: 'illustration-agendas-et-carnets-de-notes.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Agendas et carnets de notes',
    largeur: 1400,
    hauteur: 1400,
    poids: 154793,
  },
  {
    id: '11111111-1111-4111-8111-111111111409',
    type: 'image',
    url: '/src/assets/photos/service-parapluies-publicitaires.jpg',
    storage_key: 'seed/service-parapluies-publicitaires.jpg',
    nom_fichier: 'illustration-parapluies-publicitaires.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Parapluies publicitaires',
    largeur: 1400,
    hauteur: 1400,
    poids: 107066,
  },
  {
    id: '11111111-1111-4111-8111-111111111410',
    type: 'image',
    url: '/src/assets/photos/service-coffrets-cadeaux-entreprise.jpg',
    storage_key: 'seed/service-coffrets-cadeaux-entreprise.jpg',
    nom_fichier: 'illustration-coffrets-cadeaux-entreprise.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Coffrets cadeaux d’entreprise',
    largeur: 1400,
    hauteur: 1400,
    poids: 143233,
  },
  {
    id: '11111111-1111-4111-8111-111111111411',
    type: 'image',
    url: '/src/assets/photos/service-stickers-et-autocollants-decoupes.jpg',
    storage_key: 'seed/service-stickers-et-autocollants-decoupes.jpg',
    nom_fichier: 'illustration-stickers-et-autocollants-decoupes.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Stickers et autocollants découpés',
    largeur: 1400,
    hauteur: 933,
    poids: 92425,
  },
  {
    id: '11111111-1111-4111-8111-111111111412',
    type: 'image',
    url: '/src/assets/photos/service-papier-peint-personnalise.jpg',
    storage_key: 'seed/service-papier-peint-personnalise.jpg',
    nom_fichier: 'illustration-papier-peint-personnalise.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Papier peint personnalisé',
    largeur: 1400,
    hauteur: 933,
    poids: 183981,
  },
  {
    id: '11111111-1111-4111-8111-111111111413',
    type: 'image',
    url: '/src/assets/photos/service-adhesifs-vitrine-et-vitrophanie.jpg',
    storage_key: 'seed/service-adhesifs-vitrine-et-vitrophanie.jpg',
    nom_fichier: 'illustration-adhesifs-vitrine-et-vitrophanie.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Adhésifs vitrine et vitrophanie',
    largeur: 1400,
    hauteur: 933,
    poids: 163326,
  },
  {
    id: '11111111-1111-4111-8111-111111111414',
    type: 'image',
    url: '/src/assets/photos/service-total-covering-et-marquage-vehicules.jpg',
    storage_key: 'seed/service-total-covering-et-marquage-vehicules.jpg',
    nom_fichier: 'illustration-total-covering-et-marquage-vehicules.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Total covering et marquage véhicules',
    largeur: 1400,
    hauteur: 933,
    poids: 117174,
  },
  {
    id: '11111111-1111-4111-8111-111111111415',
    type: 'image',
    url: '/src/assets/photos/service-tableaux-et-toiles-canvas.jpg',
    storage_key: 'seed/service-tableaux-et-toiles-canvas.jpg',
    nom_fichier: 'illustration-tableaux-et-toiles-canvas.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Tableaux et toiles canvas',
    largeur: 1400,
    hauteur: 933,
    poids: 83997,
  },
  {
    id: '11111111-1111-4111-8111-111111111416',
    type: 'image',
    url: '/src/assets/photos/service-lettrage-mural-3d.jpg',
    storage_key: 'seed/service-lettrage-mural-3d.jpg',
    nom_fichier: 'illustration-lettrage-mural-3d.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Lettrage mural 3D',
    largeur: 1400,
    hauteur: 933,
    poids: 73317,
  },
  {
    id: '11111111-1111-4111-8111-111111111417',
    type: 'image',
    url: '/src/assets/photos/service-films-depolis-et-intimite.jpg',
    storage_key: 'seed/service-films-depolis-et-intimite.jpg',
    nom_fichier: 'illustration-films-depolis-et-intimite.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Films dépolis et intimité',
    largeur: 1400,
    hauteur: 933,
    poids: 112405,
  },
  {
    id: '11111111-1111-4111-8111-111111111418',
    type: 'image',
    url: '/src/assets/photos/service-habillage-de-bureaux-et-open-space.jpg',
    storage_key: 'seed/service-habillage-de-bureaux-et-open-space.jpg',
    nom_fichier: 'illustration-habillage-de-bureaux-et-open-space.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Habillage de bureaux et open-space',
    largeur: 1400,
    hauteur: 933,
    poids: 164930,
  },
  {
    id: '11111111-1111-4111-8111-111111111419',
    type: 'image',
    url: '/src/assets/photos/service-decoration-de-stands-interieurs.jpg',
    storage_key: 'seed/service-decoration-de-stands-interieurs.jpg',
    nom_fichier: 'illustration-decoration-de-stands-interieurs.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Décoration de stands intérieurs',
    largeur: 1400,
    hauteur: 933,
    poids: 101914,
  },
  {
    id: '11111111-1111-4111-8111-111111111420',
    type: 'image',
    url: '/src/assets/photos/service-stands-modulaires-et-parapluies.jpg',
    storage_key: 'seed/service-stands-modulaires-et-parapluies.jpg',
    nom_fichier: 'illustration-stands-modulaires-et-parapluies.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Stands modulaires',
    largeur: 1400,
    hauteur: 933,
    poids: 148872,
  },
  {
    id: '11111111-1111-4111-8111-111111111421',
    type: 'image',
    url: '/src/assets/photos/service-comptoirs-accueil-personnalises.jpg',
    storage_key: 'seed/service-comptoirs-accueil-personnalises.jpg',
    nom_fichier: 'illustration-comptoirs-accueil-personnalises.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Comptoirs d’accueil personnalisés',
    largeur: 1400,
    hauteur: 933,
    poids: 134462,
  },
  {
    id: '11111111-1111-4111-8111-111111111422',
    type: 'image',
    url: '/src/assets/photos/service-arches-et-totems-evenementiels.jpg',
    storage_key: 'seed/service-arches-et-totems-evenementiels.jpg',
    nom_fichier: 'illustration-arches-et-totems-evenementiels.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Arches et totems événementiels',
    largeur: 1400,
    hauteur: 933,
    poids: 170322,
  },
  {
    id: '11111111-1111-4111-8111-111111111423',
    type: 'image',
    url: '/src/assets/photos/service-tapis-rouge-et-moquettes-imprimees.jpg',
    storage_key: 'seed/service-tapis-rouge-et-moquettes-imprimees.jpg',
    nom_fichier: 'illustration-tapis-rouge-et-moquettes-imprimees.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Tapis rouge et moquettes imprimées',
    largeur: 1400,
    hauteur: 933,
    poids: 153289,
  },
  {
    id: '11111111-1111-4111-8111-111111111424',
    type: 'image',
    url: '/src/assets/photos/service-bracelets-et-badges-identification.jpg',
    storage_key: 'seed/service-bracelets-et-badges-identification.jpg',
    nom_fichier: 'illustration-bracelets-et-badges-identification.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Bracelets et badges d’identification',
    largeur: 1400,
    hauteur: 933,
    poids: 131787,
  },
  {
    id: '11111111-1111-4111-8111-111111111425',
    type: 'image',
    url: '/src/assets/photos/service-tours-de-cou-lanyards-personnalises.jpg',
    storage_key: 'seed/service-tours-de-cou-lanyards-personnalises.jpg',
    nom_fichier: 'illustration-tours-de-cou-lanyards-personnalises.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Tours de cou (lanyards) personnalisés',
    largeur: 1400,
    hauteur: 933,
    poids: 122509,
  },
  {
    id: '11111111-1111-4111-8111-111111111426',
    type: 'image',
    url: '/src/assets/photos/service-tentes-et-barnums-publicitaires.jpg',
    storage_key: 'seed/service-tentes-et-barnums-publicitaires.jpg',
    nom_fichier: 'illustration-tentes-et-barnums-publicitaires.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Tentes et barnums publicitaires',
    largeur: 1400,
    hauteur: 933,
    poids: 214698,
  },
  {
    id: '11111111-1111-4111-8111-111111111427',
    type: 'image',
    url: '/src/assets/photos/service-kits-complets-conference-seminaire.jpg',
    storage_key: 'seed/service-kits-complets-conference-seminaire.jpg',
    nom_fichier: 'illustration-kits-complets-conference-seminaire.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Kits complets de conférence',
    largeur: 1400,
    hauteur: 933,
    poids: 128337,
  },
  {
    id: '11111111-1111-4111-8111-111111111428',
    type: 'image',
    url: '/src/assets/photos/service-x-banner-et-l-banner.jpg',
    storage_key: 'seed/service-x-banner-et-l-banner.jpg',
    nom_fichier: 'illustration-x-banner-et-l-banner.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : X-Banner et L-Banner',
    largeur: 1400,
    hauteur: 1050,
    poids: 88759,
  },
  {
    id: '11111111-1111-4111-8111-111111111429',
    type: 'image',
    url: '/src/assets/photos/service-drapeaux-publicitaires-beach-flags.jpg',
    storage_key: 'seed/service-drapeaux-publicitaires-beach-flags.jpg',
    nom_fichier: 'illustration-drapeaux-publicitaires-beach-flags.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Drapeaux publicitaires (Beach flags)',
    largeur: 1400,
    hauteur: 1050,
    poids: 149421,
  },
  {
    id: '11111111-1111-4111-8111-111111111430',
    type: 'image',
    url: '/src/assets/photos/service-affiches-grand-format.jpg',
    storage_key: 'seed/service-affiches-grand-format.jpg',
    nom_fichier: 'illustration-affiches-grand-format.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Affiches grand format',
    largeur: 1400,
    hauteur: 1050,
    poids: 182873,
  },
  {
    id: '11111111-1111-4111-8111-111111111431',
    type: 'image',
    url: '/src/assets/photos/service-chevalets-de-rue-et-stop-trottoirs.jpg',
    storage_key: 'seed/service-chevalets-de-rue-et-stop-trottoirs.jpg',
    nom_fichier: 'illustration-chevalets-de-rue-et-stop-trottoirs.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Chevalets de rue et stop-trottoirs',
    largeur: 1400,
    hauteur: 1050,
    poids: 213190,
  },
  {
    id: '11111111-1111-4111-8111-111111111432',
    type: 'image',
    url: '/src/assets/photos/service-porte-brochures-et-presentoirs-comptoir.jpg',
    storage_key: 'seed/service-porte-brochures-et-presentoirs-comptoir.jpg',
    nom_fichier: 'illustration-porte-brochures-et-presentoirs-comptoir.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Porte-brochures et présentoirs de comptoir',
    largeur: 1400,
    hauteur: 1050,
    poids: 139972,
  },
  {
    id: '11111111-1111-4111-8111-111111111433',
    type: 'image',
    url: '/src/assets/photos/service-caissons-lumineux-et-panneaux-retroeclaires.jpg',
    storage_key: 'seed/service-caissons-lumineux-et-panneaux-retroeclaires.jpg',
    nom_fichier: 'illustration-caissons-lumineux-et-panneaux-retroeclaires.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Caissons lumineux et panneaux rétroéclairés',
    largeur: 1400,
    hauteur: 1050,
    poids: 156828,
  },
  {
    id: '11111111-1111-4111-8111-111111111434',
    type: 'image',
    url: '/src/assets/photos/service-totems-exterieurs-et-interieurs.jpg',
    storage_key: 'seed/service-totems-exterieurs-et-interieurs.jpg',
    nom_fichier: 'illustration-totems-exterieurs-et-interieurs.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Totems extérieurs et intérieurs',
    largeur: 1400,
    hauteur: 1050,
    poids: 191706,
  },
  {
    id: '11111111-1111-4111-8111-111111111435',
    type: 'image',
    url: '/src/assets/photos/service-cadres-clic-clac-et-vitrines-affichage.jpg',
    storage_key: 'seed/service-cadres-clic-clac-et-vitrines-affichage.jpg',
    nom_fichier: 'illustration-cadres-clic-clac-et-vitrines-affichage.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Cadres clic-clac et vitrines d’affichage',
    largeur: 1400,
    hauteur: 1050,
    poids: 125750,
  },
  {
    id: '11111111-1111-4111-8111-111111111436',
    type: 'image',
    url: '/src/assets/photos/service-enseignes-lumineuses-led.jpg',
    storage_key: 'seed/service-enseignes-lumineuses-led.jpg',
    nom_fichier: 'illustration-enseignes-lumineuses-led.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Enseignes lumineuses LED',
    largeur: 1400,
    hauteur: 933,
    poids: 120927,
  },
  {
    id: '11111111-1111-4111-8111-111111111437',
    type: 'image',
    url: '/src/assets/photos/service-enseignes-non-lumineuses.jpg',
    storage_key: 'seed/service-enseignes-non-lumineuses.jpg',
    nom_fichier: 'illustration-enseignes-non-lumineuses.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Enseignes non lumineuses',
    largeur: 1400,
    hauteur: 933,
    poids: 116131,
  },
  {
    id: '11111111-1111-4111-8111-111111111438',
    type: 'image',
    url: '/src/assets/photos/service-plaques-professionnelles.jpg',
    storage_key: 'seed/service-plaques-professionnelles.jpg',
    nom_fichier: 'illustration-plaques-professionnelles.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Plaques professionnelles',
    largeur: 1400,
    hauteur: 933,
    poids: 101288,
  },
  {
    id: '11111111-1111-4111-8111-111111111439',
    type: 'image',
    url: '/src/assets/photos/service-panneaux-directionnels-et-flechage.jpg',
    storage_key: 'seed/service-panneaux-directionnels-et-flechage.jpg',
    nom_fichier: 'illustration-panneaux-directionnels-et-flechage.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Panneaux directionnels et fléchage',
    largeur: 1400,
    hauteur: 933,
    poids: 85687,
  },
  {
    id: '11111111-1111-4111-8111-111111111440',
    type: 'image',
    url: '/src/assets/photos/service-signaletique-de-securite-et-incendie.jpg',
    storage_key: 'seed/service-signaletique-de-securite-et-incendie.jpg',
    nom_fichier: 'illustration-signaletique-de-securite-et-incendie.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Signalétique de sécurité et incendie',
    largeur: 1400,
    hauteur: 933,
    poids: 107346,
  },
  {
    id: '11111111-1111-4111-8111-111111111441',
    type: 'image',
    url: '/src/assets/photos/service-totems-directionnels-de-site.jpg',
    storage_key: 'seed/service-totems-directionnels-de-site.jpg',
    nom_fichier: 'illustration-totems-directionnels-de-site.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Totems directionnels de site',
    largeur: 1400,
    hauteur: 933,
    poids: 179333,
  },
  {
    id: '11111111-1111-4111-8111-111111111442',
    type: 'image',
    url: '/src/assets/photos/service-power-banks-personnalises.jpg',
    storage_key: 'seed/service-power-banks-personnalises.jpg',
    nom_fichier: 'illustration-power-banks-personnalises.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Power banks personnalisés',
    largeur: 1400,
    hauteur: 933,
    poids: 78745,
  },
  {
    id: '11111111-1111-4111-8111-111111111443',
    type: 'image',
    url: '/src/assets/photos/service-gourdes-et-bouteilles-isothermes.jpg',
    storage_key: 'seed/service-gourdes-et-bouteilles-isothermes.jpg',
    nom_fichier: 'illustration-gourdes-et-bouteilles-isothermes.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Gourdes et bouteilles isothermes',
    largeur: 1400,
    hauteur: 933,
    poids: 93142,
  },
  {
    id: '11111111-1111-4111-8111-111111111444',
    type: 'image',
    url: '/src/assets/photos/service-signaletique-decorative-sur-mesure.jpg',
    storage_key: 'seed/service-signaletique-decorative-sur-mesure.jpg',
    nom_fichier: 'illustration-signaletique-decorative-sur-mesure.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Signalétique décorative sur mesure',
    largeur: 1400,
    hauteur: 933,
    poids: 122339,
  },
  {
    id: '11111111-1111-4111-8111-111111111445',
    type: 'image',
    url: '/src/assets/photos/service-photocall-et-murs-images.jpg',
    storage_key: 'seed/service-photocall-et-murs-images.jpg',
    nom_fichier: 'illustration-photocall-et-murs-images.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Photocall et murs d’images',
    largeur: 1400,
    hauteur: 933,
    poids: 162834,
  },
  {
    id: '11111111-1111-4111-8111-111111111446',
    type: 'image',
    url: '/src/assets/photos/service-roll-up-kakemono-enrouleur.jpg',
    storage_key: 'seed/service-roll-up-kakemono-enrouleur.jpg',
    nom_fichier: 'illustration-roll-up-kakemono-enrouleur.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Roll-up (kakémono enrouleur)',
    largeur: 1400,
    hauteur: 933,
    poids: 125096,
  },
  {
    id: '11111111-1111-4111-8111-111111111447',
    type: 'image',
    url: '/src/assets/photos/service-baches-et-banderoles-grand-format.jpg',
    storage_key: 'seed/service-baches-et-banderoles-grand-format.jpg',
    nom_fichier: 'illustration-baches-et-banderoles-grand-format.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Bâches et banderoles grand format',
    largeur: 1400,
    hauteur: 933,
    poids: 213253,
  },
  {
    id: '11111111-1111-4111-8111-111111111448',
    type: 'image',
    url: '/src/assets/photos/service-panneaux-de-chantier-et-palissades.jpg',
    storage_key: 'seed/service-panneaux-de-chantier-et-palissades.jpg',
    nom_fichier: 'illustration-panneaux-de-chantier-et-palissades.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Panneaux de chantier et palissades',
    largeur: 1400,
    hauteur: 933,
    poids: 190593,
  },
  {
    id: '11111111-1111-4111-8111-111111111449',
    type: 'image',
    url: '/src/assets/photos/service-numerotation-et-plaques-de-portes.jpg',
    storage_key: 'seed/service-numerotation-et-plaques-de-portes.jpg',
    nom_fichier: 'illustration-numerotation-et-plaques-de-portes.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Numérotation et plaques de portes',
    largeur: 1400,
    hauteur: 933,
    poids: 77873,
  },
  {
    id: '11111111-1111-4111-8111-111111111450',
    type: 'image',
    url: '/src/assets/photos/service-pylones-et-mats-signaletiques.jpg',
    storage_key: 'seed/service-pylones-et-mats-signaletiques.jpg',
    nom_fichier: 'illustration-pylones-et-mats-signaletiques.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Pylônes et mâts signalétiques',
    largeur: 1400,
    hauteur: 933,
    poids: 189054,
  },
  {
    id: '11111111-1111-4111-8111-111111111451',
    type: 'image',
    url: '/src/assets/photos/service-signaletique-accessible-et-braille.jpg',
    storage_key: 'seed/service-signaletique-accessible-et-braille.jpg',
    nom_fichier: 'illustration-signaletique-accessible-et-braille.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Signalétique accessible et braille',
    largeur: 1400,
    hauteur: 933,
    poids: 109984,
  },
  {
    id: '11111111-1111-4111-8111-111111111452',
    type: 'image',
    url: '/src/assets/photos/service-cartes-de-visite.jpg',
    storage_key: 'seed/service-cartes-de-visite.jpg',
    nom_fichier: 'illustration-cartes-de-visite.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Cartes de visite',
    largeur: 1400,
    hauteur: 933,
    poids: 124818,
  },
  {
    id: '11111111-1111-4111-8111-111111111453',
    type: 'image',
    url: '/src/assets/photos/service-flyers-et-tracts-promotionnels.jpg',
    storage_key: 'seed/service-flyers-et-tracts-promotionnels.jpg',
    nom_fichier: 'illustration-flyers-et-tracts-promotionnels.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Flyers et tracts promotionnels',
    largeur: 1400,
    hauteur: 933,
    poids: 132385,
  },
  {
    id: '11111111-1111-4111-8111-111111111454',
    type: 'image',
    url: '/src/assets/photos/service-depliants-2-ou-3-volets.jpg',
    storage_key: 'seed/service-depliants-2-ou-3-volets.jpg',
    nom_fichier: 'illustration-depliants-2-ou-3-volets.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Dépliants (2 ou 3 volets)',
    largeur: 1400,
    hauteur: 933,
    poids: 138855,
  },
  {
    id: '11111111-1111-4111-8111-111111111455',
    type: 'image',
    url: '/src/assets/photos/service-brochures-et-catalogues-relies.jpg',
    storage_key: 'seed/service-brochures-et-catalogues-relies.jpg',
    nom_fichier: 'illustration-brochures-et-catalogues-relies.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Brochures et catalogues reliés',
    largeur: 1400,
    hauteur: 933,
    poids: 140566,
  },
  {
    id: '11111111-1111-4111-8111-111111111456',
    type: 'image',
    url: '/src/assets/photos/service-papeterie-entreprise.jpg',
    storage_key: 'seed/service-papeterie-entreprise.jpg',
    nom_fichier: 'illustration-papeterie-entreprise.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Papeterie d’entreprise',
    largeur: 1400,
    hauteur: 933,
    poids: 82161,
  },
  {
    id: '11111111-1111-4111-8111-111111111457',
    type: 'image',
    url: '/src/assets/photos/service-chemises-a-rabats-personnalisees.jpg',
    storage_key: 'seed/service-chemises-a-rabats-personnalisees.jpg',
    nom_fichier: 'illustration-chemises-a-rabats-personnalisees.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Chemises à rabats personnalisées',
    largeur: 1400,
    hauteur: 933,
    poids: 101650,
  },
  {
    id: '11111111-1111-4111-8111-111111111458',
    type: 'image',
    url: '/src/assets/photos/service-carnets-autocopiants.jpg',
    storage_key: 'seed/service-carnets-autocopiants.jpg',
    nom_fichier: 'illustration-carnets-autocopiants.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Carnets autocopiants',
    largeur: 1400,
    hauteur: 933,
    poids: 124560,
  },
  {
    id: '11111111-1111-4111-8111-111111111459',
    type: 'image',
    url: '/src/assets/photos/service-calendriers-muraux-et-de-bureau.jpg',
    storage_key: 'seed/service-calendriers-muraux-et-de-bureau.jpg',
    nom_fichier: 'illustration-calendriers-muraux-et-de-bureau.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Calendriers muraux et de bureau',
    largeur: 1400,
    hauteur: 933,
    poids: 153459,
  },
  {
    id: '11111111-1111-4111-8111-111111111460',
    type: 'image',
    url: '/src/assets/photos/service-cartes-invitation-et-faire-part.jpg',
    storage_key: 'seed/service-cartes-invitation-et-faire-part.jpg',
    nom_fichier: 'illustration-cartes-invitation-et-faire-part.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Cartes d’invitation et faire-part',
    largeur: 1400,
    hauteur: 933,
    poids: 149114,
  },
  {
    id: '11111111-1111-4111-8111-111111111461',
    type: 'image',
    url: '/src/assets/photos/service-etiquettes-adhesives-en-planche-ou-rouleau.jpg',
    storage_key: 'seed/service-etiquettes-adhesives-en-planche-ou-rouleau.jpg',
    nom_fichier: 'illustration-etiquettes-adhesives-en-planche-ou-rouleau.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Étiquettes adhésives',
    largeur: 1400,
    hauteur: 933,
    poids: 161521,
  },
  {
    id: '11111111-1111-4111-8111-111111111462',
    type: 'image',
    url: '/src/assets/photos/service-magazine-reussite-insertions-et-publireportages.jpg',
    storage_key: 'seed/service-magazine-reussite-insertions-et-publireportages.jpg',
    nom_fichier: 'illustration-magazine-reussite-insertions-et-publireportages.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Magazine « Réussite » — insertions publicitaires',
    largeur: 1400,
    hauteur: 933,
    poids: 174534,
  },
  {
    id: '11111111-1111-4111-8111-111111111463',
    type: 'image',
    url: '/src/assets/photos/service-conception-journaux-internes-et-bulletins.jpg',
    storage_key: 'seed/service-conception-journaux-internes-et-bulletins.jpg',
    nom_fichier: 'illustration-conception-journaux-internes-et-bulletins.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Journaux internes et bulletins d’entreprise',
    largeur: 1400,
    hauteur: 933,
    poids: 173808,
  },
  {
    id: '11111111-1111-4111-8111-111111111464',
    type: 'image',
    url: '/src/assets/photos/service-relations-presse-et-couverture-mediatique.jpg',
    storage_key: 'seed/service-relations-presse-et-couverture-mediatique.jpg',
    nom_fichier: 'illustration-relations-presse-et-couverture-mediatique.jpg',
    texte_alternatif: 'Exemple de réalisation CONCAM : Relations presse et couverture médiatique',
    largeur: 1400,
    hauteur: 933,
    poids: 156270,
  },
];

export const SUB_SERVICE_IMAGES = [
  { familleSlug: 'objets-publicitaires', subSlug: 'stylos-personnalises', mediaId: '11111111-1111-4111-8111-111111111401' },
  { familleSlug: 'objets-publicitaires', subSlug: 'porte-cles-publicitaires', mediaId: '11111111-1111-4111-8111-111111111402' },
  { familleSlug: 'objets-publicitaires', subSlug: 'cles-usb-personnalisees', mediaId: '11111111-1111-4111-8111-111111111403' },
  { familleSlug: 'objets-publicitaires', subSlug: 'mugs-et-tasses-personnalises', mediaId: '11111111-1111-4111-8111-111111111404' },
  { familleSlug: 'objets-publicitaires', subSlug: 't-shirts-et-polos-personnalises', mediaId: '11111111-1111-4111-8111-111111111405' },
  { familleSlug: 'objets-publicitaires', subSlug: 'casquettes-et-chapeaux-publicitaires', mediaId: '11111111-1111-4111-8111-111111111406' },
  { familleSlug: 'objets-publicitaires', subSlug: 'sacs-shopping-et-tote-bags', mediaId: '11111111-1111-4111-8111-111111111407' },
  { familleSlug: 'objets-publicitaires', subSlug: 'agendas-et-carnets-de-notes', mediaId: '11111111-1111-4111-8111-111111111408' },
  { familleSlug: 'objets-publicitaires', subSlug: 'parapluies-publicitaires', mediaId: '11111111-1111-4111-8111-111111111409' },
  { familleSlug: 'objets-publicitaires', subSlug: 'coffrets-cadeaux-entreprise', mediaId: '11111111-1111-4111-8111-111111111410' },
  { familleSlug: 'decoration-numerique', subSlug: 'stickers-et-autocollants-decoupes', mediaId: '11111111-1111-4111-8111-111111111411' },
  { familleSlug: 'decoration-numerique', subSlug: 'papier-peint-personnalise', mediaId: '11111111-1111-4111-8111-111111111412' },
  { familleSlug: 'decoration-numerique', subSlug: 'adhesifs-vitrine-et-vitrophanie', mediaId: '11111111-1111-4111-8111-111111111413' },
  { familleSlug: 'decoration-numerique', subSlug: 'total-covering-et-marquage-vehicules', mediaId: '11111111-1111-4111-8111-111111111414' },
  { familleSlug: 'decoration-numerique', subSlug: 'tableaux-et-toiles-canvas', mediaId: '11111111-1111-4111-8111-111111111415' },
  { familleSlug: 'decoration-numerique', subSlug: 'lettrage-mural-3d', mediaId: '11111111-1111-4111-8111-111111111416' },
  { familleSlug: 'decoration-numerique', subSlug: 'films-depolis-et-intimite', mediaId: '11111111-1111-4111-8111-111111111417' },
  { familleSlug: 'decoration-numerique', subSlug: 'habillage-de-bureaux-et-open-space', mediaId: '11111111-1111-4111-8111-111111111418' },
  { familleSlug: 'decoration-numerique', subSlug: 'decoration-de-stands-interieurs', mediaId: '11111111-1111-4111-8111-111111111419' },
  { familleSlug: 'salon-et-evenementiel', subSlug: 'stands-modulaires-et-parapluies', mediaId: '11111111-1111-4111-8111-111111111420' },
  { familleSlug: 'salon-et-evenementiel', subSlug: 'comptoirs-accueil-personnalises', mediaId: '11111111-1111-4111-8111-111111111421' },
  { familleSlug: 'salon-et-evenementiel', subSlug: 'arches-et-totems-evenementiels', mediaId: '11111111-1111-4111-8111-111111111422' },
  { familleSlug: 'salon-et-evenementiel', subSlug: 'tapis-rouge-et-moquettes-imprimees', mediaId: '11111111-1111-4111-8111-111111111423' },
  { familleSlug: 'salon-et-evenementiel', subSlug: 'bracelets-et-badges-identification', mediaId: '11111111-1111-4111-8111-111111111424' },
  { familleSlug: 'salon-et-evenementiel', subSlug: 'tours-de-cou-lanyards-personnalises', mediaId: '11111111-1111-4111-8111-111111111425' },
  { familleSlug: 'salon-et-evenementiel', subSlug: 'tentes-et-barnums-publicitaires', mediaId: '11111111-1111-4111-8111-111111111426' },
  { familleSlug: 'salon-et-evenementiel', subSlug: 'kits-complets-conference-seminaire', mediaId: '11111111-1111-4111-8111-111111111427' },
  { familleSlug: 'presentoirs-et-affichage', subSlug: 'x-banner-et-l-banner', mediaId: '11111111-1111-4111-8111-111111111428' },
  { familleSlug: 'presentoirs-et-affichage', subSlug: 'drapeaux-publicitaires-beach-flags', mediaId: '11111111-1111-4111-8111-111111111429' },
  { familleSlug: 'presentoirs-et-affichage', subSlug: 'affiches-grand-format', mediaId: '11111111-1111-4111-8111-111111111430' },
  { familleSlug: 'presentoirs-et-affichage', subSlug: 'chevalets-de-rue-et-stop-trottoirs', mediaId: '11111111-1111-4111-8111-111111111431' },
  { familleSlug: 'presentoirs-et-affichage', subSlug: 'porte-brochures-et-presentoirs-comptoir', mediaId: '11111111-1111-4111-8111-111111111432' },
  { familleSlug: 'presentoirs-et-affichage', subSlug: 'caissons-lumineux-et-panneaux-retroeclaires', mediaId: '11111111-1111-4111-8111-111111111433' },
  { familleSlug: 'presentoirs-et-affichage', subSlug: 'totems-exterieurs-et-interieurs', mediaId: '11111111-1111-4111-8111-111111111434' },
  { familleSlug: 'presentoirs-et-affichage', subSlug: 'cadres-clic-clac-et-vitrines-affichage', mediaId: '11111111-1111-4111-8111-111111111435' },
  { familleSlug: 'signaletique-entreprise', subSlug: 'enseignes-lumineuses-led', mediaId: '11111111-1111-4111-8111-111111111436' },
  { familleSlug: 'signaletique-entreprise', subSlug: 'enseignes-non-lumineuses', mediaId: '11111111-1111-4111-8111-111111111437' },
  { familleSlug: 'signaletique-entreprise', subSlug: 'plaques-professionnelles', mediaId: '11111111-1111-4111-8111-111111111438' },
  { familleSlug: 'signaletique-entreprise', subSlug: 'panneaux-directionnels-et-flechage', mediaId: '11111111-1111-4111-8111-111111111439' },
  { familleSlug: 'signaletique-entreprise', subSlug: 'signaletique-de-securite-et-incendie', mediaId: '11111111-1111-4111-8111-111111111440' },
  { familleSlug: 'signaletique-entreprise', subSlug: 'totems-directionnels-de-site', mediaId: '11111111-1111-4111-8111-111111111441' },
  { familleSlug: 'objets-publicitaires', subSlug: 'power-banks-personnalises', mediaId: '11111111-1111-4111-8111-111111111442' },
  { familleSlug: 'objets-publicitaires', subSlug: 'gourdes-et-bouteilles-isothermes', mediaId: '11111111-1111-4111-8111-111111111443' },
  { familleSlug: 'decoration-numerique', subSlug: 'signaletique-decorative-sur-mesure', mediaId: '11111111-1111-4111-8111-111111111444' },
  { familleSlug: 'salon-et-evenementiel', subSlug: 'photocall-et-murs-images', mediaId: '11111111-1111-4111-8111-111111111445' },
  { familleSlug: 'presentoirs-et-affichage', subSlug: 'roll-up-kakemono-enrouleur', mediaId: '11111111-1111-4111-8111-111111111446' },
  { familleSlug: 'presentoirs-et-affichage', subSlug: 'baches-et-banderoles-grand-format', mediaId: '11111111-1111-4111-8111-111111111447' },
  { familleSlug: 'presentoirs-et-affichage', subSlug: 'panneaux-de-chantier-et-palissades', mediaId: '11111111-1111-4111-8111-111111111448' },
  { familleSlug: 'signaletique-entreprise', subSlug: 'numerotation-et-plaques-de-portes', mediaId: '11111111-1111-4111-8111-111111111449' },
  { familleSlug: 'signaletique-entreprise', subSlug: 'pylones-et-mats-signaletiques', mediaId: '11111111-1111-4111-8111-111111111450' },
  { familleSlug: 'signaletique-entreprise', subSlug: 'signaletique-accessible-et-braille', mediaId: '11111111-1111-4111-8111-111111111451' },
  { familleSlug: 'impression-papier', subSlug: 'cartes-de-visite', mediaId: '11111111-1111-4111-8111-111111111452' },
  { familleSlug: 'impression-papier', subSlug: 'flyers-et-tracts-promotionnels', mediaId: '11111111-1111-4111-8111-111111111453' },
  { familleSlug: 'impression-papier', subSlug: 'depliants-2-ou-3-volets', mediaId: '11111111-1111-4111-8111-111111111454' },
  { familleSlug: 'impression-papier', subSlug: 'brochures-et-catalogues-relies', mediaId: '11111111-1111-4111-8111-111111111455' },
  { familleSlug: 'impression-papier', subSlug: 'papeterie-entreprise', mediaId: '11111111-1111-4111-8111-111111111456' },
  { familleSlug: 'impression-papier', subSlug: 'chemises-a-rabats-personnalisees', mediaId: '11111111-1111-4111-8111-111111111457' },
  { familleSlug: 'impression-papier', subSlug: 'carnets-autocopiants', mediaId: '11111111-1111-4111-8111-111111111458' },
  { familleSlug: 'impression-papier', subSlug: 'calendriers-muraux-et-de-bureau', mediaId: '11111111-1111-4111-8111-111111111459' },
  { familleSlug: 'impression-papier', subSlug: 'cartes-invitation-et-faire-part', mediaId: '11111111-1111-4111-8111-111111111460' },
  { familleSlug: 'impression-papier', subSlug: 'etiquettes-adhesives-en-planche-ou-rouleau', mediaId: '11111111-1111-4111-8111-111111111461' },
  { familleSlug: 'presse-et-medias', subSlug: 'magazine-reussite-insertions-et-publireportages', mediaId: '11111111-1111-4111-8111-111111111505' },
  { familleSlug: 'presse-et-medias', subSlug: 'conception-journaux-internes-et-bulletins', mediaId: '11111111-1111-4111-8111-111111111463' },
  { familleSlug: 'presse-et-medias', subSlug: 'relations-presse-et-couverture-mediatique', mediaId: '11111111-1111-4111-8111-111111111464' },
  { familleSlug: 'conseil-en-communication', subSlug: 'elaboration-plan-de-communication', mediaId: '11111111-1111-4111-8111-111111111524' },
  { familleSlug: 'conseil-en-communication', subSlug: 'elaboration-strategie-communication', mediaId: '11111111-1111-4111-8111-111111111525' },
  { familleSlug: 'conseil-en-communication', subSlug: 'gestion-image-personnalite', mediaId: '11111111-1111-4111-8111-111111111526' },
  { familleSlug: 'conseil-en-communication', subSlug: 'gestion-image-produit-marque', mediaId: '11111111-1111-4111-8111-111111111527' },
  { familleSlug: 'creation-contenu-audiovisuel', subSlug: 'capsules-video-institutionnelles', mediaId: '11111111-1111-4111-8111-111111111528' },
  { familleSlug: 'creation-contenu-audiovisuel', subSlug: 'clips-spots-publicitaires', mediaId: '11111111-1111-4111-8111-111111111529' },
  { familleSlug: 'creation-contenu-audiovisuel', subSlug: 'couverture-audiovisuelle-evenements', mediaId: '11111111-1111-4111-8111-111111111530' },
  { familleSlug: 'creation-contenu-audiovisuel', subSlug: 'motion-design-et-animation', mediaId: '11111111-1111-4111-8111-111111111531' },
  { familleSlug: 'creation-contenu-audiovisuel', subSlug: 'photographie-professionnelle', mediaId: '11111111-1111-4111-8111-111111111532' },
  { familleSlug: 'creation-contenu-audiovisuel', subSlug: 'montage-et-post-production', mediaId: '11111111-1111-4111-8111-111111111533' },
  { familleSlug: 'services-digitaux', subSlug: 'sites-web-sur-mesure-full-stack', mediaId: '11111111-1111-4111-8111-111111111534' },
  { familleSlug: 'services-digitaux', subSlug: 'applications-mobiles', mediaId: '11111111-1111-4111-8111-111111111535' },
  { familleSlug: 'services-digitaux', subSlug: 'logiciels-gestion-interne', mediaId: '11111111-1111-4111-8111-111111111536' },
  { familleSlug: 'services-digitaux', subSlug: 'workflows-internes-automatisation', mediaId: '11111111-1111-4111-8111-111111111537' },
] as const;

// Couvertures de familles remplacées par une vraie illustration (quand la couverture
// actuelle est encore celle du jeu de démonstration initial).
export const FAMILY_COVER_UPDATES = [
  { familleSlug: 'decoration-numerique', mediaId: '11111111-1111-4111-8111-111111111416' }, // lettrage mural 3D
  { familleSlug: 'salon-et-evenementiel', mediaId: '11111111-1111-4111-8111-111111111420' }, // stand modulaire
  { familleSlug: 'presentoirs-et-affichage', mediaId: '11111111-1111-4111-8111-111111111430' }, // affiches grand format
  { familleSlug: 'signaletique-entreprise', mediaId: '11111111-1111-4111-8111-111111111436' }, // enseignes LED
  { familleSlug: 'impression-papier', mediaId: '11111111-1111-4111-8111-111111111458' }, // feuilles de papier (carnets autocopiants)
  { familleSlug: 'presse-et-medias', mediaId: '11111111-1111-4111-8111-111111111505' }, // vraie couverture Réussite n°10
] as const;

export const SEED_FAMILIES: SeedFamily[] = [
  {
    id: '22222222-2222-4222-8222-222222222201',
    slug: 'objets-publicitaires',
    nom: 'Objets publicitaires',
    pole: 'Marquage et Impression',
    position: 1,
    resume: 'Textiles brodés, clés USB, stylos, mugs et coffrets cadeaux d’entreprise personnalisés.',
    description_longue:
      'Renforcez durablement la présence de votre marque auprès de vos clients, partenaires et collaborateurs. Notre atelier de marquage maîtrise la sérigraphie, la tampographie, la gravure laser, la broderie et la sublimation pour transformer chaque objet du quotidien en ambassadeur fidèle de votre identité visuelle.',
    media_couverture_id: '11111111-1111-4111-8111-111111111103',
  },
  {
    id: '22222222-2222-4222-8222-222222222202',
    slug: 'decoration-numerique',
    nom: 'Décoration numérique',
    pole: 'Création et Design',
    position: 5,
    resume: 'Vitrophanie, total covering véhicules, stickers découpés et habillage mural sur mesure.',
    description_longue:
      'Habillez vos espaces professionnels, vitrines commerciales et flottes automobiles avec des impressions numériques haute définition résistantes au climat tropical. Du lettrage mural en relief au papier peint personnalisé, nos équipes assurent la conception graphique, l’impression grand format et la pose soignée sur site.',
    media_couverture_id: '11111111-1111-4111-8111-111111111101',
  },
  {
    id: '22222222-2222-4222-8222-222222222203',
    slug: 'salon-et-evenementiel',
    nom: 'Forums, séminaires et événementiel',
    pole: 'Marquage et Impression',
    position: 3,
    resume: 'Stands modulaires, comptoirs d’accueil, photocalls, badges et kits de conférence.',
    description_longue:
      'Faites rayonner votre institution lors des foires, forums économiques, inaugurations et séminaires à Conakry et dans toute la sous-région. CONCAM conçoit et déploie des structures légères, réutilisables et prêtes à installer pour garantir une visibilité immédiate et mémorable à chaque prise de parole.',
    media_couverture_id: '11111111-1111-4111-8111-111111111104',
  },
  {
    id: '22222222-2222-4222-8222-222222222204',
    slug: 'presentoirs-et-affichage',
    nom: 'Présentoirs et affichage',
    pole: 'Marquage et Impression',
    position: 4,
    resume: 'Roll-ups, drapeaux oriflammes, bâches grand format, caissons lumineux et totems.',
    description_longue:
      'Captez l’attention en intérieur comme en extérieur grâce à une gamme complète de supports d’affichage grand format. Nos structures aluminium et nos toiles haute résistance offrent un rendu colorimétrique fidèle à votre charte graphique et une excellente tenue mécanique dans le temps.',
    media_couverture_id: '11111111-1111-4111-8111-111111111104',
  },
  {
    id: '22222222-2222-4222-8222-222222222205',
    slug: 'signaletique-entreprise',
    nom: 'Signalétique d’entreprise',
    pole: 'Création et Design',
    position: 7,
    resume: 'Enseignes LED, plaques professionnelles, fléchage directionnel et sécurité incendie.',
    description_longue:
      'Structurez l’accueil, l’orientation et la sécurité au sein de vos sièges sociaux, banques, mines, hôtels et administrations. De l’enseigne lumineuse de façade aux plaques de portes et plans d’évacuation normalisés, nos réalisations conjuguent robustesse industrielle et élégance architecturale.',
    media_couverture_id: '11111111-1111-4111-8111-111111111105',
  },
  {
    id: '22222222-2222-4222-8222-222222222206',
    slug: 'impression-papier',
    nom: 'Impression papier',
    pole: 'Marquage et Impression',
    position: 2,
    resume: 'Cartes de visite, flyers, brochures reliées, papeterie, chemises à rabats et carnets.',
    description_longue:
      'L’imprimerie numérique et offset au service de votre crédibilité commerciale. Nous sélectionnons des papiers couchés, texturés ou recyclés et proposons des finitions haut de gamme — pelliculage mat ou soft-touch, vernis sélectif, dorure à chaud, reliure dos carré collé — pour sublimer tous vos imprimés.',
    media_couverture_id: '11111111-1111-4111-8111-111111111102',
  },
  {
    id: '22222222-2222-4222-8222-222222222207',
    slug: 'presse-et-medias',
    nom: 'Presse et médias',
    pole: 'Création et Design',
    position: 6,
    resume: 'Magazine Réussite, publi-reportages, journaux internes et couverture éditoriale.',
    description_longue:
      'Éditrice du magazine « Réussite » depuis octobre 2016, l’Agence CONCAM met son expertise journalistique et éditoriale au service des dirigeants, entrepreneurs et institutions. Nous accompagnons la conception de vos journaux internes, bilans annuels et campagnes de visibilité presse à forte valeur ajoutée.',
    media_couverture_id: '11111111-1111-4111-8111-111111111106',
  },
  {
    id: '22222222-2222-4222-8222-222222222210',
    slug: 'conseil-en-communication',
    nom: 'Conseil en communication',
    pole: 'Création et Design',
    position: 1,
    resume: 'Plan et stratégie de communication, gestion de l’image des personnalités et des produits : le conseil qui structure votre discours et renforce votre image.',
    description_longue:
      'La réussite d’une communication commence par une feuille de route claire. Nos consultants élaborent votre plan et votre stratégie de communication, cadencent vos temps forts, sélectionnent les bons supports et assurent la gestion de l’image des personnalités comme des produits. Un accompagnement de bout en bout, du diagnostic initial à l’évaluation des retombées.',
    media_couverture_id: '11111111-1111-4111-8111-111111111521',
  },
  {
    id: '22222222-2222-4222-8222-222222222211',
    slug: 'creation-contenu-audiovisuel',
    nom: 'Création de contenu audiovisuel',
    pole: 'Création et Design',
    position: 9,
    resume: 'Production audiovisuelle intégrale : capsules, clips, couverture d’événements, motion design, photographie et post-production au service de votre image.',
    description_longue:
      'Du script au montage final, notre studio produit vos contenus audiovisuels : capsules institutionnelles, clips et spots publicitaires, couvertures d’événements, motion design, photographie professionnelle et post-production soignée. Des images qui parlent, diffusables à la télévision, sur les réseaux et lors de vos temps forts.',
    media_couverture_id: '11111111-1111-4111-8111-111111111522',
  },
  {
    id: '22222222-2222-4222-8222-222222222212',
    slug: 'services-digitaux',
    nom: 'Services digitaux',
    pole: 'Création et Design',
    position: 10,
    resume: 'Sites web sur mesure avec tableaux de bord, applications mobiles, logiciels de gestion et workflows internes — en ligne comme hors ligne.',
    description_longue:
      'CONCAM conçoit et développe vos outils digitaux : sites web et plateformes full stack avec tableaux de bord, applications mobiles, logiciels de gestion interne ou institutionnels fonctionnant en ligne comme hors ligne, et systèmes de workflow qui automatisent vos process. Une équipe unique qui parle autant design que données.',
    media_couverture_id: '11111111-1111-4111-8111-111111111523',
  },
];

// Répartition historique des 68 sous-services d'origine (les 14 sous-services des 3
// objets-publicitaires: 12
// decoration-numerique: 10
// salon-et-evenementiel: 9
// presentoirs-et-affichage: 11
// signaletique-entreprise: 13
// impression-papier: 10
// presse-et-medias: 3
// nouvelles familles portent le catalogue à 82) :
export const SEED_SUB_SERVICES: SeedSubService[] = [
  // 1. OBJETS PUBLICITAIRES (12)
  {
    familleSlug: 'objets-publicitaires',
    slug: 'stylos-personnalises',
    nom: 'Stylos personnalisés',
    description:
      'Indispensables lors des séminaires, signatures et campagnes terrain, nos stylos publicitaires assurent une visibilité quotidienne à votre marque. Disponibles en corps plastique recyclé, métal brossé ou finition soft-touch avec attributs chromés. Le marquage par tampographie haute précision ou gravure laser restitue fidèlement votre logo même sur les tracés les plus fins.',
    options: [
      { label: 'Matières', valeurs: ['ABS brillant', 'Métal gravé', 'Bambou écologique', 'Soft-touch'] },
      { label: 'Technique de marquage', valeurs: ['Tampographie 1-4 couleurs', 'Gravure laser', 'Impression UV'] },
      { label: 'Conditionnement', valeurs: ['Boîte de 50', 'Boîte de 100', 'Étui individuel VIP'] },
    ],
    usages: ['Entreprises', 'Formations', 'Événements', 'Cadeaux'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 'porte-cles-publicitaires',
    nom: 'Porte-clés publicitaires',
    description:
      'Utiles et durables, les porte-clés personnalisés accompagnent vos clients à chaque déplacement. Nous proposons des modèles en métal chromé, cuir synthétique, acrylique transparent ou PVC souple moulé sur mesure à la forme de votre logo. Chaque pièce bénéficie d’une finition soignée et d’un anneau renforcé pour une tenue irréprochable dans le temps.',
    options: [
      { label: 'Matériaux', valeurs: ['Métal & simili-cuir', 'Acier brossé', 'PVC souple 2D/3D', 'Acrylique'] },
      { label: 'Marquage', valeurs: ['Gravure laser', 'Doming résine', 'Impression quadri'] },
      { label: 'Quantités minimales', valeurs: ['50 pièces', '100 pièces', '500 pièces'] },
    ],
    usages: ['Entreprises', 'Fidélisation', 'Cadeaux', 'Événements'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 'cles-usb-personnalisees',
    nom: 'Clés USB personnalisées',
    description:
      'Support idéal pour remettre vos dossiers de presse, rapports annuels, catalogues ou supports de formation. Nos clés USB sont équipées de puces mémoire certifiées garantissant des débits fiables et durables. Vous pouvez choisir entre les formats carte de visite ultra-plate, pivotante classique, métal gravé ou bois naturel avec pré-chargement possible de vos fichiers.',
    options: [
      { label: 'Capacités mémoire', valeurs: ['8 Go', '16 Go', '32 Go', '64 Go'] },
      { label: 'Modèles', valeurs: ['Twister métal/gomme', 'Carte crédit slim', 'Métal élégance', 'Bambou'] },
      { label: 'Personnalisation', valeurs: ['Impression UV quadri', 'Gravure laser', 'Pré-chargement données'] },
    ],
    usages: ['Entreprises', 'Formations', 'Événements', 'Cadeaux'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 'mugs-et-tasses-personnalises',
    nom: 'Mugs et tasses personnalisés',
    description:
      'Parfaits pour équiper vos bureaux ou offrir un souvenir chaleureux à vos clients et partenaires. Nos mugs en céramique haute qualité résistent parfaitement aux lavages répétés tout en conservant l’éclat de vos visuels. Disponibles en blanc pur, intérieur coloré rouge CONCAM ou modèle magique thermoréactif révélant votre message au contact de la chaleur.',
    options: [
      { label: 'Modèles', valeurs: ['Céramique 330 ml blanc', 'Intérieur & anse rouge', 'Mug magique noir', 'Tasse espresso'] },
      { label: 'Impression', valeurs: ['Sublimation panoramique', 'Sérigraphie', 'Emballage boîte individuelle'] },
    ],
    usages: ['Entreprises', 'Cadeaux', 'Fidélisation'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 't-shirts-et-polos-personnalises',
    nom: 'T-shirts et polos personnalisés',
    description:
      'Unifiez l’image de vos équipes sur le terrain, en boutique ou lors de campagnes promotionnelles d’envergure. Nous fournissons des t-shirts 100 % coton peigné et des polos en maille piquée respirante adaptés au climat guinéen. Le marquage est réalisé en broderie haute densité, flocage flex ou sérigraphie multi-couleurs sur poitrine, dos et manches.',
    options: [
      { label: 'Tailles disponibles', valeurs: ['S', 'M', 'L', 'XL', '2XL', '3XL'] },
      { label: 'Coloris principaux', valeurs: ['Blanc', 'Rouge CONCAM', 'Noir', 'Gris anthracite', 'Bleu marine'] },
      { label: 'Marquage', valeurs: ['Broderie cœur & dos', 'Sérigraphie', 'Transfert DTF haute tenue'] },
    ],
    usages: ['Entreprises', 'Événements', 'Formations'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 'casquettes-et-chapeaux-publicitaires',
    nom: 'Casquettes et chapeaux publicitaires',
    description:
      'Visibles de loin lors des opérations extérieures, événements sportifs et caravanes commerciales. Nos casquettes à 5 ou 6 panneaux en coton brossé lourd offrent un confort optimal et un réglage arrière par boucle métallique ou velcro. La personnalisation en broderie 3D ou transfert garantit une excellente tenue sous le soleil.',
    options: [
      { label: 'Modèles', valeurs: ['5 panneaux coton', '6 panneaux brodée', 'Trucker filet', 'Bob événementiel'] },
      { label: 'Coloris', valeurs: ['Rouge', 'Blanc', 'Noir', 'Bicolore sur mesure'] },
      { label: 'Finition', valeurs: ['Broderie plate', 'Broderie 3D relief', 'Transfert sérigraphique'] },
    ],
    usages: ['Événements', 'Entreprises', 'Fidélisation'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 'sacs-shopping-et-tote-bags',
    nom: 'Sacs shopping et tote bags',
    description:
      'Offrez un contenant réutilisable et valorisant lors de vos forums, conférences et remises de dossiers. Nous réalisons des tote bags en toile de coton épaisse, des sacs non-tissés économiques et des sacs papier kraft pelliculés à poignées cordelières. Chaque sac devient un support publicitaire mobile circulant dans toute la ville de Conakry.',
    options: [
      { label: 'Matières', valeurs: ['Coton 140-280 g/m²', 'Intissé (non-woven)', 'Kraft luxe pelliculé'] },
      { label: 'Formats', valeurs: ['38 x 42 cm standard', 'À soufflet large', 'Format bouteille / dossier'] },
      { label: 'Impression', valeurs: ['Sérigraphie 1 à 4 couleurs', 'Quadri numérique'] },
    ],
    usages: ['Événements', 'Formations', 'Entreprises', 'Fidélisation'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 'agendas-et-carnets-de-notes',
    nom: 'Agendas et carnets de notes',
    description:
      'Le cadeau d’affaires de fin d’année par excellence pour accompagner dirigeants et partenaires tout au long de l’exercice. Couverture rigide en simili-cuir ou carton texturé avec élastique de fermeture, ruban marque-page et pages intérieures personnalisables aux couleurs de votre entreprise. Le marquage à chaud en creux ou dorure confère un prestige immédiat.',
    options: [
      { label: 'Formats', valeurs: ['A4 Direction', 'A5 Classique', 'Poche A6'] },
      { label: 'Personnalisation', valeurs: ['Embossage à chaud', 'Sérigraphie couverture', 'Pages de garde dédiées'] },
      { label: 'Coloris couverture', valeurs: ['Rouge bordeaux', 'Noir mat', 'Anthracite', 'Blanc'] },
    ],
    usages: ['Cadeaux', 'Entreprises', 'Fidélisation', 'Formations'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 'power-banks-personnalises',
    nom: 'Power banks personnalisés',
    description:
      'Alliez utilité technologique et image moderne grâce à nos batteries externes personnalisées haute capacité. Conçues avec des cellules sécurisées contre les surtensions, elles offrent plusieurs charges complètes pour smartphones et tablettes. Le boîtier en aluminium brossé ou finition caoutchoutée met en valeur votre logo gravé au laser ou lumineux.',
    options: [
      { label: 'Capacités', valeurs: ['5 000 mAh slim', '10 000 mAh standard', '20 000 mAh charge rapide'] },
      { label: 'Connectiques', valeurs: ['USB-C & USB-A', 'Charge sans fil MagSafe', 'Câbles intégrés'] },
      { label: 'Marquage', valeurs: ['Gravure laser rétroéclairée', 'Impression UV'] },
    ],
    usages: ['Cadeaux', 'Entreprises', 'Fidélisation'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 'parapluies-publicitaires',
    nom: 'Parapluies publicitaires',
    description:
      'Indispensables durant la saison des pluies guinéenne, nos parapluies offrent une surface d’exposition exceptionnelle dans les rues de Conakry. Équipés de baleines renforcées anti-vent en fibre de verre et d’une toile pongée imperméable à séchage rapide. Nous imprimons votre identité sur un, deux ou quatre panneaux avec précision et contraste élevé.',
    options: [
      { label: 'Modèles', valeurs: ['Golf grand diamètre 130 cm', 'Ville automatique', 'Pliant compact sac'] },
      { label: 'Zones de marquage', valeurs: ['1 panneau', '2 panneaux opposés', '4 panneaux + fourreau'] },
    ],
    usages: ['Cadeaux', 'Fidélisation', 'Entreprises'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 'gourdes-et-bouteilles-isothermes',
    nom: 'Gourdes et bouteilles isothermes',
    description:
      'Écoresponsables et très appréciées au quotidien, nos gourdes à double paroi en acier inoxydable conservent les boissons fraîches 24 heures et chaudes 12 heures. Leur revêtement thermolaqué mat accepte une gravure laser circulaire élégante qui ne s’efface jamais. Un support idéal pour vos programmes RSE, équipes de terrain et coffrets de bienvenue.',
    options: [
      { label: 'Contenances', valeurs: ['500 ml', '750 ml', '1 Litre'] },
      { label: 'Finitions', valeurs: ['Acier brossé', 'Rouge mat poudré', 'Noir mat', 'Blanc laqué'] },
      { label: 'Marquage', valeurs: ['Gravure laser 360°', 'Impression UV rotative'] },
    ],
    usages: ['Cadeaux', 'Entreprises', 'Événements', 'Fidélisation'],
  },
  {
    familleSlug: 'objets-publicitaires',
    slug: 'coffrets-cadeaux-entreprise',
    nom: 'Coffrets cadeaux d’entreprise',
    description:
      'Composez des coffrets sur mesure réunissant vos objets phares : stylo métal, carnet, clé USB, mug ou bouteille isotherme dans un écrin rigide aimanté avec mousse découpée. Chaque coffret est pensé comme une expérience de marque complète, de la carte de remerciement personnalisée au fourreau extérieur imprimé à vos couleurs.',
    options: [
      { label: 'Compositions types', valeurs: ['Duo Stylo + Carnet', 'Trio Business + Clé USB', 'Coffret Prestige 5 pièces'] },
      { label: 'Écrin', valeurs: ['Boîte aimantée mousse découpée', 'Fourreau imprimé quadri'] },
    ],
    usages: ['Cadeaux', 'Fidélisation', 'Entreprises'],
  },

  // 2. DÉCORATION NUMÉRIQUE (10)
  {
    familleSlug: 'decoration-numerique',
    slug: 'stickers-et-autocollants-decoupes',
    nom: 'Stickers et autocollants découpés',
    description:
      'Imprimés sur vinyle polymère haute durabilité et découpés à la forme exacte de votre visuel grâce à nos traceurs de précision. Résistants à l’eau, aux UV et aux frottements, nos autocollants s’appliquent sur emballages, ordinateurs, équipements industriels ou supports promotionnels. Disponibles en finition brillante, mate ou transparente avec pose facile sans bulles.',
    options: [
      { label: 'Types de vinyle', valeurs: ['Blanc brillant', 'Blanc mat', 'Transparent', 'Haute adhérence'] },
      { label: 'Découpe', valeurs: ['À la forme (mi-chair)', 'À l’unité (pleine chair)', 'En planche'] },
    ],
    usages: ['Entreprises', 'Événements', 'Fidélisation'],
  },
  {
    familleSlug: 'decoration-numerique',
    slug: 'papier-peint-personnalise',
    nom: 'Papier peint personnalisé',
    description:
      'Transformez vos salles de réunion, halls d’accueil et bureaux de direction en espaces immersifs à l’image de votre marque. Nous imprimons sur revêtement mural intissé lavable, sans raccord visible et certifié résistant au feu. Nos graphistes adaptent vos visuels, frises historiques ou motifs géométriques aux dimensions exactes de chaque mur.',
    options: [
      { label: 'Textures', valeurs: ['Lisse mat', 'Grain toile textile', 'Effet béton / sable'] },
      { label: 'Prestation', valeurs: ['Création graphique + impression', 'Pose complète par nos équipes'] },
    ],
    usages: ['Entreprises', 'Événements'],
  },
  {
    familleSlug: 'decoration-numerique',
    slug: 'adhesifs-vitrine-et-vitrophanie',
    nom: 'Adhésifs vitrine et vitrophanie',
    description:
      'Valorisez vos façades commerciales, agences bancaires et points de vente tout en informant les passants sur vos horaires et offres. Nous réalisons des vinyles micro-perforés laissant passer la lumière intérieure, du lettrage découpé dans la masse et des visuels grand format posés par l’intérieur ou l’extérieur. Une communication visuelle percutante dès le premier regard.',
    options: [
      { label: 'Supports', valeurs: ['Vinyle micro-perforé One-Way', 'Lettrage teinté masse', 'Vinyle plein quadri'] },
      { label: 'Protection', valeurs: ['Lamination anti-UV mate ou brillante'] },
    ],
    usages: ['Entreprises', 'Événements'],
  },
  {
    familleSlug: 'decoration-numerique',
    slug: 'total-covering-et-marquage-vehicules',
    nom: 'Total covering et marquage véhicules',
    description:
      'Transformez chaque véhicule de votre flotte — berlines, pick-up, utilitaires ou camions — en panneau publicitaire mobile à travers toute la Guinée. Nous utilisons exclusivement des films coulés conformables haute performance épousant courbes et nervures sans décollement. Du simple marquage lettré sur portières au total covering intégral, la pose est réalisée dans nos ateliers dédiés.',
    options: [
      { label: 'Formules', valeurs: ['Kit lettrage simple', 'Semi-covering latéral & arrière', 'Total covering intégral'] },
      { label: 'Film utilisé', valeurs: ['Vinyle coulé 3M / Avery anti-UV', 'Micro-perforé lunette arrière'] },
    ],
    usages: ['Entreprises', 'Événements'],
  },
  {
    familleSlug: 'decoration-numerique',
    slug: 'tableaux-et-toiles-canvas',
    nom: 'Tableaux et toiles canvas',
    description:
      'Mettez en scène vos photographies de réalisations, portraits institutionnels ou visuels artistiques sur véritable toile de coton tendue sur châssis bois. Nos encres pigmentaires offrent des noirs profonds, des rouges intenses et une fidélité muséale sans reflet. Idéal pour habiller durablement vos couloirs, salles d’attente et bureaux exécutifs.',
    options: [
      { label: 'Formats standards', valeurs: ['40 x 60 cm', '60 x 90 cm', '80 x 120 cm', 'Triptyque sur mesure'] },
      { label: 'Châssis', valeurs: ['Bois épaisseur 2 cm', 'Bois galerie 4 cm', 'Caisse américaine'] },
    ],
    usages: ['Entreprises', 'Cadeaux'],
  },
  {
    familleSlug: 'decoration-numerique',
    slug: 'lettrage-mural-3d',
    nom: 'Lettrage mural 3D',
    description:
      'Donnez du relief et de la prestance à votre logo dès l’entrée de votre siège social ou de votre salle de conférence. Découpé numériquement au laser ou à la fraiseuse CNC dans du PVC expansé, du Plexiglas teinté ou de l’aluminium composite brossé. Le montage s’effectue au millimètre près sur gabarit de pose, directement collé ou monté sur entretoises.',
    options: [
      { label: 'Matériaux', valeurs: ['PVC Forex 10 à 20 mm', 'Plexiglas brillant', 'Alucobond brossé or/argent/rouge'] },
      { label: 'Fixation', valeurs: ['Adhésif double-face industriel', 'Entretoises inox déportées'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'decoration-numerique',
    slug: 'films-depolis-et-intimite',
    nom: 'Films dépolis et intimité',
    description:
      'Préservez la confidentialité de vos salles de réunion et bureaux vitrés sans sacrifier la luminosité naturelle. Le film dépoli effet verre sablé peut être posé en bande continue, découpé en motifs géométriques ou évidé à la forme de votre logo. Une solution architecturale discrète, élégante et facile à renouveler.',
    options: [
      { label: 'Découpe', valeurs: ['Bandes architecturales', 'Logo évidé en négatif', 'Motifs géométriques sur mesure'] },
      { label: 'Hauteur de laize', valeurs: ['Jusqu’à 152 cm en un seul tenant'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'decoration-numerique',
    slug: 'habillage-de-bureaux-et-open-space',
    nom: 'Habillage de bureaux et open-space',
    description:
      'Créez un environnement de travail stimulant qui reflète la culture et les valeurs de votre organisation. Nous combinons signalétique intérieure, citations murales, fresques graphiques et panneaux acoustiques imprimés pour structurer les open-spaces. Chaque projet fait l’objet d’un relevé de cotes précis et d’une maquette d’intégration en situation réelle.',
    options: [
      { label: 'Éléments inclus', valeurs: ['Visite technique & relevé', 'Planche d’ambiance 3D', 'Fabrication & pose week-end'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'decoration-numerique',
    slug: 'decoration-de-stands-interieurs',
    nom: 'Décoration de stands intérieurs',
    description:
      'Habillez vos corners commerciaux en galerie marchande, halls d’hôtels ou agences partenaires avec des adhésifs et panneaux imprimés sur mesure. Nous adaptons les supports aux contraintes de démontage propre sans détérioration des surfaces existantes. Une prestation clé en main pour vos lancements de produits et campagnes saisonnières.',
    options: [
      { label: 'Adhésifs', valeurs: ['Colle enlevable courte durée', 'PVC aimanté interchangeable'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
  {
    familleSlug: 'decoration-numerique',
    slug: 'signaletique-decorative-sur-mesure',
    nom: 'Signalétique décorative sur mesure',
    description:
      'Alliez repérage fonctionnel et esthétique contemporaine grâce à des créations graphiques personnalisées pour hôtels, cliniques, écoles et sièges d’entreprises. Nous associons bois, métal, verre acrylique et impression UV directe pour créer des pièces uniques. Chaque ensemble est conçu en cohérence absolue avec votre identité de marque.',
    options: [
      { label: 'Supports mixtes', valeurs: ['Plexi + aluminium brossé', 'Bois + lettrage relief', 'Impression UV directe'] },
    ],
    usages: ['Entreprises'],
  },

  // 3. FORUMS, SÉMINAIRES ET ÉVÉNEMENTIEL (9)
  {
    familleSlug: 'salon-et-evenementiel',
    slug: 'stands-modulaires-et-parapluies',
    nom: 'Stands modulaires et parapluies',
    description:
      'Déployez en quelques minutes un mur d’image spectaculaire de 3 à 6 mètres grâce à nos stands parapluies courbes ou droits. La structure en aluminium accordéon se verrouille sans outil et reçoit des lés magnétiques ou une housse textile tendue infroissable lavable en machine. Livré en valise de transport à roulettes faisant également office de comptoir d’accueil.',
    options: [
      { label: 'Dimensions', valeurs: ['3 x 3 modules (2,3 x 2,3 m)', '3 x 4 modules (3 x 2,3 m)', 'Stand modulaire sur mesure'] },
      { label: 'Habillage', valeurs: ['Textile tendu M1 anti-feu', 'Panneaux PVC magnétiques'] },
      { label: 'Accessoires', valeurs: ['Spots LED inclus', 'Valise-comptoir de transport'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
  {
    familleSlug: 'salon-et-evenementiel',
    slug: 'comptoirs-accueil-personnalises',
    nom: 'Comptoirs d’accueil personnalisés',
    description:
      'Accueillez vos visiteurs avec professionnalisme devant un comptoir portable stable, doté d’une étagère intérieure dissimulée pour stocker vos brochures et échantillons. Montage rapide en moins de trois minutes et visuel interchangeable pour réutiliser la structure d’un événement à l’autre. Plateau supérieur élégant disponible en finition bois, blanc ou noir.',
    options: [
      { label: 'Modèles', valeurs: ['Comptoir droit compact', 'Comptoir courbe grand format', 'Comptoir valise convertible'] },
      { label: 'Visuel', valeurs: ['Impression quadri interchangeable', 'Jupe textile tendue'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
  {
    familleSlug: 'salon-et-evenementiel',
    slug: 'arches-et-totems-evenementiels',
    nom: 'Arches et totems événementiels',
    description:
      'Matérialisez l’entrée de vos cérémonies, marathons, foires commerciales et journées portes ouvertes avec des arches et totems monumentaux. Disponibles en structure aluminium habillée ou en version gonflable auto-ventilée à déploiement ultra-rapide. Leur présence imposante structure l’espace et ancre visuellement votre marque sur toutes les photos de l’événement.',
    options: [
      { label: 'Formats', valeurs: ['Arche 4 m x 3 m', 'Arche 6 m x 4 m', 'Totem colonne 2,5 m'] },
      { label: 'Usage', valeurs: ['Intérieur & extérieur lesté', 'Bâches velcro remplaçables'] },
    ],
    usages: ['Événements'],
  },
  {
    familleSlug: 'salon-et-evenementiel',
    slug: 'tapis-rouge-et-moquettes-imprimees',
    nom: 'Tapis rouge et moquettes imprimées',
    description:
      'Soignez l’accueil protocolaire de vos galas, inaugurations et stands VIP grâce à nos moquettes événementielles et tapis d’accueil personnalisés. Nous fournissons du tapis rouge aiguilleté avec film de protection jusqu’à l’ouverture ainsi que des tapis d’entrée imprimés en haute définition avec semelle antidérapante. Résistance optimale au passage intensif.',
    options: [
      { label: 'Types', valeurs: ['Tapis rouge protocolaire', 'Moquette stand couleur', 'Tapis d’accueil logo caoutchouc'] },
      { label: 'Largeurs', valeurs: ['1 m', '1,5 m', '2 m (longueur sur mesure)'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
  {
    familleSlug: 'salon-et-evenementiel',
    slug: 'bracelets-et-badges-identification',
    nom: 'Bracelets et badges d’identification',
    description:
      'Sécurisez et fluidifiez le contrôle d’accès de vos conférences, concerts, formations et visites d’entreprises. Nous fabriquons des badges rigides PVC format carte bancaire ou A6 avec impression nominative variable, ainsi que des bracelets événementiels Tyvek, vinyle ou tissu tissé. Chaque lot peut intégrer codes-barres, QR codes ou numérotation séquentielle.',
    options: [
      { label: 'Supports', valeurs: ['Badge PVC CR80 / A6', 'Bracelet Tyvek inviolable', 'Bracelet tissu tissé'] },
      { label: 'Données variables', valeurs: ['Nom, fonction, photo, QR code'] },
    ],
    usages: ['Événements', 'Formations', 'Entreprises'],
  },
  {
    familleSlug: 'salon-et-evenementiel',
    slug: 'tours-de-cou-lanyards-personnalises',
    nom: 'Tours de cou (lanyards) personnalisés',
    description:
      'Portés toute la journée autour du cou, les lanyards imprimés offrent une visibilité maximale aux organisateurs et sponsors lors de chaque rassemblement. Réalisés en satin doux ou polyester plat avec impression sublimation recto-verso sur toute la longueur. Équipés au choix d’un mousqueton métal, d’une boucle détachable et d’une attache de sécurité anti-étranglement.',
    options: [
      { label: 'Largeurs', valeurs: ['15 mm', '20 mm standard', '25 mm large'] },
      { label: 'Options', valeurs: ['Satin quadri recto-verso', 'Boucle détachable', 'Clip sécurité'] },
    ],
    usages: ['Événements', 'Formations', 'Entreprises'],
  },
  {
    familleSlug: 'salon-et-evenementiel',
    slug: 'photocall-et-murs-images',
    nom: 'Photocall et murs d’images',
    description:
      'Indispensables pour vos conférences de presse, remises de prix et lancements institutionnels, nos murs d’images mettent en valeur les logos de vos sponsors derrière les intervenants. Toile mate anti-reflet spécialement traitée pour éviter tout éblouissement au flash des photographes et caméras. Structure télescopique légère réglable en largeur et en hauteur.',
    options: [
      { label: 'Dimensions', valeurs: ['240 x 240 cm', '300 x 240 cm', '400 x 240 cm'] },
      { label: 'Toile', valeurs: ['Textile mat anti-reflet M1', 'Bâche mate 450 g'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
  {
    familleSlug: 'salon-et-evenementiel',
    slug: 'tentes-et-barnums-publicitaires',
    nom: 'Tentes et barnums publicitaires',
    description:
      'Protégez vos équipes du soleil et de la pluie tout en affirmant votre présence sur les foires en plein air et activations commerciales. Armature aluminium hexagonale ultra-robuste à déploiement parapluie et toit + demi-murs en polyester enduit 100 % imperméable imprimés en sublimation totale. Livrés avec housse à roulettes, piquets et sacs de lestage.',
    options: [
      { label: 'Formats', valeurs: ['3 x 3 m', '3 x 4,5 m', '3 x 6 m'] },
      { label: 'Éléments', valeurs: ['Toit seul imprimé', 'Toit + fond plein', 'Pack complet avec demi-murs'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
  {
    familleSlug: 'salon-et-evenementiel',
    slug: 'kits-complets-conference-seminaire',
    nom: 'Kits complets de conférence et séminaire',
    description:
      'Simplifiez l’organisation de vos colloques, ateliers et formations avec un pack clé en main coordonné à votre charte. Chaque kit réunit pochette ou sacoche, bloc-notes, stylo personnalisé, badge, tour de cou et programme imprimé, préparés et assemblés par nos équipes. Gain de temps logistique garanti et harmonie visuelle irréprochable pour tous vos participants.',
    options: [
      { label: 'Niveaux de kit', valeurs: ['Essentiel (chemise + bloc + stylo)', 'Business (tote + carnet + badge)', 'VIP Prestige (+ clé USB + mug)'] },
    ],
    usages: ['Formations', 'Événements', 'Entreprises'],
  },

  // 4. PRÉSENTOIRS ET AFFICHAGE (11)
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'roll-up-kakemono-enrouleur',
    nom: 'Roll-up (kakémono enrouleur)',
    description:
      'Le support d’affichage nomade numéro un pour présenter vos services en moins de trente secondes. Boîtier enrouleur en aluminium anodisé avec pieds stabilisateurs ou socle lesté haut de gamme, livré dans son sac matelassé. Le visuel imprimé sur bâche anti-curling sans déformation latérale reste parfaitement plat et lisible à chaque déploiement.',
    options: [
      { label: 'Formats', valeurs: ['85 x 200 cm (standard)', '100 x 200 cm', '120 x 200 cm', '150 x 200 cm'] },
      { label: 'Gamme', valeurs: ['Éco événementiel', 'Business lesté', 'Recto-verso'] },
    ],
    usages: ['Entreprises', 'Événements', 'Formations'],
  },
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'x-banner-et-l-banner',
    nom: 'X-Banner et L-Banner',
    description:
      'Légers, économiques et ultra-rapides à changer de visuel grâce aux œillets de fixation ou rails clipsables. Les X-Banners et L-Banners conviennent particulièrement aux réseaux d’agences, promotions temporaires en magasin et tournées de sensibilisation. La tension de la toile assure une présentation nette pour un budget maîtrisé.',
    options: [
      { label: 'Formats', valeurs: ['60 x 160 cm', '80 x 180 cm'] },
      { label: 'Structure', valeurs: ['Trépied X fibre de carbone', 'Mât vertical L aluminium'] },
    ],
    usages: ['Événements', 'Entreprises', 'Formations'],
  },
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'drapeaux-publicitaires-beach-flags',
    nom: 'Drapeaux publicitaires (Beach flags / Oriflammes)',
    description:
      'Attirez le regard de loin devant vos boutiques, stations-service, concessionnaires et événements extérieurs. Mât souple en fibre de verre et aluminium tournant à 360° au vent avec voile en maille drapeau 115 g imprimée par transparence. Disponibles en forme plume, goutte d’eau ou rectangulaire avec pied croix, platine acier lourde ou piquet terre.',
    options: [
      { label: 'Hauteurs', valeurs: ['2,4 m (S)', '3,4 m (M)', '4,5 m (L)', '5,5 m (XL)'] },
      { label: 'Formes', valeurs: ['Plume (Feather)', 'Goutte (Teardrop)', 'Rectangle potence'] },
      { label: 'Embases', valeurs: ['Platine acier 12 kg', 'Pied croix + bouée d’eau', 'Piquet sol'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'baches-et-banderoles-grand-format',
    nom: 'Bâches et banderoles grand format',
    description:
      'Communiquez à grande échelle sur vos façades, échafaudages, clôtures et rues commerçantes. Imprimées sur bâche PVC 440 g à 510 g ou bâche micro-perforée MESH spéciale zones venteuses, avec ourlets soudés haute fréquence et œillets métalliques tous les 50 cm. Nos encres grand format résistent durablement aux pluies intenses et au rayonnement solaire.',
    options: [
      { label: 'Supports', valeurs: ['Bâche pleine 450/510 g', 'Bâche MESH micro-perforée', 'Recto-verso opaque 610 g'] },
      { label: 'Finitions', valeurs: ['Ourlets renforcés + œillets', 'Fourreaux pour lestage'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'affiches-grand-format',
    nom: 'Affiches grand format',
    description:
      'Des visuels percutants pour réseaux d’affichage urbain 4x3, abribus, sucettes publicitaires ou affichage vitrine intérieur. Impression haute résolution sur papier dos bleu spécial collage extérieur ou papier photo satiné 200 g pour encadrement. Colorimétrie calibrée garantissant la justesse de vos rouges institutionnels et visuels produits.',
    options: [
      { label: 'Formats', valeurs: ['A2 / A1 / A0', '120 x 176 cm Abribus', '400 x 300 cm Panneau urbain'] },
      { label: 'Papiers', valeurs: ['Dos bleu 120 g collage', 'Satiné 200 g vitrine', 'Polypropylène indéchirable'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'chevalets-de-rue-et-stop-trottoirs',
    nom: 'Chevalets de rue et stop-trottoirs',
    description:
      'Captez les piétons directement devant votre commerce, restaurant, pharmacie ou agence de services. Nos stop-trottoirs double face disposent de cadres clic-clac étanches avec feuille de protection anti-reflet permettant de changer vos affiches en quelques secondes. Disponibles sur ressorts anti-vent avec socle lestable à l’eau ou au sable.',
    options: [
      { label: 'Formats d’affiches', valeurs: ['A1 (59,4 x 84,1 cm)', 'B1 (70 x 100 cm)', 'A0'] },
      { label: 'Base', valeurs: ['Chevalet A aluminium', 'Socle réservoir à roulettes + ressorts'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'porte-brochures-et-presentoirs-comptoir',
    nom: 'Porte-brochures et présentoirs de comptoir',
    description:
      'Mettez vos dépliants, plaquettes tarifaires et exemplaires du magazine Réussite à portée de main dans vos halls d’accueil et stands. Gamme complète en Plexiglas transparent cristal, métal pliant portatif pour salons ou carton rigide personnalisé en PLV de comptoir. Un aménagement soigné qui invite naturellement le client à emporter votre documentation.',
    options: [
      { label: 'Modèles', valeurs: ['Présentoir sol 4-6 bacs A4', 'Porte-flyer comptoir A5/DL', 'PLV carton sur mesure'] },
    ],
    usages: ['Entreprises', 'Événements'],
  },
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'caissons-lumineux-et-panneaux-retroeclaires',
    nom: 'Caissons lumineux et panneaux rétroéclairés',
    description:
      'Offrez à vos visuels une brillance exceptionnelle de jour comme de nuit grâce à nos cadres LED ultra-fins et caissons double face. Rétroéclairage homogène par modules LED basse consommation à longue durée de vie, associé à des impressions sur film Backlit haute densité. Idéal pour vitrines bancaires, halls d’aéroports, restaurants et boutiques.',
    options: [
      { label: 'Types', valeurs: ['Cadre LED extra-plat magnétique', 'Caisson drapeau double face', 'Caisson textile tendu'] },
      { label: 'Formats', valeurs: ['A2 / A1 / A0', 'Sur mesure jusqu’à 3 m'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'totems-exterieurs-et-interieurs',
    nom: 'Totems extérieurs et intérieurs',
    description:
      'Affirmez votre présence monumentale à l’entrée des zones industrielles, campus, cliniques ou sièges sociaux. Structure interne acier galvanisé et habillage galbé ou plat en aluminium composite laqué, avec option rétroéclairage LED. Nos équipes gèrent l’étude de prise au vent, la fabrication en atelier et le scellement béton sur site.',
    options: [
      { label: 'Hauteurs', valeurs: ['2 m intérieur', '3 m à 6 m extérieur'] },
      { label: 'Options', valeurs: ['Non lumineux', 'Faces ajourées lumineuses LED', 'Lames modulables'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'cadres-clic-clac-et-vitrines-affichage',
    nom: 'Cadres clic-clac et vitrines d’affichage',
    description:
      'Communiquez régulièrement vos notes internes, menus, plannings ou offres du jour dans un encadrement propre et sécurisé. Les cadres clic-clac aluminium s’ouvrent par les quatre côtés sans décrocher le support du mur, tandis que nos vitrines verrouillables à fond magnétique protègent vos documents dans les couloirs publics et cours d’établissements.',
    options: [
      { label: 'Formats', valeurs: ['A4', 'A3', 'A2', 'A1', 'Vitrine 4 à 12 x A4'] },
      { label: 'Sécurité', valeurs: ['Profilé aluminium standard', 'Vitrine serrure à clé & joint étanche'] },
    ],
    usages: ['Entreprises', 'Formations'],
  },
  {
    familleSlug: 'presentoirs-et-affichage',
    slug: 'panneaux-de-chantier-et-palissades',
    nom: 'Panneaux de chantier et palissades',
    description:
      'Assurez la visibilité obligatoire des maîtres d’ouvrage, architectes et partenaires financiers sur tous vos chantiers de construction et d’infrastructures. Impression directe sur panneau Alucobond 3 mm, Akilux alvéolaire ou PVC rigide avec lamination anti-graffiti et anti-UV. Pose sur structure bois, grille de chantier ou habillage complet de palissade périphérique.',
    options: [
      { label: 'Matériaux', valeurs: ['Akilux 3,5 à 10 mm', 'Alucobond 3 mm longue durée', 'Tôle galvanisée'] },
      { label: 'Dimensions', valeurs: ['120 x 80 cm', '200 x 150 cm', '300 x 200 cm & palissades'] },
    ],
    usages: ['Entreprises'],
  },

  // 5. SIGNALÉTIQUE D'ENTREPRISE (13)
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'enseignes-lumineuses-led',
    nom: 'Enseignes lumineuses LED',
    description:
      'Attirez les regards de jour comme de nuit avec des lettres boîtiers lumineuses en relief, rétroéclairées par halo indirect ou éclairage en façade. Fabriquées en aluminium laqué, inox ou PMMA haute transparence et équipées de LED étanches IP67 basse consommation. Chaque enseigne est posée par nos techniciens habilités avec raccordement électrique sécurisé.',
    options: [
      { label: 'Technologies', valeurs: ['Lettres boîtiers éclairage face', 'Rétroéclairage halo mural', 'Caisson ajouré LED'] },
      { label: 'Matériaux', valeurs: ['Aluminium laqué', 'Inox brossé', 'PMMA diffusant'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'enseignes-non-lumineuses',
    nom: 'Enseignes non lumineuses (Alucobond, PVC, Plexiglas)',
    description:
      'Une solution architecturale sobre, durable et économique pour habiller la devanture de vos bureaux, commerces et entrepôts. Support rigide en panneau composite aluminium (Alucobond) insensible à la corrosion, associé à du lettrage découpé en relief ou une impression UV vernie. Montage possible à plat sur façade ou avec bandeau supérieur intégrant des projecteurs LED.',
    options: [
      { label: 'Supports', valeurs: ['Alucobond 3-4 mm', 'PVC expansé 10-19 mm', 'Plexiglas coulé'] },
      { label: 'Finitions', valeurs: ['Impression UV directe', 'Lettres relief collées', 'Éclairage par spots déportés'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'plaques-professionnelles',
    nom: 'Plaques professionnelles (laiton, inox, plexi)',
    description:
      'Indispensables à l’entrée des cabinets d’avocats, notaires, cliniques médicales, ambassades et sièges d’entreprises. Nous gravons et imprimons vos plaques sur laiton poli, acier inoxydable brossé, verre acrylique cristal ou double couche gravoply. Livrées pré-percées avec caches-vis ou entretoises décoratives en laiton ou aluminium.',
    options: [
      { label: 'Matériaux', valeurs: ['Laiton gravé chimiquement', 'Inox brossé 316', 'Plexiglas 5-10 mm', 'Gravoply'] },
      { label: 'Dimensions', valeurs: ['30 x 20 cm', '40 x 30 cm', '50 x 35 cm'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'panneaux-directionnels-et-flechage',
    nom: 'Panneaux directionnels et fléchage',
    description:
      'Organisez efficacement les flux de visiteurs et de véhicules au sein de vos bâtiments multi-niveaux, hôpitaux, hôtels et sites industriels. Systèmes à lames modulaires interchangeables permettant de mettre à jour un service ou un nom sans changer tout le panneau. Lisibilité optimale grâce à une hiérarchie typographique claire et des flèches normalisées.',
    options: [
      { label: 'Systèmes', valeurs: ['Mural multi-lames aluminium', 'Potence drapeau couloir', 'Suspendu plafond'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'signaletique-de-securite-et-incendie',
    nom: 'Signalétique de sécurité et incendie',
    description:
      'Mettez vos locaux et sites miniers ou logistiques en conformité avec les normes HSE et de sécurité incendie. Fabrication de pictogrammes d’obligation, d’interdiction, d’avertissement, issues de secours photoluminescentes et plans d’évacuation personnalisés par étage. Supports rigides PVC ou aluminium résistants aux solvants, à l’humidité et aux hautes températures.',
    options: [
      { label: 'Normes & finitions', valeurs: ['Photoluminescent classe B/C', 'PVC rigide 2 mm', 'Aluminium anodisé'] },
      { label: 'Livrables', valeurs: ['Plans d’évacuation A3/A2', 'Consignes de sécurité', 'Panneaux EPI chantier'] },
    ],
    usages: ['Entreprises', 'Formations'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'numerotation-et-plaques-de-portes',
    nom: 'Numérotation et plaques de portes',
    description:
      'Identifiez chaque bureau, salle de réunion, chambre d’hôtel ou local technique avec élégance et cohérence. Nos plaques de portes proposent au choix une insertion papier coulissante pour les services évolutifs, un curseur libre/occupé ou une gravure permanente. Harmonisation totale avec la charte chromatique de votre établissement.',
    options: [
      { label: 'Modèles', valeurs: ['Plexiglas sur entretoises', 'Profilé aluminium coulissant', 'Plaque avec curseur Libre/Occupé'] },
    ],
    usages: ['Entreprises', 'Formations'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'totems-directionnels-de-site',
    nom: 'Totems directionnels de site',
    description:
      'Orientez dès l’entrée principale les visiteurs, fournisseurs et poids lourds sur les grands complexes industriels, zones portuaires et campus. Nos totems directionnels multi-faces résistent aux vents côtiers de Conakry et intègrent des lames démontables pour accompagner l’évolution du site. Possibilité d’inclure un plan général d’implantation illustré.',
    options: [
      { label: 'Formats', valeurs: ['1,8 m piéton', '2,5 m à 4 m routier'] },
      { label: 'Matériaux', valeurs: ['Acier thermolaqué + Alucobond', 'Inox brossé'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'marquage-au-sol-et-cheminement',
    nom: 'Marquage au sol et cheminement',
    description:
      'Matérialisez clairement les zones de circulation piétonne, files d’attente, distances de sécurité et consignes directionnelles en intérieur comme en extérieur. Adhésifs spéciaux haute adhérence recouverts d’une lamination texturée antidérapante certifiée R10/R11. Résiste au passage intensif des chariots, chaussures et nettoyages mécanisés.',
    options: [
      { label: 'Types', valeurs: ['Flèches & pas directionnels', 'Bandes de délimitation entrepôt', 'Stickers sol circulaires'] },
    ],
    usages: ['Entreprises', 'Événements'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'chevalets-de-signalisation-interieure',
    nom: 'Chevalets de signalisation intérieure',
    description:
      'Signalez temporairement une zone de maintenance, orientez des participants vers une salle de réunion ou affichez un message d’accueil mobile. Chevalets pliants légers en polypropylène haute résistance ou porte-affiches sur pied lesté en acier chromé pour réceptions et hôtels. Manipulation rapide et stockage compact.',
    options: [
      { label: 'Modèles', valeurs: ['Potelet guide-file avec panneau A4', 'Chevalet pliant avertissement', 'Pupitre directionnel A3'] },
    ],
    usages: ['Entreprises', 'Événements'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'etiquetage-industriel-et-technique',
    nom: 'Étiquetage industriel et technique',
    description:
      'Assurez la traçabilité et l’identification durable de vos armoires électriques, vannes, tuyauteries, rayonnages et machines industrielles. Nous réalisons des plaques gravées en aluminium anodisé, inox ou plastique bicouche Gravoply résistant aux huiles, acides et intempéries. Numérotation incrémentale et codes-barres gravés au laser sur cahier des charges.',
    options: [
      { label: 'Matières', valeurs: ['Aluminium anodisé gravé', 'Inox riveté', 'Gravoply bicouche UV'] },
      { label: 'Fixation', valeurs: ['Adhésif 3M haute température', 'Perçage pour rivets / colliers'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'panneaux-information-et-plans-de-site',
    nom: 'Panneaux d’information et plans de site',
    description:
      'Offrez aux visiteurs une vue d’ensemble claire de vos bâtiments, parcs, zones portuaires ou complexes hospitaliers grâce à nos plans d’implantation « Vous êtes ici ». Conception cartographique sur mesure en 2D ou perspective isométrique, imprimée sur support rigide traité anti-UV. Montage sur pieds double mât ou fixation murale sécurisée.',
    options: [
      { label: 'Formats', valeurs: ['100 x 80 cm', '150 x 100 cm', '200 x 120 cm'] },
      { label: 'Prestation', valeurs: ['Design cartographique inclus', 'Lamination anti-graffiti'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'pylones-et-mats-signaletiques',
    nom: 'Pylônes et mâts signalétiques',
    description:
      'Signalez votre implantation à plusieurs centaines de mètres le long des axes routiers et zones d’activités. Nos pylônes verticaux et mâts porte-drapeaux en aluminium ou acier galvanisé sont dimensionnés avec massif béton et platine d’ancrage professionnelle. Une présence institutionnelle incontournable pour les concessions, hôtels et grandes entreprises.',
    options: [
      { label: 'Hauteurs', valeurs: ['5 m', '6 m', '8 m et plus sur étude'] },
      { label: 'Équipement', valeurs: ['Drapeau hissable potence', 'Caisson lumineux sommitale'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'signaletique-entreprise',
    slug: 'signaletique-accessible-et-braille',
    nom: 'Signalétique accessible et braille',
    description:
      'Rendez vos établissements recevant du public accessibles à tous grâce à une signalétique tactile conforme aux standards internationaux. Plaques combinant pictogrammes contrastés, caractères agrandis en relief et billes braille serties dans le support. Idéal pour banques, ministères, hôpitaux, hôtels et établissements d’enseignement.',
    options: [
      { label: 'Finitions', valeurs: ['Billes inox ou laiton serties', 'Relief tactile PMMA', 'Contrastes certifiés'] },
    ],
    usages: ['Entreprises', 'Formations'],
  },

  // 6. IMPRESSION PAPIER (10)
  {
    familleSlug: 'impression-papier',
    slug: 'cartes-de-visite',
    nom: 'Cartes de visite (classiques, pelliculées, vernis sélectif)',
    description:
      'Votre premier contact physique avec un prospect doit inspirer confiance et qualité dès la prise en main. Nous imprimons sur carton épais 350 g à 450 g avec coupes nettes au format standard 85 x 55 mm ou carré. Sublimez vos cartes grâce au pelliculage mat peau de pêche (soft-touch), vernis sélectif 3D sur votre logo, dorure à chaud ou coins arrondis.',
    options: [
      { label: 'Papiers', valeurs: ['Couché mat 350 g', 'Carton 400 g rigide', 'Papier texturé création'] },
      { label: 'Finitions prestige', valeurs: ['Pelliculage Soft-Touch', 'Vernis sélectif brillant', 'Dorure à chaud or/rouge', 'Coins arrondis'] },
      { label: 'Quantités', valeurs: ['100 ex.', '250 ex.', '500 ex.', '1 000+ ex.'] },
    ],
    usages: ['Entreprises', 'Événements', 'Fidélisation'],
  },
  {
    familleSlug: 'impression-papier',
    slug: 'flyers-et-tracts-promotionnels',
    nom: 'Flyers et tracts promotionnels',
    description:
      'Diffusez massivement vos offres promotionnelles, lancements de services ou invitations événements à coût maîtrisé. Impression numérique rapide pour les petites séries urgentes et presse offset haute cadence pour les grands tirages. Disponibles en formats A6, A5, A4 ou DL sur papier brillant ou satiné de 135 g à 300 g.',
    options: [
      { label: 'Formats', valeurs: ['A6 (10,5 x 14,8 cm)', 'A5 (14,8 x 21 cm)', 'DL (10 x 21 cm)', 'A4'] },
      { label: 'Grammages', valeurs: ['135 g couché brillant', '170 g satiné', '250 g / 300 g rigide'] },
      { label: 'Impression', valeurs: ['Recto seul', 'Recto-verso quadri'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
  {
    familleSlug: 'impression-papier',
    slug: 'depliants-2-ou-3-volets',
    nom: 'Dépliants (2 ou 3 volets)',
    description:
      'Structurez la présentation de vos gammes de produits, menus de restaurant ou programmes institutionnels sur plusieurs panneaux ordonnés. Pliage mécanique précis (pli simple, roulé ou accordéon) précédé d’un rainage sur les grammages épais pour éviter toute craquelure au pli. Un support commercial indispensable sur comptoir et en rendez-vous client.',
    options: [
      { label: 'Pliages', valeurs: ['2 volets (1 pli central)', '3 volets pli roulé', '3 volets pli accordéon'] },
      { label: 'Formats finis', valeurs: ['A5 fermé', 'DL (10 x 21 cm) fermé', 'A4 fermé'] },
      { label: 'Finitions', valeurs: ['Couché 170 g', '250 g rainé pelliculé'] },
    ],
    usages: ['Entreprises', 'Événements', 'Formations'],
  },
  {
    familleSlug: 'impression-papier',
    slug: 'brochures-et-catalogues-relies',
    nom: 'Brochures et catalogues reliés',
    description:
      'Présentez en profondeur vos bilans annuels, plaquettes institutionnelles, revues et catalogues produits multi-pages. Nous proposons la reliure agrafée deux points métal jusqu’à 64 pages et le dos carré collé PUR pour les ouvrages plus volumineux. Couverture valorisée par un grammage supérieur et un pelliculage protecteur mat ou brillant.',
    options: [
      { label: 'Reliures', valeurs: ['2 points métal (agrafée)', 'Dos carré collé PUR', 'Spirale métallique Wire-O'] },
      { label: 'Pagination', valeurs: ['8 à 64 pages', '68 à 200+ pages'] },
    ],
    usages: ['Entreprises', 'Formations', 'Événements'],
  },
  {
    familleSlug: 'impression-papier',
    slug: 'papeterie-entreprise',
    nom: 'Papeterie d’entreprise (en-têtes, enveloppes)',
    description:
      'Harmonisez toute votre correspondance administrative et commerciale grâce à des papiers à en-tête et enveloppes aux couleurs exactes de votre charte. Nos papiers offset 90 g à 120 g sont garantis compatibles avec les imprimantes laser et jet d’encre de vos secrétariats. Enveloppes disponibles avec ou sans fenêtre transparente et bande de fermeture autocollante.',
    options: [
      { label: 'Pièces', valeurs: ['Papier en-tête A4 90/100 g', 'Enveloppes DL (110 x 220)', 'Enveloppes C5 & C4 souples/carton'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'impression-papier',
    slug: 'chemises-a-rabats-personnalisees',
    nom: 'Chemises à rabats personnalisées',
    description:
      'Remettez vos propositions commerciales, contrats et dossiers de presse dans un support élégant qui rassemble vos documents volants. Découpe sur forme avec deux ou trois rabats, dos simple ou épais (capacité 5 à 10 mm) et encoche intégrée pour insérer votre carte de visite. Impression sur carton 350 g pelliculé pour une tenue rigide impeccable.',
    options: [
      { label: 'Capacité', valeurs: ['Dos plat (1-15 feuilles)', 'Dos 5 mm', 'Dos 10 mm'] },
      { label: 'Finitions', valeurs: ['Pelliculage mat ou brillant', 'Encoche carte de visite', 'Vernis sélectif'] },
    ],
    usages: ['Entreprises', 'Formations', 'Événements'],
  },
  {
    familleSlug: 'impression-papier',
    slug: 'carnets-autocopiants',
    nom: 'Carnets autocopiants (facturiers, bons de commande)',
    description:
      'Simplifiez vos opérations comptables, livraisons et encaissements avec des carnets NCR autocopiants fiables et numérotés. Disponibles en duplicata (2 feuillets), triplicata (3 feuillets) ou quadruplicata avec feuilles de couleurs distinctes (blanc, rose, jaune, bleu). Perforation détachable propre, couverture cartonnée et sous-main rabattable intégrée.',
    options: [
      { label: 'Feuillets', valeurs: ['Duplicata (2 ex.)', 'Triplicata (3 ex.)', 'Quadruplicata (4 ex.)'] },
      { label: 'Formats', valeurs: ['A4', 'A5', 'Format carnet souche'] },
      { label: 'Options', valeurs: ['Numérotation séquentielle rouge', 'Souche agrafée perforée'] },
    ],
    usages: ['Entreprises'],
  },
  {
    familleSlug: 'impression-papier',
    slug: 'calendriers-muraux-et-de-bureau',
    nom: 'Calendriers muraux et de bureau',
    description:
      'Restez présent sur le bureau ou au mur de vos clients 365 jours par an grâce à des calendriers personnalisés intégrant les jours fériés guinéens. Nous réalisons des chevalets de bureau à spirale, des calendriers bancaires rigides contrecollés avec œillet et des calendriers muraux multi-feuillets. Un cadeau de fin d’année utile et fédérateur.',
    options: [
      { label: 'Modèles', valeurs: ['Chevalet de bureau 13 feuillets', 'Sous-main A2', 'Mural grand format contrecollé', 'Mural spirale 12 mois'] },
    ],
    usages: ['Cadeaux', 'Fidélisation', 'Entreprises'],
  },
  {
    familleSlug: 'impression-papier',
    slug: 'cartes-invitation-et-faire-part',
    nom: 'Cartes d’invitation et faire-part',
    description:
      'Donnez le ton de vos cérémonies officielles, galas d’entreprise, vœux de fin d’année ou réceptions privées dès l’ouverture de l’enveloppe. Large choix de cartons texturés, nacrés ou épais, agrémentés de découpes laser, dorure à chaud ou vernis relief. Possibilité d’impression nominative personnalisée et d’enveloppes assorties doublées.',
    options: [
      { label: 'Formats', valeurs: ['A5', 'DL 10 x 21 cm', 'Carré 15 x 15 cm', 'Double volet plié'] },
      { label: 'Finitions', valeurs: ['Dorure à chaud', 'Gaufrage en relief', 'Enveloppe assortie'] },
    ],
    usages: ['Événements', 'Cadeaux', 'Entreprises'],
  },
  {
    familleSlug: 'impression-papier',
    slug: 'etiquettes-adhesives-en-planche-ou-rouleau',
    nom: 'Étiquettes adhésives en planche ou rouleau',
    description:
      'Habillez vos flacons, emballages alimentaires, cartons d’expédition ou produits cosmétiques avec des étiquettes professionnelles sur mesure. Livrées en bobine compatible avec vos étiqueteuses automatiques ou en planches prédécoupées prêtes à poser. Choix de papiers couchés, kraft naturel ou polypropylène imperméable résistant au réfrigérateur et aux huiles.',
    options: [
      { label: 'Conditionnement', valeurs: ['En rouleau (bobine)', 'En planches A4/SRA3', 'À l’unité'] },
      { label: 'Matières', valeurs: ['Papier couché', 'Polypropylène imperméable', 'Transparent', 'Dorure sur étiquette'] },
    ],
    usages: ['Entreprises', 'Événements'],
  },

  // 7. PRESSE ET MÉDIAS (3)
  {
    familleSlug: 'presse-et-medias',
    slug: 'magazine-reussite-insertions-et-publireportages',
    nom: 'Magazine « Réussite » — Insertions publicitaires & publi-reportages',
    description:
      'Lancé en octobre 2016 par l’Agence CONCAM, le magazine « Réussite » est le journal de référence dédié à l’entrepreneuriat, à l’excellence et au leadership des Guinéens. Associez votre marque à une ligne éditoriale inspirante et crédible diffusée auprès des décideurs économiques, institutions et partenaires en Guinée. Nous proposons des encarts publicitaires pleine page, doubles pages et publi-reportages rédigés par notre rédaction.',
    options: [
      { label: 'Emplacements', valeurs: ['4e de couverture', '2e / 3e de couverture', 'Double page centrale', 'Pleine page / Demi-page'] },
      { label: 'Formats éditoriaux', valeurs: ['Interview dirigeant', 'Publi-reportage 2 à 4 pages', 'Dossier entreprise'] },
    ],
    usages: ['Entreprises', 'Événements', 'Fidélisation'],
  },
  {
    familleSlug: 'presse-et-medias',
    slug: 'conception-journaux-internes-et-bulletins',
    nom: 'Conception de journaux internes et bulletins d’entreprise',
    description:
      'Fédérez vos équipes et valorisez vos projets institutionnels grâce à une publication périodique structurée et agréable à lire. Notre pôle presse assure l’accompagnement éditorial complet : comité de rédaction, reportages photographiques, rédaction d’articles, mise en page journalistique et impression offset. Un outil puissant de communication interne et de transparence envers vos parties prenantes.',
    options: [
      { label: 'Prestations', valeurs: ['Direction artistique & maquette', 'Rédaction & secrétariat de rédaction', 'Impression & routage'] },
      { label: 'Périodicités', valeurs: ['Mensuel', 'Trimestriel', 'Édition spéciale / Rapport annuel'] },
    ],
    usages: ['Entreprises', 'Formations'],
  },
  {
    familleSlug: 'presse-et-medias',
    slug: 'relations-presse-et-couverture-mediatique',
    nom: 'Relations presse, rédactionnel et couverture médiatique',
    description:
      'Donnez à vos lancements, forums et actions RSE la portée médiatique qu’ils méritent auprès de la presse nationale guinéenne. CONCAM rédige vos communiqués et dossiers de presse, coordonne vos conférences de presse à Conakry et assure la couverture éditoriale et visuelle de vos temps forts. Bénéficiez de notre ancrage média établi depuis plus de dix ans.',
    options: [
      { label: 'Livrables', valeurs: ['Dossier de presse complet', 'Organisation point presse', 'Reportage photo & synthèse média'] },
    ],
    usages: ['Événements', 'Entreprises'],
  },
  {
    familleSlug: 'conseil-en-communication',
    slug: 'elaboration-plan-de-communication',
    nom: 'Élaboration du plan de communication',
    description:
      'Nous construisons votre plan de communication annuel : objectifs mesurables, publics cibles, messages clés, calendrier d’actions, supports nécessaires et budget prévisionnel. Un document opérationnel, prêt à déployer avec votre équipe et à ajuster au fil des mois.',
    options: [
      { label: 'Livrables', valeurs: ['Plan de communication annuel', 'Calendrier d’actions', 'Budget prévisionnel'] },
    ],
    usages: ['Institutions', 'Entreprises'],
  },
  {
    familleSlug: 'conseil-en-communication',
    slug: 'elaboration-strategie-communication',
    nom: 'Élaboration de la stratégie de communication',
    description:
      'Diagnostic de votre image actuelle, analyse de vos publics, positionnement et discours : nous définissons la stratégie qui porte vos ambitions, avec indicateurs de suivi et plans de réponse aux situations sensibles.',
    options: [
      { label: 'Livrables', valeurs: ['Diagnostic et recommandations', 'Positionnement et messages clés', 'Indicateurs de suivi'] },
    ],
    usages: ['Institutions', 'Entreprises', 'Personnalités'],
  },
  {
    familleSlug: 'conseil-en-communication',
    slug: 'gestion-image-personnalite',
    nom: 'Gestion de l’image de personnalité',
    description:
      'Dirigeants, candidates, artistes ou porteurs de projets : nous construisons et protégeons votre image publique — discours, prises de parole, présence médiatique, relations presse et coaching d’apparition publique.',
    options: [
      { label: 'Livrables', valeurs: ['Ligne éditoriale personnelle', 'Coaching média et discours', 'Plan de relations presse'] },
    ],
    usages: ['Personnalités', 'Dirigeants'],
  },
  {
    familleSlug: 'conseil-en-communication',
    slug: 'gestion-image-produit-marque',
    nom: 'Gestion de l’image de produit et de marque',
    description:
      'Lancement, repositionnement ou défense d’un produit : nous orchestrons l’image de votre marque — plateforme de marque, identité et packaging, campagnes de notoriété et suivi de perception auprès de vos publics.',
    options: [
      { label: 'Livrables', valeurs: ['Plateforme de marque', 'Identité et packaging', 'Plan de campagne'] },
    ],
    usages: ['Entreprises', 'PME'],
  },
  {
    familleSlug: 'creation-contenu-audiovisuel',
    slug: 'capsules-video-institutionnelles',
    nom: 'Capsules vidéo institutionnelles',
    description:
      'Présentez votre institution, vos services ou vos projets en 60 à 180 secondes : écriture du script, tournage, habillage graphique aux couleurs de votre marque et livraison multi-formats (TV, web, réseaux sociaux).',
    options: [
      { label: 'Livrables', valeurs: ['Script et découpage', 'Tournage et habillage', 'Livraison multi-formats'] },
    ],
    usages: ['Institutions', 'Entreprises', 'Événements'],
  },
  {
    familleSlug: 'creation-contenu-audiovisuel',
    slug: 'clips-spots-publicitaires',
    nom: 'Clips et spots publicitaires',
    description:
      'Spots TV, clips promotionnels et publicités digitales : direction artistique, casting, tournage et versionnage pour toucher votre audience sur tous les écrans.',
    options: [
      { label: 'Livrables', valeurs: ['Direction artistique', 'Tournage et casting', 'Versions TV / web / réseaux'] },
    ],
    usages: ['Entreprises', 'Campagnes'],
  },
  {
    familleSlug: 'creation-contenu-audiovisuel',
    slug: 'couverture-audiovisuelle-evenements',
    nom: 'Couverture audiovisuelle d’événements',
    description:
      'Forums, séminaires, lancements : captation multi-caméras, résumés diffusables le jour même, interviews des intervenants et captation intégrale de vos temps forts.',
    options: [
      { label: 'Livrables', valeurs: ['Captation multi-caméras', 'Résumé J+0', 'Interviews intervenants'] },
    ],
    usages: ['Événements', 'Institutions'],
  },
  {
    familleSlug: 'creation-contenu-audiovisuel',
    slug: 'motion-design-et-animation',
    nom: 'Motion design et animation',
    description:
      'Animations 2D, vidéos explicatives, habillages graphiques et logos animés : votre message devient clair, moderne et mémorable, sur tous vos supports.',
    options: [
      { label: 'Livrables', valeurs: ['Animation 2D / explicateur', 'Habillage graphique', 'Logo animé'] },
    ],
    usages: ['Entreprises', 'Campagnes'],
  },
  {
    familleSlug: 'creation-contenu-audiovisuel',
    slug: 'photographie-professionnelle',
    nom: 'Photographie professionnelle',
    description:
      'Shooting en studio ou sur site : portraits de dirigeants, photos produits, reportages d’entreprise. Retouche fine et livraison prête à publier.',
    options: [
      { label: 'Livrables', valeurs: ['Studio ou sur site', 'Retouche fine', 'Livraison prête à publier'] },
    ],
    usages: ['Entreprises', 'Personnalités', 'Événements'],
  },
  {
    familleSlug: 'creation-contenu-audiovisuel',
    slug: 'montage-et-post-production',
    nom: 'Montage et post-production',
    description:
      'Montage, étalonnage, mixage son, sous-titres et habillage : vos rushes deviennent des contenus aboutis, prêts à diffuser sur tous vos canaux.',
    options: [
      { label: 'Livrables', valeurs: ['Montage et étalonnage', 'Mixage et sous-titres', 'Exports multi-formats'] },
    ],
    usages: ['Entreprises', 'Institutions'],
  },
  {
    familleSlug: 'services-digitaux',
    slug: 'sites-web-sur-mesure-full-stack',
    nom: 'Sites web sur mesure et plateformes full stack',
    description:
      'Sites vitrines, portails et plateformes web développés sur mesure : design à votre image, espaces clients, tableaux de bord et administration complète. Hébergement, sécurité et maintenance assurés par nos équipes.',
    options: [
      { label: 'Livrables', valeurs: ['Design sur mesure', 'Tableaux de bord', 'Hébergement et maintenance'] },
    ],
    usages: ['Institutions', 'Entreprises'],
  },
  {
    familleSlug: 'services-digitaux',
    slug: 'applications-mobiles',
    nom: 'Applications mobiles',
    description:
      'Applications Android et iOS à votre image : parcours utilisateurs soignés, notifications, mode hors ligne et publication accompagnée sur les stores.',
    options: [
      { label: 'Livrables', valeurs: ['Android et iOS', 'Notifications et hors ligne', 'Publication sur les stores'] },
    ],
    usages: ['Institutions', 'Entreprises'],
  },
  {
    familleSlug: 'services-digitaux',
    slug: 'logiciels-gestion-interne',
    nom: 'Logiciels de gestion interne et institutionnels',
    description:
      'Logiciels de gestion d’entreprise, de dossiers, de personnel ou de stocks — fonctionnant en ligne ou hors ligne — avec rôles utilisateurs, traçabilité complète et rapports d’activité.',
    options: [
      { label: 'Livrables', valeurs: ['En ligne ou hors ligne', 'Rôles et traçabilité', 'Rapports d’activité'] },
    ],
    usages: ['Institutions', 'Entreprises'],
  },
  {
    familleSlug: 'services-digitaux',
    slug: 'workflows-internes-automatisation',
    nom: 'Systèmes de workflow interne et automatisation',
    description:
      'Dématérialisez vos circuits de validation, de signature et de reporting : nos workflows internes réduisent les délais, sécurisent les échanges et rendent chaque étape traçable.',
    options: [
      { label: 'Livrables', valeurs: ['Circuits de validation', 'Signature électronique', 'Reporting automatisé'] },
    ],
    usages: ['Institutions', 'Entreprises'],
  },
];

export const OFFICIAL_CONTACT_SETTINGS = {
  adresse: 'Carrefour Mvan, Commune de Kaloum, Conakry — République de Guinée',
  telephones: ['+224 622 85 70 35', '+224 620 42 87 29', '+224 628 20 98 66'],
  courriels: ['agenceconcam@gmail.com', 'agenceconcam2@gmail.com'],
  horaires_lundi_jeudi: '08h00 – 13h00 et 14h00 – 17h00',
  horaires_vendredi: '08h00 – 13h00 et 14h00 – 16h00',
  facebook_url: 'https://www.facebook.com/Agenceconcam',
  // Comptes supplémentaires à compléter par l'agence (chaîne vide = icône
  // affichée estompée, sans lien, tant que le profil officiel n'est pas fourni).
  instagram_url: '',
  tiktok_url: '',
  linkedin_url: '',
  whatsapp_numero: '+224622857035',
  latitude: 9.50881,
  longitude: -13.711074,
  repere_carte: 'Au carrefour Mvan (côté goudron), Kaloum — Plus Code G75Q+GM',
};

export const SEED_PAGES = [
  {
    slug: 'accueil',
    titre: 'Accueil — Agence CONCAM',
    hero_titre: 'CONCAM',
    hero_sous_titre: 'Pour une communication bien orchestrée',
    media_id: '11111111-1111-4111-8111-111111111101',
    contenu_json: {
      hero_sur_titre: 'Agence de communication 360° · Kaloum, Conakry · Depuis 2012',
      hero_petite_ligne:
        'Plus de 14 années d’expérience créative, d’impression et d’édition à Conakry',
      hero_cta_devis: 'Demander un devis',
      hero_cta_services: 'Découvrir nos services',
      hero_mode: 'image',
      chiffres_cles: [
        { valeur: 2012, prefixe: '', suffixe: '', label: 'Création de l’agence à Kaloum' },
        { valeur: 10, prefixe: '', suffixe: '', label: 'Familles de services', pad: 2 },
        { valeur: 360, prefixe: '', suffixe: '°', label: 'Approche 360°' },
        { valeur: 2016, prefixe: '', suffixe: '', label: 'Démarrage des activités' },
      ],
      quatre_poles: {
        titre: 'Quatre pôles d’expertise complémentaires',
        sous_titre:
          'Conseil, production, événementiel et technologies : toute la chaîne de valeur de la communication sous un même toit, à Kaloum.',
        poles: [
          {
            titre: 'Conseil & Médias',
            texte:
              'La stratégie avant tout : plans et campagnes de communication, gestion de l’image des personnalités et des produits, et un magazine qui porte la voix des décideurs africains.',
            image: '/src/assets/photos/service-conseil-en-communication.jpg',
            familles: 'Conseil en communication · Presse et médias',
            lien: '/services/conseil-en-communication',
          },
          {
            titre: 'Impression & Objets publicitaires',
            texte:
              'Impression numérique et offset haute fidélité, papeterie et objets fournis vierges ou marqués : vos supports produits au cœur de Kaloum, du BAT à la livraison.',
            image: '/src/assets/photos/service-carnets-autocopiants.jpg',
            familles: 'Impression papier · Objets publicitaires',
            lien: '/services/impression-papier',
          },
          {
            titre: 'Événementiel, Affichage & Signalétique',
            texte:
              'Forums et séminaires, présentoirs de tout type, enseignes LED et signalétique : structures conçues, fabriquées et posées par nos équipes techniques.',
            image: '/src/assets/photos/service-stands-modulaires-et-parapluies.jpg',
            familles: 'Forums, séminaires · Présentoirs · Signalétique d’entreprise',
            lien: '/services/salon-et-evenementiel',
          },
          {
            titre: 'Création visuelle & Digital',
            texte:
              'Décoration numérique, production audiovisuelle, sites web et logiciels sur mesure : la création et la technologie au service de votre image.',
            image: '/src/assets/photos/service-services-digitaux.jpg',
            familles: 'Décoration numérique · Contenu audiovisuel · Services digitaux',
            lien: '/services/services-digitaux',
          },
        ],
      },
      magazine_reussite: {
        badge: 'Édition',
        titre: 'Magazine Réussite',
        sous_titre: 'Le journal de l’entreprenariat, de l’excellence et du leadership des Guinéens.',
        texte:
          'Fondé en octobre 2016 par l’Agence CONCAM, le magazine Réussite met en lumière les parcours inspirants, les entrepreneurs bâtisseurs et les initiatives économiques qui font rayonner la Guinée.',
        cta: 'Découvrir notre histoire éditoriale',
        image_id: '11111111-1111-4111-8111-111111111106',
      },
      confiance_partenaires: [
        'Ecobank Guinée — Programme Ellever',
        'Institutions publiques & Ministères',
        'Entreprises minières & industrielles',
        'Banques & Assurances de Kaloum',
        'Organisations internationales & ONG',
        'PME & Entrepreneurs de Guinée',
      ],
      contact_final: {
        titre: 'Un projet de communication à orchestrer ?',
        sous_titre: 'Notre équipe de Kaloum étudie votre cahier des charges et vous transmet un devis détaillé sous 24 heures ouvrées.',
        cta: 'Demander un devis',
      },
    },
  },
  {
    slug: 'a-propos',
    titre: 'À propos — Agence CONCAM',
    hero_titre: 'À propos de CONCAM',
    hero_sous_titre: '',
    media_id: '11111111-1111-4111-8111-111111111101',
    contenu_json: {
      frise_histoire: [
        {
          annee: '2012',
          titre: 'Création de l’Agence CONCAM à Kaloum',
          texte:
            'Fondation de CONCAM SARL, agence de communication 360°, au cœur de Kaloum, au carrefour Mvan, avec l’ambition d’offrir aux entreprises guinéennes un interlocuteur unique couvrant conseil, design et production.',
          image_id: '11111111-1111-4111-8111-111111111416',
        },
        {
          annee: 'Octobre 2016',
          titre: 'Lancement du magazine « Réussite »',
          texte:
            'Création du magazine Réussite en tant que journal de l’entreprenariat, affirmant la vocation éditoriale de l’agence pour promouvoir les talents et bâtisseurs économiques guinéens.',
          image_id: '11111111-1111-4111-8111-111111111501',
        },
        {
          annee: 'Mars 2025',
          titre: 'Présence remarquée au programme Ellever d’Ecobank',
          texte:
            'Participation distinguée au programme Ellever d’Ecobank dédié au leadership féminin et à la croissance des entreprises dirigées par des femmes en Guinée.',
          image_id: '11111111-1111-4111-8111-111111111445',
        },
      ],
      mot_dg: {
        nom: 'Mme Camara Kadiatou Conté',
        fonction: 'Directrice Générale — Agence CONCAM SARL',
        citation:
          'Depuis 2012, notre conviction reste intacte : chaque organisation mérite une communication cohérente, soignée et fidèle à son ambition. De l’objet publicitaire au magazine spécialisé, nous orchestrons chaque détail pour renforcer durablement votre image de marque.',
        image_id: '11111111-1111-4111-8111-111111111106',
      },
      metiers_internes: [
        {
          titre: 'Conception & Studio graphique',
          description: 'Direction artistique, identité visuelle, mise en page éditoriale et maquettage 3D avant fabrication.',
        },
        {
          titre: 'Impression numérique & Offset',
          description: 'Production haute définition petits et grands formats, façonnage, pelliculage et finitions prestige.',
        },
        {
          titre: 'Atelier de marquage',
          description: 'Sérigraphie, broderie textile, tampographie, sublimation et gravure laser sur tous supports.',
        },
        {
          titre: 'Événementiel & Signalétique',
          description: 'Fabrication d’enseignes, totems, stands modulaires et pose complète par nos équipes techniques.',
        },
      ],
      vocation_editoriale: {
        titre: 'Promotion de l’excellence et du leadership guinéen',
        texte:
          'À travers le magazine « Réussite », l’Agence CONCAM donne la parole aux dirigeants, créateurs d’entreprises et innovateurs qui transforment la Guinée. Une ligne éditoriale rigoureuse, positive et ancrée dans les réalités économiques du pays.',
        citation: '« Mettre en lumière l’excellence et le leadership des Guinéens, pour inspirer les générations présentes et futures. »',
      },
      valeurs: [
        {
          titre: 'Qualité premium',
          description: 'Des supports sélectionnés avec exigence, un contrôle colorimétrique rigoureux et des finitions durables.',
        },
        {
          titre: 'Personnalisation soignée',
          description: 'Chaque objet, imprimé ou enseigne est adapté sur mesure aux codes et usages précis de votre marque.',
        },
        {
          titre: 'Image de marque renforcée',
          description: 'Une cohérence visuelle irréprochable sur tous vos points de contact pour marquer durablement les esprits.',
        },
      ],
    },
  },
  {
    slug: 'services',
    titre: 'Nos Services — Agence CONCAM',
    hero_titre: 'Dix familles, quatre-vingt-deux solutions',
    hero_sous_titre: 'Un catalogue complet de communication, impression, marquage, signalétique, événementiel et édition.',
    media_id: '11111111-1111-4111-8111-111111111420',
    contenu_json: {
      intro: 'Explorez nos dix familles de services ou accédez directement à la fiche détaillée de chaque solution pour demander votre devis.',
    },
  },
  {
    slug: 'galerie',
    titre: 'Galerie de réalisations — Agence CONCAM',
    hero_titre: 'Nos réalisations en images',
    hero_sous_titre: 'Découvrez nos productions en objets publicitaires, signalétique, stands événementiels, impression et édition.',
    media_id: '11111111-1111-4111-8111-111111111104',
    contenu_json: {
      appel_projet: 'Vous souhaitez un rendu similaire pour votre entreprise ou événement à Conakry ?',
    },
  },
  {
    slug: 'contact',
    titre: 'Contact & Devis — Agence CONCAM',
    hero_titre: 'Parlons de votre projet',
    hero_sous_titre: 'Demandez un devis détaillé ou rendez-nous visite au carrefour Mvan, Kaloum — Conakry.',
    media_id: '11111111-1111-4111-8111-111111111105',
    contenu_json: {
      intro: 'Remplissez le formulaire ci-dessous pour recevoir une réponse personnalisée ou joignez-nous directement par téléphone ou WhatsApp.',
    },
  },
  {
    slug: 'mentions-legales',
    titre: 'Mentions légales & Confidentialité — Agence CONCAM',
    hero_titre: 'Mentions légales et protection des données',
    hero_sous_titre: 'Informations juridiques de CONCAM SARL et engagements relatifs à vos données personnelles.',
    media_id: '11111111-1111-4111-8111-111111111101',
    contenu_json: {
      editeur: 'CONCAM SARL — Agence de communication 360°, dirigée par Mme Camara Kadiatou Conté.',
      siege: 'Carrefour Mvan, Commune de Kaloum, Conakry, République de Guinée.',
      donnees_personnelles:
        'Les informations recueillies via le formulaire de contact (nom, organisation, courriel, téléphone, pièce jointe) sont exclusivement destinées au traitement de votre demande de devis par l’équipe CONCAM. Aucune donnée personnelle n’est cédée ou transmise à des tiers sans votre consentement explicite.',
      droits:
        'Conformément aux bonnes pratiques de protection des données, vous disposez d’un droit d’accès, de rectification et de suppression de vos messages en écrivant à agenceconcam@gmail.com.',
    },
  },
];

export const DEFAULT_VITRINE_EXPERIENCE = {
  hero_carousels: {
    accueil: {
      mode: 'balayage' as const,
      interval_ms: 4800,
      // Vraies photos produits uniquement : aucune diapositive tronquée ni portant
      // le texte CONCAM, pour ne pas doubler le titre superposé du héros.
      media_ids: [
        '11111111-1111-4111-8111-111111111103',
        '11111111-1111-4111-8111-111111111107',
        '11111111-1111-4111-8111-111111111108',
        '11111111-1111-4111-8111-111111111109',
      ],
    },
    services: {
      mode: 'balayage' as const,
      interval_ms: 3600,
      media_ids: [
        '11111111-1111-4111-8111-111111111418',
        '11111111-1111-4111-8111-111111111420',
        '11111111-1111-4111-8111-111111111436',
        '11111111-1111-4111-8111-111111111446',
        '11111111-1111-4111-8111-111111111103',
        '11111111-1111-4111-8111-111111111107',
      ],
    },
    'a-propos': {
      mode: 'balayage' as const,
      interval_ms: 4400,
      media_ids: [
        '11111111-1111-4111-8111-111111111416',
        '11111111-1111-4111-8111-111111111445',
        '11111111-1111-4111-8111-111111111418',
      ],
    },
    galerie: {
      mode: 'balayage' as const,
      interval_ms: 4000,
      media_ids: [
        '11111111-1111-4111-8111-111111111446',
        '11111111-1111-4111-8111-111111111103',
        '11111111-1111-4111-8111-111111111430',
        '11111111-1111-4111-8111-111111111107',
      ],
    },
    contact: {
      mode: 'balayage' as const,
      interval_ms: 4500,
      media_ids: [
        '11111111-1111-4111-8111-111111111418',
        '11111111-1111-4111-8111-111111111107',
        '11111111-1111-4111-8111-111111111109',
      ],
    },
  },
  parallax_videos: [
    {
      id: 'px-accueil-atelier',
      actif: true,
      placement: 'accueil_milieu' as const,
      sur_titre: 'Immersion Studio & Ateliers · Kaloum',
      titre: 'De la conception graphique à l’impression grand format',
      sous_titre:
        'Découvrez nos chaînes de production en mouvement : stands modulaires, enseignes LED 3D, marquage textile et éditions prestige.',
      cta_label: 'Explorer le catalogue complet',
      cta_href: '/services',
      media_id: '11111111-1111-4111-8111-111111111201',
    },
    {
      id: 'px-services-atelier',
      actif: true,
      placement: 'services_bandeau' as const,
      sur_titre: 'Production 100 % internalisée à Conakry',
      titre: 'Maîtrise technique sur 82 supports personnalisables',
      sous_titre:
        'Chaque commande est calibrée dans nos ateliers de Kaloum (carrefour Mvan) avec contrôle colorimétrique et validation BAT avant tirage.',
      cta_label: 'Demander un devis sur mesure',
      cta_href: '/contact?intent=devis',
      media_id: '11111111-1111-4111-8111-111111111201',
    },
  ],
  portrait_docks: [
    {
      id: 'dock-accueil-services',
      actif: true,
      placement: 'accueil_services' as const,
      badge: 'Motion Design · CONCAM',
      auto_retract: true,
      loop_playlist: false,
      videos: [
        {
          id: 'pv-1',
          media_id: '11111111-1111-4111-8111-111111111202',
          titre: 'Studio & Signalétique 3D',
          sous_titre: 'Enseignes lumineuses et identité architecturale',
        },
        {
          id: 'pv-2',
          media_id: '11111111-1111-4111-8111-111111111203',
          titre: 'Marquage & Magazine Réussite',
          sous_titre: 'Objets publicitaires, textiles brodés et édition',
        },
      ],
    },
    {
      id: 'dock-accueil-poles',
      actif: true,
      placement: 'accueil_poles' as const,
      badge: 'Aperçu Vertical · Ateliers',
      auto_retract: true,
      loop_playlist: false,
      videos: [
        {
          id: 'pv-3',
          media_id: '11111111-1111-4111-8111-111111111203',
          titre: 'Savoir-faire Marquage',
          sous_titre: 'Production série & finitions premium',
        },
        {
          id: 'pv-4',
          media_id: '11111111-1111-4111-8111-111111111202',
          titre: 'Création & Pose sur site',
          sous_titre: 'Accompagnement complet à Conakry',
        },
      ],
    },
  ],
};

export const DEFAULT_CHATBOT_CONFIG = {
  actif: true,
  titre: 'Assistant CONCAM',
  sous_titre: 'Réponses instantanées · Questions fréquentes',
  message_accueil:
    'Bonjour et bienvenue chez Agence CONCAM ! Sélectionnez une question fréquente ci-dessous ou saisissez un mot-clé pour obtenir une réponse immédiate.',
  message_repli:
    'Nous n’avons pas trouvé de réponse exacte dans notre FAQ. Notre équipe de Kaloum se fera un plaisir de vous répondre directement par devis ou WhatsApp (+224 622 85 70 35).',
  qas: [
    {
      id: 'qa-services-catalogue',
      categorie: 'Services & Catalogue',
      question: 'Quels services propose l’Agence CONCAM ?',
      mots_cles: ['services', 'catalogue', 'prestations', 'poles', 'offres', 'que faites vous'],
      reponse:
        'Depuis 2012, Agence CONCAM — agence de communication 360° — couvre 10 familles de services : conseil en communication, objets publicitaires, impression papier, forums & séminaires, présentoirs, décoration numérique, presse & médias, signalétique d’entreprise, création de contenu audiovisuel et services digitaux — soit 82 solutions sur mesure.',
      cta_label: 'Explorer nos 10 familles de services',
      cta_href: '/services',
      ordre: 1,
      actif: true,
    },
    {
      id: 'qa-devis-delais',
      categorie: 'Devis & Délais',
      question: 'Comment demander un devis et sous quel délai répondez-vous ?',
      mots_cles: ['devis', 'prix', 'tarif', 'cout', 'combien', 'delai', 'estimation', 'facture proforma'],
      reponse:
        'Vous pouvez soumettre votre besoin directement via notre formulaire de devis en ligne en précisant la famille de services, les quantités et éventuellement une maquette (JPG, PNG, WebP ou PDF jusqu’à 10 Mo). Notre équipe de Kaloum analyse votre demande et vous transmet une proposition chiffrée sous 24 heures ouvrées.',
      cta_label: 'Demander un devis gratuit',
      cta_href: '/contact?intent=devis',
      ordre: 2,
      actif: true,
    },
    {
      id: 'qa-adresse-horaires',
      categorie: 'Agence & Contact',
      question: 'Où est située l’agence et quels sont vos horaires ?',
      mots_cles: ['adresse', 'localisation', 'ou', 'kaloum', 'mvan', 'conakry', 'horaires', 'ouverture', 'heures'],
      reponse:
        'Nos bureaux et ateliers sont situés au carrefour Mvan, Commune de Kaloum, à Conakry. Nous vous accueillons du lundi au jeudi de 08h00 à 13h00 et de 14h00 à 17h00, et le vendredi de 08h00 à 13h00 et de 14h00 à 16h00.',
      cta_label: 'Voir le plan d’accès',
      cta_href: '/contact',
      ordre: 3,
      actif: true,
    },
    {
      id: 'qa-telephone-whatsapp',
      categorie: 'Agence & Contact',
      question: 'Comment joindre rapidement CONCAM par téléphone ou WhatsApp ?',
      mots_cles: ['telephone', 'whatsapp', 'appeler', 'numero', 'contact', 'mail', 'email', 'courriel'],
      reponse:
        'Vous pouvez appeler nos conseillers au +224 622 85 70 35, +224 620 42 87 29 ou +224 628 20 98 66, nous écrire à agenceconcam@gmail.com, ou discuter directement sur WhatsApp (+224 622 85 70 35) pour un suivi réactif.',
      cta_label: 'Accéder aux coordonnées',
      cta_href: '/contact',
      ordre: 4,
      actif: true,
    },
    {
      id: 'qa-objets-publicitaires',
      categorie: 'Marquage & Objets',
      question: 'Personnalisez-vous des objets publicitaires et textiles en série ?',
      mots_cles: ['objet', 'objets', 'cadeau', 'mug', 'stylo', 'polo', 'tshirt', 'sac', 'broderie', 'serigraphie', 'goodies'],
      reponse:
        'Oui ! Nous personnalisons mugs, stylos gravés, carnets, clés USB, sacs tote, polos brodés, tee-shirts, casquettes et coffrets dirigeants avec différentes techniques durables (sérigraphie, broderie, tampographie, sublimation et gravure laser).',
      cta_label: 'Voir Objets publicitaires',
      cta_href: '/services/objets-publicitaires',
      ordre: 5,
      actif: true,
    },
    {
      id: 'qa-enseignes-signaletique',
      categorie: 'Signalétique & Pose',
      question: 'Concevez-vous et posez-vous des enseignes lumineuses LED ?',
      mots_cles: ['enseigne', 'led', 'lumineuse', 'totem', 'signaletique', 'plaque', 'lettre', '3d', 'facade', 'pose'],
      reponse:
        'Oui, notre pôle technique conçoit, fabrique et installe sur site vos enseignes 3D rétroéclairées LED, totems d’entrée, plaques de portes, vitrophanies et signalétiques intérieures ou routières adaptées au climat côtier de Conakry.',
      cta_label: 'Découvrir la signalétique',
      cta_href: '/services/signaletique-entreprise',
      ordre: 6,
      actif: true,
    },
    {
      id: 'qa-stands-evenementiel',
      categorie: 'Événementiel & Impression',
      question: 'Proposez-vous des stands, roll-ups et kits pour salons et forums ?',
      mots_cles: ['stand', 'salon', 'evenement', 'rollup', 'roll up', 'kakemono', 'photocall', 'badge', 'bache', 'banderole'],
      reponse:
        'Nous livrons des dispositifs clé en main pour forums, conférences et lancements : stands modulaires, murs d’image photocall, roll-ups 85x200 cm, drapeaux oriflammes, badges nominatifs et comptoirs d’accueil personnalisés.',
      cta_label: 'Voir Salon et Événementiel',
      cta_href: '/services/salon-et-evenementiel',
      ordre: 7,
      actif: true,
    },
    {
      id: 'qa-impression-papier',
      categorie: 'Événementiel & Impression',
      question: 'Réalisez-vous l’impression de cartes de visite, brochures et chemises ?',
      mots_cles: ['carte', 'cartes', 'brochure', 'flyer', 'depliant', 'chemise', 'calendrier', 'offset', 'papier', 'carnet'],
      reponse:
        'Notre atelier réalise cartes de visite (pelliculage soft-touch, vernis sélectif, dorure), flyers, dépliants, brochures reliées, chemises à rabats, carnets autocopiants numérotés et calendriers d’entreprise avec validation BAT avant tirage.',
      cta_label: 'Voir Impression papier',
      cta_href: '/services/impression-papier',
      ordre: 8,
      actif: true,
    },
    {
      id: 'qa-magazine-reussite',
      categorie: 'Presse & Médias',
      question: 'Comment paraître dans le magazine « Réussite » ?',
      mots_cles: ['reussite', 'magazine', 'presse', 'journal', 'publireportage', 'interview', 'article', 'media'],
      reponse:
        'Lancé en octobre 2016 par CONCAM, le magazine « Réussite » met en valeur l’entrepreneuriat et le leadership guinéens. Vous pouvez réserver des encarts publicitaires ou commander un publi-reportage rédigé par notre rédaction.',
      cta_label: 'Découvrir Presse & Médias',
      cta_href: '/services/presse-et-medias',
      ordre: 9,
      actif: true,
    },
    {
      id: 'qa-galerie-realisations',
      categorie: 'Services & Catalogue',
      question: 'Où puis-je consulter des exemples concrets de vos réalisations ?',
      mots_cles: ['galerie', 'realisations', 'portfolio', 'exemples', 'photos', 'projets', 'references'],
      reponse:
        'Notre galerie rassemble nos projets réalisés à Conakry et en Guinée par famille de services : habillages de bureaux, stands institutionnels, coffrets cadeaux, enseignes LED et éditions du magazine Réussite.',
      cta_label: 'Parcourir la galerie',
      cta_href: '/galerie',
      ordre: 10,
      actif: true,
    },
  ],
};

/**
 * Boutique CONCAM : produits proposés à la vente et/ou à la location journalière.
 * Les prix sont fictifs (GNF) et modifiables depuis le tableau de bord — le seed
 * n'insère chaque produit qu'une seule fois et ne réécrit jamais une fiche modifiée.
 */
export interface SeedProduit {
  id: string;
  slug: string;
  nom: string;
  description: string;
  familleSlug: string;
  mediaId: string;
  prixAchatGnf: number | null;
  prixLocationJourGnf: number | null;
  venteActive: boolean;
  locationActive: boolean;
  position: number;
}

export const DEFAULT_BOUTIQUE_CONFIG = {
  actif: true,
  devise: 'GNF',
  zones_livraison: [
    { nom: 'Kaloum — centre-ville', tarif_gnf: 50000 },
    { nom: 'Grand Conakry', tarif_gnf: 100000 },
    { nom: 'Intérieur du pays', tarif_gnf: 250000 },
  ],
};

export const SEED_PRODUITS: SeedProduit[] = [
  // Matériel événementiel et affichage : vente ET location journalière
  { id: '33333333-3333-4333-8333-333333333301', slug: 'roll-up-kakemono-85x200', nom: 'Roll-up (kakémono enrouleur) 85×200 cm', description: 'Structure aluminium avec cassette et impression sur toile anti-curling haute définition. Prêt en 48 h, livré avec sac de transport.', familleSlug: 'presentoirs-et-affichage', mediaId: '11111111-1111-4111-8111-111111111446', prixAchatGnf: 1850000, prixLocationJourGnf: 150000, venteActive: true, locationActive: true, position: 1 },
  { id: '33333333-3333-4333-8333-333333333302', slug: 'x-banner-60x160', nom: 'X-Banner 60×160 cm', description: 'Bâche tendue sur structure en X avec œillets renforcés. Compact, léger et rapide à déployer pour vos points d’accueil.', familleSlug: 'presentoirs-et-affichage', mediaId: '11111111-1111-4111-8111-111111111428', prixAchatGnf: 1200000, prixLocationJourGnf: 100000, venteActive: true, locationActive: true, position: 2 },
  { id: '33333333-3333-4333-8333-333333333303', slug: 'oriflamme-beach-flag', nom: 'Oriflamme / Beach flag', description: 'Mât télescopique et voile imprimé au jet d’encre résistant aux UV. Base croisée ou plate à lester selon le terrain.', familleSlug: 'salon-et-evenementiel', mediaId: '11111111-1111-4111-8111-111111111429', prixAchatGnf: 1650000, prixLocationJourGnf: 120000, venteActive: true, locationActive: true, position: 3 },
  { id: '33333333-3333-4333-8333-333333333304', slug: 'tente-barnum-3x3', nom: 'Tente pliante / Barnum 3×3 m', description: 'Structure acier laqué, toile imperméable personnalisée sur les quatre pans. Idéale pour vos lancements et actions de terrain.', familleSlug: 'salon-et-evenementiel', mediaId: '11111111-1111-4111-8111-111111111426', prixAchatGnf: 4500000, prixLocationJourGnf: 350000, venteActive: true, locationActive: true, position: 4 },
  { id: '33333333-3333-4333-8333-333333333305', slug: 'comptoir-accueil-rigide', nom: 'Comptoir d’accueil personnalisé', description: 'Comptoir rigide graphique avec plan de pose, rangement intégré et visuels remplaçables. Montage sans outillage.', familleSlug: 'salon-et-evenementiel', mediaId: '11111111-1111-4111-8111-111111111421', prixAchatGnf: 3800000, prixLocationJourGnf: 300000, venteActive: true, locationActive: true, position: 5 },
  { id: '33333333-3333-4333-8333-333333333306', slug: 'stand-modulaire-parapluie', nom: 'Stand modulaire parapluie', description: 'Mur graphique en cassette aluminium, ensemble complet : mur, comptoir, roll-ups coordonnés et éclairage LED.', familleSlug: 'salon-et-evenementiel', mediaId: '11111111-1111-4111-8111-111111111420', prixAchatGnf: 7500000, prixLocationJourGnf: 600000, venteActive: true, locationActive: true, position: 6 },
  { id: '33333333-3333-4333-8333-333333333307', slug: 'arche-totem-evenementiel', nom: 'Arche et totem événementiel', description: 'Arche de départ et totems d’orientation imprimés 4/0. Structures rigides réutilisables pour vos forums et courses.', familleSlug: 'salon-et-evenementiel', mediaId: '11111111-1111-4111-8111-111111111422', prixAchatGnf: 2400000, prixLocationJourGnf: 180000, venteActive: true, locationActive: true, position: 7 },
  { id: '33333333-3333-4333-8333-333333333308', slug: 'photocall-mur-images', nom: 'Photocall / mur d’images', description: 'Mur d’images anti-reflet avec structure télescopique réglable. Mise en valeur des sponsors pendant vos conférences de presse.', familleSlug: 'salon-et-evenementiel', mediaId: '11111111-1111-4111-8111-111111111445', prixAchatGnf: 3200000, prixLocationJourGnf: 250000, venteActive: true, locationActive: true, position: 8 },
  { id: '33333333-3333-4333-8333-333333333309', slug: 'tapis-rouge-imprime', nom: 'Tapis rouge et moquette imprimée', description: 'Tapis déroulant personnalisé (logo intégral ou répété), envers antidérapant. Location avec installation et retrait inclus.', familleSlug: 'salon-et-evenementiel', mediaId: '11111111-1111-4111-8111-111111111423', prixAchatGnf: 2800000, prixLocationJourGnf: 220000, venteActive: true, locationActive: true, position: 9 },
  { id: '33333333-3333-4333-8333-333333333310', slug: 'kit-conference-seminaire', nom: 'Kit complet de conférence / séminaire', description: 'Ensemble clé en main : photocall, pupitre, badges et lanyards, pupitre habillé et signalétique de salle. Pose par nos équipes.', familleSlug: 'salon-et-evenementiel', mediaId: '11111111-1111-4111-8111-111111111427', prixAchatGnf: 5200000, prixLocationJourGnf: 400000, venteActive: true, locationActive: true, position: 10 },
  { id: '33333333-3333-4333-8333-333333333311', slug: 'chevalet-stop-trottoir', nom: 'Chevalet de rue / stop-trottoir', description: 'Chevalet double face A1 en aluminium avec panneaux imprimés recto-verso. Parfait pour guider vos visiteurs.', familleSlug: 'presentoirs-et-affichage', mediaId: '11111111-1111-4111-8111-111111111431', prixAchatGnf: 650000, prixLocationJourGnf: 50000, venteActive: true, locationActive: true, position: 11 },
  { id: '33333333-3333-4333-8333-333333333312', slug: 'caisson-lumineux-retroeclaire', nom: 'Caisson lumineux rétroéclairé', description: 'Caisson LED à diffusion homogène, face impression brillante et cadre aluminium. Version intérieure ou extérieure.', familleSlug: 'presentoirs-et-affichage', mediaId: '11111111-1111-4111-8111-111111111433', prixAchatGnf: 2100000, prixLocationJourGnf: 160000, venteActive: true, locationActive: true, position: 12 },
  // Objets publicitaires : vente seulement
  { id: '33333333-3333-4333-8333-333333333313', slug: 'stylos-publicitaires', nom: 'Stylos vierges (sans marquage)', description: 'Stylos bicolores livrés VIERGES, sans aucun insigne : votre client les fait marquer à son image (tampographie haute précision assurée par nos ateliers). Tarif unitaire dégressif selon la quantité.', familleSlug: 'objets-publicitaires', mediaId: '11111111-1111-4111-8111-111111111511', prixAchatGnf: 25000, prixLocationJourGnf: null, venteActive: true, locationActive: false, position: 13 },
  { id: '33333333-3333-4333-8333-333333333314', slug: 'mugs-tasses-personnalises', nom: 'Mugs et tasses vierges', description: 'Mugs céramique A livrés VIERGES, sans marquage : prêts à recevoir votre logo (marquage four haute tenue réalisé sur commande). Emballage individuel possible pour vos coffrets.', familleSlug: 'objets-publicitaires', mediaId: '11111111-1111-4111-8111-111111111512', prixAchatGnf: 45000, prixLocationJourGnf: null, venteActive: true, locationActive: false, position: 14 },
  { id: '33333333-3333-4333-8333-333333333315', slug: 't-shirts-polos-personnalises', nom: 'T-shirts et polos vierges', description: 'T-shirts coton lourd et polos piqué premium livrés VIERGES, sans insigne ni motif : idéals pour votre propre branding (broderie ou flocage bicolore sur demande). Tailles S à XXL.', familleSlug: 'objets-publicitaires', mediaId: '11111111-1111-4111-8111-111111111513', prixAchatGnf: 85000, prixLocationJourGnf: null, venteActive: true, locationActive: false, position: 15 },
  { id: '33333333-3333-4333-8333-333333333316', slug: 'casquettes-vierges', nom: 'Casquettes vierges (sans badge)', description: 'Casquettes twill peigné livrées VIERGES, sans insigne : votre client les fait broder à son image (broderie 6 fils réalisée par nos ateliers). Fermeture réglable, tailles universelles.', familleSlug: 'objets-publicitaires', mediaId: '11111111-1111-4111-8111-111111111514', prixAchatGnf: 55000, prixLocationJourGnf: null, venteActive: true, locationActive: false, position: 16 },
  { id: '33333333-3333-4333-8333-333333333317', slug: 'sacs-tote-bags', nom: 'Sacs tote bags vierges', description: 'Tote bags en toile de coton épaisse ou non-tissé économique, livrés VIERGES sans impression : vos clients y font imprimer leur marque (impression une ou quatre couleurs sur demande).', familleSlug: 'objets-publicitaires', mediaId: '11111111-1111-4111-8111-111111111515', prixAchatGnf: 65000, prixLocationJourGnf: null, venteActive: true, locationActive: false, position: 17 },
  { id: '33333333-3333-4333-8333-333333333318', slug: 'cles-usb-personnalisees', nom: 'Clés USB vierges', description: 'Clés USB livrées VIERGES, sans gravure : boîtier métal brossé ou carte ultra-plate, 8 à 64 Go. Gravure du logo et pré-chargement de fichiers réalisés sur commande.', familleSlug: 'objets-publicitaires', mediaId: '11111111-1111-4111-8111-111111111516', prixAchatGnf: 95000, prixLocationJourGnf: null, venteActive: true, locationActive: false, position: 18 },
  { id: '33333333-3333-4333-8333-333333333319', slug: 'carnets-personnalises', nom: 'Carnets vierges', description: 'Carnets à couverture rigide ou spirale livrés VIERGES, sans marquage : papier 80 g règlée, prêts à recevoir la personnalisation de votre client (couverture et tranche sur demande).', familleSlug: 'objets-publicitaires', mediaId: '11111111-1111-4111-8111-111111111517', prixAchatGnf: 60000, prixLocationJourGnf: null, venteActive: true, locationActive: false, position: 19 },
];
