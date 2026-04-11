import { useEffect, useState, useMemo } from "react"
import { useAuth } from "../context/AuthContext"
import { useNavigate } from "react-router-dom"

export default function Properties(){

  const [data,setData] = useState([])
  const [showFilters,setShowFilters] = useState(false)
  const [activeTab,setActiveTab] = useState("sale")
  const [showLoginModal,setShowLoginModal] = useState(false)

  const initialFilters = {
    search:"",
    location:"",
    type:"all",
    positionType:"all",
    category:"all",
    bhk:"all",
    minArea:"",
    maxArea:"",
    price:50000000
  }

  const [filters,setFilters] = useState(initialFilters)

  const {wishlist,toggleWishlist,user} = useAuth()
  const navigate = useNavigate()

  // eslint-disable-next-line react-hooks/immutability
  useEffect(()=>{ fetchData() },[])

  async function fetchData(){
    const res = await fetch("http://${import.meta.env.VITE_API_URL}:5000/api/properties")
    const d = await res.json()
    setData(d)
  }

  function view(id){
    if(!user){
      setShowLoginModal(true)
      return
    }
    navigate(`/properties/${id}`)
  }

  const locations = [...new Set(data.map(p=>p.location))]

  const filtered = useMemo(()=>{
    return data.filter(p => {

      const price = Number(p.price)
      const area = Number(p.area)
      const bedrooms = Number(p.bedrooms)

      const words = filters.search.toLowerCase().trim().split(" ").filter(Boolean)

      const searchableText = `
        ${p.title}
        ${p.location}
        ${p.type}
        ${p.category}
        ${bedrooms} bhk
      `.toLowerCase()

      const searchMatch = words.every(word => searchableText.includes(word))

      const bhkMatch =
        filters.bhk === "all" ||
        (filters.bhk === "4+" ? bedrooms >= 4 : bedrooms === Number(filters.bhk))

      return (
        searchMatch &&
        (filters.location === "" || p.location === filters.location) &&
        (filters.type === "all" || p.type === filters.type) &&
        (filters.positionType === "all" || p.positionType === filters.positionType) &&
        bhkMatch &&
        (!filters.minArea || area >= Number(filters.minArea)) &&
        (!filters.maxArea || area <= Number(filters.maxArea)) &&
        (!filters.price || price <= Number(filters.price))
      )
    })
  },[data,filters])

  const sale = filtered.filter(p=>p.category === "sale" || p.category === "For Sale")
  const rent = filtered.filter(p=>p.category === "rent" || p.category === "For Rent")

  function clearFilters(){
    setFilters(initialFilters)
  }

  return(
    <div className="pt-16 max-w-7xl mx-auto px-4">

      {/* 🔥 NEW STYLISH HEADING (ADDED) */}
      <div className="text-center mb-6">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
          <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Move to
          </span>{" "}
          <span className="text-gray-800">
            what moves you
          </span>
        </h1>
        <p className="text-gray-500 text-sm mt-2">
          Find homes that match your lifestyle
        </p>
      </div>

      {/* LOGIN MODAL */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-[90%] max-w-sm text-center">
            <h2 className="text-lg font-semibold mb-2">Login Required</h2>
            <p className="text-gray-500 mb-4">Please login to continue</p>
            <button
              onClick={()=>{ setShowLoginModal(false); navigate("/login") }}
              className="bg-blue-600 text-white px-5 py-2 rounded-lg"
            >
              Go to Login
            </button>
          </div>
        </div>
      )}

      {/* 🔥 BUY/RENT CENTER (ENHANCED STYLE ONLY) */}
      <div className="flex justify-center mb-6">
        <div className="flex bg-gray-100 rounded-full p-1 shadow-inner border border-gray-200">

          <button 
            onClick={()=>setActiveTab("sale")}
            className={`px-6 py-2 rounded-full font-medium transition-all duration-300 ${
              activeTab==="sale"
                ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md scale-105"
                : "text-gray-600 hover:text-black"
            }`}>
            Buy
          </button>

          <button 
            onClick={()=>setActiveTab("rent")}
            className={`px-6 py-2 rounded-full font-medium transition-all duration-300 ${
              activeTab==="rent"
                ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md scale-105"
                : "text-gray-600 hover:text-black"
            }`}>
            Rent
          </button>

        </div>
      </div>

      {/* MOBILE FILTER BUTTON */}
      <button
        onClick={()=>setShowFilters(true)}
        className="md:hidden w-full bg-blue-600 text-white py-2 mb-4 rounded"
      >
        Filters
      </button>

      {/* MOBILE DRAWER */}
      {showFilters && (
        <div className="fixed inset-0 z-50 flex">

          <div className="w-80 bg-white p-4 overflow-y-auto">

            <h2 className="font-semibold mb-4 text-lg">Filters</h2>

            <input placeholder="Search"
              value={filters.search}
              onChange={(e)=>setFilters({...filters,search:e.target.value})}
              className="w-full border p-2 mb-3"/>

            <select value={filters.location}
              onChange={(e)=>setFilters({...filters,location:e.target.value})}
              className="w-full border p-2 mb-3">
              <option value="">All Locations</option>
              {locations.map(loc=>(<option key={loc}>{loc}</option>))}
            </select>

            <select value={filters.type}
              onChange={(e)=>setFilters({...filters,type:e.target.value})}
              className="w-full border p-2 mb-3">
              <option value="all">Property Type</option>
              <option>Apartment</option>
              <option>Villa</option>
              <option>Plot</option>
              <option>Commercial</option>
              <option>Bunglow</option>
              <option>Independent House</option>
              <option>Stand Alone Building</option>
              <option>Farm House</option>
            </select>

            <select value={filters.positionType}
              onChange={(e)=>setFilters({...filters,positionType:e.target.value})}
              className="w-full border p-2 mb-3">
              <option value="all">Position</option>
              <option>Ready to Move</option>
              <option>Under Construction</option>
              <option>New Launch</option>
            </select>

            <select value={filters.bhk}
              onChange={(e)=>setFilters({...filters,bhk:e.target.value})}
              className="w-full border p-2 mb-3">
              <option value="all">BHK</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
              <option value="4+">4+</option>
            </select>

            <input type="number" placeholder="Min Area"
              value={filters.minArea}
              onChange={(e)=>setFilters({...filters,minArea:e.target.value})}
              className="w-full border p-2 mb-2"/>

            <input type="number" placeholder="Max Area"
              value={filters.maxArea}
              onChange={(e)=>setFilters({...filters,maxArea:e.target.value})}
              className="w-full border p-2 mb-3"/>

            <p className="text-sm mb-1">Max Price: ₹{filters.price}</p>
            <input type="range"
              min="100000"
              max="50000000"
              step="100000"
              value={filters.price}
              onChange={(e)=>setFilters({...filters,price:e.target.value})}
              className="w-full mb-4"/>

            <button onClick={clearFilters}
              className="w-full bg-gray-200 py-2 mb-2">
              Clear
            </button>

            <button onClick={()=>setShowFilters(false)}
              className="w-full bg-blue-600 text-white py-2">
              Apply
            </button>

          </div>

          <div onClick={()=>setShowFilters(false)} className="flex-1 bg-black/40"></div>
        </div>
      )}

      {/* MAIN LAYOUT */}
      <div className="flex gap-6">

        {/* LEFT FILTER (DESKTOP) */}
        <div className="hidden md:block w-64 bg-white p-4 rounded-2xl shadow h-fit sticky top-20">
          <h2 className="font-semibold mb-4 text-lg">Filters</h2>

          <input placeholder="Search"
            value={filters.search}
            onChange={(e)=>setFilters({...filters,search:e.target.value})}
            className="w-full border p-2 mb-3"/>

          <select value={filters.location}
            onChange={(e)=>setFilters({...filters,location:e.target.value})}
            className="w-full border p-2 mb-3">
            <option value="">All Locations</option>
            {locations.map(loc=>(<option key={loc}>{loc}</option>))}
          </select>

          <select value={filters.type}
            onChange={(e)=>setFilters({...filters,type:e.target.value})}
            className="w-full border p-2 mb-3">
            <option value="all">Property Type</option>
            <option>Apartment</option>
            <option>Villa</option>
            <option>Plot</option>
            <option>Commercial</option>
            <option>Bunglow</option>
            <option>Independent House</option>
            <option>Stand Alone Building</option>
            <option>Farm House</option>
          </select>

          <select value={filters.positionType}
            onChange={(e)=>setFilters({...filters,positionType:e.target.value})}
            className="w-full border p-2 mb-3">
            <option value="all">Position</option>
            <option>Ready to Move</option>
            <option>Under Construction</option>
            <option>New Launch</option>
          </select>

          <select value={filters.bhk}
            onChange={(e)=>setFilters({...filters,bhk:e.target.value})}
            className="w-full border p-2 mb-3">
            <option value="all">BHK</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4+">4+</option>
          </select>

          <input type="number" placeholder="Min Area"
            value={filters.minArea}
            onChange={(e)=>setFilters({...filters,minArea:e.target.value})}
            className="w-full border p-2 mb-2"/>

          <input type="number" placeholder="Max Area"
            value={filters.maxArea}
            onChange={(e)=>setFilters({...filters,maxArea:e.target.value})}
            className="w-full border p-2 mb-3"/>

          <p className="text-sm mb-1">Max Price: ₹{filters.price}</p>
          <input type="range"
            min="100000"
            max="50000000"
            step="100000"
            value={filters.price}
            onChange={(e)=>setFilters({...filters,price:e.target.value})}
            className="w-full mb-3"/>

          <button onClick={clearFilters}
            className="w-full bg-gray-200 py-2">
            Clear Filters
          </button>
        </div>

        {/* PROPERTY GRID */}
        <div className="flex-1 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">

          {(activeTab==="sale" ? sale : rent).map(p=>{
const saved = Array.isArray(wishlist)
  ? wishlist.some(id => id.toString() === p._id.toString())
  : false

            return(
              <div key={p._id} className="bg-white rounded-xl shadow">

                <div className="w-full h-48 relative flex items-center justify-center bg-gray-100 rounded-t">
                  <img src={p.images[0]?.url} alt={p.title}
                    className="max-h-full max-w-full object-contain"/>

                  <button
                    onClick={()=>{
                      if(!user){ setShowLoginModal(true); return }
                      toggleWishlist(p._id)
                    }}
                    className="absolute top-2 right-2 text-xl"
                  >
                    <span className={`transition-transform duration-200 ${saved ? "scale-110" : ""}`}>
  {saved ? "❤️" : "🤍"}
</span>
                  </button>
                </div>

                <div className="p-3">
                  <h3>{p.title}</h3>
                  <p>{p.location}</p>

                  <button onClick={()=>view(p._id)}
                    className="block bg-blue-600 text-white mt-2 px-3 py-1">
                    View
                  </button>
                </div>

              </div>
            )
          })}

        </div>

      </div>

    </div>
  )
}