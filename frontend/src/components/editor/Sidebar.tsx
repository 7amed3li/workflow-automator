'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Circle, Square, Octagon } from 'lucide-react';
import styles from '@/app/editor/editor.module.css';

import AlphabetManager from './AlphabetManager';

interface SidebarProps {
    selectedNode: any;
    onUpdateNode: (id: string, data: any) => void;
    selectedEdge?: any;
    onUpdateEdge?: (id: string, label: string) => void;
    alphabet: string[];
    onAddSymbol: (symbol: string) => void;
    onDeleteSymbol: (symbol: string) => void;
}

export default function Sidebar({
    selectedNode,
    onUpdateNode,
    selectedEdge,
    onUpdateEdge,
    alphabet,
    onAddSymbol,
    onDeleteSymbol
}: SidebarProps) {
    const onDragStart = (event: React.DragEvent, nodeType: string) => {
        event.dataTransfer.setData('application/reactflow', nodeType);
        event.dataTransfer.effectAllowed = 'move';
    };

    return (
        <aside className={styles.sidebar}>
            <div className={styles.sidebarHeader}>
                <h2 className={styles.sidebarTitle}>Akış Düzenleyici</h2>
                <p className={styles.sidebarSubtitle}>Bileşenleri sürükleyip bırakın</p>
            </div>

            <div className={styles.sidebarContent}>
                <AlphabetManager
                    alphabet={alphabet}
                    onAddSymbol={onAddSymbol}
                    onDeleteSymbol={onDeleteSymbol}
                />

                <div>
                    <h3 className={styles.sectionTitle}>Durumlar</h3>
                    <div className={styles.nodeList}>
                        <div
                            className={styles.draggableNode}
                            draggable
                            onDragStart={(e) => onDragStart(e, 'start')}
                        >
                            <div className={styles.nodeIcon} style={{ background: 'rgba(0, 255, 148, 0.2)', color: '#00FF94' }}>
                                <Circle size={16} />
                            </div>
                            <span>Başlangıç Durumu</span>
                        </div>

                        <div
                            className={styles.draggableNode}
                            draggable
                            onDragStart={(e) => onDragStart(e, 'normal')}
                        >
                            <div className={styles.nodeIcon} style={{ background: 'rgba(123, 47, 247, 0.2)', color: '#7B2FF7' }}>
                                <Square size={16} />
                            </div>
                            <span>Normal Durum</span>
                        </div>

                        <div
                            className={styles.draggableNode}
                            draggable
                            onDragStart={(e) => onDragStart(e, 'end')}
                        >
                            <div className={styles.nodeIcon} style={{ background: 'rgba(255, 47, 47, 0.2)', color: '#FF2F2F' }}>
                                <Octagon size={16} />
                            </div>
                            <span>Bitiş Durumu</span>
                        </div>
                    </div>
                </div>

                {selectedEdge && onUpdateEdge && (
                    <div className="pt-6 border-t border-glass-border">
                        <h3 className={styles.sectionTitle}>Geçiş Özellikleri</h3>
                        <div className="space-y-4">
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-medium text-glass-text-secondary">
                                    Olay (Sembol)
                                </label>
                                <select
                                    className="w-full bg-glass-background border border-glass-border rounded-lg px-3 py-2 text-sm text-glass-text focus:outline-none focus:border-primary transition-colors"
                                    value={selectedEdge.label || ''}
                                    onChange={(e) => onUpdateEdge(selectedEdge.id, e.target.value)}
                                >
                                    <option value="">Seçiniz...</option>
                                    {alphabet.map((symbol) => (
                                        <option key={symbol} value={symbol}>
                                            {symbol}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>
                )}

                {selectedNode && (
                    <div className="pt-6 border-t border-glass-border">
                        <h3 className={styles.sectionTitle}>Özellikler</h3>
                        <div className="space-y-4">
                            <Input
                                label="Durum Adı"
                                value={selectedNode.data.label}
                                onChange={(e) => onUpdateNode(selectedNode.id, { label: e.target.value })}
                            />
                        </div>
                    </div>
                )}
            </div>
        </aside>
    );
}
