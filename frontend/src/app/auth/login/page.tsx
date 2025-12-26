'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Activity } from 'lucide-react';
import styles from '../auth.module.css';

export default function LoginPage() {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
        } catch (err: any) {
            setError(err.response?.data?.mesaj || 'Giriş başarısız. Lütfen bilgilerinizi kontrol edin.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card variant="glass" className="p-8">
            <div className={styles.header}>
                <div className={styles.logo}>
                    <Activity className="text-white" size={24} />
                </div>
                <h1 className={styles.title}>Tekrar Hoşgeldiniz</h1>
                <p className={styles.subtitle}>Hesabınıza giriş yapın ve akışlarınızı yönetin</p>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
                <Input
                    label="E-posta"
                    type="email"
                    placeholder="hameida@test.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <Input
                    label="Şifre"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                {error && <div className={styles.error}>{error}</div>}

                <Button type="submit" className="w-full" size="lg" isLoading={loading}>
                    Giriş Yap
                </Button>
            </form>

            <div className={styles.footer}>
                Hesabınız yok mu?{' '}
                <Link href="/auth/register" className={styles.link}>
                    Kayıt Ol
                </Link>
            </div>
        </Card>
    );
}
