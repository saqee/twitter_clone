import { generateTokenAndSetCookie } from "../lib/generateToken.js"
import User from "../models/user.model.js"
import bcrypt from "bcryptjs"
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
    return res.status(200).json(user)
  } catch (error) {
    return res.status(500).json({ error: "Internal Server Error" })
  }
}
const login = async (req, res) => {
  try {
    const { username, password } = req.body
    const user = await User.findOne({ username })
    const isPasswordCorrect = await bcrypt.compare(
      password,
      user?.password || ""
    )
    if (!user || !isPasswordCorrect) {
      return res.status(500).json({ error: "User or password not accurate" })
    }
    generateTokenAndSetCookie(user?._id, res)
    return res.status(201).json({
      _id: user._id,
      fullName: user.fullName,
      username: user.username,
      email: user.email,
      followers: user.followers,
      following: user.following,
      profileImg: user.profileImg,
      coverImg: user.coverImg,
    })
  } catch (error) {
    console.log("Error in login controller", error.message)
    return res.status(500).json({ error: "Internal Server Error" })
  }
}
const logout = async (req, res) => {
  try {
    res.cookie("x_token", "", { maxAge: 0 })
    return res.status(500).json({ message: "logout 100" })
  } catch (error) {
    return res.status(500).json({ error: "Internal Server Error" })
  }
}
const signup = async (req, res) => {
  try {
    const { fullName, username, email, password } = req.body

    const existingUser = await User.findOne({
      email: email,
    })
    if (existingUser) {
      return res.status(400).json({ message: "user already existed" })
    }
    const salt = await bcrypt.genSalt(10)
    const hashPassword = await bcrypt.hash(password, salt)

    const newUser = new User({
      fullName,
      username,
      email,
      password: hashPassword,
    })
    if (newUser) {
      generateTokenAndSetCookie(newUser._id, res)
      await newUser.save()

      return res.status(201).json({
        _id: newUser._id,
        fullName: newUser.fullName,
        username: newUser.username,
        email: newUser.email,
        followers: newUser.followers,
        following: newUser.following,
        profileImg: newUser.profileImg,
        coverImg: newUser.coverImg,
      })
    } else {
      return res.status(400).json({ error: "Invalid user data" })
    }
  } catch (error) {
    console.log("Error in signup controller", error.message)
    return res.status(500).json({ error: "Internal Server Error" })
  }
}

export { getMe, login, logout, signup }
