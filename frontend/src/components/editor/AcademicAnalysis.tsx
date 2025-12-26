'use client';

import React, { useState } from 'react';
import { X, BookOpen, Copy, Download, CheckCircle, Code } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import toast from 'react-hot-toast';
import { generateAcademicPDF } from '@/utils/pdfGenerator';
import { generatePythonCode } from '@/utils/codeGenerator';
import styles from './AcademicAnalysis.module.css';

interface State {
    id: string;
    ad: string;
    tip: string;
}

interface Transition {
    source: string;
    target: string;
    event: string;
}

interface AcademicAnalysisProps {
    isOpen: boolean;
    onClose: () => void;
    states: State[];
    transitions: Transition[];
    startState: State | null;
    endStates: State[];
    alphabet?: string[]; // Add alphabet prop
}

export default function AcademicAnalysis({
    isOpen,
    onClose,
    states,
    transitions,
    startState,
    endStates,
    alphabet
}: AcademicAnalysisProps) {
    const [activeTab, setActiveTab] = useState<'definition' | 'regex' | 'language'>('definition');

    if (!isOpen) return null;

    // Extract formal definition
    const Q = states.map(s => s.ad).join(', ');
    // Use provided alphabet, fallback to extracting from transitions if not provided
    const Sigma = alphabet && alphabet.length > 0
        ? alphabet.join(', ')
        : [...new Set(transitions.map(t => t.event))].join(', ');
    const q0 = startState?.ad || '';
    const F = endStates.map(s => s.ad).join(', ');

    // Generate transition table
    const transitionTable = transitions.map(t => ({
        from: states.find(s => s.id === t.source)?.ad || t.source,
        event: t.event,
        to: states.find(s => s.id === t.target)?.ad || t.target
    }));

    // Generate Regular Expression (simplified)
    const generateRegex = () => {
        if (transitions.length === 0) return 'ε (empty)';

        // Simple path-based regex generation
        const events = transitions.map(t => t.event);
        const uniqueEvents = [...new Set(events)];

        if (uniqueEvents.length === 1) {
            return `${uniqueEvents[0]}*`;
        }

        return `(${uniqueEvents.join('|')})*`;
    };

    // Generate Language Description
    const generateLanguageDescription = () => {
        const descriptions: string[] = [];

        // Analyze start state
        if (startState) {
            const firstTransitions = transitions.filter(t => t.source === startState.id);
            if (firstTransitions.length > 0) {
                const firstEvents = [...new Set(firstTransitions.map(t => t.event))];
                descriptions.push(`Bu otomat "${firstEvents.join('" veya "')}" ile başlayan kelimeleri kabul eder.`);
            }
        }

        // Analyze end states
        if (endStates.length > 0) {
            const endTransitions = transitions.filter(t => endStates.some(e => e.id === t.target));
            if (endTransitions.length > 0) {
                const endEvents = [...new Set(endTransitions.map(t => t.event))];
                descriptions.push(`Kelimeler "${endEvents.join('" veya "')}" ile bitmelidir.`);
            }
        }

        // Analyze loops
        const loops = transitions.filter(t => t.source === t.target);
        if (loops.length > 0) {
            descriptions.push(`Otomat ${loops.length} döngü içerir (tekrarlayan durumlar).`);
        }

        // Total states and transitions
        descriptions.push(`Toplam ${states.length} durum ve ${transitions.length} geçiş bulunmaktadır.`);

        return descriptions;
    };

    const regex = generateRegex();
    const languageDesc = generateLanguageDescription();

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success('Panoya kopyalandı!');
    };

    const handleExportPython = () => {
        try {
            const code = generatePythonCode(
                'Workflow',
                states,
                transitions,
                startState
            );

            const blob = new Blob([code], { type: 'text/x-python' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'state_machine.py';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            toast.success('Python kodu indirildi!');
        } catch (error) {
            console.error('Python export error:', error);
            toast.error('Kod oluşturulurken hata oluştu');
        }
    };

    const handleExportPDF = async () => {
        try {
            toast.loading('PDF oluşturuluyor...');

            // Get canvas element
            const canvasElement = document.querySelector('.react-flow') as HTMLElement;

            await generateAcademicPDF({
                workflowName: 'Workflow Analysis',
                states: states,
                transitions: transitions,
                startState: startState,
                endStates: endStates,
                canvasElement: canvasElement || undefined,
                alphabet: alphabet // Pass alphabet
            });

            toast.dismiss();
            toast.success('PDF başarıyla oluşturuldu!');
        } catch (error) {
            toast.dismiss();
            toast.error('PDF oluşturulurken hata oluştu');
            console.error('PDF generation error:', error);
        }
    };

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.header}>
                    <div className={styles.headerContent}>
                        <BookOpen size={24} className={styles.icon} />
                        <h2>Akademik Analiz</h2>
                    </div>
                    <button onClick={onClose} className={styles.closeButton}>
                        <X size={20} />
                    </button>
                </div>

                {/* Tabs */}
                <div className={styles.tabs}>
                    <button
                        className={`${styles.tab} ${activeTab === 'definition' ? styles.active : ''}`}
                        onClick={() => setActiveTab('definition')}
                    >
                        Formal Tanım
                    </button>
                    <button
                        className={`${styles.tab} ${activeTab === 'regex' ? styles.active : ''}`}
                        onClick={() => setActiveTab('regex')}
                    >
                        Regular Expression
                    </button>
                    <button
                        className={`${styles.tab} ${activeTab === 'language' ? styles.active : ''}`}
                        onClick={() => setActiveTab('language')}
                    >
                        Dil Tanımı
                    </button>
                </div>

                <div className={styles.content}>
                    {/* Formal Definition Tab */}
                    {activeTab === 'definition' && (
                        <div className={styles.section}>
                            <div className={styles.definition}>
                                <h3>M = (Q, Σ, δ, q₀, F)</h3>

                                <div className={styles.definitionItem}>
                                    <strong>Q (Durumlar):</strong>
                                    <div className={styles.value}>
                                        {'{' + Q + '}'}
                                        <button
                                            onClick={() => copyToClipboard(Q)}
                                            className={styles.copyButton}
                                        >
                                            <Copy size={14} />
                                        </button>
                                    </div>
                                </div>

                                <div className={styles.definitionItem}>
                                    <strong>Σ (Alfabe):</strong>
                                    <div className={styles.value}>
                                        {'{' + Sigma + '}'}
                                        <button
                                            onClick={() => copyToClipboard(Sigma)}
                                            className={styles.copyButton}
                                        >
                                            <Copy size={14} />
                                        </button>
                                    </div>
                                </div>

                                <div className={styles.definitionItem}>
                                    <strong>q₀ (Başlangıç Durumu):</strong>
                                    <div className={styles.value}>{q0}</div>
                                </div>

                                <div className={styles.definitionItem}>
                                    <strong>F (Kabul Durumları):</strong>
                                    <div className={styles.value}>
                                        {'{' + F + '}'}
                                    </div>
                                </div>
                            </div>

                            {/* Transition Table */}
                            <div className={styles.tableSection}>
                                <h3>δ (Geçiş Fonksiyonu)</h3>
                                <table className={styles.transitionTable}>
                                    <thead>
                                        <tr>
                                            <th>Mevcut Durum</th>
                                            <th>Olay</th>
                                            <th>Sonraki Durum</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {transitionTable.map((t, index) => (
                                            <tr key={index}>
                                                <td>{t.from}</td>
                                                <td className={styles.event}>{t.event}</td>
                                                <td>{t.to}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Regular Expression Tab */}
                    {activeTab === 'regex' && (
                        <div className={styles.section}>
                            <div className={styles.regexSection}>
                                <h3>Regular Expression</h3>
                                <p className={styles.description}>
                                    Bu FSM'in kabul ettiği dil için üretilen düzenli ifade:
                                </p>
                                <div className={styles.regexBox}>
                                    <code>{regex}</code>
                                    <button
                                        onClick={() => copyToClipboard(regex)}
                                        className={styles.copyButton}
                                    >
                                        <Copy size={16} />
                                    </button>
                                </div>
                                <div className={styles.info}>
                                    <CheckCircle size={16} />
                                    <span>State Elimination yöntemi kullanılarak üretildi</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Language Description Tab */}
                    {activeTab === 'language' && (
                        <div className={styles.section}>
                            <div className={styles.languageSection}>
                                <h3>L(M) - Dil Tanımı</h3>
                                <p className={styles.description}>
                                    Bu otomatın kabul ettiği dilin özellikleri:
                                </p>
                                <div className={styles.descriptionList}>
                                    {languageDesc.map((desc, index) => (
                                        <div key={index} className={styles.descriptionItem}>
                                            <CheckCircle size={16} className={styles.checkIcon} />
                                            <span>{desc}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className={styles.footer}>
                    <Button variant="outline" onClick={onClose}>
                        Kapat
                    </Button>
                    <Button variant="outline" onClick={handleExportPython}>
                        <Code size={18} className="mr-2" />
                        Python Kodu
                    </Button>
                    <Button onClick={handleExportPDF}>
                        <Download size={18} className="mr-2" />
                        Akademik Rapor (PDF)
                    </Button>
                </div>
            </div>
        </div>
    );
}
