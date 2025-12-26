'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Activity, LayoutGrid, Settings, LogOut, User, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import styles from './dashboard.module.css';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { user, logout, loading } = useAuth();
    const pathname = usePathname();
    const router = useRouter();

    React.useEffect(() => {
        if (!loading && !user) {
            router.push('/auth/login');
        }
    }, [user, loading, router]);

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#09090b]">
                <div className={styles.spinner} />
            </div>
        );
    }

    if (!user) return null;

    const navItems = [
        { icon: LayoutGrid, label: 'Projelerim', href: '/dashboard' },
        { icon: Settings, label: 'Ayarlar', href: '/dashboard/settings' },
    ];

    return (
        <div className={styles.layout}>
            <aside className={styles.sidebar}>
                <div className={styles.logo}>
                    <div className={styles.logoIcon}>
                        <Activity size={20} className="text-white" />
                    </div>
                    <span>Workflow Automator</span>
                </div>

                <nav className={styles.nav}>
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`${styles.navItem} ${isActive ? styles.navItemActive : ''}`}
                            >
                                <item.icon size={20} />
                                <span>{item.label}</span>
                                {isActive && (
                                    <motion.div
                                        layoutId="activeNav"
                                        className="absolute left-0 w-1 h-8 bg-primary rounded-r-full"
                                    />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                <div className={styles.userProfile}>
                    <Link href="/dashboard/settings" className="flex items-center gap-3 flex-1 min-w-0 hover:opacity-80 transition-opacity">
                        <div className={styles.avatar}>
                            <User size={20} />
                        </div>
                        <div className={styles.userInfo}>
                            <div className={styles.userName}>{user?.adSoyad || 'Kullanıcı'}</div>
                            <div className={styles.userEmail}>{user?.email}</div>
                        </div>
                    </Link>
                    <button
                        onClick={logout}
                        className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-error transition-colors"
                        title="Çıkış Yap"
                    >
                        <LogOut size={18} />
                    </button>
                </div>
            </aside>

            <main className={styles.main}>
                <header className={styles.header}>
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                        <span>Dashboard</span>
                        {pathname !== '/dashboard' && (
                            <>
                                <ChevronRight size={14} />
                                <span className="text-white capitalize">
                                    {pathname.split('/').pop()}
                                </span>
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-4">
                        {/* Header Actions could go here */}
                    </div>
                </header>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className={styles.content}
                >
                    {children}
                </motion.div>
            </main>
        </div>
    );
}
