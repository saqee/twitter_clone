import jwt from "jsonwebtoken"
import User from "../models/user.model.js"
export const protectRoute = async (req, res, next) => {
  const token = req.cookies.x_token
  if (!token) {
    return res.status(404).json({ message: "login please" })
  }
  const decoded = jwt.verify(token, process.env.SECRET)
  if (decoded) {
    const user = await User.findById(decoded.userId).select("-password")
    req.user = user
  }
  next()
}
