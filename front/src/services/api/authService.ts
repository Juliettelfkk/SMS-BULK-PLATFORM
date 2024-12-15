import api from './axiosConfig';

class AuthService {
    setLocalStorage(key: string , value: string) {
        if (typeof window !== 'undefined') {
            localStorage.setItem(key, value);
        }
    }

    getLocalStorage(key : string) {
        if (typeof window !== 'undefined') {
            return localStorage.getItem(key);
        }
        return null;
    }

    removeLocalStorage(key : string) {
        if (typeof window !== 'undefined') {
            localStorage.removeItem(key);
        }
    }

    async login(email: string , password: string) {
        try {
            const response = await api.post('/api/login', {
                email,
                password
            });
            
            if (response.data.token) {
                this.setLocalStorage('token', response.data.token);
                this.setLocalStorage('user', JSON.stringify(response.data.user));
            }
            
            return response.data;
        } catch (error : any) {
            throw error.response?.data || error;
        }
    }

    async logout() {
        try {
            await api.post('/api/logout');
            this.removeLocalStorage('token');
            this.removeLocalStorage('user');
            return true;
        } catch (error : any) {
            throw error.response?.data || error;
        }
    }

    async getProfile() {
        try {
            const response = await api.get('/api/profile');
            return response.data;
        } catch (error : any) {
            throw error.response?.data || error;
        }
    }

    getUser() {
        const userStr = this.getLocalStorage('user');
        return userStr ? JSON.parse(userStr) : null;
    }

    isAuthenticated() {
        return !!this.getLocalStorage('token');
    }
}

export default new AuthService();