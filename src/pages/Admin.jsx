import { useState, useEffect } from "react"
import { useAuth } from "../context/AuthContext"
import toast, { Toaster } from "react-hot-toast"

export default function Admin() {

  const { logout } = useAuth()
  const [active, setActive] = useState("dashboard")

  const [editData, setEditData] = useState(null)

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 flex flex-col md:flex-row">

      <Toaster position="top-right" reverseOrder={false} />

      <div className="w-full md:w-64 bg-gradient-to-b from-gray-900 to-gray-800 text-white p-5 shadow-xl">
        <h2 className="text-2xl font-extrabold mb-6 tracking-wide">Admin Panel</h2>

        <SidebarBtn label="Dashboard" setActive={setActive}/>
        <SidebarBtn label="Properties" setActive={setActive}/>
        <button 
  onClick={()=>{
    setEditData(null)   // ✅ RESET EDIT STATE
    setActive("add property")
  }}
  className="block w-full text-left px-3 py-2 rounded-lg hover:bg-gray-700 transition"
>
  Add Property
</button>
        <SidebarBtn label="Users" setActive={setActive}/>
        <SidebarBtn label="Testimonials" setActive={setActive}/>

        <button 
          onClick={logout} 
          className="mt-8 w-full bg-red-500 hover:bg-red-600 py-2 rounded-lg transition font-semibold"
        >
          Logout
        </button>
      </div>

      <div className="flex-1 p-6">

        {active==="dashboard" && <Dashboard setActive={setActive}/>}

        {active==="properties" && (
          <PropertiesSection 
            onEdit={(p)=>{
              setEditData(p)
              setActive("add property")
            }}
          />
        )}

        {active==="add property" && (
          <AddProperty 
            editData={editData} 
            setEditData={setEditData}
            setActive={setActive}
          />
        )}

        {active==="users" && <UsersSection />}
        {active==="testimonials" && <TestimonialsSection />}

      </div>
    </div>
  )
}

// ================= DASHBOARD =================

function Dashboard({ setActive }){

  const [stats,setStats] = useState({
    properties:0,
    users:0,
    testimonials:0
  })

  // eslint-disable-next-line react-hooks/immutability
  useEffect(()=>{ fetchStats() },[])

  async function fetchStats(){
    const p = await fetch("http://${import.meta.env.VITE_API_URL}:5000/api/properties").then(r=>r.json())
    const u = await fetch("http://${import.meta.env.VITE_API_URL}:5000/api/users").then(r=>r.json())
    const t = await fetch("http://${import.meta.env.VITE_API_URL}:5000/api/testimonials").then(r=>r.json())

    setStats({
      properties:p.length,
      users:u.length,
      testimonials:t.length
    })
  }

  return(
    <div>
      <h2 className="text-2xl font-bold mb-6">Dashboard</h2>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
        <Card title="Properties" value={stats.properties} onClick={()=>setActive("properties")}/>
        <Card title="Users" value={stats.users} onClick={()=>setActive("users")}/>
        <Card title="Testimonials" value={stats.testimonials} onClick={()=>setActive("testimonials")}/>
      </div>
    </div>
  )
}

function Card({title,value,onClick}){
  return(
    <div 
      onClick={onClick}
      className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl cursor-pointer transition transform hover:-translate-y-1 text-center"
    >
      <p className="text-gray-500">{title}</p>
      <h2 className="text-3xl font-bold mt-2">{value}</h2>
    </div>
  )
}

// ================= PROPERTIES =================

function PropertiesSection({ onEdit }){

  const [properties,setProperties] = useState([])
  const token = localStorage.getItem("token")

  // eslint-disable-next-line react-hooks/immutability
  useEffect(()=>{ fetchData() },[])

  async function fetchData(){
    const res = await fetch("http://${import.meta.env.VITE_API_URL}:5000/api/properties")
    const data = await res.json()
    setProperties(data)
  }

  async function deleteProperty(id){
    if(!window.confirm("Delete this property?")) return

    try{
      const res = await fetch(`http://${import.meta.env.VITE_API_URL}:5000/api/properties/${id}`,{
        method:"DELETE",
        headers:{ Authorization:`Bearer ${token}` }
      })

      const data = await res.json()

      if(!res.ok){
        toast.error(data.message || "Delete failed ❌")
        return
      }

      toast.success("Property deleted successfully ✅")
      fetchData()

    // eslint-disable-next-line no-unused-vars
    }catch(err){
      toast.error("Server error ❌")
    }
  }

  return(
    <div>
      <h2 className="text-2xl font-bold mb-6">Properties</h2>

      {properties.map(p=>(
        <div key={p._id} className="bg-white p-5 rounded-2xl shadow-md mb-4 hover:shadow-lg transition">

          <h3 className="text-lg font-semibold">{p.title}</h3>
          <p className="text-gray-500">{p.location}</p>
          <p className="text-blue-600 font-bold text-lg mt-1">₹ {p.price}</p>
          <p className="text-sm text-gray-600">{p.type} | {p.category}</p>

          {p.mapUrl && (
            <a href={p.mapUrl} target="_blank" rel="noopener noreferrer">
              <button className="mt-3 bg-blue-500 hover:bg-blue-600 text-white px-4 py-1 rounded-lg transition">
                View Map
              </button>
            </a>
          )}

          <div className="flex gap-3 overflow-x-auto mt-3 pb-2">
            {p.images?.map((img,i)=>(
              <div key={i} className="min-w-[100px]">
                <img src={img.url} className="w-24 h-16 object-cover rounded-lg border"/>
                <p className="text-xs text-center mt-1">{img.title}</p>
              </div>
            ))}
          </div>

          <div className="flex gap-3 mt-4">
            <button
              onClick={()=>deleteProperty(p._id)}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-1 rounded-lg transition"
            >
              Delete
            </button>

            <button
              onClick={()=>onEdit(p)}
              className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-1 rounded-lg transition"
            >
              Edit
            </button>
          </div>

        </div>
      ))}
    </div>
  )
}

// ================= ADD PROPERTY =================

function AddProperty({ editData, setEditData, setActive }){

  const [form,setForm] = useState({
    type:"Apartment",
    category:"sale",
    positionType:"Ready to Move"
  })

  const [images,setImages] = useState([])
  const [titles,setTitles] = useState([])

  const token = localStorage.getItem("token")

  useEffect(()=>{
    if(editData){
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setForm(editData)
    }
  },[editData])

  useEffect(()=>{
  if(!editData){
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setForm({
      type:"Apartment",
      category:"sale",
      positionType:"Ready to Move"
    })
    setImages([])   // ✅ clear uploaded images
    setTitles([])   // ✅ clear titles
  }
},[editData])

  // ✅ FIX RESET BUG
  useEffect(()=>{
    if(!editData){
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setForm({
        type:"Apartment",
        category:"sale",
        positionType:"Ready to Move"
      })
    }
  },[editData])

  function handleChange(e){
    setForm({...form,[e.target.name]:e.target.value})
  }

  function handleImages(e){
    const files = Array.from(e.target.files)
    setImages(files)
    setTitles(new Array(files.length).fill(""))
  }

  function handleTitle(i,val){
    const arr = [...titles]
    arr[i] = val
    setTitles(arr)
  }

  async function submit(e){
    e.preventDefault()

    if(!form.title || !form.location || !form.price || !form.area ||
       !form.bedrooms || !form.bathrooms || !form.description){
      toast.error("Please fill all required fields")
      return
    }

    const fd = new FormData()

    Object.keys(form).forEach(k=>{
      fd.append(k, form[k])
    })

    images.forEach((img)=>{
      fd.append("images", img)
    })

    titles.forEach((t)=>{
      fd.append("imageTitles", t || "General")
    })

    try{

      let res

      if(editData){
        res = await fetch(`http://${import.meta.env.VITE_API_URL}:5000/api/properties/${editData._id}`,{
          method:"PUT",
          headers:{ Authorization:`Bearer ${token}` },
          body:fd
        })
      }else{
        if(images.length === 0){
          toast.error("Please add at least one image")
          return
        }
        

        res = await fetch("http://${import.meta.env.VITE_API_URL}:5000/api/properties",{
          method:"POST",
          headers:{ Authorization:`Bearer ${token}` },
          body:fd
        })
      }

      const data = await res.json()

      if(!res.ok){
        toast.error(data.message || "Error")
        return
      }

      toast.success(editData ? "Property Updated Successfully ✅" : "Property Added Successfully ✅")

      setForm({
        type:"Apartment",
        category:"sale",
        positionType:"Ready to Move"
      })
      setImages([])
      setTitles([])
      setEditData(null)

      window.scrollTo({ top: 0, behavior: "smooth" })
      setActive("properties")

    // eslint-disable-next-line no-unused-vars
    }catch(err){
      toast.error("Server error")
    }
  }

  return(
    <form onSubmit={submit} className="bg-white p-8 rounded-2xl shadow-lg space-y-6 max-w-3xl">

      <h2 className="font-bold text-2xl">
        {editData ? "Edit Property" : "Add Property"}
      </h2>

      <div className="grid md:grid-cols-2 gap-6">

        <Field label="Title">
          <input name="title" value={form.title || ""} onChange={handleChange} className="input"/>
        </Field>

        <Field label="Location">
          <input name="location" value={form.location || ""} onChange={handleChange} className="input"/>
        </Field>

        <Field label="Map URL (Admin Only)">
  <input 
    name="mapUrl" 
    value={form.mapUrl || ""} 
    onChange={handleChange} 
    className="input"
  />
</Field>

        <Field label="Type">
          <select name="type" value={form.type} onChange={handleChange} className="input">
            <option>Apartment</option>
            <option>Villa</option>
            <option>Plot</option>
            <option>Commercial</option>
            <option>Bunglow</option>
            <option>Independent House</option>
            <option>Stand Alone Building</option>
            <option>Farm House</option>
          </select>
        </Field>

        <Field label="Category">
          <select name="category" value={form.category} onChange={handleChange} className="input">
            <option value="sale">For Sale</option>
            <option value="rent">For Rent</option>
          </select>
        </Field>

        <Field label="Position Type">
          <select name="positionType" value={form.positionType} onChange={handleChange} className="input">
            <option>Ready to Move</option>
            <option>Under Construction</option>
            <option>New Launch</option>
          </select>
        </Field>

        <Field label="Price">
          <input name="price" value={form.price || ""} onChange={handleChange} className="input"/>
        </Field>

        <Field label="Area">
          <input name="area" value={form.area || ""} onChange={handleChange} className="input"/>
        </Field>

        <Field label="BHK">
          <input name="bedrooms" value={form.bedrooms || ""} onChange={handleChange} className="input"/>
        </Field>

        <Field label="Bathrooms">
          <input name="bathrooms" value={form.bathrooms || ""} onChange={handleChange} className="input"/>
        </Field>

      </div>

      <Field label="Description">
        <textarea name="description" value={form.description || ""} onChange={handleChange} className="input"/>
      </Field>

      {editData && editData.images && (
        <div>
          <p className="font-semibold mb-2">Existing Images</p>
          <div className="flex gap-3 overflow-x-auto">
            {editData.images.map((img,i)=>(
              <img key={i} src={img.url} className="w-28 h-20 object-cover rounded-lg border"/>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="font-semibold mb-2">Replace / Add New Images</p>
        <input type="file" multiple onChange={handleImages} className="input"/>
      </div>

      {images.map((img,i)=>(
        <div key={i} className="flex gap-3 items-center">
          <img src={URL.createObjectURL(img)} className="w-20 h-14 object-cover rounded"/>
          <input onChange={(e)=>handleTitle(i,e.target.value)} className="input flex-1"/>
        </div>
      ))}

      <button className="bg-blue-600 hover:bg-blue-700 text-white w-full py-3 rounded-xl font-semibold transition">
        {editData ? "Update Property" : "Add Property"}
      </button>

    </form>
  )
}

function Field({label, children}){
  return(
    <div className="flex flex-col gap-1">
      <label className="text-sm text-gray-600 font-medium">{label}</label>
      {children}
    </div>
  )
}

// ================= USERS =================

// ================= USERS =================

function UsersSection(){

  const [users,setUsers] = useState([])
  const [activeNoteUser,setActiveNoteUser] = useState(null)
  const [noteInputs,setNoteInputs] = useState({})
  const [newUser,setNewUser] = useState({
    name:"",
    email:"",
    phone:""
  })

  const token = localStorage.getItem("token")

  // eslint-disable-next-line react-hooks/immutability
  useEffect(()=>{ fetchUsers() },[])

  async function fetchUsers(){
    const res = await fetch("http://${import.meta.env.VITE_API_URL}:5000/api/users")
    const data = await res.json()
    setUsers(data)
  }

  async function createUser(){
    if(!newUser.name || !newUser.email || !newUser.phone){
      toast.error("All fields required")
      return
    }

    try{
      const res = await fetch("http://${import.meta.env.VITE_API_URL}:5000/api/users",{
        method:"POST",
        headers:{
          "Content-Type":"application/json",
          Authorization:`Bearer ${token}`
        },
        body: JSON.stringify(newUser)
      })

      const data = await res.json()

      if(!res.ok){
        toast.error(data.message || "Failed")
        return
      }

      toast.success("User added ✅")
      setNewUser({name:"",email:"",phone:""})
      fetchUsers()

    }catch{
      toast.error("Server error")
    }
  }

  async function addNote(userId){
    const noteInput = noteInputs[userId]
    if(!noteInput || !noteInput.trim()) return

    try{
      const res = await fetch(`http://${import.meta.env.VITE_API_URL}:5000/api/users/${userId}/notes`,{
        method:"POST",
        headers:{
          "Content-Type":"application/json",
          Authorization:`Bearer ${token}`
        },
        body: JSON.stringify({ text: noteInput })
      })

      const data = await res.json()

      if(!res.ok){
        toast.error(data.message || "Failed")
        return
      }

      toast.success("Note added ✅")

      setNoteInputs(prev => ({ ...prev, [userId]: "" }))
      fetchUsers()

    }catch{
      toast.error("Server error")
    }
  }

  async function deleteNote(userId,noteId){
    try{
      const res = await fetch(`http://${import.meta.env.VITE_API_URL}:5000/api/users/${userId}/notes/${noteId}`,{
        method:"DELETE",
        headers:{ Authorization:`Bearer ${token}` }
      })

      const data = await res.json()

      if(!res.ok){
        toast.error(data.message || "Delete failed")
        return
      }

      toast.success("Note removed ❌")
      fetchUsers()

    }catch{
      toast.error("Server error")
    }
  }

  return(
    <div>
      <h2 className="font-bold mb-4 text-xl">Users</h2>

      {/* ADD USER */}
     <div className="bg-white/80 backdrop-blur p-6 rounded-2xl shadow-lg mb-6 border border-gray-100">

  <h3 className="text-lg font-semibold mb-4 text-gray-700">
    Add New Client
  </h3>

  <div className="grid md:grid-cols-4 gap-4">

    <input
      placeholder="👤 Full Name"
      value={newUser.name}
      onChange={(e)=>setNewUser({...newUser,name:e.target.value})}
      className="input focus:ring-2 focus:ring-indigo-400"
    />

    <input
      placeholder="📧 Email Address"
      value={newUser.email}
      onChange={(e)=>setNewUser({...newUser,email:e.target.value})}
      className="input focus:ring-2 focus:ring-indigo-400"
    />

    <input
      placeholder="📞 Phone Number"
      value={newUser.phone}
      onChange={(e)=>setNewUser({...newUser,phone:e.target.value})}
      className="input focus:ring-2 focus:ring-indigo-400"
    />

    <button
      onClick={createUser}
      className="bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-semibold hover:scale-105 transition shadow-md"
    >
      + Add User
    </button>

  </div>
</div>

      {users.map(u=>(

        <div key={u._id} className="bg-white p-5 rounded-2xl shadow-md mb-4">

          <div className="flex justify-between">
            <div>
              <p className="font-semibold">{u.name}</p>
              <p className="text-gray-500">{u.email}</p>
              <p className="text-blue-600">📞 {u.phone}</p>
            </div>

            <button
              onClick={()=>setActiveNoteUser(activeNoteUser===u._id ? null : u._id)}
              className="bg-purple-500 text-white px-3 py-1 rounded"
            >
              Notes
            </button>
          </div>

          {activeNoteUser===u._id && (
            <div className="mt-4 bg-gradient-to-br from-gray-50 to-gray-100 p-4 rounded-xl border shadow-inner">

              {u.notes?.map(n=>(
                <div key={n._id} className="bg-white p-3 rounded-xl shadow-sm flex justify-between items-start hover:shadow-md transition">
                  <div>
                    <p>{n.text}</p>
                    <small>{new Date(n.createdAt).toLocaleString()}</small>
                  </div>
                  <button onClick={()=>deleteNote(u._id,n._id)}>✕</button>
                </div>
              ))}

             <div className="flex gap-2 mt-4">

  <input
    value={noteInputs[u._id] || ""}
    onChange={(e)=>setNoteInputs(prev=>({...prev,[u._id]:e.target.value}))}
    placeholder="✍️ Add interaction note..."
    className="input flex-1 rounded-xl focus:ring-2 focus:ring-purple-400"
  />

  <button
    onClick={()=>addNote(u._id)}
    className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white px-4 rounded-xl hover:scale-105 transition shadow"
  >
    Add
  </button>

</div>

            </div>
          )}

        </div>
      ))}
    </div>
  )
}

// ================= TESTIMONIALS =================

function TestimonialsSection(){

  const [data,setData] = useState([])
  const token = localStorage.getItem("token")

  // eslint-disable-next-line react-hooks/immutability
  useEffect(()=>{ load() },[])

  async function load(){
    const res = await fetch("http://${import.meta.env.VITE_API_URL}:5000/api/testimonials")
    const d = await res.json()
    setData(d)
  }

  async function remove(id){
    const res = await fetch(`http://${import.meta.env.VITE_API_URL}:5000/api/testimonials/${id}`,{
      method:"DELETE",
      headers:{ Authorization:`Bearer ${token}` }
    })

    const data = await res.json()

    if(!res.ok){
      toast.error(data.message || "Delete failed ❌")
      return
    }

    toast.success("Deleted ✅")
    load()
  }

  return(
    <div>
      <h2 className="font-bold mb-4 text-xl">Testimonials</h2>

      {data.map(t=>(
        <div key={t._id} className="bg-white p-4 rounded-xl shadow mb-3 flex justify-between">
          <div>
            <p className="font-semibold">{t.name}</p>
            <p className="text-sm text-gray-600">{t.message}</p>
          </div>

          <button onClick={()=>remove(t._id)} className="text-red-500 font-semibold">
            Delete
          </button>
        </div>
      ))}
    </div>
  )
}

// ================= HELPERS =================

function SidebarBtn({label,setActive}){
  return (
    <button 
      onClick={()=>setActive(label.toLowerCase())}
      className="block w-full text-left px-3 py-2 rounded-lg hover:bg-gray-700 transition"
    >
      {label}
    </button>
  )
}