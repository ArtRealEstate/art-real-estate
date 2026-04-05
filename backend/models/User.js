const mongoose = require("mongoose")

// ✅ NOTE SUB-SCHEMA (for admin notes)
const noteSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
})

const userSchema = new mongoose.Schema({

  name: {
    type: String,
    required: true,
    trim: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },

  phone: {
    type: String,
    required: true
  },

  password: {
    type: String,
    required: true
  },

  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user"
  },

  wishlist: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property"
    }
  ],

  // ✅ NEW FIELD: ADMIN NOTES (CRM FEATURE)
  notes: [noteSchema]

}, { timestamps: true })

module.exports = mongoose.model("User", userSchema)