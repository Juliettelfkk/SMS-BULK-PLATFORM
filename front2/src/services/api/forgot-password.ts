import api from './axiosConfig';

type ForgotPasswordResponse = {
  status: string;
  message: string;
}

type ResetPasswordResponse = {
  status: string;
  message: string;
}

export async function forgotPassword(email: string): Promise<ForgotPasswordResponse> {
  try {
    const response = await api.post<ForgotPasswordResponse>('/api/forgot-password', { email });
    console.log(response.data);
    return response.data;
  } catch (error: any) {
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }
    throw new Error('An error occurred. Please try again.');
  }
}

export async function resetPassword(
  token: string, 
  email: string, 
  password: string
): Promise<ResetPasswordResponse> {
  try {
    const response = await api.post<ResetPasswordResponse>('/api/reset-password', {
      token,
      email,
      password,
      password_confirmation: password
    });
    console.log("Password reset response:", response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error during password reset:', error.response?.data);
    
    if (error.response?.status === 422) {
      const validationErrors = error.response.data.errors;
      const errorMessages = Object.values(validationErrors).flat();
      throw new Error(errorMessages.join(', '));
    }
    
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }
    
    throw new Error('Failed to reset password. Please try again');
  }
}