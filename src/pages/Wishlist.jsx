import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"

export default function Wishlist() {

  const { token, user } = useAuth()
  const navigate = useNavigate()

  const [wishlistData, setWishlistData] = useState([])

  // ✅ FETCH WISHLIST IDS + CONVERT TO FULL DATA
  const fetchWishlist = async () => {
    try {
      const res = await fetch("http://${import.meta.env.VITE_API_URL}:5000/api/wishlist", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const ids = await res.json()

      // ✅ NEW FIX: fetch all properties
      const propRes = await fetch("http://${import.meta.env.VITE_API_URL}:5000/api/properties")
      const allProperties = await propRes.json()

      // ✅ MATCH IDS WITH FULL DATA
      const fullData = Array.isArray(ids)
        ? allProperties.filter(p => ids.includes(p._id))
        : []

      setWishlistData(fullData)

    } catch (err) {
      console.error(err)
      setWishlistData([])
    }
  }

  useEffect(() => {
    if (token) {
      fetchWishlist()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  // ✅ REMOVE FROM WISHLIST
  const handleRemove = async (id) => {

    if (!id) return

    try {
     await fetch(`http://${import.meta.env.VITE_API_URL}:5000/api/wishlist/${id}`, {
  method: "DELETE",
  headers: {
    Authorization: `Bearer ${token}`
  }
})

      // ✅ ADDED FIX: instant UI update (MAIN FIX)
      setWishlistData(prev => prev.filter(item => item._id !== id))

      // existing logic (kept as-is)
      fetchWishlist()

    } catch (err) {
      console.error(err)
    }
  }

  if (!user) {
    return (
      <div className="pt-20 text-center">
        <p className="text-lg mb-4">Please login to view wishlist</p>
        <button
          onClick={() => navigate("/login")}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Go to Login
        </button>
      </div>
    )
  }

  function handleView(id) {
    if (!id) return
    navigate(`/properties/${id}`)
  }

  return (

    <div className="pt-20 max-w-7xl mx-auto px-4">

      <h1 className="text-2xl md:text-3xl font-bold mb-6">
        Your Wishlist ❤️
      </h1>

      {wishlistData.length === 0 ? (

        <p>No saved properties yet</p>

      ) : (

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

          {wishlistData.map((p, index) => {

            const id = p._id || index

            const imageSrc =
              p.image ||
              p.images?.[0]?.url ||
              "https://via.placeholder.com/300"

            return (
              <div
                key={id}
                className="bg-white rounded-xl shadow hover:shadow-lg transition overflow-hidden"
              >

                <img
                  src={imageSrc}
                  alt={p.title || "property"}
                  className="w-full h-48 object-cover"
                />

                <div className="p-4">

                  <h3 className="font-semibold mb-1">
                    {p.title || "No Title"}
                  </h3>

                  <p className="text-gray-500 text-sm mb-2">
                    {p.location || "Unknown Location"}
                  </p>

                  <button
                    onClick={() => handleView(id)}
                    className="w-full bg-blue-600 text-white py-2 rounded mb-2"
                  >
                    View Details
                  </button>

                  <button
                    onClick={() => handleRemove(id)}
                    className="w-full bg-red-500 text-white py-2 rounded"
                  >
                    Remove ❤️
                  </button>

                </div>

              </div>
            )
          })}

        </div>

      )}

    </div>
  )
}