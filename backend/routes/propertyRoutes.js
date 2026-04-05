const express = require("express")
const router = express.Router()
const Property = require("../models/Property")
const auth = require("../middleware/authMiddleware")
const admin = require("../middleware/adminMiddleware")

const upload = require("../middleware/upload")
const cloudinary = require("../config/cloudinary")

// ======================
// CREATE PROPERTY (WITH MULTIPLE IMAGES FIXED)
// ======================
router.post("/", auth, admin, upload.array("images", 10), async (req, res) => {
  try {

    console.log("🔥 CREATE PROPERTY HIT")
    console.log("BODY:", req.body)
    console.log("FILES:", req.files)

    const requiredFields = [
      "title","location","type","category","price",
      "area","bedrooms","bathrooms","description"
    ]

    for (let field of requiredFields) {
      if (!req.body[field]) {
        console.log(`❌ Missing field: ${field}`)
        return res.status(400).json({ message: `${field} is required` })
      }
    }

    if (!req.files || req.files.length === 0) {
      console.log("❌ No images uploaded")
      return res.status(400).json({ message: "At least one image required" })
    }

    const uploadedImages = []

    const imageTitles = req.body.imageTitles
      ? Array.isArray(req.body.imageTitles)
        ? req.body.imageTitles
        : [req.body.imageTitles]
      : []

    for (let i = 0; i < req.files.length; i++) {

      const file = req.files[i]
      if (!file) continue

      let result

      // ✅ MEMORY STORAGE
      if (file.buffer) {
        result = await new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder: "real_estate" },
            (error, result) => {
              if (error) reject(error)
              else resolve(result)
            }
          )
          stream.end(file.buffer)
        })
      } 
      // ✅ DISK STORAGE
      else if (file.path) {
        result = await cloudinary.uploader.upload(file.path, {
          folder: "real_estate"
        })
      } 
      else {
        console.log("❌ Invalid file format")
        continue
      }

      uploadedImages.push({
        url: result.secure_url,
        title: imageTitles[i] || `Image ${i + 1}`
      })
    }

    const property = new Property({
      title: req.body.title,
      location: req.body.location,
      type: req.body.type,
      category: req.body.category,
      positionType: req.body.positionType || "",
      price: Number(req.body.price),
      area: Number(req.body.area),
      bedrooms: String(req.body.bedrooms),
      bathrooms: Number(req.body.bathrooms),
      parking: Number(req.body.parking) || 0,
      description: req.body.description,
      mapUrl: req.body.mapUrl || "",
      tags: req.body.tags ? req.body.tags.split(",") : [],
      images: uploadedImages
    })

    await property.save()

    console.log("✅ PROPERTY SAVED:", property._id)

    res.json(property)

  } catch (err) {
    console.error("❌ CREATE ERROR:", err)
    res.status(500).json({ message: "Create property failed", error: err.message })
  }
})


// ======================
// GET ALL PROPERTIES (WITH FILTERS)
// ======================
router.get("/", async (req, res) => {
  try {

    console.log("🔥 GET PROPERTIES HIT")

    const {
      search,
      location,
      type,
      category,
      positionType,
      bhk,
      minPrice,
      maxPrice
    } = req.query

    let query = {}

    if (search) {
      query.title = { $regex: search, $options: "i" }
    }

    if (location) query.location = location
    if (type) query.type = type
    if (category) query.category = category
    if (positionType) query.positionType = positionType

    if (bhk) {
      if (bhk === "4+") {
        query.bedrooms = { $in: ["4", "5", "6", "7+"] }
      } else {
        query.bedrooms = String(bhk)
      }
    }

    if (minPrice || maxPrice) {
      query.price = {}
      if (minPrice) query.price.$gte = Number(minPrice)
      if (maxPrice) query.price.$lte = Number(maxPrice)
    }

    const data = await Property.find(query).sort({ createdAt: -1 })

    // ✅ ADMIN-ONLY MAP VISIBILITY
    const isAdmin = req.headers.authorization

    const filtered = data.map(p => {
      const obj = p.toObject()

      if (!isAdmin) {
        delete obj.mapUrl
      }

      return obj
    })

    console.log("✅ PROPERTIES FOUND:", filtered.length)

    res.json(filtered)

  } catch (err) {
    console.error("❌ GET ERROR:", err)
    res.status(500).json({ message: err.message })
  }
})


// ======================
// GET SINGLE PROPERTY
// ======================
router.get("/:id", async (req, res) => {
  try {

    const property = await Property.findById(req.params.id)

    if (!property) {
      return res.status(404).json({ message: "Property not found" })
    }

    const obj = property.toObject()

    // ✅ ADMIN-ONLY MAP VISIBILITY
    if (!req.headers.authorization) {
      delete obj.mapUrl
    }

    res.json(obj)

  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})


// ======================
// UPDATE PROPERTY
// ======================
router.put("/:id", auth, admin, upload.array("images", 10), async (req, res) => {
  try {

    let updatedImages = []

    if (req.files && req.files.length > 0) {

      const imageTitles = req.body.imageTitles
        ? Array.isArray(req.body.imageTitles)
          ? req.body.imageTitles
          : [req.body.imageTitles]
        : []

      for (let i = 0; i < req.files.length; i++) {

        const file = req.files[i]
        let result

        if (file.buffer) {
          result = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
              { folder: "real_estate" },
              (error, result) => {
                if (error) reject(error)
                else resolve(result)
              }
            )
            stream.end(file.buffer)
          })
        } else if (file.path) {
          result = await cloudinary.uploader.upload(file.path, {
            folder: "real_estate"
          })
        }

        updatedImages.push({
          url: result.secure_url,
          title: imageTitles[i] || `Image ${i + 1}`
        })
      }
    }

    const updateData = {
      title: req.body.title,
      location: req.body.location,
      type: req.body.type,
      category: req.body.category,
      positionType: req.body.positionType || "",
      price: Number(req.body.price),
      area: Number(req.body.area),
      bedrooms: String(req.body.bedrooms),
      bathrooms: Number(req.body.bathrooms),
      parking: Number(req.body.parking) || 0,
      description: req.body.description,
      mapUrl: req.body.mapUrl || "",
      tags: req.body.tags ? req.body.tags.split(",") : []
    }

    if (updatedImages.length > 0) {
      updateData.images = updatedImages
    }

    const updated = await Property.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    )

    res.json(updated)

  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})


// ======================
// DELETE PROPERTY
// ======================
router.delete("/:id", auth, admin, async (req, res) => {
  try {

    await Property.findByIdAndDelete(req.params.id)
    res.json({ message: "Deleted successfully" })

  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router