import React, { useState, useEffect } from 'react';
import { X, RefreshCw, PlayCircle, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';
import { Node, Edge } from 'reactflow';
import { Button } from '@/components/ui/Button';
import styles from './InteractiveMode.module.css';

interface InteractiveModeProps {
    isOpen: boolean;
    onClose: () => void;
    nodes: Node[];
    edges: Edge[];
}

export default function InteractiveMode({ isOpen, onClose, nodes, edges }: InteractiveModeProps) {
    const [currentStateId, setCurrentStateId] = useState<string | null>(null);
    const [history, setHistory] = useState<{ state: string; event: string }[]>([]);
    const [isFinished, setIsFinished] = useState(false);

    // Initialize start state
    useEffect(() => {
        if (isOpen) {
            resetSimulation();
        }
    }, [isOpen]);

    const resetSimulation = () => {
        const startNode = nodes.find(n => n.type === 'start' || n.data.type === 'start');
        if (startNode) {
            setCurrentStateId(startNode.id);
            setHistory([]);
            setIsFinished(false);
        }
    };

    if (!isOpen) return null;

    const currentState = nodes.find(n => n.id === currentStateId);
    const isEndState = currentState?.type === 'end' || currentState?.data.type === 'end';

    // Find available transitions from current state
    const availableTransitions = edges.filter(e => e.source === currentStateId);

    const handleTransition = (edge: Edge) => {
        setHistory(prev => [...prev, {
            state: currentState?.data.label || 'Unknown',
            event: edge.label as string || 'Next'
        }]);
        setCurrentStateId(edge.target);

        // Check if new state is end state
        const targetNode = nodes.find(n => n.id === edge.target);
        if (targetNode?.type === 'end' || targetNode?.data.type === 'end') {
            setIsFinished(true);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.modal}>

                {/* Header */}
                <div className={styles.header}>
                    <div className={styles.title}>
                        <PlayCircle size={24} className="text-primary-400" />
                        <span>Canlı Test Modu</span>
                    </div>
                    <button onClick={onClose} className={styles.closeButton}>
                        <X size={24} />
                    </button>
                </div>

                {/* Body */}
                <div className={styles.body}>

                    {/* Current State Display */}
                    <div className={styles.stateDisplay}>
                        <span className={styles.stateLabel}>Şu Anki Durum</span>
                        <div className={`${styles.stateValue} ${isEndState ? styles.stateEnd : styles.stateNormal}`}>
                            {currentState?.data.label || 'Seçilmedi'}
                        </div>
                    </div>

                    {/* Actions / Controls */}
                    <div className={styles.controls}>
                        <div className={styles.controlsLabel}>
                            {isEndState ? 'Simülasyon Tamamlandı' : 'Mevcut İşlemler'}
                        </div>

                        <div className={styles.buttonGrid}>
                            {isEndState ? (
                                <div className="flex flex-col items-center gap-2 text-green-400">
                                    <CheckCircle size={48} />
                                    <span className="font-medium">İşlem Başarılı!</span>
                                </div>
                            ) : availableTransitions.length > 0 ? (
                                availableTransitions.map(edge => (
                                    <button
                                        key={edge.id}
                                        onClick={() => handleTransition(edge)}
                                        className={styles.actionButton}
                                    >
                                        <span>{edge.label || 'Next'}</span>
                                        <ArrowRight size={16} />
                                    </button>
                                ))
                            ) : (
                                <div className="flex flex-col items-center gap-2 text-red-400">
                                    <AlertCircle size={32} />
                                    <span>Çıkmaz Sokak (Dead End)</span>
                                </div>
                            )}
                        </div>
                    </div>

                </div>

                {/* Footer / History */}
                <div className={styles.footer}>
                    <div className={styles.historyHeader}>
                        <span className={styles.historyTitle}>İşlem Geçmişi</span>
                        <Button variant="ghost" size="sm" onClick={resetSimulation}>
                            <RefreshCw size={14} className="mr-2" />
                            Sıfırla
                        </Button>
                    </div>
                    <div className={styles.historyList}>
                        {history.map((step, idx) => (
                            <div key={idx} className={styles.historyItem}>
                                <span className={styles.stepNumber}>
                                    {idx + 1}
                                </span>
                                <span className="text-white">{step.state}</span>
                                <ArrowRight size={12} />
                                <span className="text-primary-300">{step.event}</span>
                            </div>
                        ))}
                        {history.length === 0 && (
                            <div className="text-xs text-glass-text-dim italic text-center py-2">
                                Henüz işlem yapılmadı...
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}
