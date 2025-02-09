import authService from "@/services/api/authService";
import { useRouter } from "next/navigation"
import { toast } from "./use-toast";

export const useLogout = () => {
  const router = useRouter();
  const handleLogout = async () => {
    try {
      await authService.logout();
      router.push('/login'); // Redirect to login page
    } catch (error) {
      // console.error('Logout failedcss:', error);
      toast({
        title: "Error",
        description: `${error} Please try again later.` || "Something went wrong. Please try again later.",
        variant: "destructive",
      })
      
    }
  };
  return handleLogout ; 
}