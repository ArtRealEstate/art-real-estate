import { useEffect, useState } from "react"
import { useLocation } from "react-router-dom" // ✅ ADDED
import toast, { Toaster } from "react-hot-toast"
import founderImage from "../assets/Founder.jpeg"

export default function Contact() {

  const location = useLocation() // ✅ ADDED

  const [loading, setLoading] = useState(false)
  const [testimonialsLoading, setTestimonialsLoading] = useState(true)

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: ""
  })

  const [testimonials, setTestimonials] = useState([])

  const [testimonialForm, setTestimonialForm] = useState({
    name: "",
    message: ""
  })

  // ✅ ONLY ADDITION (AUTO FILL)
  useEffect(()=>{
    const params = new URLSearchParams(location.search)
    const property = params.get("property")

    if(property){
      setForm(prev => ({
        ...prev,
        message: `Hi, I am interested in the property: ${property}`
      }))
    }
  },[location.search])

  const fetchTestimonials = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/testimonials`)
      const data = await res.json()
      setTestimonials(data)
    } catch {
      console.log("Failed to load testimonials")
    } finally {
      setTestimonialsLoading(false)
    }
  }

  useEffect(() => {
    setTimeout(() => {
      fetchTestimonials()
    }, 0)
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      })

      const data = await res.json()

      if (data.success) {
        toast.success("Message sent successfully!")
        setForm({ name: "", email: "", phone: "", message: "" })
      } else {
        toast.error("Failed to send message")
      }
    } catch {
      toast.error("Server error")
    }

    setLoading(false)
  }

  const handleTestimonial = async (e) => {
    e.preventDefault()

    const res = await fetch(`${import.meta.env.VITE_API_URL}/api/testimonials`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(testimonialForm)
    })

    const data = await res.json()

    if (data.success) {
      toast.success("Feedback submitted!")
      setTestimonialForm({ name: "", message: "" })
      fetchTestimonials()
    } else {
      toast.error("Failed to submit")
    }
  }

  const mapLink = "https://www.google.com/maps/place/Tharabanahalli+..."

  return (
    <div className="bg-gradient-to-b from-white to-blue-50 min-h-screen text-gray-800">
      <Toaster />

      {/* HEADING */}
      <div className="text-center pt-16 px-4">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-800 inline-block border-b-4 border-orange-500 pb-2">
          Driven by TRUST | Guided by VISION
        </h1>
      </div>

      {/* FOUNDER + CONTENT */}
      <section className="max-w-6xl mx-auto px-4 py-12 grid md:grid-cols-2 gap-10 items-center">

        <div className="relative group">
          <img
            src={founderImage}
            alt="Founder"
            loading="lazy"
            decoding="async"
            className="rounded-2xl shadow-2xl w-full h-[300px] sm:h-[350px] md:h-[450px] object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent rounded-2xl"></div>
        </div>

        <div className="space-y-8">

          <div className="bg-white/70 backdrop-blur-lg p-6 rounded-2xl shadow-lg hover:shadow-xl transition">
            <h2 className="text-2xl font-bold text-blue-700 mb-4">Our Mission</h2>
            <ul className="space-y-3 text-gray-700">
              <li>✔ Affordable plots and apartments for every budget</li>
              <li>✔ Transparent and honest dealings</li>
              <li>✔ Strong resale expertise</li>
              <li>✔ Trusted guidance backed by market knowledge</li>
            </ul>
          </div>

          <div className="bg-white/70 backdrop-blur-lg p-6 rounded-2xl shadow-lg hover:shadow-xl transition">
            <h2 className="text-2xl font-bold text-blue-700 mb-4">Our Vision</h2>
            <p className="text-gray-600 leading-relaxed">
              We aim to provide every customer with a plot or home that blends comfort,
              value, and long-term security — because at ART Infra, we don’t just sell properties,
              we help build dreams and futures.
            </p>
          </div>

        </div>

      </section>

      {/* WHY TRUST */}
      <section className="py-16">
        <h2 className="text-center text-3xl font-bold text-blue-700 mb-10">
          WHY CLIENTS TRUST ART INFRA
        </h2>

        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8 px-4">
          {[
            { title: "Verified Listings", img: "https://res.cloudinary.com/dqpo9y9be/image/upload/f_auto,q_auto,w_600/v1774192635/Verified_Listings_ubvq1a.jpg" },
            { title: "Premium Locations", img: "https://res.cloudinary.com/dqpo9y9be/image/upload/f_auto,q_auto,w_600/v1774192756/photo-1501183638710-841dd1904471_kqkyu0.jpg" },
            { title: "Trusted by Clients", img: "https://res.cloudinary.com/dqpo9y9be/image/upload/f_auto,q_auto,w_600/v1774192889/Screenshot_2026-03-22_205113_njgty8.png" }
          ].map((item, i) => (
            <div key={i} className="group relative rounded-2xl overflow-hidden shadow-lg">
              <img src={item.img} className="h-56 w-full object-cover"/>
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <p className="text-white text-xl font-semibold">{item.title}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CONTACT */}
      <section className="max-w-6xl mx-auto px-4 py-16 grid md:grid-cols-2 gap-10">

        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-lg space-y-4">
          <h2 className="text-2xl font-bold text-blue-700">Contact Us</h2>
          <input className="w-full p-3 border rounded-lg" placeholder="Name" value={form.name} onChange={(e)=>setForm({...form, name:e.target.value})}/>
          <input className="w-full p-3 border rounded-lg" placeholder="Email" value={form.email} onChange={(e)=>setForm({...form, email:e.target.value})}/>
          <input className="w-full p-3 border rounded-lg" placeholder="Phone" value={form.phone} onChange={(e)=>setForm({...form, phone:e.target.value})}/>
          <textarea className="w-full p-3 border rounded-lg" placeholder="Message" value={form.message} onChange={(e)=>setForm({...form, message:e.target.value})}/>
          <button className="bg-blue-600 text-white py-3 rounded-lg w-full">
            {loading ? "Sending..." : "Send Message"}
          </button>
        </form>

        <div className="bg-white p-6 rounded-2xl shadow-lg">
          <h2 className="text-2xl font-bold text-blue-700 mb-4">Reach Us</h2>

          <p>📧 connect@artinfranrs.in</p>
          <p>📞 +91 9686576067 | +91 6360073648 </p>
          <p>📍 Tharbanahalli, Bangalore</p>

          <a href={mapLink} target="_blank" className="text-blue-600">View on Map</a>

          {/* ✅ RESTORED IMAGE */}
          <a href={mapLink} target="_blank" className="block mt-4">
            <img
              src="https://res.cloudinary.com/dqpo9y9be/image/upload/f_auto,q_auto/v1774196213/WhatsApp_Image_2026-03-22_at_9.35.05_PM_hwh4lj.jpg"
              className="w-full h-auto rounded-xl"
            />
          </a>

        </div>

      </section>

      {/* TESTIMONIALS */}
      <section className="py-16 bg-blue-50 overflow-hidden">
        <h2 className="text-center text-3xl font-bold text-blue-700 mb-10">
          CLIENTS TESTIMONIALS
        </h2>

        {testimonialsLoading ? (
          <p className="text-center text-gray-500">Loading testimonials...</p>
        ) : (
          <>
            <div className="overflow-hidden">
              <div className="marquee gap-6">
                {[...testimonials, ...testimonials].map((t, i) => (
                  <div key={i} className="min-w-[300px] bg-white p-5 rounded-xl shadow-lg">
                    <p>"{t.message}"</p>
                    <p className="font-semibold mt-2 text-blue-600">- {t.name}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="max-w-xl mx-auto mt-10 px-4">
              <form onSubmit={handleTestimonial} className="bg-white p-6 rounded-xl shadow space-y-4">
                <input className="w-full p-3 border rounded-lg"
                  placeholder="Your Name"
                  value={testimonialForm.name}
                  onChange={(e)=>setTestimonialForm({...testimonialForm, name:e.target.value})}
                />
                <textarea className="w-full p-3 border rounded-lg"
                  placeholder="Your Feedback"
                  value={testimonialForm.message}
                  onChange={(e)=>setTestimonialForm({...testimonialForm, message:e.target.value})}
                />
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg w-full">
                  Submit Feedback
                </button>
              </form>
            </div>
          </>
        )}
      </section>

    </div>
  )
}