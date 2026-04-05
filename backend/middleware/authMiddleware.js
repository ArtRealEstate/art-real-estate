const jwt = require("jsonwebtoken")

module.exports = (req, res, next) => {
  const header = req.header("Authorization")

  if (!header) return res.status(401).json("No token")

  const token = header.split(" ")[1]

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // ✅ Handles BOTH formats
    req.user = decoded.user || decoded

    next()
  } catch (err) {
    res.status(401).json("Invalid token")
  }
}