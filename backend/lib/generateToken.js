import jwt from "jsonwebtoken"
export const generateTokenAndSetCookie = (userId, res) => {
  const token = jwt.sign({ userId }, process.env.SECRET, {
    expiresIn: "15d",
  })
  res.cookie("x_token", token, {
    maxAge: 15 * 24 * 60 * 60 * 1000,
    httpOnly: true,
  })
}
