import { createContext, useContext, type ReactNode } from 'react'
import { DEFAULT_OUTFIT, type Outfit } from '../data/outfits'

const OutfitContext = createContext<Outfit>(DEFAULT_OUTFIT)

/** A roupa escolhida para o Peregrino, para o mascote e os diálogos a usarem. */
export function OutfitProvider({ outfit, children }: { outfit: Outfit; children: ReactNode }) {
  return <OutfitContext.Provider value={outfit}>{children}</OutfitContext.Provider>
}

export const useOutfit = () => useContext(OutfitContext)
