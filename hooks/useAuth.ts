import { useState, useEffect } from 'react'

interface User {
  id: string
  email: string
  full_name: string
  role: string
  credits_balance: number
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('token')
      if (!token) {
        setLoading(false)
        return
      }
      try {
        const response = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (response.ok) {
          const data = await response.json()
          setUser(data.user)
        } else {
          localStorage.removeItem('token')
          setUser(null)
        }
      } catch {
        console.log('Auth error')
      } finally {
        setLoading(false)
      }
    }
    fetchUser()
    window.addEventListener('account-change', fetchUser)
    return () => window.removeEventListener('account-change', fetchUser)
  }, [])

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
    window.location.href = '/'
  }

  return { user, loading, logout }
}
