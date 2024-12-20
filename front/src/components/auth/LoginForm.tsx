"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import AuthForm from "@/components/auth/AuthForm";

export default function LoginForm() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const { login, error, loading } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e : React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await login(email, password);
      if (response && response.token) {
        router.replace("/dashboard");
        
      }
    } catch (err : any) {
      if (err.message === "Network Error") {
        console.log("Something went wrong, please try again later.");
        // toast({
        //   id : "network-error",
        //   open : true  ,
        //   description: "Something went wrong, please try again later." , 
        //   className : "bg-white text-red-600" 
        // })
      } else {
        console.log("Login failed:", err.message);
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