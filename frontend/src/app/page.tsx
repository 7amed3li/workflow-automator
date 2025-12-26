'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ArrowRight, Activity, Share2, ShieldCheck, Zap, GitBranch, Sparkles } from 'lucide-react';
import styles from './page.module.css';

export default function LandingPage() {
  return (
    <div className={styles.page}>
      {/* Navbar */}
      <nav className={styles.nav}>
        <div className={styles.navContainer}>
          <div className={styles.logo}>
            <div className={styles.logoIcon}>
              <Activity size={18} />
            </div>
            <span>Workflow Automator</span>
          </div>
          <div className={styles.navLinks}>
            <Link href="/auth/login">
              <Button variant="ghost" className={styles.navButton}>Giriş Yap</Button>
            </Link>
            <Link href="/auth/register">
              <Button className={styles.navButton}>Kayıt Ol</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className={styles.hero}>
        <div className={styles.heroContainer}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className={styles.heroContent}
          >
            <div className={styles.badge}>
              <Sparkles size={14} />
              <span>Akıllı İş Akışı Platformu</span>
            </div>

            <h1 className={styles.heroTitle}>
              İş Akışlarınızı
              <span className={styles.gradient}> Otomatize Edin</span>
            </h1>

            <p className={styles.heroSubtitle}>
              Sonlu Durum Makineleri ve İş Akışlarını görsel olarak tasarlayın,
              otomatik doğrulama ile analiz edin ve gerçek zamanlı simüle edin.
            </p>

            <div className={styles.heroActions}>
              <Link href="/auth/register">
                <Button size="lg" className={styles.primaryButton}>
                  Ücretsiz Başla
                  <ArrowRight size={18} />
                </Button>
              </Link>
              <Link href="#features">
                <Button variant="outline" size="lg" className={styles.secondaryButton}>
                  Özellikleri Keşfet
                </Button>
              </Link>
            </div>

            <div className={styles.heroStats}>
              <div className={styles.stat}>
                <div className={styles.statValue}>12+</div>
                <div className={styles.statLabel}>Doğrulama Kuralı</div>
              </div>
              <div className={styles.statDivider} />
              <div className={styles.stat}>
                <div className={styles.statValue}>4</div>
                <div className={styles.statLabel}>Dışa Aktarma Formatı</div>
              </div>
              <div className={styles.statDivider} />
              <div className={styles.stat}>
                <div className={styles.statValue}>∞</div>
                <div className={styles.statLabel}>Simülasyon</div>
              </div>
            </div>
          </motion.div>

          {/* Visual Element */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className={styles.heroVisual}
          >
            <div className={styles.visualCard}>
              <div className={styles.visualHeader}>
                <div className={styles.visualDots}>
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <div className={styles.visualTitle}>Automata Designer</div>
              </div>
              <div className={styles.visualBody}>
                <div className={styles.flowNodes}>
                  {[1, 2, 3].map((i) => (
                    <motion.div
                      key={i}
                      className={styles.flowNode}
                      animate={{
                        y: [0, -8, 0],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        delay: i * 0.3,
                      }}
                    >
                      <GitBranch size={16} />
                    </motion.div>
                  ))}
                </div>
                <div className={styles.flowLines}>
                  <svg width="100%" height="80">
                    <motion.path
                      d="M 20 40 Q 80 20, 140 40"
                      stroke="url(#gradient)"
                      strokeWidth="2"
                      fill="none"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                    <defs>
                      <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#7B2FF7" />
                        <stop offset="100%" stopColor="#00C8FF" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Features Section */}
      <section id="features" className={styles.features}>
        <div className={styles.featuresContainer}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={styles.featuresHeader}>
            <h2 className={styles.featuresTitle}>Güçlü Özellikler</h2>
            <p className={styles.featuresSubtitle}>
              Akademik doğruluk ve profesyonel araçları bir arada sunan platform
            </p>
          </motion.div>

          <div className={styles.featuresGrid}>
            <Card variant="glass" className={styles.featureCard}>
              <div className={`${styles.featureIcon} ${styles.iconPrimary}`}>
                <Zap size={20} />
              </div>
              <h3 className={styles.featureTitle}>Görsel Tasarım</h3>
              <p className={styles.featureDescription}>
                Sürükle-bırak ile kolayca durum makineleri oluşturun
              </p>
            </Card>

            <Card variant="glass" className={styles.featureCard}>
              <div className={`${styles.featureIcon} ${styles.iconSecondary}`}>
                <ShieldCheck size={20} />
              </div>
              <h3 className={styles.featureTitle}>Otomatik Doğrulama</h3>
              <p className={styles.featureDescription}>
                12 farklı akademik kuralla otomatik kontrol
              </p>
            </Card>

            <Card variant="glass" className={styles.featureCard}>
              <div className={`${styles.featureIcon} ${styles.iconAccent}`}>
                <Share2 size={20} />
              </div>
              <h3 className={styles.featureTitle}>Çoklu Format</h3>
              <p className={styles.featureDescription}>
                PDF, PNG, JSON ve CSV formatlarında dışa aktarım
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <p>© 2025 Workflow Automator. Tüm hakları saklıdır.</p>
      </footer>
    </div>
  );
}
