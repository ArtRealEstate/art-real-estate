import { useParams, Navigate, useNavigate } from "react-router-dom"
import { useEffect, useState, useRef } from "react"
import { useAuth } from "../context/AuthContext"

export default function PropertyDetails(){

  const { id } = useParams()
  const navigate = useNavigate()
  const { wishlist, toggleWishlist } = useAuth()

  const [property,setProperty] = useState(null)
  const [activeImage,setActiveImage] = useState(0)
  const [fullscreen,setFullscreen] = useState(false)

  const touchStartX = useRef(0)
  const touchEndX = useRef(0)

  const token = localStorage.getItem("token")

  useEffect(()=>{
    fetchProperty()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[])

  async function fetchProperty(){
    const res = await fetch("http://${import.meta.env.VITE_API_URL}:5000/api/properties")
    const data = await res.json()
    const found = data.find(p=>p._id === id)
    setProperty(found)
  }

  if(!token){
    return <Navigate to="/login" />
  }

  if(!property){
    return <div className="text-center mt-20">Loading...</div>
  }

  const saved = wishlist?.some(w => w.toString() === property._id.toString())
  const totalImages = property.images.length

  function nextImage(){
    setActiveImage(prev => (prev + 1) % totalImages)
  }

  function prevImage(){
    setActiveImage(prev => (prev - 1 + totalImages) % totalImages)
  }

  // 🔥 SWIPE HANDLERS
  function handleTouchStart(e){
    touchStartX.current = e.touches[0].clientX
  }

  function handleTouchMove(e){
    touchEndX.current = e.touches[0].clientX
  }

  function handleTouchEnd(){
    const diff = touchStartX.current - touchEndX.current

    if(diff > 50) nextImage()
    if(diff < -50) prevImage()
  }

  return(
    <div className="pt-20 max-w-6xl mx-auto px-4">

      <div className="grid md:grid-cols-2 gap-8">

        {/* 🔥 IMAGE SECTION */}
        <div className="bg-white p-4 rounded-2xl shadow-lg">

          <div
            className="relative h-80 flex items-center justify-center bg-gray-100 rounded-xl overflow-hidden"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >

            <img
              src={property.images[activeImage]?.url}
              className="max-h-full max-w-full object-contain cursor-pointer"
              onClick={()=>setFullscreen(true)}
            />

            {/* ❤️ Wishlist */}
            <button
              onClick={()=>toggleWishlist(property._id)}
              className="absolute top-3 right-3 text-2xl bg-white/80 rounded-full p-2 shadow"
            >
              {saved ? "❤️" : "🤍"}
            </button>

            {/* 🔥 PREMIUM NAV */}
            {totalImages > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-4 top-1/2 -translate-y-1/2 
                  bg-white/80 backdrop-blur-md hover:bg-white 
                  rounded-full w-10 h-10 flex items-center justify-center 
                  shadow-lg transition hover:scale-110"
                >
                  ‹
                </button>

                <button
                  onClick={nextImage}
                  className="absolute right-4 top-1/2 -translate-y-1/2 
                  bg-white/80 backdrop-blur-md hover:bg-white 
                  rounded-full w-10 h-10 flex items-center justify-center 
                  shadow-lg transition hover:scale-110"
                >
                  ›
                </button>
              </>
            )}

          </div>

          {/* THUMBNAILS */}
          <div className="flex gap-2 mt-3 overflow-x-auto">
            {property.images.map((img,i)=>(
              <img
                key={i}
                src={img.url}
                onClick={()=>setActiveImage(i)}
                className={`h-16 w-24 object-cover rounded cursor-pointer border ${
                  activeImage===i ? "border-blue-600" : "border-transparent"
                }`}
              />
            ))}
          </div>

        </div>

        {/* 🔥 DETAILS */}
        <div className="bg-white p-6 rounded-2xl shadow-lg">

          <h1 className="text-2xl font-bold">{property.title}</h1>
          <p className="text-gray-500">{property.location}</p>

          <p className="text-blue-600 text-xl font-bold mt-2">
            ₹{Number(property.price).toLocaleString()}
          </p>

          <div className="grid grid-cols-2 gap-3 mt-4 text-sm">

            <Detail label="Area" value={`${property.area} sqft`} />
            <Detail label="BHK" value={property.bedrooms} />
            <Detail label="Bathrooms" value={property.bathrooms} />
            <Detail label="Parking" value={property.parking || "N/A"} />
            <Detail label="Type" value={property.type} />
            <Detail label="Category" value={property.category} />
            <Detail label="Position" value={property.positionType} />

          </div>

          {property.description && (
            <p className="mt-4 text-gray-600">
              {property.description}
            </p>
          )}

          <div className="flex gap-3 mt-6">
            <button
              onClick={()=>navigate(`/contact?property=${property.title}`)}
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              Contact Agent
            </button>

            <a
              href={`https://wa.me/916360073648?text=Interested in ${property.title}`}
              target="_blank"
              className="bg-green-500 text-white px-4 py-2 rounded"
            >
              WhatsApp
            </a>
          </div>

        </div>

      </div>

      {/* 🔥 FULLSCREEN VIEWER */}
      {fullscreen && (
        <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">

          <img
            src={property.images[activeImage]?.url}
            className="max-h-[90%] max-w-[90%] object-contain"
          />

          <button
            onClick={()=>setFullscreen(false)}
            className="absolute top-5 right-5 text-white text-3xl"
          >
            ✕
          </button>

          <button
            onClick={prevImage}
            className="absolute left-5 text-white text-3xl"
          >
            ‹
          </button>

          <button
            onClick={nextImage}
            className="absolute right-5 text-white text-3xl"
          >
            ›
          </button>

        </div>
      )}

    </div>
  )
}

function Detail({ label, value }){
  return(
    <div className="bg-gray-50 p-3 rounded-lg">
      <p className="text-gray-500 text-xs">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  )
}