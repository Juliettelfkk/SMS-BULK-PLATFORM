"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import AuthForm from "@/components/auth/AuthForm";
import { toast } from "@/hooks/use-toast";

export default function LoginForm() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const { login, error, loading , setError} = useAuth();
  const router = useRouter();

  const handleSubmit = async (e : React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    try {
      const response = await login(email, password);
      console.log(response);
      if (response && response.original.token) {
        router.replace("/dashboard");
        toast({
          open: true,
          className: "bg-green-500 text-white",
          title: "Login Successful",
          description: "Welcome back!",
          duration: 3000,
        });

        
      }
    } catch (err: any) {
      console.log("Login failed:", err);
      
      
      if (err.code === "ERR_NETWORK") {
        const errorMessage = "Unable to connect to the server. Please check your internet connection and try again.";
        
        toast({
          open: true,
          variant: "destructive",
          title: "Connection Error",
          className: "bg-red-500 text-white",
          description: errorMessage,
          duration: 5000,
        });
        
        setError(errorMessage);  
      } else {
        const errorMessage = err.response?.data?.message || err.message || "An unexpected error occurred. Please try again.";
        
        toast({
          open: true,
          variant: "destructive",
          title: "Login Error",
          className: "bg-red-500 text-white",
          description: errorMessage,
          duration: 5000,
        });
        
        setError(errorMessage);
      }
    }
  };

  return (
    <AuthForm
      email={email}
      password={password}
      setEmail={setEmail}
      setPassword={setPassword}
      handleSubmit={handleSubmit}
      loading={loading}
      error={error}
    />
  );
}