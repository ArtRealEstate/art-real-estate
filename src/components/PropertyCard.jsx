import { Link } from "react-router-dom"
import { useContext, useState, useEffect } from "react"
import { AuthContext } from "../context/AuthContext"

function PropertyCard({ property }) {

  const { token } = useContext(AuthContext)
  const [liked, setLiked] = useState(false)

  // OPTIONAL: you can later sync this with real wishlist
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLiked(false)
  }, [property.id])

  const handleWishlist = async (e) => {
    e.preventDefault() // 🚨 prevent Link navigation

    if (!token) {
      alert("Please login first")
      return
    }

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/wishlist/toggle/${property._id || property.id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await res.json()

      if (data.success) {
        setLiked(!liked)
      }

    } catch (err) {
      console.error(err)
    }
  }

  return (
    <Link
      to={`/properties/${property.id}`}
      className="block bg-white rounded-xl shadow hover:shadow-lg transition overflow-hidden relative"
    >

      {/* ❤️ Wishlist Button */}
      <button
        onClick={handleWishlist}
        className="absolute top-3 right-3 bg-white rounded-full p-2 shadow"
      >
        {liked ? "❤️" : "🤍"}
      </button>

      <img
        src={property.image}
        alt={property.title}
        className="h-48 w-full object-cover"
      />

      <div className="p-4">
        <h3 className="font-semibold text-lg mb-1">
          {property.title}
        </h3>

        <p className="text-sm text-gray-600 mb-1">
          {property.location}
        </p>

        <p className="text-blue-600 font-bold">
          ₹
          {property.price >= 100
            ? `${(property.price / 100).toFixed(1)} Cr`
            : `${property.price} Lakhs`}
        </p>
      </div>
    </Link>
  )
}

export default PropertyCard

