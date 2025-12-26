'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Activity } from 'lucide-react';
import styles from '../auth.module.css';

export default function RegisterPage() {
    const { register } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await register(email, password, name);
        } catch (err: any) {
            setError(err.response?.data?.mesaj || 'Kayıt başarısız. Lütfen tekrar deneyin.');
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
                <h1 className={styles.title}>Hesap Oluştur</h1>
                <p className={styles.subtitle}>Workflow Automator dünyasına katılın</p>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
                <Input
                    label="Ad Soyad"
                    type="text"
                    placeholder="Adınız Soyadınız"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />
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
                    Kayıt Ol
                </Button>
            </form>

            <div className={styles.footer}>
                Zaten hesabınız var mı?{' '}
                <Link href="/auth/login" className={styles.link}>
                    Giriş Yap
                </Link>
            </div>
        </Card>
    );
}
