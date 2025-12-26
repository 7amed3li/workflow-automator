'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '@/lib/api';
import { User } from '@/types';
import { useRouter } from 'next/navigation';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, name: string) => Promise<void>;
    logout: () => void;
    updateProfile: (data: { adSoyad?: string; sifre?: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const token = localStorage.getItem('token');
            if (token) {
                const response = await api.get('/kimlik-dogrulama/profil');
                setUser(response.data.veri);
            }
        } catch (error: any) {
            if (error.response?.status !== 401) {
                console.error('Auth check failed', error);
            }
            localStorage.removeItem('token');
        } finally {
            setLoading(false);
        }
    };

    const login = async (email: string, password: string) => {
        const response = await api.post('/kimlik-dogrulama/giris', { email, sifre: password });
        const { token, user } = response.data.veri;
        localStorage.setItem('token', token);
        setUser(user);
        window.location.href = '/dashboard';
    };

    const register = async (email: string, password: string, name: string) => {
        const response = await api.post('/kimlik-dogrulama/kayit', { email, sifre: password, adSoyad: name });
        const { token, user } = response.data.veri;
        localStorage.setItem('token', token);
        setUser(user);
        window.location.href = '/dashboard';
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
        router.push('/auth/login');
    };

    const updateProfile = async (data: { adSoyad?: string; sifre?: string }) => {
        const response = await api.put('/kimlik-dogrulama/profil', data);
        // Update local user state with the returned updated user data
        setUser(prev => prev ? { ...prev, ...response.data.veri } : response.data.veri);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
