import authService from "@/services/api/authService";
import { useRouter } from "next/navigation"

export const useLogout = () => {
  const router = useRouter();
  const handleLogout = async () => {
    try {
      await authService.logout();
      router.push('/login'); // Redirect to login page
    } catch (error) {
      console.error('Logout failedcss:', error);
      
    }
  };
  return handleLogout ; 
}