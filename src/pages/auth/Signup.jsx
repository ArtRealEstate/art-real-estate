import { useState } from "react"
import { useNavigate } from "react-router-dom"
import toast, { Toaster } from "react-hot-toast" // ✅ ADDED

export default function Signup(){

const navigate = useNavigate()

const [name,setName] = useState("")
const [email,setEmail] = useState("")
const [phone,setPhone] = useState("")
const [password,setPassword] = useState("")

async function handleSignup(e){
e.preventDefault()

try {
const res = await fetch("http://${import.meta.env.VITE_API_URL}:5000/api/auth/signup",{
  method:"POST",
  headers:{
    "Content-Type":"application/json"
  },
  body: JSON.stringify({name,email,phone,password})
})

const data = await res.json()

if(res.ok){

  // ✅ SUCCESS TOAST
  toast.success("Account created successfully 🎉", {
    duration: 2000,
    style: {
      background: "#111827",
      color: "#fff",
      borderRadius: "10px",
      padding: "12px 16px"
    }
  })

  // slight delay for better UX
  setTimeout(() => {
    navigate("/login")
  }, 1000)

} else {
  alert(data.message || "Signup failed")
}

} catch(err){
console.error(err)
alert("Server error")
}

}

return(

<div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 pt-20">

{/* ✅ TOASTER */}
<Toaster position="top-center" reverseOrder={false} />

<form
  onSubmit={handleSignup}
  className="bg-white p-6 sm:p-8 rounded-xl shadow w-full max-w-md"
>

<h2 className="text-xl sm:text-2xl font-bold mb-6 text-center">
Create Account
</h2>

<input type="text" placeholder="Full Name"
className="w-full border p-3 rounded mb-4"
value={name} onChange={(e)=>setName(e.target.value)} />

<input type="email" placeholder="Email"
className="w-full border p-3 rounded mb-4"
value={email} onChange={(e)=>setEmail(e.target.value)} />

<input type="tel" placeholder="Phone"
className="w-full border p-3 rounded mb-4"
value={phone} onChange={(e)=>setPhone(e.target.value)} />

<input type="password" placeholder="Password"
className="w-full border p-3 rounded mb-6"
value={password} onChange={(e)=>setPassword(e.target.value)} />

<button className="w-full bg-blue-600 text-white py-3 rounded">
Sign Up
</button>

<p className="text-center text-sm mt-4">
Already have an account?
<span onClick={()=>navigate("/login")} className="text-blue-600 cursor-pointer ml-1">
Login
</span>
</p>

</form>

</div>

)
}