const express = require("express")
const router = express.Router()
const Filter = require("../models/Filter")

// GET ALL FILTERS
router.get("/", async (req,res)=>{
  const data = await Filter.find()
  res.json(data)
})

// ADD / UPDATE FILTER
router.post("/", async (req,res)=>{
  const { name, options } = req.body

  const existing = await Filter.findOne({ name })

  if(existing){
    existing.options = options
    await existing.save()
    return res.json(existing)
  }

  const filter = new Filter({ name, options })
  await filter.save()
  res.json(filter)
})

module.exports = router