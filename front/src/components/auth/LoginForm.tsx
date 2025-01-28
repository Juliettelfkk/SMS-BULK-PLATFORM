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
        
      }
    } catch (err : any) {
      if (err.message === "Network Error") {
        console.log("Network error: Something went wrong, please try again later.");
        const errorMessage = "Unable to connect to the server. Please check your internet connection and try again.";

        toast({
          open: true,
          variant: "destructive",
          title: "Connection Error",
          description: errorMessage,
          duration: 5000,
        });
    
        setError(errorMessage);
        console.error("Network error:", err);        
      } else {
        const errorMessage = err.message || "An unexpected error occurred. Please try again.";
        setError(err.message);
        setError(errorMessage);
        console.error("Login failed:", err);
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