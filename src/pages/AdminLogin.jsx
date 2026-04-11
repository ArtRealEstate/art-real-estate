import { useState } from "react"
import { useNavigate } from "react-router-dom"

export default function AdminLogin(){

  const [email,setEmail] = useState("")
  const [password,setPassword] = useState("")
  const navigate = useNavigate()

  async function login(e){
    e.preventDefault()

    const res = await fetch("http://${import.meta.env.VITE_API_URL}:5000/api/auth/login",{
      method:"POST",
      headers:{ "Content-Type":"application/json" },
      body: JSON.stringify({email,password})
    })

    const data = await res.json()

    if(data.token && data.user.role === "admin"){
      localStorage.setItem("token", data.token)
      localStorage.setItem("user", JSON.stringify(data.user))
      navigate("/admin")
    }else{
      alert("Not admin")
    }
  }

  return(
    <div className="min-h-screen flex items-center justify-center">
      <form onSubmit={login} className="bg-white p-6 shadow rounded w-80">

        <h2 className="text-xl mb-4">Admin Login</h2>

        <input placeholder="Email" onChange={e=>setEmail(e.target.value)} className="w-full border p-2 mb-3"/>
        <input type="password" placeholder="Password" onChange={e=>setPassword(e.target.value)} className="w-full border p-2 mb-3"/>

        <button className="w-full bg-blue-600 text-white py-2">
          Login
        </button>

      </form>
    </div>
  )
}