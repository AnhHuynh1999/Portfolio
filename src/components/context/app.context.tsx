import { createContext, useCallback, useContext, useState } from 'react'
import { useClientValue } from '@/helpers/useClientValue'

type ThemeContextType = 'light' | 'dark'
interface ContextType {
  theme: ThemeContextType
  setTheme: (v: ThemeContextType) => void
}
const AppContext = createContext<ContextType>({
  theme: 'light',
  setTheme: () => {}
})

const useCurrentApp = () => {
  const currentAppContext = useContext(AppContext)
  return currentAppContext
}

const readTheme = (): ThemeContextType => {
  try {
    return localStorage.getItem('theme') === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

const AppContextProvider = ({ children }: { children: React.ReactNode }) => {
  // The <head> script in index.html sets data-bs-theme before first paint, so the build's 'dark'
  // first render never flashes; `stored` only catches the toggle icon up after hydration.
  const stored = useClientValue(readTheme, 'dark')
  const [chosen, setChosen] = useState<ThemeContextType | null>(null)

  const setTheme = useCallback((v: ThemeContextType) => {
    setChosen(v)
    try {
      localStorage.setItem('theme', v)
    } catch {
      /* storage blocked: the choice lasts for this visit */
    }
    document.documentElement.setAttribute('data-bs-theme', v)
  }, [])

  return <AppContext.Provider value={{ theme: chosen ?? stored, setTheme }}>{children}</AppContext.Provider>
}

export { AppContextProvider, useCurrentApp, useCurrentApp as userCurrentApp }
