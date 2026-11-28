import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { loadData, saveData, seedData } from '../data/seed'

const AppContext = createContext(null)
export function AppProvider({ children }) {
  const [data, setData] = useState(loadData)
  const [user, setUser] = useState(() => {
    try {
      const id = localStorage.getItem('learngap-session')
      return id ? loadData().users.find((item) => item.id === id) || null : null
    } catch { return null }
  })
  useEffect(() => saveData(data), [data])

  const value = useMemo(() => ({
    data, user,
    update: (updater) => setData((current) => typeof updater === 'function' ? updater(current) : { ...current, ...updater }),
    login: (email, password) => {
      const match = data.users.find((item) => item.email.toLowerCase() === email.toLowerCase() && item.password === password)
      if (!match) throw new Error('Email or password is incorrect.')
      localStorage.setItem('learngap-session', match.id); setUser(match); return match
    },
    register: (account) => {
      if (data.users.some((item) => item.email.toLowerCase() === account.email.toLowerCase())) throw new Error('An account with this email already exists.')
      const created = { ...account, id: crypto.randomUUID() }
      setData((current) => ({ ...current, users: [...current.users, created] }))
      localStorage.setItem('learngap-session', created.id); setUser(created); return created
    },
    logout: () => { localStorage.removeItem('learngap-session'); setUser(null) },
    reset: () => { const fresh = structuredClone(seedData); setData(fresh); localStorage.removeItem('learngap-session'); setUser(null) },
  }), [data, user])
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
export function useApp() { return useContext(AppContext) }
