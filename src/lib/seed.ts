import type { Folder, StudySet } from './types'
import { blankCard } from './factory'

type Pair = [string, string]

const F_S1 = 'seed-folder-s1'
const F_S2 = 'seed-folder-s2'
const F_CAS = 'seed-folder-cas'

export function seedFolders(): Folder[] {
  const now = Date.now()
  return [
    { id: F_S1, name: 'Séance 1 · Définitions', color: '#2fe0b0', createdAt: now },
    { id: F_S2, name: 'Séance 2 · SCP', color: '#4aa8ff', createdAt: now },
    { id: F_CAS, name: 'Entraînement', color: '#f472b6', createdAt: now },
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
  ]
}
