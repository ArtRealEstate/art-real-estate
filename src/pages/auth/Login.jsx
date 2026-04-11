import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"
import toast, { Toaster } from "react-hot-toast"

export default function Login() {

  const navigate = useNavigate()
  const { login } = useAuth()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleLogin(e) {
    e.preventDefault()

    setLoading(true)

    try {
      const res = await fetch("http://${import.meta.env.VITE_API_URL}:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      })

      const data = await res.json()

      if (res.ok && data.token) {
        login(data.user, data.token)

        // ✅ SUCCESS TOAST
        toast.success("Login Successful 🎉", {
          duration: 2000,
          style: {
            background: "#111827",
            color: "#fff",
            borderRadius: "10px",
            padding: "12px 16px"
          }
        })

        setTimeout(() => {
          if (data.user.role === "admin") {
            navigate("/admin")
          } else {
            navigate("/properties")
          }
        }, 1000)

      } else {
        // ❌ ERROR TOAST (invalid credentials etc)
        toast.error(data.message || "Invalid credentials ❌", {
          duration: 2500,
          style: {
            background: "#7f1d1d",
            color: "#fff",
            borderRadius: "10px",
            padding: "12px 16px"
          }
        })
      }

    } catch (err) {
      console.error(err)

      // ❌ SERVER ERROR TOAST
      toast.error("Server error. Please try again ⚠️", {
        duration: 2500,
        style: {
          background: "#7f1d1d",
          color: "#fff",
          borderRadius: "10px",
          padding: "12px 16px"
        }
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 pt-20">

      {/* ✅ TOASTER */}
      <Toaster position="top-center" reverseOrder={false} />

      <form className="bg-white p-6 sm:p-8 rounded-xl shadow w-full max-w-md" onSubmit={handleLogin}>

        <h2 className="text-xl sm:text-2xl font-bold mb-6 text-center">
          Login
        </h2>

        <input
          type="email"
          placeholder="Email"
          className="w-full border p-3 rounded mb-4"
          value={email}
          onChange={(e)=>setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full border p-3 rounded mb-6"
          value={password}
          onChange={(e)=>setPassword(e.target.value)}
          required
        />

        <button
          disabled={loading}
          className="w-full bg-blue-600 text-white py-3 rounded hover:bg-blue-700 transition"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="text-center text-sm mt-4">
          Don't have an account?
          <span onClick={()=>navigate("/signup")} className="text-blue-600 cursor-pointer ml-1">
            Sign Up
          </span>
        </p>

      </form>

    </div>
  )
}