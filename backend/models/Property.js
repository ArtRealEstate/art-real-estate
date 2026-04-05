const mongoose = require("mongoose")

const propertySchema = new mongoose.Schema({

  title: {
    type: String,
    required: true,
    trim: true
  },

  location: {
    type: String,
    required: true,
    index: true
  },

  // 🔥 Property Type (UPDATED - NO BREAK)
  type: {
    type: String,
    enum: [
      "Apartment",
      "Villa",
      "Plot",
      "Commercial",
      "Bunglow",
      "Independent House",
      "Stand Alone Building",
      "Farm House"
    ],
    required: true
  },

  // 🔥 Sale / Rent separation
  category: {
    type: String,
    enum: ["sale", "rent"],
    required: true,
    index: true
  },

  // 🔥 Position type (NEW filter)
  positionType: {
    type: String,
    enum: ["New Launch", "Ready to Move", "Under Construction"],
    default: "Ready to Move"
  },

  price: {
    type: Number,
    required: true,
    index: true
  },

  area: {
    type: Number,
    required: true
  },

  // 🔥 BHK filter support (1,2,3,4+)
  bedrooms: {
    type: String,
    required: true
  },

  bathrooms: {
    type: Number,
    required: true
  },

  parking: {
    type: Number,
    default: 0
  },

  description: {
    type: String,
    required: true
  },

  // 🔥 IMAGE SYSTEM (UPGRADED)
  images: [
    {
      url: {
        type: String,
        required: true
      },
      title: {
        type: String,
        default: "General"
      }
    }
  ],

  // 🔥 ADMIN ONLY FIELD (STRICT USAGE)
  mapUrl: {
    type: String,
    default: "",
    trim: true,
    validate: {
      validator: function(v) {
        return v === "" || /^https?:\/\/.+/.test(v)
      },
      message: "Map URL must be a valid link"
    }
  },

  // 🔥 EXTRA FILTER SUPPORT
  tags: [String],

}, { timestamps: true })

module.exports = mongoose.model("Property", propertySchema)