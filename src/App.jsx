import { Routes, Route, Navigate } from "react-router-dom"
import { useAuth } from "./context/AuthContext"

import Navbar from "./components/Navbar"

import Home from "./pages/Home"
import Properties from "./pages/Properties"
import PropertyDetails from "./pages/PropertyDetails"
import Contact from "./pages/Contact"
import Wishlist from "./pages/Wishlist"

import Login from "./pages/auth/Login"
import Signup from "./pages/auth/Signup"

import Admin from "./pages/Admin"

//ADMIN PROTECT COMPONENT
function AdminRoute({ children }) {
  const { user, token } = useAuth()

  if (!token || user?.role !== "admin") {
    return <Navigate to="/login" />
  }

  return children
}

function App() {
  return (
    <>
      <Navbar />

      <div className="pt-20">

        <Routes>

          {/* PUBLIC */}
          <Route path="/" element={<Home />} />
          <Route path="/properties" element={<Properties />} />
          <Route path="/properties/:id" element={<PropertyDetails />} />
          <Route path="/contact" element={<Contact />} />

          {/* USER */}
          <Route path="/wishlist" element={<Wishlist />} />

          {/* AUTH */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* ADMIN */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <Admin />
              </AdminRoute>
            }
          />

        </Routes>

      </div>
    </>
  )
}

export default App