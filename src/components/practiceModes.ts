import { ITarget, ILayers, IPen, IChat, IChart, IBrain, ICopy, ISearch, IGame } from './Icons'

export const PRACTICE_MODES = [
  { key:'blank', name:'Texte à trous', sub:'Retrouver le mot manquant', icon:IPen, color:'#b95089' },
  { key:'deep', name:'Approfondir', sub:'Créer une séance ciblée', icon:IBrain, color:'#278b7a' },
  { key:'swap', name:'Chasse à l’erreur', sub:'Repérer et corriger les fiches mélangées', icon:ISearch, color:'#588844' },
  { key:'quest', name:'Quête', sub:'Répondre pour franchir les salles', icon:IGame, color:'#8b54d2' },
] as const

export const DEEP_TECHNIQUES = [
  { key:'repair', name:'Labo des erreurs', sub:'Reprendre les fiches ratées.', icon:ITarget, color:'#ff6b6b' },
  { key:'teach', name:'Expliquer', sub:'Expliquer un concept, puis comparer avec la fiche.', icon:IChat, color:'#4aa8ff' },
  { key:'confidence', name:'Test de confiance', sub:'Estimer sa confiance avant de répondre.', icon:IChart, color:'#ffb020' },
  { key:'dump', name:'Tout écrire', sub:'Restituer plusieurs idées avec ses propres mots.', icon:IBrain, color:'#f472b6' },
  { key:'contrast', name:'Comparer', sub:'Expliquer la différence entre deux fiches proches.', icon:ICopy, color:'#2fe0b0' },
] as const

export const MIXED_REVIEW = { key:'mix', name:'Révision mixte', icon:ILayers } as const

export type PracticeMode = typeof PRACTICE_MODES[number]['key']
export type DeepTechnique = typeof DEEP_TECHNIQUES[number]['key']
