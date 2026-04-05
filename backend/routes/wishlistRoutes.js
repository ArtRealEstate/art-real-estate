const express = require("express")
const router = express.Router()

const User = require("../models/User")
const auth = require("../middleware/authMiddleware")

console.log("✅ Wishlist Routes Loaded")

// 🔥 DEBUG MIDDLEWARE (to confirm route hit)
router.use((req, res, next) => {
  console.log("🔥 Wishlist Route Hit:", req.method, req.originalUrl)
  next()
})


// ✅ ADD TO WISHLIST
router.post("/:id", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)

    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    const propertyId = req.params.id

    if (!user.wishlist) {
      user.wishlist = []
    }

    const exists = user.wishlist.some(
      (item) => item.toString() === propertyId
    )

    if (!exists) {
      user.wishlist.push(propertyId)
    }

    await user.save()

    res.json({
      message: "Added to wishlist",
      wishlist: user.wishlist
    })

  } catch (error) {
    console.error("ADD WISHLIST ERROR:", error)
    res.status(500).json({ message: error.message })
  }
})


// ✅ REMOVE FROM WISHLIST (FIXED)
router.delete("/:id", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)

    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    const propertyId = req.params.id

    user.wishlist.pull(propertyId) // ✅ FIXED HERE

    await user.save()

    res.json({
      message: "Removed from wishlist",
      wishlist: user.wishlist
    })

  } catch (error) {
    console.error("REMOVE WISHLIST ERROR:", error)
    res.status(500).json({ message: error.message })
  }
})


// ✅ GET USER WISHLIST
router.get("/", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)

    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    res.json(user.wishlist || [])

  } catch (error) {
    console.error("GET WISHLIST ERROR:", error)
    res.status(500).json({ message: error.message })
  }
})


// ✅ TEST ROUTE
router.get("/test", (req, res) => {
  res.send("Wishlist route working ✅")
})

module.exports = router