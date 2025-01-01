"use client";
import { ResetPasswordPage } from '@/components/auth/ResetPassword';
import { resetPassword } from '@/services/api/forgot-password';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';  // Import useSearchParams
import { useState } from 'react';

export default function ResetPassword() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const token = pathname.split('/reset-password/')[1];  // Extract token from the query string
 


  
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [email , setEmail] = useState(searchParams.get('email'));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
      console.log("token:", token , "email:", email, "password:", password);
    if (!token || !email || typeof token !== 'string' || typeof email !== 'string') {
      setError('Invalid reset link');
      return;
    }
    
    try {
      const response = await resetPassword(token, email, password);
      setMessage(response.message);

      setTimeout(() => router.push('/login'), 2000);
    } catch (error: any) {
      setError(error.message || 'Something went wrong.');
    }
  };


  return <ResetPasswordPage
    password={password}
    setPassword={setPassword}
    passwordConfirmation={passwordConfirmation}
    setPasswordConfirmation={setPasswordConfirmation}
    setEmail={setEmail}
    email={email}
    message={message}
    error={error}
    handleSubmit={handleSubmit}
  />
}
