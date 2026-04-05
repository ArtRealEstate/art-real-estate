import { Link } from "react-router-dom"

function Home() {
  return (
    <section className="bg-grey-20">
      
     <div className="max-w-7xl mx-auto px-6 pt-10 pb-20 flex flex-col-reverse md:flex-row items-center gap-12">
        
        {/* LEFT CONTENT */}
        <div className="flex-1 text-center md:text-left animate-fadeIn">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
            Find Your <span className="text-blue-600">Perfect Property</span>
          </h1>

          <p className="mt-4 text-lg text-gray-600 max-w-xl">
            Building Trust, Shaping tomorrow.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
            <Link
              to="/properties"
              className="bg-blue-600 text-white px-6 py-3 rounded-md text-lg hover:bg-blue-700 transition"
            >
              View Properties
            </Link>

            <Link
              to="/contact"
              className="border border-gray-400 text-gray-700 px-6 py-3 rounded-md text-lg hover:bg-gray-100 transition"
            >
              Contact Us
            </Link>
          </div>
        </div>

        {/* RIGHT VISUAL */}
        <div className="flex-1 animate-slideUp">
          <img
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c"
            alt="Luxury Home"
            className="w-full rounded-xl shadow-lg"
          />
        </div>
      </div>
    </section>
  )
}

export default Home
