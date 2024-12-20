
import api from './axiosConfig';
import Cookies from 'js-cookie';

class AuthService {
    // setLocalStorage(key: string , value: string) {
    //     if (typeof window !== 'undefined') {
    //         localStorage.setItem(key, value);
    //     }
    // }
    setCookie(key: string, value: string, options: { expires?: number, path?: string } = {}) {
        if (typeof window !== 'undefined') {
            Cookies.set(key, value, { ...options, secure: true, sameSite: 'Strict' });
        }
    }


    // getLocalStorage(key : string) {
    //     if (typeof window !== 'undefined') {
    //         return localStorage.getItem(key);
    //     }
    //     return null;
    // }
    getCookie(key: string) {
        if (typeof window !== 'undefined') {
            return Cookies.get(key);
        }
        return null;
    }

    // removeLocalStorage(key : string) {
    //     if (typeof window !== 'undefined') {
    //         localStorage.removeItem(key);
    //     }
    // }
    removeCookie(key: string) {
        if (typeof window !== 'undefined') {
            Cookies.remove(key);
        }
    }

    async login(email: string, password: string) {
        try {
            const response = await api.post('/api/login', {
                email,
                password
            });

            if (response.data.token) {
                // Save the token to localStorage
                const userJson = JSON.stringify(response.data.user); // Ensure it's a valid JSON string
                this.setCookie('token', response.data.token, { expires: 7 });
                this.setCookie('user', userJson, { expires: 7 }); // Store the user as a JSON string
            }

            return response.data;
        } catch (error: any) {
            throw error.response?.data || error.message || error;
        }
    }

    async logout() {
        try {
            await api.post('/api/logout');
            // Remove the cookies on logout
            this.removeCookie('token');
            this.removeCookie('user');
            return true;
        } catch (error: any) {
            throw error.response?.data || error.message || error;
        }
    }

    async getProfile() {
        try {
            const response = await api.get('/api/profile');
            return response.data;
        } catch (error: any) {
            throw error.response?.data || error.message || error;
        }
    }

    getUser() {
        const userStr = this.getCookie('user');
        // console.log('User cookie value:', userStr);  // Log the cookie value to check its content

        try {
            return userStr ? JSON.parse(userStr) : null;
        } catch (error) {
            console.error('Error parsing user cookie:', error);
            return null;
        }
    }
    

    isAuthenticated() {
        return !!this.getCookie('token');
    }
}

export default new AuthService();