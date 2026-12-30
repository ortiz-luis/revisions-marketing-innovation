import type { Folder, StudySet } from './types'
import { blankCard } from './factory'

type Pair = [string, string]

const F_S1 = 'seed-folder-s1'
const F_S2 = 'seed-folder-s2'
const F_S3 = 'seed-folder-s3'
const F_S4 = 'seed-folder-s4'
const F_S5 = 'seed-folder-s5'
const F_S6 = 'seed-folder-s6'
const F_EXAM = 'seed-folder-examen'
const F_CAS = 'seed-folder-cas'

export function seedFolders(): Folder[] {
  const now = Date.now()
  return [
    { id: F_S1, name: 'Séance 1 · Définitions', color: '#2fe0b0', createdAt: now },
    { id: F_S2, name: 'Séance 2 · SCP', color: '#4aa8ff', createdAt: now },
    { id: F_S3, name: 'Séance 3 · Produit', color: '#ffb020', createdAt: now },
    { id: F_S4, name: 'Séance 4 · Communication', color: '#fb923c', createdAt: now },
    { id: F_S5, name: 'Séance 5 · Distribution', color: '#a78bfa', createdAt: now },
    { id: F_S6, name: 'Séance 6 · Prix', color: '#ff7d7d', createdAt: now },
    { id: F_CAS, name: 'Entraînement', color: '#f472b6', createdAt: now },
    { id: F_EXAM, name: 'Examen', color: '#ffd84d', createdAt: now },
  ]
}

/** Ids are fixed so links such as #/study/test/s2-segmentation can be shared. */
function makeSet(id: string, title: string, description: string, folderId: string, pairs: Pair[]): StudySet {
  const now = Date.now()
  return {
    id, title, subject: 'Marketing de l’innovation', description, folderId,
    cards: pairs.map(([t, d]) => blankCard(t, d)),
    createdAt: now, updatedAt: now, termLang: 'fr-FR', defLang: 'fr-FR',
  }
}

/**
 * Course content. Rules the study modes depend on (checked in tests/seed.test.ts):
 * - wrong options are drawn from the same set, so keep each set on one theme;
 * - terms and definitions are unique within a set;
 * - definitions over 40 characters are shown as the prompt in typed modes, so
 *   terms stay short there. The "cas-" sets work the other way: short answers.
 */
export function seedSets(): StudySet[] {
  return [
    makeSet('s1-definitions', 'S1 · Définitions clés',
      'Le vocabulaire de base : marketing, champs d’application et types de marchés.', F_S1, [
      ['Marketing (Mercator)', 'Stratégie d’adaptation des organisations à des marchés concurrentiels, pour influencer en leur faveur le comportement des publics dont elles dépendent, par une offre dont la valeur perçue est durablement supérieure à celle des concurrents'],
      ['Marketing responsable (Dubois)', 'Processus destinés à comprendre et influencer, sans manipuler, et à contrôler l’échange avec les autres entités, afin de créer de la valeur pour l’ensemble des parties prenantes'],
      ['Rôle du marketing dans le secteur marchand', 'Créer de la valeur économique pour l’entreprise en créant de la valeur perçue par les clients'],
      ['Organisations', 'Terme large de la définition du Mercator : entreprises, mais aussi associations, structures à but non lucratif ou responsables politiques'],
      ['Publics', 'Terme large désignant ceux dont on veut influencer le comportement : consommateurs, électeurs, usagers, donateurs…'],
      ['Parties prenantes', 'Tous ceux pour qui le marketing responsable doit créer de la valeur : entreprise, consommateurs, salariés…'],
      ['Marketing expérientiel', 'Approche qui ne regarde pas seulement l’achat du produit, mais tout le vécu du client : sa venue en magasin, le déroulement de la vente…'],
      ['Marché B2C', 'Marché de la grande consommation : une entreprise s’adresse au consommateur final'],
      ['Marché B2B2C', 'Le fabricant passe par un intermédiaire, par exemple un distributeur, pour atteindre le consommateur final'],
      ['Marché B2B', 'Marché d’entreprise à entreprise, comme Rexam qui vend ses emballages à d’autres entreprises'],
      ['Marché C2C', 'Des consommateurs vendent à d’autres consommateurs, souvent des produits de seconde main'],
      ['Marché public', 'L’acheteur est une structure publique (université, hôpital) et il faut respecter un code spécifique'],
      ['Marché à but non lucratif', 'La démarche marketing sert à récolter des dons ou à recruter des bénévoles'],
      ['Prime d’innovation', 'Différence entre la valeur marchande d’une entreprise et la valeur actuelle nette de son activité existante ; elle reflète le pari des investisseurs sur ses innovations futures'],
    ]),

    makeSet('s1-innover', 'S1 · Pourquoi innover : motivations et risques',
      'Les 5 familles de motivations et les 8 risques.', F_S1, [
      ['Motivations économiques', 'Augmenter le chiffre d’affaires, les marges et la productivité'],
      ['Motivations concurrentielles et stratégiques', 'Se différencier, défendre sa position, entrer sur de nouveaux marchés, créer des barrières à l’entrée, anticiper une rupture'],
      ['Motivations liées au marché et au client', 'Répondre à des besoins insatisfaits, anticiper de nouveaux usages, améliorer l’expérience client, personnaliser l’offre'],
      ['Motivations technologiques et organisationnelles', 'Exploiter une nouvelle technologie, valoriser des compétences internes, utiliser les données, améliorer les processus'],
      ['Motivations institutionnelles, environnementales et sociétales', 'Respecter la réglementation, répondre aux enjeux climatiques et aux attentes des parties prenantes'],
      ['Risque de coût', 'Il faut investir (R&D, prototypes, tests, industrialisation, lancement) avant de générer le moindre revenu'],
      ['Risque d’incertitude', 'L’innovation peut échouer ou ne jamais trouver son marché'],
      ['Risque d’obsolescence', 'Une avancée technologique pendant le développement rend le produit dépassé avant même son arrivée sur le marché'],
      ['Risque de non-adoption', 'Les clients n’acceptent pas l’innovation ; c’est le point crucial en marketing de l’innovation, lié à la connaissance des clients'],
      ['Risque d’industrialisation', 'Passer du prototype au déploiement à grande échelle pose des problèmes de maintenance, de sécurité, de pièces et de fiabilité'],
      ['Risque de concurrence', 'Les rivaux s’observent et copient vite : l’avantage obtenu n’est que temporaire'],
      ['Risque organisationnel', 'L’innovation est bonne, mais l’entreprise n’a pas les compétences, les métiers ou la structure pour la lancer'],
      ['Risque réglementaire et éthique', 'L’innovation crée des problèmes nouveaux : confidentialité et propriété intellectuelle avec l’IA, responsabilité avec la voiture autonome'],
    ]),

    makeSet('s1-demarche', 'S1 · La démarche marketing',
      'Relier chaque question à son étape. Réponses courtes, à savoir par cœur.', F_S1, [
      ['QUI ?', 'Segmentation et ciblage'],
      ['POURQUOI ?', 'Positionnement'],
      ['QUE ?', 'Politique de produit'],
      ['COMBIEN ?', 'Politique de prix'],
      ['OÙ ?', 'Politique de distribution'],
      ['COMMENT ?', 'Politique de communication'],
      ['Volet qui regroupe segmentation, ciblage et positionnement', 'Marketing stratégique'],
      ['Volet qui regroupe les variables du mix', 'Marketing opérationnel'],
      ['Autre nom des quatre variables du marketing mix', 'Les 4 P'],
      ['Étape en amont de la démarche, qui relève du management stratégique', 'Diagnostic stratégique'],
      ['Outil qui croise forces, faiblesses, opportunités et menaces', 'SWOT'],
    ]),

    makeSet('s2-segmentation', 'S2 · Segmentation',
      'Définitions, familles de critères et qualités d’un bon segment.', F_S2, [
      ['Segmentation marketing', 'Découper un marché global et hétérogène en sous-ensembles homogènes afin de déployer des stratégies marketing adaptées'],
      ['Segment de marché (Kotler)', 'Groupe de clients qui partagent les mêmes désirs face au produit'],
      ['Segmentation stratégique', 'Découpage des activités de l’entreprise, à ne pas confondre avec le découpage des consommateurs'],
      ['Critères sociodémographiques', 'Famille de critères faciles à mesurer mais pas toujours discriminants : socio-économiques, démographiques, géographiques'],
      ['Critères psychographiques', 'Famille de critères riches pour comprendre le consommateur, mais difficiles et coûteux à mesurer : personnalité et style de vie'],
      ['Critères comportementaux', 'Famille de critères intermédiaire entre facilité de mesure et pertinence : avantages recherchés, perceptions, occasion, comportement d’achat, usage'],
      ['Style de vie', 'Critère qui croise trois dimensions : activités, centres d’intérêt et opinions'],
      ['Personnalité', 'Critère très coûteux : test d’au moins une heure mené par des professionnels, donc peu d’entreprises l’utilisent (ex. modèle OCEAN)'],
      ['Segmentation multicritère', 'Combiner deux ou trois critères pertinents, sans les multiplier, en procédant par tâtonnement'],
      ['Segment identifiable', 'On peut repérer et décrire facilement ses caractéristiques'],
      ['Segment exploitable', 'Sa taille est suffisante pour être intéressante : on ne fait pas du sur-mesure'],
      ['Segment accessible', 'On peut s’adresser spécifiquement à ce groupe de consommateurs'],
      ['Segment actualisé', 'Il repose sur des données récentes, et non sur une vieille segmentation trouvée en ligne et conçue pour un autre produit'],
    ]),

    makeSet('s2-ciblage', 'S2 · Ciblage et courbe de Rogers',
      'Choisir ses segments, et par qui commencer pour une innovation. Attention : le cours donne 3 % / 13 % sur un schéma et 2,5 % / 13,5 % sur l’autre (valeurs arrondies et exactes).', F_S2, [
      ['Ciblage', 'Évaluer l’attractivité de chaque segment, puis sélectionner ceux auxquels l’entreprise va s’adresser'],
      ['Attractivité intrinsèque d’un segment', 'Se juge par sa taille, sa croissance, sa rentabilité et la structure du marché'],
      ['Compatibilité avec l’entreprise', 'Deuxième angle du choix d’un segment : objectifs, ressources et compétences dont on dispose'],
      ['Courbe d’adoption (Rogers, 1962)', 'Répartit les consommateurs en cinq catégories selon leur intérêt et leur rapidité à acheter un nouveau produit'],
      ['Innovateurs (aventuriers)', '2,5 % du marché : les tout premiers à acheter, attirés par la technologie et la performance'],
      ['Adopteurs précoces', '13,5 % du marché : curieux, ils complètent la première cible d’une innovation'],
      ['Majorité précoce', '34 % du marché : premier groupe situé après le gouffre ; attend des solutions pratiques et fiables'],
      ['Majorité tardive (suiveurs)', '34 % du marché : adopte quand le produit est déjà répandu, juste avant le dernier groupe'],
      ['Retardataires', '16 % du marché : les derniers à adopter, peu convaincus d’en avoir besoin'],
      ['Gouffre', 'Rupture entre les adopteurs précoces et la majorité précoce : l’offre doit être retravaillée pour le franchir'],
      ['Persona', 'Personnage fictif, portrait-robot du segment, qui en résume les caractéristiques, attentes et freins pour orienter le plan marketing'],
    ]),

    makeSet('s2-positionnement', 'S2 · Positionnement',
      'Définition, processus en 4 étapes, sources de différenciation et outils.', F_S2, [
      ['Positionnement (Kotler)', 'Conception d’un produit et de son image dans le but de lui donner une place déterminée dans l’esprit des consommateurs'],
      ['Étape 1 du positionnement', 'Définir le marché, selon le type d’innovation'],
      ['Étape 2 du positionnement', 'Identifier des sources de différenciation possibles'],
      ['Étape 3 du positionnement', 'Sélectionner une ou plusieurs sources de différenciation'],
      ['Étape 4 du positionnement', 'Choisir une stratégie de positionnement'],
      ['Différenciation par le produit', 'Les caractéristiques de l’offre la rendent différente de l’existant'],
      ['Différenciation par le service', 'L’avantage vient des prestations proposées autour de l’offre'],
      ['Différenciation par la distribution', 'Utiliser des circuits originaux, non couverts par la concurrence, pour mieux atteindre le consommateur'],
      ['Différenciation par l’image', 'S’appuyer sur la réputation de la marque ; difficile s’il s’agit d’un tout premier produit'],
      ['Repositionnement', 'Changer l’image et le message sans forcément changer le produit, comme Bénédicta avec la même recette de mayonnaise'],
      ['Carte de positionnement (mapping)', 'Représentation des offres sur deux axes pour repérer les zones libres et choisir contre qui se placer'],
      ['Axes corrélés', 'Erreur de mapping : avec prix et qualité, par exemple, seuls deux cadrans sur quatre se remplissent'],
      ['Losange de Kapferer', 'Outil qui décrit le positionnement par quatre questions : qui, contre qui, pourquoi, quand'],
      ['Innovation incrémentale', 'Amélioration d’une offre existante sur un marché déjà identifiable'],
      ['Innovation de rupture', 'Innovation, plutôt exceptionnelle, qui amène à construire un nouveau marché'],
    ]),

    makeSet('s3-idees-gamme', 'S3 · Produit : idées et gamme',
      'D’où viennent les idées, et comment décrire et étendre une gamme.', F_S3, [
      ['Produit au sens marketing', 'Terme large : bien tangible, mais aussi service, personne, endroit, organisation, expérience ou idée'],
      ['Le produit selon Peter Drucker', 'Ce qui compte n’est pas ce que l’entreprise pense produire, mais ce que le consommateur croit acheter et la valeur qu’il y attribue'],
      ['R&D', 'Source d’idées qui part du produit lui-même et des travaux des laboratoires, comme les centres de recherche de Nestlé'],
      ['Client', 'Source d’idées extérieure : on sollicite ceux qui utilisent l’offre, par exemple par le crowdsourcing'],
      ['Techniques de créativité', 'Source d’idées fondée sur des méthodes : brainstorming, SCAMPER, six chapeaux de De Bono…'],
      ['Innovation participative', 'Source d’idées interne : tout salarié, même hors R&D, peut proposer un produit ou un service ; évolution de la boîte à idées'],
      ['Crowdsourcing', 'Appel à contribution : l’entreprise publie un défi, reçoit des solutions, les évalue et récompense, avec des règles de propriété intellectuelle fixées à l’avance'],
      ['Lead users et consommateurs de nature émergente', 'Les deux profils de consommateurs à solliciter en priorité, plutôt que la foule, pour obtenir de bonnes idées de nouveaux produits'],
      ['Gamme', 'Ensemble de produits de la même catégorie ou liés entre eux, commercialisé par la même entreprise'],
      ['Largeur de la gamme', 'Nombre de lignes de produits ; elle montre les différences jugées majeures par le consommateur'],
      ['Profondeur de la ligne', 'Nombre de produits offerts au sein d’une même ligne ; elle montre les différences mineures, comme le parfum'],
      ['Étendue de la gamme', 'Nombre total de produits offerts, toutes lignes confondues'],
      ['Analyse d’une gamme', 'Étudier les ventes et bénéfices de chaque produit, puis comparer le profil de l’ensemble à celui de la concurrence'],
      ['Extension de gamme', 'Nouveau produit sous un nom de marque existant, dans une catégorie où la marque est déjà présente'],
      ['Raisons d’étendre une gamme', 'Gagner des parts de marché, fidéliser et faire monter en gamme, favoriser la vente croisée, diversifier les risques, occuper du linéaire'],
    ]),

    makeSet('s3-marque', 'S3 · Produit : la marque',
      'Définition, gestion et identité de la marque (prisme de Kapferer).', F_S3, [
      ['Marque (sens juridique)', 'Signe susceptible de représentation graphique, servant à distinguer les produits ou services d’une personne physique ou morale'],
      ['Signifiant', 'La marque comme signe qui la distingue des autres : nom, dessin, logo, forme, musique'],
      ['Signifié', 'La marque comme contenu et évocations associés dans l’esprit des consommateurs'],
      ['Dimensions fonctionnelles', 'Évocations liées aux caractéristiques du produit, comme la durée des piles Duracell ; à privilégier pour une innovation de rupture'],
      ['Dimensions symboliques', 'Évocations liées à un univers, comme la « fraîcheur de vivre » d’Hollywood ; plutôt pour une innovation incrémentale'],
      ['Qualités prioritaires d’un nom de marque', 'Être prononçable et mémorisable, ce qui compte davantage que la signification'],
      ['Extension de marque', 'Nouveau produit sous un nom de marque existant, dans une catégorie différente de celles où la marque est déjà présente'],
      ['Lutte contre le vieillissement de la marque', 'Quatre actions : modifier le produit de base, revoir l’emballage, renouveler la communication, introduire de nouveaux produits'],
      ['Prisme de Kapferer', 'Outil qui analyse l’identité d’une marque selon six dimensions'],
      ['Physique', 'Dimension du prisme : les caractéristiques objectives de la marque'],
      ['Personnalité', 'Dimension du prisme : le caractère de la marque, sa façon de parler'],
      ['Culture', 'Dimension du prisme : le système de valeurs de la marque'],
      ['Relation', 'Dimension du prisme : le lien entre les clients et la marque'],
      ['Reflet', 'Dimension du prisme : l’image de l’acheteur auquel la marque semble s’adresser'],
      ['Mentalisation', 'Dimension du prisme : la façon dont le consommateur de la marque se voit lui-même'],
    ]),

    makeSet('s4-message', 'S4 · Communication : processus et message',
      'Le modèle de communication, les objectifs et les trois questions du message.', F_S4, [
      ['Émetteur', 'Celui qui a un message à faire passer, en général l’annonceur'],
      ['Codage', 'Mise en forme du message, par exemple dans un slogan, avant sa diffusion par les médias'],
      ['Décodage', 'Interprétation du message par le récepteur'],
      ['Feedback', 'Retour vers l’émetteur, par exemple une enquête de notoriété, qui permet d’adapter la campagne suivante'],
      ['Bruit', 'Perturbation qui brouille le message à toutes les étapes, comme les milliers de stimuli reçus chaque jour'],
      ['Niveau cognitif', 'Objectif de communication : informer, faire connaître et comprendre'],
      ['Niveau affectif', 'Objectif de communication : faire aimer, agir sur l’attitude'],
      ['Niveau conatif', 'Objectif de communication : faire agir, faire acheter'],
      ['Modèle AIDA', 'Attention, Intérêt, Désir, Action : les effets de la publicité se succèdent dans un ordre'],
      ['Que dire ?', 'Question du message qui porte sur son contenu : qualités du produit ou évocations'],
      ['Comment le dire ?', 'Question du message qui porte sur la stratégie créative : axe rationnel ou émotionnel'],
      ['Qui doit le dire ?', 'Question du message qui porte sur la source : expertise, confiance et popularité'],
      ['Concept dénoté', 'Concept direct : on décrit clairement la satisfaction apportée, le « plus produit »'],
      ['Concept induit', 'Concept indirect : une idée amène, par réaction, à déduire la satisfaction'],
      ['Concept connoté', 'Concept indirect : l’image, le son, la couleur ou le ton créent un univers et des émotions'],
      ['Quand choisir un concept direct', 'Marché nouveau, innovation majeure, nombreuses caractéristiques distinctives, positionnement fort et original'],
      ['Quand choisir un concept indirect', 'Marché mature, innovation mineure, peu de caractéristiques distinctives, positionnement peu original'],
      ['Effet de préemption', 'Avantage du pionnier : sa marque s’approprie la promesse et peut finir par désigner toute la catégorie'],
    ]),

    makeSet('s4-plan', 'S4 · Communication : canaux, budget, mesure',
      'Les étapes d’une action de communication, de la cible aux résultats.', F_S4, [
      ['Les 7 étapes d’une action de communication', 'Cible, objectifs, message, canaux, budget, mix de communication, mesure des résultats'],
      ['Cible de communication', 'Ceux à qui l’on s’adresse ; elle ne recouvre jamais exactement la cible marketing et peut inclure prescripteurs, journalistes ou pouvoirs publics'],
      ['Cœur de cible au lancement', 'Acheteurs, leaders d’opinion et influenceurs capables de mettre en avant l’innovation'],
      ['Canaux impersonnels', 'Moyens sans contact individualisé : publicité, relations publiques, promotion des ventes, parrainage…'],
      ['Canaux commerciaux', 'Canaux personnels tenus par les représentants de l’entreprise, comme la force de vente'],
      ['Canaux d’experts', 'Canaux personnels formés de personnes indépendantes, influentes grâce à leurs compétences'],
      ['Canaux sociaux', 'Canaux personnels fondés sur le bouche-à-oreille, à forte crédibilité'],
      ['Publicité et relations publiques', 'Moyens les plus efficaces au début du processus d’achat, pour créer la notoriété'],
      ['Nano-influenceurs', 'Petite communauté, relation proche, bon taux d’engagement'],
      ['Méga-influenceurs', 'Audience très large, mais taux d’engagement faible'],
      ['Pourcentage du chiffre d’affaires', 'Méthode de budget simple, mais circulaire et peu adaptée à un lancement sans historique de ventes'],
      ['Alignement sur la concurrence', 'Méthode de budget qui imite les autres acteurs, au risque de réagir au lieu de planifier'],
      ['Part de voix', 'Méthode de budget qui raisonne en visibilité par rapport au secteur, sans garantir l’efficacité'],
      ['Objectifs, moyens, coûts', 'Méthode de budget la plus logique et adaptée aux innovations, mais longue à construire et difficile à chiffrer'],
      ['Communication intégrée', 'Plan d’ensemble qui combine les modes de communication pour être cohérent sur le fond et sur la forme'],
      ['Agrément', 'Critère de mesure : les personnes exposées apprécient le message'],
      ['Notoriété', 'Critère de mesure : la marque ou le produit est connu'],
      ['Attribution', 'Critère de mesure : on reconnaît le message et on cite le bon annonceur'],
      ['Compréhension', 'Critère de mesure : le message a été décodé comme prévu'],
      ['Mesures sur les médias sociaux', 'Cinq indicateurs : visibilité, acquisition, recommandation, engagement, tonalité'],
    ]),

    makeSet('s5-distribution', 'S5 · Distribution : notions et stratégies',
      'Canal, circuit, filière, fonctions et stratégies.', F_S5, [
      ['Canal de distribution', 'Voie d’acheminement d’un bien entre le producteur et le consommateur, avec ou sans intermédiaire'],
      ['Circuit de distribution', 'Ensemble des canaux utilisés pour écouler un bien'],
      ['Filière', 'Succession des stades de production et de distribution, reliés par des marchés, de l’amont à l’aval'],
      ['Fonction logistique', 'Rôle de la distribution : transport, stockage et manutention, pour éviter les ruptures'],
      ['Fonction commerciale', 'Rôle de la distribution : prise de contact, négociation, commande et communication sur le point de vente'],
      ['Fonction de financement', 'Rôle lié à la trésorerie : le client paie tout de suite, le fournisseur est payé 30 à 60 jours plus tard'],
      ['Fonction de services', 'Rôle de la distribution : livraison, mise en service, réparation, recyclage, prêts'],
      ['Fonction d’innovation', 'Rôle joué par certains distributeurs qui mettent en avant leurs nouveautés, comme Decathlon'],
      ['Distribution exclusive', 'La marque vend dans ses propres points de vente : contrôle total du discours, mais coût très élevé'],
      ['Distribution sélective', 'La marque choisit ses points de vente selon leur image et la compétence des vendeurs'],
      ['Distribution intensive', 'La marque est présente dans un maximum de points de vente : très accessible, mais risque pour l’image'],
      ['Multicanal', 'Plusieurs canaux indépendants, gérés en silos, sans lien entre eux'],
      ['Cross-canal', 'Les canaux communiquent et se complètent : on achète en ligne et on retourne en magasin'],
      ['Omnicanal', 'Tous les canaux forment une seule expérience sans couture ; le parcours client est entièrement repensé'],
    ]),

    makeSet('s5-evaluation', 'S5 · Distribution : évaluer un circuit',
      'Trois étapes et sept critères pour choisir comment distribuer une innovation.', F_S5, [
      ['Étape 1 de l’évaluation d’un circuit', 'Analyser les fonctions de distribution utiles selon les objectifs du producteur, le produit et les consommateurs'],
      ['Étape 2 de l’évaluation d’un circuit', 'Prendre en compte les contraintes légales, financières et l’appareil commercial existant'],
      ['Étape 3 de l’évaluation d’un circuit', 'Noter chaque canal envisagé selon sept critères'],
      ['Couverture', 'Critère : la clientèle touchée par le canal correspond-elle à notre cible marketing ?'],
      ['Compétence', 'Critère : le distributeur sait-il présenter et vendre notre offre ?'],
      ['Image', 'Critère : la réputation du canal va-t-elle avec le positionnement voulu ?'],
      ['Contrôle', 'Critère : quel est notre pouvoir de négociation face au distributeur ?'],
      ['Compatibilité des circuits', 'Critère : les canaux choisis peuvent-ils coexister sans se gêner ?'],
      ['Coût', 'Critère : combien ce canal va-t-il réellement nous demander ?'],
      ['Évolution probable', 'Critère : ce canal va-t-il se développer ou disparaître ?'],
      ['Distribution d’une innovation radicale', 'Le vendeur joue un rôle essentiel, car le consommateur ignore tout de l’offre ; le libre-service suffit rarement'],
      ['Distribution d’une innovation incrémentale', 'Le rôle du vendeur est moins crucial, car le consommateur a déjà des repères'],
    ]),

    makeSet('s6-fixation', 'S6 · Prix : perception et fixation',
      'Comment le client perçoit le prix, et les cinq facteurs qui le déterminent.', F_S6, [
      ['Particularité du prix dans le mix', 'Seule variable modifiable immédiatement, alors que les autres demandent du temps'],
      ['Perception du prix', 'Très imparfaite : on connaît peu de prix, et de façon approximative'],
      ['Produits dont le prix est bien connu', 'Ceux qui sont impliquants, achetés fréquemment et aux prix peu dispersés'],
      ['Sensibilité au prix', 'En hausse, elle varie selon l’individu, la situation d’achat et le type de produit'],
      ['Valeur pour le client', 'Ce qu’il recherche, plutôt que le prix le plus bas ; il compare les bénéfices à ses sacrifices en argent, temps, risques et efforts'],
      ['Les cinq facteurs de fixation du prix', 'Contraintes légales, objectifs de l’entreprise, coûts, consommateurs, concurrence'],
      ['Liberté des prix', 'Principe général : le distributeur fixe le prix de vente, sauf exceptions comme le livre ou certains médicaments'],
      ['Prix conseillé', 'Indication que le producteur peut donner, car il lui est interdit d’imposer le tarif final'],
      ['Revente à perte', 'Pratique interdite : vendre un produit moins cher qu’on ne l’a acheté'],
      ['Stratégie de pénétration', 'Prix bas pour atteindre vite un grand volume de ventes'],
      ['Stratégie d’écrémage', 'Prix élevé pour dégager de fortes marges et rentabiliser la R&D'],
      ['Objectif d’image', 'Le tarif est fixé en rapport avec la notoriété et le prestige de la marque'],
      ['Objectif de gamme', 'Le tarif se situe par rapport aux autres offres de la même entreprise'],
      ['Rôle des coûts', 'Ils donnent un prix plancher, en dessous duquel on vend à perte, mais pas le prix final'],
      ['Effet d’expérience', 'Avec la pratique, on fabrique mieux et plus vite : le coût de revient baisse'],
      ['Prix psychologique', 'Prix jugé acceptable par le plus grand nombre : ni trop élevé, ni signe de mauvaise qualité'],
      ['Stratégie d’alignement', 'Fixer son prix d’après celui des concurrents aux caractéristiques proches'],
    ]),

    makeSet('s6-modification', 'S6 · Prix : le modifier',
      'Les façons de faire évoluer un prix, et leurs limites.', F_S6, [
      ['Variations temporelles', 'Encourager la demande en période creuse et la décourager en période pleine'],
      ['Limite des variations temporelles', 'Les clients s’adaptent mal à la nouvelle grille, et ceux qui ont payé plus cher sont frustrés'],
      ['Variations promotionnelles', 'Offrir plus ou demander moins, de façon temporaire, pour stimuler la demande'],
      ['Limite des variations promotionnelles', 'Des effets secondaires négatifs sont possibles ; elles servent surtout à déstocker'],
      ['Yield management', 'Adapter le prix à la demande en temps réel pour maximiser le rendement d’une capacité fixe'],
      ['Prix bas permanents (EDLP)', 'Alternative aux changements de prix : le tarif le plus bas toute l’année'],
    ]),

    makeSet('cas-segmentation', 'Cas · Quel critère de segmentation ?',
      'Lis la situation et trouve le critère utilisé.', F_CAS, [
      ['Une banque propose des cartes bleues, dorées ou noires selon les revenus du client.', 'Socio-économique'],
      ['Une marque de petits pots distingue les moins de 6 mois, les 6-9 mois et les 9-12 mois.', 'Démographique'],
      ['Un journal quotidien adapte ses annonces au département du lecteur.', 'Géographique'],
      ['Une chaîne de cafés cherche à viser les personnes extraverties.', 'Personnalité'],
      ['Ralph Lauren crée trois parfums : pour la femme sportive, la femme d’affaires, etc.', 'Style de vie'],
      ['Un dentifrice pour l’haleine fraîche, un autre pour les dents blanches, un autre pour les gencives sensibles.', 'Avantages recherchés'],
      ['Avec la Wii, Nintendo vise ceux qui pensent ne pas être faits pour les jeux vidéo.', 'Perceptions et croyances'],
      ['Le même chocolat est vendu en tablette pour soi et en ballotin pour offrir.', 'Occasion d’achat'],
      ['Un assureur propose un contrat spécial à ceux qui roulent moins de 5 000 km par an.', 'Comportement d’achat'],
      ['Le Scrabble existe en version standard, Deluxe, et de poche pour les voyages.', 'Usage du produit'],
    ]),

    makeSet('cas-positionnement', 'Cas · Quel positionnement avantages / prix ?',
      'La matrice à 9 cases : 5 positionnements viables et 4 à éviter.', F_CAS, [
      ['Dacia et les offres low cost : l’essentiel, à prix très réduit.', 'Moins bien pour beaucoup moins cher'],
      ['E.Leclerc vend les mêmes marques nationales à un prix inférieur.', 'La même chose pour moins cher'],
      ['Une marque lance un cola très proche du leader, au même tarif.', 'Produit me-too'],
      ['Lexus à ses débuts, le temps de construire sa notoriété.', 'Plus pour le même prix'],
      ['Rolex ou Jaguar : le luxe, qui exige notoriété et histoire.', 'Plus pour plus cher'],
      ['À éviter : le client serait ravi, mais l’entreprise subit un manque à gagner.', 'Plus pour moins cher'],
      ['À éviter : prestation identique aux concurrents, tarif supérieur.', 'La même chose pour plus cher'],
      ['À éviter : prestation inférieure aux concurrents, tarif identique.', 'Moins bien pour le même prix'],
      ['À éviter : prestation inférieure et tarif supérieur, le pire des cas.', 'Moins bien pour plus cher'],
    ]),

    makeSet('cas-motivations', 'Cas · Quelle motivation à innover ?',
      'Associe chaque exemple du cours à sa famille de motivations.', F_CAS, [
      ['Avec un nouvel iPhone, Apple relance un marché mature et cherche à augmenter ses ventes.', 'Économique'],
      ['La Renault 5 électrique accompagne la transformation de la marque face à ses rivaux.', 'Concurrentielle et stratégique'],
      ['Un trépied motorisé répond au besoin des créateurs qui se filment seuls.', 'Marché et client'],
      ['Zeekr déploie des robots humanoïdes pour la manutention et le tri de composants.', 'Technologique et organisationnelle'],
      ['La recherche de Guerlain vise à réduire l’impact de ses cosmétiques sur la nature.', 'Environnementale et sociétale'],
    ]),

    makeSet('cas-innovation', 'Cas · Quel type d’innovation ?',
      'Première étape du positionnement : définir le marché selon le type d’innovation.', F_CAS, [
      ['Un trépied pour smartphone qui, en plus, suit la personne filmée.', 'Amélioration de l’existant'],
      ['Un aspirateur autonome.', 'Nouvelle solution à un besoin existant'],
      ['Un robotaxi électrique, conçu dès l’origine pour rouler sans conducteur.', 'Rupture'],
      ['Des lunettes connectées, à la fois lunettes et écouteurs.', 'Combinaison de catégories'],
    ]),

    makeSet('cas-differenciation', 'Cas · Quelle source de différenciation ?',
      'Les quatre sources de Kotler. Les cas distribution et image ne viennent pas du cours.', F_CAS, [
      ['Duracell met en avant la durée de ses piles.', 'Produit'],
      ['Darty met en avant son « contrat de confiance ».', 'Service'],
      ['Une marque livre par abonnement à domicile, alors que ses concurrents passent par les supermarchés.', 'Distribution'],
      ['Une marque célèbre lance un nouvel article en misant sur sa réputation.', 'Image'],
    ]),

    makeSet('cas-produit', 'Cas · Quelle décision de produit ou de marque ?',
      'Reconnaître la source d’idées, l’extension ou l’action sur la marque.', F_CAS, [
      ['Joker ajoute une recette au sureau à ses eaux vitaminées.', 'Extension de gamme'],
      ['Joker, connu pour ses boissons aux fruits, se lance dans les sirops.', 'Extension de marque'],
      ['Un biscuit fourré au chocolat, rectangulaire à l’origine, prend peu à peu un visage souriant.', 'Modifier le produit de base'],
      ['Une crème solaire est proposée avec bouchon, en pulvérisateur ou en pistolet, selon l’usage.', 'Revoir l’emballage'],
      ['Oasis remplace son ancienne vedette par des fruits pleins d’humour dans ses publicités.', 'Renouveler la communication'],
      ['Une entreprise publie un défi en ligne et récompense les meilleures solutions.', 'Crowdsourcing'],
      ['Une comptable propose un nouveau service à son employeur, qui l’aide à le développer.', 'Innovation participative'],
    ]),

    makeSet('cas-communication', 'Cas · Quel choix de communication ?',
      'Concepts, axes, source et mesure, à partir d’exemples.', F_CAS, [
      ['« Contrex, mon partenaire minceur. »', 'Concept dénoté'],
      ['« Red Bull donne des ailes. »', 'Concept induit'],
      ['Carte Noire, « un café nommé Désir ».', 'Concept connoté'],
      ['Une publicité pour la Renault Zoé met en avant son autonomie en kilomètres.', 'Axe rationnel'],
      ['Une publicité automobile rejoue le Petit Chaperon rouge, avec des loups.', 'Axe émotionnel'],
      ['Sensodyne fait parler une personne en blouse de dentiste.', 'Expertise de la source'],
      ['Le public se souvient de la publicité, mais cite une marque concurrente.', 'Problème d’attribution'],
      ['Le message passe inaperçu parmi des milliers d’autres dans la journée.', 'Bruit'],
    ]),

    makeSet('cas-distribution', 'Cas · Quel choix de distribution ?',
      'Stratégies, canaux et fonctions. Plusieurs exemples ne viennent pas du cours.', F_CAS, [
      ['Une marque ne vend que dans ses propres boutiques.', 'Distribution exclusive'],
      ['Un parfum de luxe n’est confié qu’à certaines parfumeries, choisies pour leur image.', 'Distribution sélective'],
      ['Une boisson se trouve en supermarché, en station-service, au kiosque et en distributeur.', 'Distribution intensive'],
      ['Un magasin ouvre un site, mais la boutique ne peut pas suivre une commande passée en ligne.', 'Multicanal'],
      ['Un article acheté sur le site peut être retourné en magasin.', 'Cross-canal'],
      ['Stock visible en ligne, réservation, retrait et livraison forment un seul parcours fluide.', 'Omnicanal'],
      ['Le supermarché encaisse aujourd’hui et paie son fournisseur dans 60 jours.', 'Fonction de financement'],
      ['Un magasin d’électroménager livre, installe et reprend l’ancien appareil.', 'Fonction de services'],
    ]),

    makeSet('cas-prix', 'Cas · Quelle politique de prix ?',
      'Associe chaque situation à la stratégie de prix.', F_CAS, [
      ['Free arrive dans la téléphonie mobile avec un forfait à 2 €.', 'Pénétration'],
      ['Red Bull se lance environ 50 % plus cher que les boissons les plus chères du marché.', 'Écrémage'],
      ['L’iPhone est cher parce que le client achète aussi la marque Apple.', 'Objectif d’image'],
      ['Une enceinte connectée est vendue au tarif des modèles comparables.', 'Alignement'],
      ['Tesla augmente ses prix quand le carnet de commandes est plein, et les baisse quand il se vide.', 'Variation temporelle'],
      ['Trois paquets pour le prix de deux, cette semaine seulement.', 'Variation promotionnelle'],
      ['Dans le même avion, les passagers n’ont pas payé le même prix.', 'Yield management'],
      ['Castorama promet les prix les plus bas tous les jours et rembourse la différence.', 'Prix bas permanents'],
    ]),

    makeSet('questions-ouvertes', 'Questions ouvertes · Réponses modèles',
      'Pour s’entraîner à rédiger. Réponds d’abord sur papier ou dans Approfondir > Expliquer, puis compare. À travailler avec Fiches ou Expliquer, pas avec Écrire ni Test.', F_CAS, [
      ['Expliquez la définition du marketing du Mercator en commentant ses termes clés.', '• Adaptation : le marketing est une stratégie, pas seulement de la publicité.\n• Organisations : entreprises, mais aussi associations ou politiques.\n• Marchés concurrentiels : une offre existe déjà.\n• Influencer le comportement des publics : achat, vote, don.\n• Valeur perçue durablement supérieure : répondre mieux que les concurrents.\n• Secteur marchand : valeur économique grâce à la valeur perçue.'],
      ['Pourquoi les entreprises innovent-elles ? Donnez les cinq familles de motivations avec un exemple.', '• Économiques : iPhone.\n• Concurrentielles et stratégiques : Renault 5 électrique.\n• Marché et client : trépied motorisé.\n• Technologiques et organisationnelles : robots chez Zeekr.\n• Institutionnelles, environnementales et sociétales : Guerlain.'],
      ['Quels sont les principaux risques de l’innovation ?', '• Coût\n• Incertitude\n• Obsolescence\n• Adoption par les clients (point crucial pour le marketing)\n• Industrialisation\n• Concurrence\n• Organisation\n• Réglementation et éthique'],
      ['En quoi le marketing responsable se distingue-t-il de la manipulation ?', '• Il cherche à comprendre et influencer, non à manipuler.\n• Il crée de la valeur pour toutes les parties prenantes : financière pour l’entreprise, d’usage pour le consommateur, et pour les salariés.\n• Référence : Pierre-Louis Dubois.'],
      ['Présentez la démarche marketing à partir des six questions.', 'Marketing stratégique :\n• Qui : segmentation et ciblage\n• Pourquoi : positionnement\nMarketing opérationnel (4 P) :\n• Que : produit\n• Combien : prix\n• Où : distribution\n• Comment : communication\nEn amont : diagnostic stratégique (SWOT).'],
      ['Pourquoi la démarche SCP est-elle indispensable ?', '• Marchés encombrés et très concurrentiels.\n• Consommateurs nombreux, aux attentes et comportements différents.\n• Impossible de toucher tout le monde avec du sur-mesure.\n• On cherche donc des segments attractifs et compatibles avec ses objectifs et ressources, puis on leur adapte l’offre.'],
      ['Comparez les trois familles de critères de segmentation.', '• Sociodémographiques : faciles à mesurer, pas toujours discriminants.\n• Psychographiques : très riches, mais difficiles et coûteux ; le style de vie est le compromis.\n• Comportementaux : bon équilibre, utiles pour beaucoup de produits.\n• Conclusion : combiner deux ou trois critères pertinents.'],
      ['Quelles sont les qualités d’un bon segment ?', '• Identifiable : facile à décrire.\n• Exploitable : taille suffisante.\n• Accessible : on peut s’adresser à lui.\n• Actualisé : données récentes et adaptées au produit.'],
      ['Qui cibler en premier lors du lancement d’une innovation, et pourquoi ?', '• D’abord les innovateurs (2,5 %) et les adopteurs précoces (13,5 %), attirés par la nouveauté et la performance.\n• Ensuite vient le gouffre : la majorité attend praticité et fiabilité.\n• Il faut donc retravailler l’offre pour l’atteindre.\n• Référence : Rogers (1962).'],
      ['Décrivez les quatre étapes du processus de positionnement.', '1. Définir le marché : amélioration, nouvelle solution, rupture ou combinaison de catégories.\n2. Identifier les sources de différenciation : produit, service, distribution, image.\n3. En sélectionner une ou plusieurs, par exemple avec la matrice avantages / prix.\n4. Choisir la stratégie, à l’aide d’un mapping.'],
      ['Appliquez le losange de Kapferer aux lunettes connectées Ray-Ban Meta.', '• Qui : influenceurs et créateurs de contenu.\n• Contre qui : les autres marques de lunettes connectées.\n• Pourquoi : affichage, appels, musique, liaison Bluetooth avec le smartphone.\n• Quand : usages différents selon le moment de la journée.'],
      ['Une zone est vide sur votre mapping : faut-il s’y placer ?', '• C’est peut-être une opportunité : aucun concurrent n’y est présent.\n• Mais elle peut être vide parce qu’elle ne répond à aucun besoin.\n• Il faut donc vérifier la demande, et choisir entre affronter un leader et viser une niche.'],
      ['Expliquez le repositionnement de Bénédicta.', '• Le produit : la recette ne change pas.\n• Avant : convivialité, de nombreuses sauces pour les invités.\n• Après : qualité et fait maison, « notre meilleure mayonnaise en attendant la vôtre ».\n• Moyens : pot, typographie manuscrite, ingrédients visibles, communication.\n• Leçon : le positionnement se joue dans l’esprit du consommateur.'],
      ['Citez les 4 P avec trois exemples de décisions pour chacun.', '• Produit : qualité, gamme, marque.\n• Prix : tarif, remise, conditions de paiement.\n• Place (distribution) : canaux, points de vente, zone de chalandise.\n• Promotion (communication) : publicité, relations publiques, force de vente.'],
    ]),

    makeSet('questions-examen', 'Examen · Questions de cours',
      'Format annoncé : 3 questions de cours et une étude de cas. Réponds de façon concise et structurée, puis compare. Réponses rédigées pour réviser, ce n’est pas un corrigé officiel. À travailler avec Fiches ou Expliquer.', F_EXAM, [
      ['Qu’est-ce qu’une extension de marque ? En quoi diffère-t-elle d’une extension de gamme ?', '• Extension de marque : nouveau produit, marque existante, catégorie nouvelle pour la marque. Exemple : Joker lance des sirops.\n• Extension de gamme : nouveau produit, marque existante, catégorie où la marque est déjà présente. Exemple : une nouvelle recette d’eau vitaminée Joker.\n• Point commun : on s’appuie sur la notoriété existante.\n• Différence clé : la catégorie de produits.'],
      ['Qu’est-ce que la segmentation marketing ? Citez six critères possibles.', 'Définition : découper un marché global et hétérogène en sous-ensembles homogènes afin de déployer des stratégies marketing adaptées.\nSix critères :\n• Démographique : âge\n• Socio-économique : revenu\n• Géographique : région\n• Psychographique : style de vie\n• Comportemental : avantages recherchés\n• Comportemental : occasion d’achat'],
      ['Définissez les concepts directs et indirects en communication. Quand les utiliser ?', '• Direct (dénoté) : on décrit clairement la satisfaction. Exemple : Contrex.\n• Indirect induit : une idée fait déduire la satisfaction. Exemple : Red Bull.\n• Indirect connoté : un univers, des images, des émotions. Exemple : Carte Noire.\nDirect si : marché nouveau, innovation majeure, caractéristiques distinctives nombreuses, positionnement fort.\nIndirect si : marché mature, innovation mineure, caractéristiques distinctives faibles, positionnement peu original.'],
      ['Quelles sont les quatre sources d’idées de nouveaux produits ?', '• R&D : les laboratoires, comme chez Nestlé.\n• Client : crowdsourcing, lead users.\n• Créativité : brainstorming, SCAMPER, six chapeaux.\n• Salariés : innovation participative.\nElles se complètent et peuvent être menées en parallèle.'],
      ['Comment décrit-on une gamme de produits ? Pourquoi l’étendre ?', 'Décrire :\n• Largeur : nombre de lignes.\n• Profondeur : nombre de produits dans une ligne.\n• Étendue : nombre total de produits.\nÉtendre pour :\n• gagner des parts de marché\n• fidéliser et faire monter en gamme\n• favoriser la vente croisée\n• diversifier les risques\n• occuper du linéaire'],
      ['Présentez le prisme d’identité de marque de Kapferer.', '• Physique : caractéristiques objectives.\n• Personnalité : caractère de la marque.\n• Culture : valeurs.\n• Relation : lien avec les clients.\n• Reflet : image de l’acheteur visé.\n• Mentalisation : façon dont le consommateur se voit.\nExemple Lavazza : sonorité italienne (physique), authentique (personnalité), savoir-faire (culture), plaisir du vrai café (relation).'],
      ['Comment lutter contre le vieillissement d’une marque ?', '• Modifier le produit de base : le biscuit qui prend un sourire.\n• Revoir l’emballage : la crème solaire en pulvérisateur.\n• Renouveler la communication : les fruits d’Oasis.\n• Introduire de nouveaux produits : extensions de gamme ou de marque.'],
      ['Quelles sont les sept étapes d’une action de communication ?', '1. Identifier la cible\n2. Fixer les objectifs : cognitif, affectif, conatif\n3. Élaborer le message : que dire, comment, qui\n4. Choisir les canaux\n5. Établir le budget\n6. Définir le mix de communication\n7. Mesurer les résultats'],
      ['Comparez les méthodes de fixation du budget de communication. Laquelle pour une innovation ?', '• Pourcentage du chiffre d’affaires : simple, mais circulaire et sans base pour un lancement.\n• Alignement sur la concurrence : simple, mais suiveur.\n• Part de voix : utile pour la visibilité, sans garantie d’efficacité.\n• Objectifs, moyens, coûts : la plus adaptée aux innovations, mais complexe à chiffrer.\nEn pratique, une jeune entreprise fait avec le budget restant : réseaux sociaux, ambassadeurs, influenceurs.'],
      ['Comparez les distributions exclusive, sélective et intensive.', '• Exclusive : ses propres points de vente. Contrôle du discours, mais très coûteuse.\n• Sélective : points de vente choisis. Cohérence d’image et vendeurs capables d’expliquer.\n• Intensive : partout. Accessibilité et conquête rapide, mais risque pour l’image.\nLe choix dépend de l’innovation, du positionnement et des moyens.'],
      ['Distinguez multicanal, cross-canal et omnicanal.', '• Multicanal : plusieurs canaux indépendants, en silos.\n• Cross-canal : canaux coordonnés, par exemple achat en ligne et retour en magasin.\n• Omnicanal : une seule expérience sans couture, centrée sur le consommateur ; tout le parcours est repensé.'],
      ['Comment évaluer un circuit de distribution pour une nouvelle offre ?', '1. Analyser les fonctions utiles : objectifs, produit, consommateurs.\n2. Prendre en compte les contraintes : légales, financières, appareil commercial existant.\n3. Évaluer chaque canal : couverture, compétence, image, contrôle, compatibilité, coût, évolution.\nPlus l’innovation est radicale, plus le vendeur est important.'],
      ['Quels facteurs déterminent le prix d’un nouveau produit ?', '• Contraintes légales : liberté des prix, revente à perte et prix imposé interdits.\n• Objectifs : volume, rentabilité, gamme, image.\n• Coûts : prix plancher.\n• Consommateurs : prix psychologique, prix plafond.\n• Concurrence : alignement.'],
      ['Opposez stratégie de pénétration et stratégie d’écrémage.', '• Pénétration : prix bas, objectif de volume, adhésion rapide d’un grand nombre. Exemple : Free.\n• Écrémage : prix élevé, objectif de rentabilité, fortes marges pour amortir la R&D. Exemple : Red Bull.'],
      ['Quelles sont les façons de modifier un prix après le lancement ?', '• Variations temporelles : selon les périodes creuses ou pleines (Tesla). Limite : frustration.\n• Variations promotionnelles : offrir plus ou demander moins. Limite : effets secondaires.\n• Yield management : prix en temps réel pour une capacité fixe (avion, hôtel).\n• Alternative : prix bas permanents.'],
    ]),

    makeSet('questions-cas', 'Examen · Étude de cas guidée',
      'Un cas inventé, « Brume », traité question par question dans l’ordre de l’examen. En janvier 2026, le cas valait 12 points sur 20, pour une épreuve de 1 h 30. À travailler avec Fiches ou Expliquer.', F_EXAM, [
      ['Méthode : comment aborder l’étude de cas ?', '• Lire les questions avant les documents.\n• Relever les indices dans les textes ET les visuels : cible, prix, lieux de vente, slogan.\n• Nommer le concept du cours, puis citer l’indice qui le prouve.\n• Ne pas recopier le texte.\n• S’il manque une information, dire laquelle et poser une hypothèse.\n• Rester concis et soigner l’orthographe.'],
      ['Segmentation et ciblage. « Brume » est une infusion froide en canette, sans sucre, pensée pour les 18-30 ans qui veulent réduire l’alcool en soirée. Quels critères, quelle cible ?', '• Démographique : 18-30 ans.\n• Style de vie : souci de sa santé.\n• Avantages recherchés : sans sucre, sans alcool.\n• Occasion : les soirées.\n• Ciblage : un segment précis, plutôt que tout le marché des boissons.\n• À vérifier : la taille du segment, non fournie.'],
      ['Positionnement. Les sodas sont sucrés, les bières sans alcool imitent la bière. « Brume » se présente comme « la boisson de soirée qui te laisse un bon lendemain ». Quel positionnement ?', 'Losange de Kapferer :\n• Qui : jeunes adultes qui sortent.\n• Contre qui : sodas et bières sans alcool.\n• Pourquoi : festif, sans sucre ni alcool.\n• Quand : en soirée.\nDifférenciation par le produit (composition) et par l’image (univers festif).'],
      ['Politique de produit. « Brume » est lancée par une marque connue pour ses tisanes en sachet, avec trois parfums et une canette refermable. Analysez.', '• Type d’innovation : plutôt incrémentale, un usage nouveau pour un produit connu.\n• Marque : extension de marque, si l’on considère la boisson froide comme une nouvelle catégorie. Justifier ce choix.\n• Gamme : une ligne, trois parfums, donc peu large et de profondeur 3.\n• Emballage : canette refermable, adaptée à l’usage en soirée.\n• Risque : une image « tisane » peu festive.'],
      ['Politique de prix. « Brume » est vendue 2,20 € en magasin. Une canette de soda coûte environ 1 €, une bière sans alcool premium 2,30 €. Quelle politique ?', '• Bien au-dessus du soda : ce n’est pas une pénétration.\n• Proche de la bière sans alcool premium : alignement sur ce concurrent.\n• Cohérent avec le positionnement : une vraie boisson de soirée.\n• Prix conseillé seulement : le distributeur reste libre.\n• Information manquante : les coûts, donc la marge.'],
      ['Distribution et communication. « Brume » est vendue dans des bars choisis et des épiceries fines, avec de petits créateurs sur Instagram et des dégustations. Analysez.', 'Distribution :\n• Sélective : lieux cohérents avec l’image, vendeurs capables d’expliquer.\n• Limite : couverture faible.\nCommunication :\n• Nano-influenceurs : proximité et engagement, coût réduit.\n• Dégustations : faire essayer, niveau conatif.\n• Axe émotionnel et concept indirect, si le message évoque surtout la soirée.\n• Cohérence du mix à souligner.'],
      ['Avis critique. Que pensez-vous de l’innovation « Brume » et de sa stratégie marketing ?', 'Points forts :\n• cible claire et besoin réel\n• mix cohérent entre prix, lieux et image\nPoints faibles :\n• innovation facile à copier\n• image de tisane à dépasser\n• faible couverture\nRecommandation : installer l’image, puis élargir la distribution pour toucher la majorité.\nToujours conclure par un avis argumenté.'],
    ]),
  ]
}
