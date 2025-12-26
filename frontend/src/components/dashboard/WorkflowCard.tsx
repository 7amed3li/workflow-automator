import React from 'react';
import { Card } from '@/components/ui/Card';
import { Workflow } from '@/types';
import { GitBranch, Trash2, Edit, Play, Calendar } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';

interface WorkflowCardProps {
    workflow: Workflow;
    onDelete: (id: string) => void;
}

export function WorkflowCard({ workflow, onDelete }: WorkflowCardProps) {
    return (
        <div className="h-full">
            <Card className="h-full flex flex-col bg-[#0F0F13] border border-white/5 hover:border-primary/20 transition-all duration-300 rounded-xl overflow-hidden shadow-lg group">

                {/* 1. Header Row: Icon (Left) --- Delete (Right) */}
                <div className="flex items-start justify-between p-5 pb-2">
                    {/* Icon */}
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center border border-white/5 group-hover:border-primary/20 transition-colors">
                        <GitBranch className="text-primary w-5 h-5" />
                    </div>

                    {/* Delete Button */}
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            onDelete(workflow.id);
                        }}
                        className="p-2 rounded-lg bg-white/5 hover:bg-red-500/10 text-gray-400 hover:text-red-500 transition-colors border border-transparent hover:border-red-500/20"
                        title="Projeyi Sil"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>

                {/* 2. Content Section */}
                <div className="px-5 flex-1 flex flex-col">
                    {/* Title */}
                    <h3 className="text-lg font-bold text-white mb-2 truncate group-hover:text-primary transition-colors">
                        {workflow.ad}
                    </h3>

                    {/* Metadata */}
                    <div className="flex items-center gap-3 text-xs text-gray-500 mb-4">
                        <div className="flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded border border-white/5">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]"></span>
                            <span className="font-medium text-gray-300">v{workflow.version}.0</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <Calendar size={12} />
                            <span>{new Date(workflow.updatedAt).toLocaleDateString('tr-TR', { month: 'short', day: 'numeric' })}</span>
                        </div>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-gray-400 line-clamp-2 mb-6 leading-relaxed border-l-2 border-white/5 pl-3">
                        {workflow.description || 'Bu proje için henüz bir açıklama eklenmemiş.'}
                    </p>
                </div>

                {/* 3. Footer Actions */}
                <div className="p-5 pt-0 mt-auto grid grid-cols-[1fr,auto] gap-3">
                    <Link href={`/editor/${workflow.id}`} className="w-full">
                        <Button className="w-full bg-white/5 hover:bg-white/10 text-white border border-white/10 hover:border-white/20 h-10 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2">
                            <Edit size={14} className="text-gray-400 group-hover:text-white transition-colors" />
                            <span>Düzenle</span>
                        </Button>
                    </Link>

                    <Link href={`/editor/${workflow.id}?mode=simulate`}>
                        <Button
                            variant="outline"
                            className="h-10 w-10 p-0 border-white/10 hover:border-primary/50 hover:bg-primary/10 hover:text-primary rounded-lg transition-colors"
                            title="Simülasyon"
                        >
                            <Play size={16} />
                        </Button>
                    </Link>
                </div>
            </Card>
        </div>
    );
}
