"use client";
import { ForgotPassword } from "@/components/auth/ForgotPasswordComponent";
import { forgotPassword } from "@/services/api/forgot-password";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message , setMessage] = useState('');
  const [error , setError] = useState('');
 const [loading , setLoading] = useState(false);
  const handleSubmit = async (e : React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);
    try {
      const response = await forgotPassword(email);
      setMessage(response.message);
    } catch (error : any) {
      setError(error.message);
    }finally {
      setLoading(false);
    }

  }

  return (
    <ForgotPassword
      email={email}
      setEmail={setEmail}
      message={message}
      error={error}
      loading={loading}
      handleSubmit={handleSubmit}
    />
  );
}
