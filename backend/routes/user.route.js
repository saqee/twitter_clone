import express from "express"
import { protectRoute } from "../middleware/protectRoute.js"
import {
  followUnfollowUser,
  getSuggestedUsers,
  getUserProfile,
  updateUser,
} from "../controllers/user.controller.js"

const router = express.Router()

router.get("/suggested", protectRoute, getSuggestedUsers)
router.post("/update", protectRoute, updateUser)
router.get("/profile/:username", protectRoute, getUserProfile)
router.post("/follow/:id", protectRoute, followUnfollowUser)

export default router
