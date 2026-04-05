import { useState, useEffect } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import logo from "../assets/logo.jpg"

export default function Navbar() {

  // eslint-disable-next-line no-unused-vars
  const { user, logout, wishlist, token } = useAuth() // unchanged
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const [scrolled, setScrolled] = useState(false)

  const isActive = (path) => location.pathname === path

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300
      ${
        scrolled
          ? "bg-white/80 backdrop-blur-xl shadow-lg"
          : "bg-white/90 backdrop-blur-md shadow"
      }`}
    >

      <div className="max-w-7xl mx-auto px-4">

        <div
          className={`flex items-center justify-between transition-all duration-300 ${
            scrolled ? "h-14" : "h-16"
          }`}
        >

          {/* LOGO */}
          <Link to="/" className="flex items-center no-underline">
            <img
              src={logo}
              alt="ART Realty"
              className={`object-contain transition-all duration-300 ${
                scrolled ? "h-8" : "h-10"
              }`}
            />
          </Link>

          {/* DESKTOP MENU */}
          <nav
            className={`hidden md:flex items-center gap-6 font-medium transition-all duration-300 ${
              scrolled ? "text-gray-800" : "text-gray-700"
            }`}
          >

            <Link
              to="/"
              className={`no-underline pb-1 border-b-2 transition-all duration-200 ${
                isActive("/") ? "border-blue-600 text-blue-600" : "border-transparent hover:border-gray-300"
              }`}
            >
              Home
            </Link>

            <Link
              to="/properties"
              className={`no-underline pb-1 border-b-2 transition-all duration-200 ${
                isActive("/properties") ? "border-blue-600 text-blue-600" : "border-transparent hover:border-gray-300"
              }`}
            >
              Properties
            </Link>

            <Link
              to="/contact"
              className={`no-underline pb-1 border-b-2 transition-all duration-200 ${
                isActive("/contact") ? "border-blue-600 text-blue-600" : "border-transparent hover:border-gray-300"
              }`}
            >
              Contact
            </Link>

            {/* ADMIN BUTTON */}
            {user?.role === "admin" && (
              <button
                onClick={() => navigate("/admin")}
                className="bg-black text-white px-3 py-1.5 rounded-lg hover:bg-gray-800 transition"
              >
                Admin Dashboard
              </button>
            )}

            {/* WISHLIST */}
            {user && (
              <Link to="/wishlist" className="relative hover:text-blue-600 no-underline">
                ❤️
                {wishlist.length > 0 && (
                  <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs px-1.5 rounded-full">
                    {wishlist.length}   
                  </span>
                )}
              </Link>
            )}

            {!user && (
              <>
                <Link to="/login" className="px-4 py-1.5 border rounded-lg no-underline">
                  Login
                </Link>

                <Link to="/signup" className="px-4 py-1.5 bg-blue-600 text-white rounded-lg no-underline">
                  Sign Up
                </Link>
              </>
            )}

            {user && (
              <>
                <span className="text-sm font-semibold">
                  Hi, {user.name}
                </span>

                <button
                  onClick={logout}
                  className="px-4 py-1.5 bg-red-500 text-white rounded-lg"
                >
                  Logout
                </button>
              </>
            )}

          </nav>

          {/* MOBILE BUTTON */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden flex flex-col gap-1"
          >
            <span className={`w-6 h-0.5 bg-black transition-all ${menuOpen ? "rotate-45 translate-y-1.5" : ""}`}></span>
            <span className={`w-6 h-0.5 bg-black transition-all ${menuOpen ? "opacity-0" : ""}`}></span>
            <span className={`w-6 h-0.5 bg-black transition-all ${menuOpen ? "-rotate-45 -translate-y-1.5" : ""}`}></span>
          </button>

        </div>
      </div>

      {/* MOBILE MENU */}
      <div
        className={`md:hidden transition-all duration-300 overflow-hidden absolute w-full ${
          menuOpen ? "max-h-[500px] py-4" : "max-h-0"
        }`}
      >

        <div className="bg-white shadow-lg rounded-b-2xl mx-4 px-6 py-4 flex flex-col gap-4">

          <Link to="/" onClick={()=>setMenuOpen(false)} className="no-underline">Home</Link>
          <Link to="/properties" onClick={()=>setMenuOpen(false)} className="no-underline">Properties</Link>
          <Link to="/contact" onClick={()=>setMenuOpen(false)} className="no-underline">Contact</Link>

          {user?.role === "admin" && (
            <button
              onClick={() => {
                navigate("/admin")
                setMenuOpen(false)
              }}
              className="bg-black text-white py-2 rounded-lg"
            >
              Admin Dashboard
            </button>
          )}

          {user && (
            <Link to="/wishlist" onClick={()=>setMenuOpen(false)} className="no-underline">
              Wishlist ❤️ ({wishlist.length}) {/* ✅ FIXED */}
            </Link>
          )}

          {!user && (
            <>
              <Link to="/login" onClick={()=>setMenuOpen(false)} className="no-underline">Login</Link>
              <Link to="/signup" onClick={()=>setMenuOpen(false)} className="no-underline">Signup</Link>
            </>
          )}

          {user && (
            <>
              <p className="text-center font-semibold">
                Hi, {user.name}
              </p>

              <button
                onClick={()=>{
                  logout()
                  setMenuOpen(false)
                }}
                className="bg-red-500 text-white py-2 rounded-lg"
              >
                Logout
              </button>
            </>
          )}

        </div>

      </div>

    </header>
  )
}