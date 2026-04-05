const express = require("express")
const router = express.Router()
const User = require("../models/User")
const auth = require("../middleware/authMiddleware")

// ======================
// GET USERS
// ======================
router.get("/", async (req,res)=>{
  try{

    console.log("🔥 GET USERS HIT")

    const users = await User.find().select("-password")

    console.log("✅ USERS FOUND:", users.length)

    res.json(users)

  }catch(err){
    console.error("❌ USERS ERROR:", err)
    res.status(500).json({ message: "Failed to fetch users" })
  }
})


// ======================
// ➕ CREATE USER (ADMIN CRM ENTRY)
// ======================
router.post("/", auth, async (req,res)=>{
  try{

    const { name, email, phone } = req.body

    if(!name || !email || !phone){
      return res.status(400).json({ message:"All fields required" })
    }

    const exists = await User.findOne({ email })
    if(exists){
      return res.status(400).json({ message:"User already exists" })
    }

    const user = new User({
      name,
      email,
      phone,
      password: "manual_entry", // placeholder (not used)
      role: "user"
    })

    await user.save()

    res.json(user)

  }catch(err){
    console.error("❌ CREATE USER ERROR:", err)
    res.status(500).json({ message:"Failed to create user" })
  }
})


// ======================
// DELETE USER
// ======================
router.delete("/:id", async (req,res)=>{
  try{

    console.log("🔥 DELETE USER:", req.params.id)

    const deleted = await User.findByIdAndDelete(req.params.id)

    if(!deleted){
      return res.status(404).json({ message: "User not found" })
    }

    res.json({ msg:"User deleted" })

  }catch(err){
    console.error("❌ DELETE ERROR:", err)
    res.status(500).json({ message: "Delete failed" })
  }
})


// ======================
// ➕ ADD NOTE (ADMIN ONLY)
// ======================
router.post("/:id/notes", auth, async (req,res)=>{
  try{

    const { text } = req.body

    if(!text || !text.trim()){
      return res.status(400).json({ message:"Note cannot be empty" })
    }

    const user = await User.findById(req.params.id)

    if(!user){
      return res.status(404).json({message:"User not found"})
    }

    user.notes.push({ text })

    await user.save()

    res.json(user)

  }catch(err){
    console.error("❌ ADD NOTE ERROR:", err)
    res.status(500).json({message:"Server error"})
  }
})


// ======================
// ❌ DELETE NOTE
// ======================
router.delete("/:userId/notes/:noteId", auth, async (req,res)=>{
  try{

    const user = await User.findById(req.params.userId)

    if(!user){
      return res.status(404).json({ message:"User not found" })
    }

    user.notes = user.notes.filter(
      n => n._id.toString() !== req.params.noteId
    )

    await user.save()

    res.json(user)

  }catch(err){
    console.error("❌ DELETE NOTE ERROR:", err)
    res.status(500).json({message:"Server error"})
  }
})

module.exports = router