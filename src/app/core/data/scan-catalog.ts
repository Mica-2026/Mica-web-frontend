export interface ScanQuestion {
  id:       string;
  domain:   string;
  domainLabel: string;
  question: string;
  critical: boolean;
  options: { label: string; score: 0 | 1 | 2 }[];
  legalRef?: string;
}

export const DOMAIN_MAX_SCORES: Record<string, number> = {
  D1: 6, D2: 8, D3: 10, D4: 6, D5: 6, D6: 6, D7: 6, D8: 6,
};

export const DOMAINS = [
  { code: 'D1', label: 'Agrément & Formes juridiques',    icon: 'verified',        maxScore: 6  },
  { code: 'D2', label: 'Gouvernance & Organes',           icon: 'account_tree',    maxScore: 8  },
  { code: 'D3', label: 'KYC & LCB-FT',                   icon: 'security',        maxScore: 10 },
  { code: 'D4', label: 'Normes prudentielles',            icon: 'account_balance', maxScore: 6  },
  { code: 'D5', label: 'Contrôle interne',                icon: 'shield',          maxScore: 6  },
  { code: 'D6', label: 'Reporting réglementaire',         icon: 'description',     maxScore: 6  },
  { code: 'D7', label: 'Protection des consommateurs',    icon: 'people',          maxScore: 6  },
  { code: 'D8', label: 'RH & Conformité',                 icon: 'school',          maxScore: 6  },
];

export const SCAN_CATALOG: ScanQuestion[] = [
  // ── D1 ──────────────────────────────────────────────
  {
    id: 'D1-Q1', domain: 'D1', domainLabel: 'Agrément & Formes juridiques',
    critical: true,
    question: 'Votre institution est-elle titulaire d\'un arrêté d\'agrément en cours de validité, délivré par le Ministre des Finances, et inscrite sur la liste officielle des IMF ?',
    options: [
      { label: 'Oui - Agrément valide + inscription sur la liste officielle',        score: 2 },
      { label: 'En cours - Dossier déposé ou renouvellement en attente',             score: 1 },
      { label: 'Non - Pas d\'agrément ou agrément expiré non renouvelé',             score: 0 },
    ],
  },
  {
    id: 'D1-Q2', domain: 'D1', domainLabel: 'Agrément & Formes juridiques',
    critical: true,
    question: 'La forme juridique de votre institution est-elle conforme à la Loi Uniforme UMOA 2022 (société coopérative ou société anonyme) ?',
    options: [
      { label: 'Oui - L\'institution est une SA ou une société coopérative',          score: 2 },
      { label: 'En transition - Association ou SARL en cours de conversion',           score: 1 },
      { label: 'Non - Forme juridique non conforme et aucune démarche engagée',       score: 0 },
    ],
  },
  {
    id: 'D1-Q3', domain: 'D1', domainLabel: 'Agrément & Formes juridiques',
    critical: false,
    question: 'Les statuts de votre institution ont-ils été révisés et mis en conformité avec la Loi Uniforme UMOA 2022 ?',
    options: [
      { label: 'Oui - Statuts révisés, approuvés par AGE, enregistrés au greffe après 2022', score: 2 },
      { label: 'Partiellement - Révision en cours ou certaines clauses mises à jour',         score: 1 },
      { label: 'Non - Statuts antérieurs à 2022, aucune révision effectuée',                 score: 0 },
    ],
  },
  // ── D2 ──────────────────────────────────────────────
  {
    id: 'D2-Q1', domain: 'D2', domainLabel: 'Gouvernance & Organes',
    critical: true,
    question: 'Les fonctions de Président du Conseil d\'Administration (PCA) et de Directeur Général (DG) sont-elles exercées par deux personnes distinctes ?',
    options: [
      { label: 'Oui - Deux personnes différentes occupent ces deux fonctions',               score: 2 },
      { label: 'En cours de séparation - La séparation a été décidée et est en cours',       score: 1 },
      { label: 'Non - Une même personne cumule actuellement les fonctions de PCA et de DG',  score: 0 },
    ],
  },
  {
    id: 'D2-Q2', domain: 'D2', domainLabel: 'Gouvernance & Organes',
    critical: true,
    question: 'Aucun membre du Conseil d\'Administration ou de la direction ne cumule-t-il une fonction ministérielle ou un mandat politique ?',
    options: [
      { label: 'Oui - Aucun administrateur ou dirigeant n\'est en fonction politique',      score: 2 },
      { label: 'Incertain - Cette vérification n\'a pas encore été réalisée formellement',  score: 1 },
      { label: 'Non - Au moins un administrateur cumule une fonction politique',             score: 0 },
    ],
  },
  {
    id: 'D2-Q3', domain: 'D2', domainLabel: 'Gouvernance & Organes',
    critical: false,
    question: 'Les durées des mandats de vos administrateurs respectent-elles les plafonds légaux (max 6 ans pour une nomination en cours de vie sociale) ?',
    options: [
      { label: 'Oui - Tous les mandats respectent les plafonds légaux. Un suivi est en place',   score: 2 },
      { label: 'En cours de vérification - Une revue des mandats est en cours',                  score: 1 },
      { label: 'Non - Des mandats dépassent les plafonds ou aucun suivi n\'est en place',        score: 0 },
    ],
  },
  {
    id: 'D2-Q4', domain: 'D2', domainLabel: 'Gouvernance & Organes',
    critical: false,
    question: 'Votre institution dispose-t-elle d\'une procédure formalisée de déclaration et de gestion des conflits d\'intérêts ?',
    options: [
      { label: 'Oui - Politique documentée et appliquée, registre tenu',               score: 2 },
      { label: 'Partiellement - La notion est connue mais aucun document formel',       score: 1 },
      { label: 'Non - Aucune politique de conflits d\'intérêts n\'existe',              score: 0 },
    ],
  },
  // ── D3 ──────────────────────────────────────────────
  {
    id: 'D3-Q1', domain: 'D3', domainLabel: 'KYC & LCB-FT',
    critical: true,
    question: 'Votre institution dispose-t-elle d\'une Politique LCB-FT formalisée, approuvée par le CA et diffusée à l\'ensemble du personnel ?',
    options: [
      { label: 'Oui - Politique LCB-FT écrite, approuvée par CA, communiquée à tous',  score: 2 },
      { label: 'En cours - Un draft existe ou la politique est en cours de rédaction',  score: 1 },
      { label: 'Non - Aucune politique LCB-FT n\'existe',                               score: 0 },
    ],
  },
  {
    id: 'D3-Q2', domain: 'D3', domainLabel: 'KYC & LCB-FT',
    critical: true,
    question: 'Un Responsable Conformité LCB-FT (RCLCB-FT) a-t-il été formellement désigné par lettre de mission signée du Directeur Général ?',
    options: [
      { label: 'Oui - RCLCB-FT désigné, lettre de mission disponible',                      score: 2 },
      { label: 'En cours - Une désignation informelle existe mais sans document formel',      score: 1 },
      { label: 'Non - Aucun responsable LCB-FT n\'a été désigné',                            score: 0 },
    ],
  },
  {
    id: 'D3-Q3', domain: 'D3', domainLabel: 'KYC & LCB-FT',
    critical: true,
    question: 'Les dossiers d\'entrée en relation incluent-ils une pièce d\'identité valide et une vérification sur les listes de sanctions BCEAO ?',
    options: [
      { label: 'Oui - Procédure KYC systématique, listes de sanctions vérifiées',    score: 2 },
      { label: 'Partiellement - Identification réalisée sans vérification des listes', score: 1 },
      { label: 'Non - Pas de procédure KYC formelle, dossiers incomplets',            score: 0 },
    ],
  },
  {
    id: 'D3-Q4', domain: 'D3', domainLabel: 'KYC & LCB-FT',
    critical: false,
    question: 'Vos agents connaissent-ils la procédure interne de signalement d\'un soupçon et savent-ils l\'appliquer ?',
    options: [
      { label: 'Oui - Procédure documentée, agents formés, formulaire de signalement disponible', score: 2 },
      { label: 'Partiellement - Les agents connaissent vaguement la procédure sans formation',    score: 1 },
      { label: 'Non - Aucune procédure de signalement n\'existe',                                  score: 0 },
    ],
  },
  {
    id: 'D3-Q5', domain: 'D3', domainLabel: 'KYC & LCB-FT',
    critical: false,
    question: 'L\'ensemble de vos agents ont-ils suivi une formation LCB-FT ? Un registre de formation est-il tenu ?',
    options: [
      { label: 'Oui - Formation initiale pour tous. Registre de formation disponible',      score: 2 },
      { label: 'Partiellement - Certains agents formés mais pas tous, pas de registre',     score: 1 },
      { label: 'Non - Aucune formation LCB-FT n\'a été dispensée',                          score: 0 },
    ],
  },
  // ── D4 ──────────────────────────────────────────────
  {
    id: 'D4-Q1', domain: 'D4', domainLabel: 'Normes prudentielles',
    critical: true,
    question: 'Le capital social de votre institution est-il égal ou supérieur au minimum requis par la BCEAO pour les IMF de votre catégorie ?',
    options: [
      { label: 'Oui - Capital social conforme au minimum BCEAO, vérifié sur dernier bilan', score: 2 },
      { label: 'En cours d\'atteinte - Un plan de renforcement du capital est en cours',     score: 1 },
      { label: 'Non - Capital inférieur au minimum requis, aucune démarche engagée',         score: 0 },
    ],
  },
  {
    id: 'D4-Q2', domain: 'D4', domainLabel: 'Normes prudentielles',
    critical: false,
    question: 'Votre institution calcule-t-elle et suit-elle régulièrement les principaux ratios prudentiels définis par la BCEAO ?',
    options: [
      { label: 'Oui - Calcul et suivi réguliers, tableau de bord prudentiel disponible', score: 2 },
      { label: 'Partiellement - Certains ratios calculés mais pas tous régulièrement',    score: 1 },
      { label: 'Non - Aucun suivi des ratios prudentiels n\'est en place',                score: 0 },
    ],
  },
  {
    id: 'D4-Q3', domain: 'D4', domainLabel: 'Normes prudentielles',
    critical: false,
    question: 'Une réserve générale est-elle constituée et alimentée annuellement par un prélèvement sur les excédents nets, conformément aux instructions BCEAO ?',
    options: [
      { label: 'Oui - Réserve constituée et dotée annuellement, visible dans les états financiers', score: 2 },
      { label: 'Partiellement - Une réserve existe mais les dotations sont irrégulières',            score: 1 },
      { label: 'Non - Aucune réserve générale n\'est constituée',                                    score: 0 },
    ],
  },
  // ── D5 ──────────────────────────────────────────────
  {
    id: 'D5-Q1', domain: 'D5', domainLabel: 'Contrôle interne',
    critical: true,
    legalRef: 'Art. 61 - Loi Uniforme UMOA 2022',
    question: 'Votre institution dispose-t-elle d\'un système de contrôle interne documenté, couvrant la conformité, la fiabilité des informations financières et la sauvegarde du patrimoine ?',
    options: [
      { label: 'Oui - Système documenté dans un manuel de procédures formalisé',       score: 2 },
      { label: 'Partiellement - Des contrôles existent mais non documentés ou incomplets', score: 1 },
      { label: 'Non - Aucun système de contrôle interne formalisé n\'existe',           score: 0 },
    ],
  },
  {
    id: 'D5-Q2', domain: 'D5', domainLabel: 'Contrôle interne',
    critical: false,
    question: 'Un responsable de l\'audit interne a-t-il été désigné ? Des rapports d\'audit interne sont-ils produits et transmis au Conseil d\'Administration ?',
    options: [
      { label: 'Oui - Responsable désigné, rapports au moins annuels transmis au CA', score: 2 },
      { label: 'Partiellement - Un responsable existe mais rapports irréguliers',      score: 1 },
      { label: 'Non - Pas de responsable audit, aucun rapport produit',                score: 0 },
    ],
  },
  {
    id: 'D5-Q3', domain: 'D5', domainLabel: 'Contrôle interne',
    critical: false,
    question: 'Un Commissaire aux Comptes (CAC) est-il en poste, conformément aux obligations de la Loi UMOA 2022 applicables à votre catégorie d\'IMF ?',
    options: [
      { label: 'Oui - CAC désigné, mandat en cours de validité, approuvé par le Ministre', score: 2 },
      { label: 'Non applicable - L\'institution n\'est pas soumise à l\'obligation légale de CAC', score: 2 },
      { label: 'Non - Soumis à l\'obligation mais aucun CAC désigné',                       score: 0 },
    ],
  },
  // ── D6 ──────────────────────────────────────────────
  {
    id: 'D6-Q1', domain: 'D6', domainLabel: 'Reporting réglementaire',
    critical: false,
    question: 'Les états financiers annuels sont-ils produits conformément aux normes BCEAO et publiés dans les délais légaux (6 mois après clôture) ?',
    options: [
      { label: 'Oui - États conformes BCEAO, publiés et transmis dans les délais',            score: 2 },
      { label: 'Partiellement - États produits mais avec retard ou non publiés selon les normes', score: 1 },
      { label: 'Non - États non produits selon les normes BCEAO ou retards significatifs',     score: 0 },
    ],
  },
  {
    id: 'D6-Q2', domain: 'D6', domainLabel: 'Reporting réglementaire',
    critical: true,
    question: 'Votre institution transmet-elle régulièrement les données périodiques (reporting mensuel/trimestriel) aux autorités compétentes dans les délais requis ?',
    options: [
      { label: 'Oui - Reporting transmis dans les délais, aucune pénalité de retard',       score: 2 },
      { label: 'Partiellement - Des retards occasionnels mais des efforts de régularisation', score: 1 },
      { label: 'Non - Reporting non transmis régulièrement ou retards systématiques',         score: 0 },
    ],
  },
  {
    id: 'D6-Q3', domain: 'D6', domainLabel: 'Reporting réglementaire',
    critical: false,
    question: 'Toute modification des statuts a-t-elle été notifiée au Ministre dans le délai légal d\'un mois suivant l\'AGE ?',
    options: [
      { label: 'Oui - Toutes les modifications notifiées dans les délais, accusés disponibles', score: 2 },
      { label: 'Partiellement - Des notifications faites mais pas toujours dans les délais',    score: 1 },
      { label: 'Non - Des modifications n\'ont pas été notifiées ou délais non respectés',       score: 0 },
    ],
  },
  // ── D7 ──────────────────────────────────────────────
  {
    id: 'D7-Q1', domain: 'D7', domainLabel: 'Protection des consommateurs',
    critical: true,
    legalRef: 'Art. 73 - Loi Uniforme UMOA 2022',
    question: 'Votre institution dispose-t-elle d\'un dispositif interne de traitement des réclamations des membres avec des délais définis et un registre des réclamations tenu ?',
    options: [
      { label: 'Oui - Procédure formalisée, registre tenu, délais définis et respectés', score: 2 },
      { label: 'Partiellement - Réclamations traitées sans procédure documentée ni registre', score: 1 },
      { label: 'Non - Aucun dispositif de traitement des réclamations n\'existe',          score: 0 },
    ],
  },
  {
    id: 'D7-Q2', domain: 'D7', domainLabel: 'Protection des consommateurs',
    critical: false,
    question: 'Les conditions tarifaires (taux d\'intérêt, frais, commissions) sont-elles clairement affichées en agence et communiquées par écrit à chaque membre avant tout engagement ?',
    options: [
      { label: 'Oui - Affichage en agence et conditions écrites remises aux membres',      score: 2 },
      { label: 'Partiellement - Affichage non systématique ou conditions non écrites',     score: 1 },
      { label: 'Non - Conditions non affichées ni communiquées formellement',              score: 0 },
    ],
  },
  {
    id: 'D7-Q3', domain: 'D7', domainLabel: 'Protection des consommateurs',
    critical: true,
    legalRef: 'Art. 74 - Loi Uniforme UMOA 2022',
    question: 'Votre institution a-t-elle adhéré au système de garantie des dépôts dans l\'UMOA, conformément à l\'article 74 de la Loi Uniforme UMOA 2022 ?',
    options: [
      { label: 'Oui - Adhésion effective, attestation disponible',  score: 2 },
      { label: 'En cours - Démarche d\'adhésion engagée',           score: 1 },
      { label: 'Non - Aucune adhésion au système de garantie',      score: 0 },
    ],
  },
  // ── D8 ──────────────────────────────────────────────
  {
    id: 'D8-Q1', domain: 'D8', domainLabel: 'RH & Conformité',
    critical: false,
    legalRef: 'Art. 43 - Loi Uniforme UMOA 2022',
    question: 'Les dirigeants et administrateurs en poste justifient-ils des niveaux de qualification et d\'expérience définis par la BCEAO ?',
    options: [
      { label: 'Oui - Dossiers de qualification complets pour tous, vérification documentée', score: 2 },
      { label: 'Partiellement - Certains dossiers incomplets ou vérification non formalisée', score: 1 },
      { label: 'Non - Qualifications non vérifiées ou postes occupés par des non qualifiés',  score: 0 },
    ],
  },
  {
    id: 'D8-Q2', domain: 'D8', domainLabel: 'RH & Conformité',
    critical: false,
    legalRef: 'Art. 48 - Loi Uniforme UMOA 2022',
    question: 'Tout projet de nomination ou de renouvellement d\'un administrateur est-il notifié au Ministre au moins 30 jours avant la prise de fonctions ?',
    options: [
      { label: 'Oui - Procédure de notification préalable en place, accusés disponibles', score: 2 },
      { label: 'Partiellement - Notification faite mais pas toujours dans les 30 jours',  score: 1 },
      { label: 'Non - La notification préalable n\'est pas pratiquée',                     score: 0 },
    ],
  },
  {
    id: 'D8-Q3', domain: 'D8', domainLabel: 'RH & Conformité',
    critical: false,
    question: 'Votre institution dispose-t-elle d\'un plan de formation annuel pour son personnel, incluant les nouvelles exigences réglementaires UMOA 2022 ?',
    options: [
      { label: 'Oui - Plan annuel formalisé, module UMOA 2022 inclus, registre tenu',      score: 2 },
      { label: 'Partiellement - Formations ponctuelles sans plan structuré ni registre',   score: 1 },
      { label: 'Non - Aucun plan de formation ni registre n\'existe',                      score: 0 },
    ],
  },
];