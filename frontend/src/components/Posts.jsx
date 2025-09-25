import Post from "./Post"
import PostSkeleton from "./PostSkeleton"
import { POSTS } from "../utils/db/dummy"
import { useQuery } from "@tanstack/react-query"
import { useEffect } from "react"
const Posts = ({ feedType }) => {
  const isLoading = false

  const getPostEndPoint = () => {
    switch (feedType) {
      case "forYou":
        return "/api/posts/all"
      case "following":
        return "/api/posts/following"

      default:
        return "/api/posts/all"
    }
  }

  const postEndPoint = getPostEndPoint()

  const { data: posts, refetch } = useQuery({
    queryKey: ["posts"],
    queryFn: async () => {
      try {
        const res = await fetch(postEndPoint)
        const data = await res.json()
        return data
      } catch (error) {
        console.log(error)
      }
    },
  })
  useEffect(() => {
    refetch()
  }, [feedType, refetch])
  return (
    <>
      {isLoading && (
        <div className="flex flex-col justify-center">
          <PostSkeleton />
          <PostSkeleton />
          <PostSkeleton />
        </div>
      )}
      {!isLoading && posts?.length === 0 && (
        <p className="text-center my-4">No posts in this tab. Switch 👻</p>
      )}
      {!isLoading && posts && (
        <div>
          {posts.map((post) => (
            <Post key={post._id} post={post} />
          ))}
        </div>
      )}
    </>
  )
}
export default Posts
