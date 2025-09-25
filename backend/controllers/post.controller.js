import User from "../models/user.model.js"
import Notification from "../models/notification.model.js"
import Post from "../models/post.model.js"
import { v2 as cloudinary } from "cloudinary"
const createPost = async (req, res) => {
  try {
    const { text } = req.body
    let { img } = req.body
    const userId = req.user._id.toString()
    let user = await User.findById(userId)
    if (!user) return res.status(400).json({ error: "no user found" })
    if (!text && !img) {
      return res
        .status(400)
        .json({ error: "post need text or img for creating" })
    }
    if (img) {
      const response = await cloudinary.uploader.upload(img)
      img = response.secure_url
    }
    const newPost = new Post({
      user: userId,
      text,
      img,
    })
    await newPost.save()
    return res.status(201).json(newPost)
  } catch (error) {
    return res.status(500).json({ error: "internal server error" })
  }
}

const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
    if (!post) return res.status(400).json({ error: "no post found" })
    if (post.user.toString() !== req.user._id.toString()) {
      return res
        .status(400)
        .json({ error: "nyou are not authorized to delete" })
    }
    if (post.img) {
      await cloudinary.uploader.destroy(img).split("/").pop().split(".")[0]
    }
    await Post.findByIdAndDelete(req.params.id)
    return res.status(200).json({ error: "deleted post successfully" })
  } catch (error) {
    return res.status(400).json({ error: "server error" })
  }
}

const commentOnPost = async (req, res) => {
  try {
    const { text } = req.body
    const postId = req.params.id
    const userId = req.user._id
    let post = await Post.findById(postId)
    if (!post) return res.status(400).json({ error: "no post found" })
    const comment = { user: userId, text }
    post.comments.push(comment)
    await post.save()
    return res.status(200).json(post)
  } catch (error) {
    return res.status(400).json({ error: "server error" })
  }
}

const getAllPosts = async (req, res) => {
  const posts = await Post.find({})
    .sort({ createdAt: -1 })
    .populate({
      path: "user",
      select: "-password",
    })
    .populate({
      path: "comments.user",
      select: "-password",
    })

  if (posts.length === 0) return res.status(400).json([])
  return res.status(200).json(posts)
}
const getFollowingPosts = async (req, res) => {
  try {
    const userId = req.user._id
    const user = await User.findById(userId)
    if (!user) {
      return res.status(400).json({ message: "no user found" })
    }
    const following = user.following
    const feedPost = await Post.find({
      user: {
        $in: following,
      },
    })
      .sort({ createdAt: -1 })
      .populate({
        path: "user",
        select: "-password",
      })
      .populate({
        path: "comments.user",
        select: "-password",
      })
    return res.status(200).json(feedPost)
  } catch (error) {
    return res.status(500).json({ message: "sever error" })
  }
}
const getLikedPosts = async (req, res) => {
  const userId = req.params.id
  const user = await User.findById(userId)
  if (!user) {
    return res.status(400).json({ error: "no user found" })
  }
  const likedPost = await Post.find({
    _id: {
      $in: user.likedPosts,
    },
  })
    .populate({
      path: "user",
      select: "-password",
    })
    .populate({
      path: "comments.user",
      select: "-password",
    })
  return res.status(200).json(likedPost)
}
const getUserPosts = async (req, res) => {
  try {
    const { username } = req.params
    const user = await User.findById({ username })
    if (!user) {
      return res.status(400).json({ message: "no user found" })
    }
    const posts = await Post.find({
      user: user._id,
    })
      .sort({ createdAt: -1 })
      .populate({
        path: "user",
        select: "-password",
      })
      .populate({
        path: "comments.user",
        select: "-password",
      })
    return res.status(200).json(posts)
  } catch (error) {
    return res.status(500).json({ message: "sever error" })
  }
}
const likeUnlikePost = async (req, res) => {
  try {
    const userId = req.user._id
    const { id: postId } = req.params
    let post = await Post.findById(postId)
    if (!post) return res.status(400).json({ message: "no post found" })
    const userLikedPost = post.likes.includes(userId)
    if (userLikedPost) {
      await Post.updateOne(
        { _id: postId },
        {
          $pull: {
            likes: userId,
          },
        }
      )
      await User.updateOne(
        { _id: userId },
        {
          $pull: {
            likedPosts: postId,
          },
        }
      )
      const updatedLikes = post.likes.filter(
        (id) => id.toString() !== userId.toString()
      )
      return res.status(200).json(updatedLikes)
    } else {
      post.likes.push(userId)
      await User.updateOne(
        { _id: userId },
        {
          $push: {
            likedPosts: postId,
          },
        }
      )
      await post.save()
      const notification = new Notification({
        from: userId,
        post: post.user,
        type: "like",
      })

      await notification.save()

      const updatedLikes = post.likes
      return res.status(200).json(updatedLikes)
    }
  } catch (error) {
    return res.status(400).json({ message: "server error" })
  }
}
export {
  commentOnPost,
  createPost,
  deletePost,
  getAllPosts,
  getFollowingPosts,
  getLikedPosts,
  getUserPosts,
  likeUnlikePost,
}
