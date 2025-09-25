import Notification from "../models/notification.model.js"
const deleteNotifications = async (req, res) => {
  try {
    const userId = req.user._id
    await Notification.deleteMany({
      to: userId,
    })
    return res.status(200).json({ message: "notification deleted" })
  } catch (error) {
    return res.status(500).json({ message: "server err" })
  }
}
const getNotifications = async (req, res) => {
  try {
    const userId = req.user._id
    const notifications = await Notification.find({ to: userId }).populate({
      path: "from",
      select: "username profileImg",
    })
    await Notification.updateMany(
      {
        to: userId,
      },
      { read: true }
    )
    return res.status(200).json(notifications)
  } catch (error) {
    return res.status(500).json({ message: "server err" })
  }
}
export { deleteNotifications, getNotifications }
