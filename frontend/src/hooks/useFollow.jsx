import { useQueryClient, useMutation } from "@tanstack/react-query"
import { toast } from "react-hot-toast"
const useFollow = () => {
  const queryClient = useQueryClient()
  const { mutate: follow, isPending } = useMutation({
    mutationFn: async (userId) => {
      try {
        const res = await fetch(`/api/users/follow/${userId}`, {
          method: "POST",
        })
        const data = await res.json()
        return data
      } catch (error) {
        console.log(error)
      }
    },
    onSuccess: async () => {
      toast.success("you successfully followed this user")
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["suggestedUsers"] }),
        queryClient.invalidateQueries({ queryKey: ["authUser"] }),
      ])
    },
  })
  return { follow, isPending }
}

export default useFollow
