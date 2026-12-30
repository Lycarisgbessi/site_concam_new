import { z } from 'zod';

export const POLE_VALUES = ['Création et Design', 'Marquage et Impression'] as const;
export const MESSAGE_STATUTS = ['nouveau', 'lu', 'traite', 'archive'] as const;
export const USER_ROLES = ['admin', 'editeur'] as const;
export const COMMANDE_STATUTS = ['nouvelle', 'confirmee', 'livree', 'annulee'] as const;

export const contactFormSchema = z.object({
  nom: z.string().trim().min(2, 'Veuillez saisir votre nom complet (2 caractères minimum).').max(120),
  organisation: z.string().trim().max(160).optional().default(''),
  courriel: z.string().trim().email('Veuillez saisir une adresse courriel valide.').max(180),
  telephone: z.string().trim().min(6, 'Veuillez saisir un numéro de téléphone valide.').max(40),
  familleService: z.string().trim().min(1, 'Veuillez choisir une famille de services.').max(120),
  sujet: z.string().trim().min(3, 'Veuillez indiquer un sujet (3 caractères minimum).').max(200),
  corps: z.string().trim().min(10, 'Veuillez décrire votre besoin (10 caractères minimum).').max(5000),
});

export const adminBootstrapSchema = z.object({
  nom: z.string().trim().min(2, 'Nom requis (2 caractères minimum).').max(120),
  email: z.string().trim().email('Adresse courriel invalide.').max(180),
  password: z
    .string()
    .min(12, 'Le mot de passe doit contenir au moins 12 caractères (politique de sécurité).')
    .max(128),
  bootstrapPasscode: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Adresse courriel invalide.'),
  password: z.string().min(1, 'Mot de passe requis.').max(128),
});

export const userCreateSchema = z.object({
  nom: z.string().trim().min(2, 'Nom requis.').max(120),
  email: z.string().trim().email('Courriel invalide.').max(180),
  password: z.string().min(12, 'Mot de passe de 12 caractères minimum requis.').max(128),
  role: z.enum(USER_ROLES),
});

export const userUpdateSchema = z.object({
  nom: z.string().trim().min(2).max(120).optional(),
  role: z.enum(USER_ROLES).optional(),
  actif: z.boolean().optional(),
  password: z.string().min(12, 'Mot de passe de 12 caractères minimum requis.').max(128).optional(),
});

export const passwordForgotSchema = z.object({
  email: z.string().trim().email('Courriel invalide.'),
});

export const passwordResetSchema = z.object({
  token: z.string().min(16, 'Jeton invalide.'),
  password: z.string().min(12, 'Mot de passe de 12 caractères minimum requis.').max(128),
});

export const familleInputSchema = z.object({
  nom: z.string().trim().min(2, 'Nom de la famille requis.').max(120),
  slug: z.string().trim().min(2).max(140).regex(/^[a-z0-9-]+$/, 'Slug invalide (minuscules, chiffres et tirets uniquement).').optional(),
  pole: z.enum(POLE_VALUES),
  position: z.number().int().min(0).optional(),
  resume: z.string().trim().min(5, 'Résumé requis.').max(400),
  description_longue: z.string().trim().min(10, 'Description longue requise.').max(3000),
  media_couverture_id: z.string().uuid().nullable().optional(),
  publie: z.boolean().optional(),
});

export const serviceOptionSchema = z.object({
  label: z.string().trim().min(1).max(80),
  valeurs: z.array(z.string().trim().min(1).max(80)).min(1),
});

export const sousServiceInputSchema = z.object({
  famille_id: z.string().uuid('Famille parente invalide.'),
  nom: z.string().trim().min(2, 'Nom du sous-service requis.').max(140),
  slug: z.string().trim().min(2).max(160).regex(/^[a-z0-9-]+$/, 'Slug invalide.').optional(),
  description: z.string().trim().min(20, 'La description doit contenir 3 à 5 phrases (20 caractères min).').max(3000),
  options: z.array(serviceOptionSchema).default([]),
  usages: z.array(z.string().trim().min(1).max(80)).default([]),
  images_ids: z.array(z.string().uuid()).default([]),
  associes_ids: z.array(z.string().uuid()).default([]),
  position: z.number().int().min(0).optional(),
  publie: z.boolean().optional(),
});

export const albumInputSchema = z.object({
  nom: z.string().trim().min(2, "Nom de l'album requis.").max(140),
  slug: z.string().trim().min(2).max(160).regex(/^[a-z0-9-]+$/).optional(),
  famille_id: z.string().uuid().nullable().optional(),
  position: z.number().int().min(0).optional(),
  publie: z.boolean().optional(),
});

export const itemGalerieInputSchema = z.object({
  album_id: z.string().uuid().nullable().optional(),
  famille_id: z.string().uuid().nullable().optional(),
  media_id: z.string().uuid('Média requis.'),
  titre: z.string().trim().min(2, 'Titre requis.').max(160),
  legende: z.string().trim().max(500).default(''),
  position: z.number().int().min(0).optional(),
  publie: z.boolean().optional(),
});

export const messageUpdateSchema = z.object({
  statut: z.enum(MESSAGE_STATUTS).optional(),
  notes_internes: z.string().max(4000).optional(),
});

export const messageReplySchema = z.object({
  sujet: z.string().trim().min(2).max(200),
  message: z.string().trim().min(5).max(5000),
});

export const mediaUpdateSchema = z.object({
  nom_fichier: z.string().trim().min(1).max(180).optional(),
  texte_alternatif: z.string().trim().min(2, 'Texte alternatif obligatoire (WCAG 2.1 AA).').max(300).optional(),
});

export const contactSettingsSchema = z.object({
  adresse: z.string().trim().min(5).max(300),
  telephones: z.array(z.string().trim().min(6).max(40)).min(1),
  courriels: z.array(z.string().trim().email()).min(1),
  horaires_lundi_jeudi: z.string().trim().min(3).max(120),
  horaires_vendredi: z.string().trim().min(3).max(120),
  facebook_url: z.string().trim().url(),
  whatsapp_numero: z.string().trim().min(6).max(40),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  repere_carte: z.string().trim().min(2).max(160),
});

export const pageUpdateSchema = z.object({
  titre: z.string().trim().min(2).max(160),
  hero_titre: z.string().trim().min(1).max(200),
  hero_sous_titre: z.string().trim().min(1).max(400),
  media_id: z.string().uuid().nullable().optional(),
  contenu_json: z.record(z.string(), z.unknown()),
  publie: z.boolean().optional(),
});

export const heroCarouselConfigSchema = z.object({
  mode: z.enum(['balayage', 'fondu']).default('balayage'),
  interval_ms: z.number().int().min(1500).max(15000).default(4500),
  media_ids: z.array(z.string().uuid()).min(1, 'Sélectionnez au moins un visuel pour ce carrousel.'),
});

export const parallaxVideoSectionSchema = z.object({
  id: z.string().trim().min(1).max(80),
  actif: z.boolean().default(true),
  placement: z.enum(['accueil_milieu', 'services_bandeau']),
  sur_titre: z.string().trim().min(1).max(100),
  titre: z.string().trim().min(2).max(160),
  sous_titre: z.string().trim().min(2).max(400),
  cta_label: z.string().trim().min(1).max(60),
  cta_href: z.string().trim().min(1).max(200),
  media_id: z.string().uuid().nullable(),
});

export const portraitVideoSlotItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  media_id: z.string().uuid(),
  titre: z.string().trim().min(1).max(120),
  sous_titre: z.string().trim().max(200).default(''),
});

export const portraitFlankSlotSchema = z.object({
  id: z.string().trim().min(1).max(80),
  actif: z.boolean().default(true),
  placement: z.enum(['accueil_services', 'accueil_poles']),
  badge: z.string().trim().min(1).max(60),
  auto_retract: z.boolean().default(true),
  loop_playlist: z.boolean().default(false),
  videos: z.array(portraitVideoSlotItemSchema).default([]),
});

export const vitrineExperienceSchema = z.object({
  hero_carousels: z.record(z.string(), heroCarouselConfigSchema),
  parallax_videos: z.array(parallaxVideoSectionSchema),
  portrait_docks: z.array(portraitFlankSlotSchema),
});

export const chatbotQaItemSchema = z.object({
  id: z.string().trim().min(1, 'Identifiant requis.').max(80),
  categorie: z.string().trim().min(2, 'Catégorie requise (2 caractères min).').max(60),
  question: z.string().trim().min(4, 'Question requise (4 caractères min).').max(220),
  mots_cles: z.array(z.string().trim().min(1).max(60)).default([]),
  reponse: z.string().trim().min(8, 'Réponse requise (8 caractères min).').max(1500),
  cta_label: z.string().trim().max(60).optional().default(''),
  cta_href: z
    .string()
    .trim()
    .max(200)
    .refine(
      (v) => v === '' || v.startsWith('/') || v.startsWith('https://') || v.startsWith('tel:') || v.startsWith('mailto:'),
      'Lien CTA invalide (utilisez un chemin interne comme /contact ou une URL https://).',
    )
    .optional()
    .default(''),
  ordre: z.number().int().min(0).default(0),
  actif: z.boolean().default(true),
});

export const chatbotConfigSchema = z.object({
  actif: z.boolean().default(true),
  titre: z.string().trim().min(2, 'Titre requis.').max(80),
  sous_titre: z.string().trim().min(2, 'Sous-titre requis.').max(140),
  message_accueil: z.string().trim().min(6, "Message d'accueil requis.").max(500),
  message_repli: z.string().trim().min(6, 'Message de repli requis.').max(500),
  qas: z.array(chatbotQaItemSchema).max(100),
});

export const palierTarifaireSchema = z.object({
  min: z.number().int('Le minimum de palier doit être un entier.').min(1, 'Le minimum de palier est 1.').max(1_000_000),
  max: z.number().int('Le maximum de palier doit être un entier.').min(1).max(1_000_000).nullable().optional(),
  prix: z.number().int('Le prix du palier doit être un entier.').min(0).max(999_999_999_999),
});

export const produitInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, 'Le slug doit contenir au moins 2 caractères.')
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug invalide : minuscules, chiffres et tirets uniquement.'),
  nom: z.string().trim().min(2, 'Nom du produit requis (2 caractères minimum).').max(160),
  description: z.string().trim().max(2000).optional().default(''),
  famille_slug: z.string().trim().max(80).optional().default(''),
  media_id: z.string().uuid('Identifiant de média invalide.').nullable().optional(),
  prix_achat_gnf: z.number().int('Le prix d’achat doit être un entier.').min(0).max(999_999_999_999).nullable().optional(),
  prix_location_jour_gnf: z.number().int('Le tarif de location doit être un entier.').min(0).max(999_999_999_999).nullable().optional(),
  vente_active: z.boolean().optional(),
  location_active: z.boolean().optional(),
  vierge: z.boolean().optional(),
  disponible: z.boolean().optional(),
  tarifs: z.array(palierTarifaireSchema).max(10).optional(),
  position: z.number().int().min(0).optional(),
  publie: z.boolean().optional(),
});

export const commandeSchema = z
  .object({
    type: z.enum(['achat', 'location']),
    produit_id: z.string().uuid('Produit introuvable.'),
    quantite: z.number().int('La quantité doit être un entier.').min(1, 'Quantité minimum : 1.').max(999).optional(),
    jours: z.number().int('La durée doit être un nombre entier de jours.').min(1, 'Durée minimum : 1 jour.').max(90, 'Durée maximum : 90 jours.').optional(),
    zone_livraison: z.string().trim().min(2, 'Veuillez choisir une zone de livraison.').max(120),
    adresse_livraison: z
      .string()
      .trim()
      .min(5, 'Veuillez indiquer l’adresse de livraison (5 caractères minimum).')
      .max(300),
    nom_client: z.string().trim().min(2, 'Veuillez saisir votre nom complet.').max(120),
    telephone: z.string().trim().min(8, 'Veuillez saisir un numéro de téléphone valide.').max(40),
    courriel: z.string().trim().email('Veuillez saisir une adresse courriel valide.').max(180),
    organisation: z.string().trim().max(160).optional().default(''),
    note: z.string().trim().max(1000).optional().default(''),
  })
  .superRefine((d, ctx) => {
    if (d.type === 'achat' && d.quantite === undefined) {
      ctx.addIssue({ code: 'custom', message: 'Indiquez la quantité souhaitée.', path: ['quantite'] });
    }
    if (d.type === 'location' && d.jours === undefined) {
      ctx.addIssue({ code: 'custom', message: 'Indiquez la durée de location en jours.', path: ['jours'] });
    }
    if (d.type === 'achat' && d.jours !== undefined) {
      ctx.addIssue({ code: 'custom', message: 'La durée de location ne s’applique pas à un achat.', path: ['jours'] });
    }
    if (d.type === 'location' && d.quantite !== undefined) {
      ctx.addIssue({ code: 'custom', message: 'La quantité ne s’applique pas à une location.', path: ['quantite'] });
    }
  });

export const zoneLivraisonSchema = z.object({
  nom: z.string().trim().min(2, 'Nom de zone requis.').max(120),
  tarif_gnf: z.number().int('Le tarif doit être un entier.').min(0).max(999_999_999_999),
});

export const boutiqueConfigSchema = z.object({
  actif: z.boolean(),
  devise: z.string().trim().min(1).max(10),
  zones_livraison: z.array(zoneLivraisonSchema).min(1, 'Au moins une zone de livraison est requise.').max(20),
});

export const COMMANDE_SERVICE_STATUTS = ['nouvelle', 'confirmee', 'en_cours', 'livree', 'annulee'] as const;

export const commandeServiceSchema = z.object({
  familleSlug: z.string().trim().min(2, 'Veuillez choisir une famille de services.').max(80),
  serviceSlug: z.string().trim().min(2, 'Veuillez choisir le service souhaité.').max(120),
  quantite: z.number().int('La quantité doit être un entier.').min(1, 'Quantité minimum : 1.').max(9999).optional(),
  options: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(120),
        valeur: z.string().trim().min(1, 'Valeur d’option requise.').max(300),
      }),
    )
    .max(10)
    .optional(),
  details: z.string().trim().min(10, 'Veuillez décrire votre besoin (10 caractères minimum).').max(5000),
  delaiSouhaite: z.string().trim().max(80).optional().default(''),
  budgetIndicatif: z.string().trim().max(80).optional().default(''),
  nomClient: z.string().trim().min(2, 'Veuillez saisir votre nom complet.').max(120),
  telephone: z.string().trim().min(8, 'Veuillez saisir un numéro de téléphone valide.').max(40),
  courriel: z.string().trim().email('Veuillez saisir une adresse courriel valide.').max(180),
  organisation: z.string().trim().max(160).optional().default(''),
});

export const commandeServiceStatutSchema = z.object({
  statut: z.enum(COMMANDE_SERVICE_STATUTS, { message: 'Statut de commande de service invalide.' }),
});

export const commandeStatutSchema = z.object({
  statut: z.enum(COMMANDE_STATUTS, { message: 'Statut de commande invalide.' }),
});
