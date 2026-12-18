import { createContext, useContext } from 'react'

export const CatalogContext = createContext(null)

export default function useCatalog() {
  return useContext(CatalogContext)
}
