'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { User, Lock, Shield, Key, Save } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';

export default function SettingsPage() {
    const { user, updateProfile } = useAuth();
    const [isLoading, setIsLoading] = useState(false);

    // Profile State
    const [name, setName] = useState(user?.adSoyad || '');

    React.useEffect(() => {
        if (user?.adSoyad) {
            setName(user.adSoyad);
        }
    }, [user]);

    // Password State
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await updateProfile({ adSoyad: name });
            toast.success('Profil bilgileri güncellendi.');
        } catch (error) {
            console.error('Profile update error:', error);
            toast.error('Profil güncellenirken bir hata oluştu.');
        } finally {
            setIsLoading(false);
        }
    };

    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            toast.error('Yeni şifreler eşleşmiyor!');
            return;
        }
        if (newPassword.length < 6) {
            toast.error('Şifre en az 6 karakter olmalıdır.');
            return;
        }

        setIsLoading(true);
        try {
            await updateProfile({ sifre: newPassword });
            toast.success('Şifreniz başarıyla güncellendi.');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error) {
            console.error('Password update error:', error);
            toast.error('Şifre değiştirilemedi.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-8 pb-10">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white mb-2">Hesap Ayarları</h1>
                <p className="text-gray-400">Profil bilgilerinizi ve şifrenizi buradan yönetebilirsiniz.</p>
            </div>

            <div className="space-y-6">

                {/* 1. Profile Information */}
                <Card className="p-6 bg-[#0F0F13] border-white/5">
                    <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                        <div className="p-2 rounded-lg bg-primary/10 text-primary">
                            <User size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-white">Profil Bilgileri</h2>
                            <p className="text-xs text-gray-500">Adınız ve e-posta adresiniz</p>
                        </div>
                    </div>

                    <form onSubmit={handleProfileUpdate} className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Input
                                    label="Ad Soyad"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="bg-black/20 border-white/10 focus:border-primary/50 text-white"
                                />
                            </div>
                            <div className="space-y-2">
                                <Input
                                    label="E-posta"
                                    defaultValue={user?.email}
                                    disabled
                                    className="bg-black/40 border-white/5 text-gray-500 cursor-not-allowed"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <Button type="submit" disabled={isLoading} className="bg-white/5 hover:bg-white/10 text-white border border-white/10">
                                <Save size={16} className="mr-2" />
                                Kaydet
                            </Button>
                        </div>
                    </form>
                </Card>

                {/* 2. Change Password */}
                <Card className="p-6 bg-[#0F0F13] border-white/5">
                    <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                        <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                            <Key size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-white">Şifre Değiştir</h2>
                            <p className="text-xs text-gray-500">Hesap güvenliğinizi sağlamak için güçlü bir şifre seçin</p>
                        </div>
                    </div>

                    <form onSubmit={handlePasswordChange} className="space-y-5">
                        <div className="space-y-2">
                            <Input
                                label="Mevcut Şifre"
                                type="password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                placeholder="••••••••"
                                className="bg-black/20 border-white/10 focus:border-indigo-500/50 text-white"
                                startIcon={<Lock size={16} />}
                            />
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Input
                                    label="Yeni Şifre"
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="bg-black/20 border-white/10 focus:border-indigo-500/50 text-white"
                                    startIcon={<Shield size={16} />}
                                />
                            </div>
                            <div className="space-y-2">
                                <Input
                                    label="Yeni Şifre (Tekrar)"
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="bg-black/20 border-white/10 focus:border-indigo-500/50 text-white"
                                    startIcon={<Shield size={16} />}
                                />
                            </div>
                        </div>

                        <div className="flex justify-end pt-2">
                            <Button
                                type="submit"
                                disabled={isLoading || !currentPassword || !newPassword}
                                className="bg-indigo-600 hover:bg-indigo-500 text-white px-6"
                            >
                                Şifreyi Güncelle
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>
        </div>
    );
}
