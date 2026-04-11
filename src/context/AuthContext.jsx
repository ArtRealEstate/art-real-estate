/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from "react"

const AuthContext = createContext()

export function AuthProvider({ children }) {

  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user")
    return stored ? JSON.parse(stored) : null
  })

  const [token, setToken] = useState(() => {
    return localStorage.getItem("token") || null
  })

  const [wishlist, setWishlist] = useState([])
  const [toast, setToast] = useState(null)

  // ✅ Load wishlist when user logs in
  useEffect(() => {
    if (user && token) {
      loadWishlist()
    } else {
      setWishlist([])
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, token])

  // ✅ GET wishlist
  async function loadWishlist() {
    try {
      const res = await fetch("http://${import.meta.env.VITE_API_URL}:5000/api/wishlist", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (!res.ok) {
        setWishlist([])
        return
      }

      const data = await res.json()

      const ids = Array.isArray(data)
        ? data.map(item => item._id || item.id || item)
        : []

      setWishlist(ids)

    } catch (err) {
      console.error(err)
      setWishlist([])
    }
  }

  // ✅ TOGGLE (POST = add, DELETE = remove)
  async function toggleWishlist(id) {
    if (!token) {
      alert("Login required")
      return
    }

    if (!id) return

    const isAlreadyInWishlist = wishlist.includes(id)

    // ✅ Optimistic UI
    setWishlist(prev => {
      if (isAlreadyInWishlist) {
        return prev.filter(i => i !== id)
      } else {
        return [...prev, id]
      }
    })

    // ✅ Toast
    setToast(
      isAlreadyInWishlist
        ? "Removed from Wishlist 💔"
        : "Added to Wishlist ❤️"
    )
    setTimeout(() => setToast(null), 2000)

    try {
      // ✅ FIXED API CALL
      await fetch(`http://${import.meta.env.VITE_API_URL}:5000/api/wishlist/${id}`, {
        method: isAlreadyInWishlist ? "DELETE" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      })
    } catch (err) {
      console.error(err)
    }
  }

  // ✅ LOGIN
  function login(userData, tokenValue) {
    localStorage.setItem("token", tokenValue)
    localStorage.setItem("user", JSON.stringify(userData))
    setUser(userData)
    setToken(tokenValue)
  }

  // ✅ LOGOUT
  function logout() {
    localStorage.clear()
    setUser(null)
    setToken(null)
    setWishlist([])
  }

  return (
    <AuthContext.Provider value={{
      user,
      token,
      login,
      logout,
      wishlist,
      toggleWishlist
    }}>
      {children}

      {/* 🔔 TOAST UI */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-black text-white px-4 py-2 rounded-lg shadow-lg z-50 transition-all duration-300">
          {toast}
        </div>
      )}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}