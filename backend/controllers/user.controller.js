import User from "../models/user.model.js"
import Notification from "../models/notification.model.js"
import { v2 as cloudinary } from "cloudinary"

const uploadTOCloud = async (img) => {
  const response = await cloudinary.uploader.upload(img)
  return response.secure_url
}

const destryTOCloud = async (img) => {
  const response = await cloudinary.uploader
    .destroy(img)
    .split("/")
    .pop()
    .split(".")[0]
}

const getUserProfile = async (req, res) => {
  try {
    const { username } = req.params
    const user = await User.findOne({ username })
    if (!user) return res.status(404).json({ message: "user not found" })

    return res.status(200).json(user)
  } catch (error) {
    return res.status(500).json({ error: "interna, server error" })
  }
}

const followUnfollowUser = async (req, res) => {
  try {
    const { id } = req.params
    const userToModify = await User.findById(id)
    const currentUser = await User.findById(req.user._id)
    if (id === req.user._id.toString()) {
      return res
        .status(400)
        .json({ message: "you can not follow or unfollow yourself" })
    }
    const isFollowing = currentUser.following.includes(id)
    if (isFollowing) {
      await User.findByIdAndUpdate(id, {
        $pull: {
          followers: req.user._id,
        },
      })
      await User.findByIdAndUpdate(req.user._id, {
        $pull: {
          following: id,
        },
      })

      res
        .status(200)
        .json({ message: "you successfully unfollowed successfully" })
    } else {
      await User.findByIdAndUpdate(id, {
        $push: {
          followers: req.user._id,
        },
      })
      await User.findByIdAndUpdate(req.user._id, {
        $push: {
          following: id,
        },
      })
      const newNotification = new Notification({
        from: req.user._id,
        to: id,
        type: "follow",
      })
      await newNotification.save()
      res
        .status(200)
        .json({ message: "you successfully followed successfully" })
    }
  } catch (error) {
    return res.status(500).json({ error: "interna, server error" })
  }
}
const getSuggestedUsers = async (req, res) => {
  try {
    const userId = req.user._id
    const userFollowedMe = await User.findById(userId).select("following")
    const users = await User.aggregate([
      {
        $match: {
          _id: {
            $ne: userId,
          },
        },
      },
      {
        $sample: {
          size: 10,
        },
      },
    ])
    const filterUser = users.filter(
      (user) => !userFollowedMe.following.includes(user._id)
    )
    const suggestedUser = filterUser.slice(0, 4)
    suggestedUser.forEach((user) => (user.password = null))
    return res.status(200).json(suggestedUser)
  } catch (error) {
    return res.status(500).json({ error: "interna, server error" })
  }
}
const updateUser = async (req, res) => {
  try {
    let { fullName, email, username, currentPassword, bio, link, newPassword } =
      req.body

    let { profileImg, coverImg } = req.body

    const userId = req.user._id

    let user = await User.findById(userId)
    if (!user) return res.status(400).json({ error: "no user found" })
    if (
      (!newPassword && currentPassword) ||
      (newPassword && !currentPassword)
    ) {
      return res.status(400).json({ error: "provide both password" })
    }
    if (currentPassword && newPassword) {
      const isMatch = await bcrypt.compare(currentPassword, user?.password)
      if (!isMatch) {
        return res
          .status(400)
          .json({ error: "current  password you write is invalid" })
      }
      const salt = await bcrypt.genSalt(10)
      user.password = await bcrypt.hash(newPassword, salt)
    }
    if (profileImg) {
      if (user.profileImg) {
        await destryTOCloud(user.profileImg)
      }
      const response = await uploadTOCloud(profileImg)
      user.profileImg = response || user.profileImg
    }
    if (coverImg) {
      if (user.coverImg) {
        await destryTOCloud(user.coverImg)
      }
      const response = await uploadTOCloud(coverImg)
      user.coverImg = response || user.coverImg
    }
    user.fullName = fullName || user.fullName
    user.email = email || user.email
    user.username = username || user.username
    user.bio = bio || user.bio
    user.link = link || user.link

    user = await user.save()

    // password should be null in response
    user.password = null

    return res.status(200).json(user)
  } catch (error) {
    return res.status(500).json({ error: "interna, server error" })
  }
}
export { followUnfollowUser, getSuggestedUsers, getUserProfile, updateUser }
