'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { ReactFlowProvider, useNodesState, useEdgesState, addEdge, Connection, Edge, Node } from 'reactflow';
import EditorCanvas from '@/components/editor/EditorCanvas';
import Sidebar from '@/components/editor/Sidebar';
import Toolbar from '@/components/editor/Toolbar';
import ValidationPanel from '@/components/editor/ValidationPanel';
import SimulationTimeline from '@/components/editor/SimulationTimeline';
import AcademicAnalysis from '@/components/editor/AcademicAnalysis';
import InteractiveMode from '@/components/editor/InteractiveMode';
import styles from '@/app/editor/editor.module.css';
import { useParams } from 'next/navigation';
import { ValidationResult } from '@/types';
import api from '@/lib/api';
import toast from 'react-hot-toast';

let id = 0;
const getId = () => `dndnode_${id++}`;

function EditorContent() {
    const reactFlowWrapper = useRef<HTMLDivElement>(null);
    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);
    const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);

    // Selection State
    const [selectedNode, setSelectedNode] = useState<Node | null>(null);
    const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);

    // Feature States
    const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
    const [timelineOpen, setTimelineOpen] = useState(false);
    const [simulationData, setSimulationData] = useState<any>(null);
    const [academicOpen, setAcademicOpen] = useState(false);
    const [interactiveOpen, setInteractiveOpen] = useState(false);
    const [alphabet, setAlphabet] = useState<string[]>([]);
    const [currentWorkflowId, setCurrentWorkflowId] = useState<string | null>(null);
    const [editMode, setEditMode] = useState(false);

    const params = useParams();

    // Load alphabet when workflow ID is available
    useEffect(() => {
        const workflowId = params?.id as string;
        if (workflowId && workflowId !== 'new') {
            setCurrentWorkflowId(workflowId);

            // Fetch alphabet from backend
            const fetchAlphabet = async () => {
                try {
                    const response = await api.get(`/alfabe/${workflowId}`);
                    const alphabetData = response.data.veri || [];
                    setAlphabet(alphabetData);
                } catch (error) {
                    console.error('Failed to fetch alphabet:', error);
                }
            };

            fetchAlphabet();
        }
    }, [params]);

    // Load workflow data (nodes and edges)
    useEffect(() => {
        if (currentWorkflowId) {
            const fetchWorkflow = async () => {
                try {
                    const response = await api.get(`/is-akislari/${currentWorkflowId}`);
                    const workflow = response.data.veri;

                    if (workflow) {
                        // Load nodes
                        if (workflow.durumlar && workflow.durumlar.length > 0) {
                            const loadedNodes = workflow.durumlar.map((d: any) => {
                                // Map backend types (Turkish) to frontend types (English)
                                let frontendType = 'normal';
                                if (d.tip === 'baslangic' || d.tip === 'start') frontendType = 'start';
                                else if (d.tip === 'bitis' || d.tip === 'end') frontendType = 'end';

                                return {
                                    id: d.id, // Use backend ID
                                    type: frontendType, // Use mapped frontend type
                                    position: { x: d.pozisyonX || 0, y: d.pozisyonY || 0 },
                                    data: {
                                        label: d.ad,
                                        backendId: d.id,
                                        type: frontendType,
                                        editMode: false,
                                        onDelete: handleDeleteNode
                                    }
                                };
                            });
                            setNodes(loadedNodes);
                        }

                        // Load edges
                        if (workflow.gecisler && workflow.gecisler.length > 0) {
                            const loadedEdges = workflow.gecisler.map((g: any) => ({
                                id: g.id,
                                source: g.kaynakDurumId,
                                target: g.hedefDurumId,
                                label: g.olay,
                                type: 'smoothstep',
                                animated: true,
                                data: {
                                    backendId: g.id,
                                    label: g.olay
                                }
                            }));
                            setEdges(loadedEdges);
                        }
                    }
                } catch (error) {
                    console.error('Failed to load workflow:', error);
                    toast.error('İş akışı yüklenemedi');
                }
            };
            fetchWorkflow();
        }
    }, [currentWorkflowId, setNodes, setEdges]);

    // --- Event Handlers ---

    const handleToggleEditMode = () => setEditMode(!editMode);

    const handleDeleteNode = async (nodeId: string) => {
        if (confirm('Bu durumu silmek istediğinize emin misiniz? Bağlı tüm geçişler de silinecektir.')) {
            // 1. Get backendId immediately from local state or ReactFlow instance
            let backendId = nodes.find(n => n.id === nodeId)?.data?.backendId;

            // Fallback to ReactFlow instance if local state is stale
            if (!backendId && reactFlowInstance) {
                const rfNode = reactFlowInstance.getNode(nodeId);
                backendId = rfNode?.data?.backendId;
            }

            // 2. Optimistic UI Update
            setNodes((nds) => nds.filter((node) => node.id !== nodeId));
            setEdges((eds) => eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId));
            if (selectedNode?.id === nodeId) setSelectedNode(null);

            // 3. Backend Delete
            if (currentWorkflowId && backendId) {
                try {
                    await api.delete(`/durumlar/${backendId}`);
                    toast.success('Durum veritabanından silindi');
                } catch (error) {
                    console.error('Backend delete error:', error);
                    toast.error('Durum silinirken bir hata oluştu');
                }
            } else if (currentWorkflowId) {
                console.warn(`Backend ID not found for deletion of node ${nodeId}`);
            }
        }
    };

    const handleDeleteEdge = async (edgeId: string) => {
        // Find backendId before state update
        // Try local state first
        let backendId = edges.find(e => e.id === edgeId)?.data?.backendId;

        // Try ReactFlow instance if not found
        if (!backendId && reactFlowInstance) {
            const rfEdge = reactFlowInstance.getEdge(edgeId);
            backendId = rfEdge?.data?.backendId;
        }

        if (confirm('Bu geçişi silmek istediğinize emin misiniz?')) {
            // Remove from frontend immediately
            setEdges((eds) => eds.filter((edge) => edge.id !== edgeId));
            if (selectedEdge?.id === edgeId) setSelectedEdge(null);

            // Also delete from backend if currentWorkflowId exists
            if (currentWorkflowId && backendId) {
                try {
                    await api.delete(`/gecisler/${backendId}`);
                    toast.success('Geçiş veritabanından silindi');
                } catch (error) {
                    console.error('Backend delete error:', error);
                    toast.error('Geçiş silinirken bir hata oluştu');
                }
            } else if (currentWorkflowId) {
                console.warn(`Backend ID not found for deletion of edge ${edgeId}`);
            }
        }
    };

    // Update nodes when editMode changes to show/hide delete buttons
    useEffect(() => {
        setNodes((nds) =>
            nds.map((node) => ({
                ...node,
                data: {
                    ...node.data,
                    editMode,
                    onDelete: handleDeleteNode
                },
            }))
        );
    }, [editMode, setNodes]);

    const handleAddSymbol = async (symbol: string) => {
        setAlphabet(prev => [...prev, symbol]);

        if (currentWorkflowId) {
            try {
                await api.post(`/alfabe/${currentWorkflowId}/add`, { symbol });
            } catch (error) {
                console.error('Failed to add symbol to backend:', error);
                toast.error('Sembol sunucuya kaydedilemedi');
            }
        }
    };

    const handleDeleteSymbol = async (symbol: string) => {
        setAlphabet(prev => prev.filter(s => s !== symbol));

        // Remove transitions using this symbol
        setEdges(eds => eds.filter(e => e.label !== symbol));

        if (currentWorkflowId) {
            try {
                await api.delete(`/alfabe/${currentWorkflowId}/delete/${symbol}`);
            } catch (error) {
                console.error('Failed to delete symbol from backend:', error);
                toast.error('Sembol sunucudan silinemedi');
            }
        }
    };

    const onConnect = useCallback((params: Connection) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

    const onDragOver = useCallback((event: React.DragEvent) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    }, []);

    const onDrop = useCallback(
        (event: React.DragEvent) => {
            event.preventDefault();

            const type = event.dataTransfer.getData('application/reactflow');

            if (typeof type === 'undefined' || !type) {
                return;
            }

            const position = reactFlowInstance.screenToFlowPosition({
                x: event.clientX,
                y: event.clientY,
            });
            const newNode: Node = {
                id: getId(),
                type,
                position,
                data: {
                    label: `${type} node`,
                    editMode,
                    onDelete: handleDeleteNode
                },
            };

            setNodes((nds) => nds.concat(newNode));
        },
        [reactFlowInstance, editMode, setNodes]
    );

    const onNodeClick = (event: React.MouseEvent, node: Node) => {
        setSelectedNode(node);
        setSelectedEdge(null);
    };

    const onEdgeClick = (event: React.MouseEvent, edge: Edge) => {
        setSelectedEdge(edge);
        setSelectedNode(null);
    };

    const handleUpdateNode = (id: string, data: any) => {
        setNodes((nds) =>
            nds.map((node) => {
                if (node.id === id) {
                    node.data = { ...node.data, ...data };
                }
                return node;
            })
        );
    };

    const handleUpdateEdge = (id: string, label: string) => {
        setEdges((eds) =>
            eds.map((edge) => {
                if (edge.id === id) {
                    return { ...edge, label };
                }
                return edge;
            })
        );
        if (selectedEdge && selectedEdge.id === id) {
            setSelectedEdge(prev => prev ? { ...prev, label } : null);
        }
    };

    // --- API Interactions ---

    const handleValidate = async () => {
        if (nodes.length === 0) {
            setValidationResult({
                isValid: false,
                errors: ['Lütfen önce durumlar ekleyin!'],
                warnings: []
            });
            return;
        }

        if (!currentWorkflowId) {
            toast.error('Lütfen önce workflow kaydedin!');
            return;
        }

        try {
            const response = await api.post(`/dogrulama/${currentWorkflowId}/dogrula`);
            const backendResult = response.data.veri;

            // Map backend types to frontend types
            const errors = backendResult.hatalar
                .filter((h: any) => h.seviye === 'HATA')
                .map((h: any) => h.mesaj);

            const warnings = backendResult.hatalar
                .filter((h: any) => h.seviye === 'UYARI')
                .map((h: any) => h.mesaj);

            const rules = Object.entries(backendResult.kuralSonuclari || {}).map(([key, val]: [string, any]) => ({
                rule: key,
                passed: val.gecti,
                message: val.gecti ? 'Geçti' : `${val.hataSayisi} hata, ${val.uyariSayisi} uyarı`
            }));

            setValidationResult({
                isValid: backendResult.gecerli,
                errors,
                warnings,
                rules
            });
        } catch (error: any) {
            console.error('Validation error:', error);
            setValidationResult({
                isValid: false,
                errors: [error.response?.data?.mesaj || 'Doğrulama hatası oluştu'],
                warnings: [],
                rules: []
            });
        }
    };

    const handleSave = async () => {
        if (!currentWorkflowId) {
            toast.error('Workflow ID bulunamadı!');
            return;
        }

        const saveToast = toast.loading('Kaydediliyor...');

        try {
            // 1. Save Nodes
            const nodePromises = nodes.map(async (node) => {
                // Map frontend types to backend types
                let backendType = 'ara';
                // Check both node.type and node.data.type
                const typeToCheck = node.type || node.data?.type;

                if (typeToCheck === 'start' || typeToCheck === 'baslangic') backendType = 'baslangic';
                else if (typeToCheck === 'end' || typeToCheck === 'bitis') backendType = 'bitis';
                else backendType = 'ara'; // normal -> ara

                const payload = {
                    ad: node.data.label || 'İsimsiz Durum',
                    tip: backendType,
                    pozisyonX: node.position.x,
                    pozisyonY: node.position.y,
                    isAkisiId: currentWorkflowId,
                    aciklama: ''
                };

                if (node.data.backendId) {
                    // Update existing
                    await api.put(`/durumlar/${node.data.backendId}`, payload);
                    return { ...node };
                } else {
                    // Create new
                    const response = await api.post('/durumlar', payload);
                    // Update local node with new backendId
                    return {
                        ...node,
                        data: { ...node.data, backendId: response.data.veri.id }
                    };
                }
            });

            const savedNodes = await Promise.all(nodePromises);
            setNodes(savedNodes);

            // 2. Save Edges
            // We need to wait for nodes to be saved to ensure we have backendIds for source/target
            // But here we updated local state, so we should use the updated nodes to find backendIds

            // Create a map of local ID -> backend ID
            const nodeIdMap = new Map();
            savedNodes.forEach(n => {
                nodeIdMap.set(n.id, n.data.backendId);
            });

            const edgePromises = edges.map(async (edge) => {
                const sourceBackendId = nodeIdMap.get(edge.source);
                const targetBackendId = nodeIdMap.get(edge.target);

                if (!sourceBackendId || !targetBackendId) {
                    console.warn(`Skipping edge ${edge.id} due to missing backend IDs`);
                    return edge;
                }

                const payload = {
                    ad: edge.label || 'Geçiş',
                    olay: edge.label || 'next',
                    kaynakDurumId: sourceBackendId,
                    hedefDurumId: targetBackendId,
                    isAkisiId: currentWorkflowId,
                    oncelik: 0
                };

                if (edge.data?.backendId) {
                    // Update existing
                    await api.put(`/gecisler/${edge.data.backendId}`, payload);
                    return edge;
                } else {
                    // Create new
                    const response = await api.post('/gecisler', payload);
                    return {
                        ...edge,
                        data: { ...edge.data, backendId: response.data.veri.id }
                    };
                }
            });

            const savedEdges = await Promise.all(edgePromises);
            setEdges(savedEdges);

            toast.success('Başarıyla kaydedildi!', { id: saveToast });
        } catch (error: any) {
            console.error('Save error:', error);
            toast.error('Kaydetme hatası: ' + (error.response?.data?.mesaj || error.message), { id: saveToast });
        }
    };

    const handleSimulate = async () => {
        if (nodes.length === 0) {
            toast.error('Lütfen önce durumlar ekleyin!');
            return;
        }

        if (!currentWorkflowId) {
            toast.error('Lütfen önce Dashboard\'dan workflow oluşturun!');
            return;
        }

        // Auto-save before simulation
        await handleSave();

        // --- Smart Path Finding (BFS) ---
        // Instead of sending random edges, we find a valid path from Start to End
        const startNode = nodes.find(n => n.type === 'start' || n.data.type === 'start');
        const endNodes = nodes.filter(n => n.type === 'end' || n.data.type === 'end');

        let eventsToSimulate: string[] = [];

        if (startNode && endNodes.length > 0) {
            // BFS Queue: { nodeId, pathOfEvents }
            const queue: { nodeId: string; events: string[] }[] = [
                { nodeId: startNode.id, events: [] }
            ];
            const visited = new Set<string>();
            visited.add(startNode.id);

            let pathFound = false;

            while (queue.length > 0) {
                const { nodeId, events } = queue.shift()!;

                // Check if we reached an end node
                if (endNodes.some(end => end.id === nodeId)) {
                    eventsToSimulate = events;
                    pathFound = true;
                    break;
                }

                // Find outgoing edges
                const outgoingEdges = edges.filter(e => e.source === nodeId);

                for (const edge of outgoingEdges) {
                    if (!visited.has(edge.target)) {
                        visited.add(edge.target);
                        queue.push({
                            nodeId: edge.target,
                            events: [...events, String(edge.label || 'next')]
                        });
                    }
                }
            }

            if (!pathFound) {
                console.warn('No path found from Start to End, falling back to all edges');
                eventsToSimulate = edges.map(e => String(e.label || 'next'));
            }
        } else {
            // Fallback if no start/end nodes defined
            eventsToSimulate = edges.map(e => String(e.label || 'next'));
        }

        try {
            const response = await api.post(`/simulasyon/${currentWorkflowId}/calistir`, {
                olaylar: eventsToSimulate.length > 0 ? eventsToSimulate : ['start'],
                baglam: {}
            });

            const simulationResult = response.data.veri;

            setSimulationData(simulationResult);
            setTimelineOpen(true);

            if (simulationResult.basarili) {
                toast.success('Simülasyon başarıyla tamamlandı!');
            } else {
                toast.error('Simülasyon tamamlandı ancak bitiş durumuna ulaşılamadı!');
            }

            console.log('Simulation result:', simulationResult);
        } catch (error: any) {
            console.error('Simulation error:', error);
            toast.error('Simülasyon hatası: ' + (error.response?.data?.mesaj || 'Bilinmeyen hata'));
        }
    };

    const highlightSimulationPath = (pathIds: string[]) => {
        setNodes(nodes =>
            nodes.map(n => ({
                ...n,
                data: {
                    ...n.data,
                    highlight: pathIds.includes(n.id)
                }
            }))
        );

        setTimeout(() => {
            setNodes(nodes =>
                nodes.map(n => ({
                    ...n,
                    data: {
                        ...n.data,
                        highlight: false
                    }
                }))
            );
        }, 5000);
    };

    const handleExport = async () => {
        if (nodes.length === 0) {
            toast.error('Lütfen önce durumlar ekleyin!');
            return;
        }

        if (!currentWorkflowId) {
            toast.error('Lütfen önce Dashboard\'dan workflow oluşturun!');
            return;
        }

        try {
            const response = await api.get(`/disa-aktarim/${currentWorkflowId}/json`, {
                responseType: 'blob'
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'workflow.json');
            document.body.appendChild(link);
            link.click();
            link.remove();

            toast.success('Workflow başarıyla dışa aktarıldı!');
        } catch (error: any) {
            console.error('Export error:', error);
            toast.error('Dışa aktarma hatası: ' + (error.response?.data?.mesaj || 'Bilinmeyen hata'));
        }
    };

    const handleAcademicAnalysis = () => {
        if (nodes.length === 0) {
            toast.error('Lütfen önce durumlar ekleyin!');
            return;
        }
        setAcademicOpen(true);
    };

    const handleInteractiveMode = () => {
        if (nodes.length === 0) {
            toast.error('Lütfen önce durumlar ekleyin!');
            return;
        }
        setInteractiveOpen(true);
    };

    const startState = nodes.find(n => n.type === 'start');
    const endStates = nodes.filter(n => n.type === 'end');
    const statesForAnalysis = nodes.map(n => ({
        id: n.id,
        ad: n.data.label || 'Durum',
        tip: n.type || 'normal'
    }));
    const transitionsForAnalysis = edges.map(e => ({
        source: e.source,
        target: e.target,
        event: String(e.label || 'next')
    }));

    return (
        <div className={styles.container}>
            <Sidebar
                selectedNode={selectedNode}
                onUpdateNode={handleUpdateNode}
                selectedEdge={selectedEdge}
                onUpdateEdge={handleUpdateEdge}
                alphabet={alphabet}
                onAddSymbol={handleAddSymbol}
                onDeleteSymbol={handleDeleteSymbol}
            />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh' }}>
                <Toolbar
                    onValidate={handleValidate}
                    onSave={handleSave}
                    onExport={handleExport}
                    onSimulate={handleSimulate}
                    onAcademicAnalysis={handleAcademicAnalysis}
                    onInteractiveMode={handleInteractiveMode}
                    editMode={editMode}
                    onToggleEditMode={handleToggleEditMode}
                />
                <div style={{ flex: 1, position: 'relative' }}>
                    <EditorCanvas
                        nodes={nodes}
                        edges={edges}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        onConnect={onConnect}
                        onInit={setReactFlowInstance}
                        onDrop={onDrop}
                        onDragOver={onDragOver}
                        editMode={editMode}
                        onDeleteNode={handleDeleteNode}
                        onDeleteEdge={handleDeleteEdge}
                        onNodeClick={onNodeClick}
                        onEdgeClick={onEdgeClick}
                    />
                    <ValidationPanel result={validationResult} onClose={() => setValidationResult(null)} />
                </div>
            </div>

            <SimulationTimeline
                isOpen={timelineOpen}
                onClose={() => setTimelineOpen(false)}
                timeline={simulationData?.izlenenYol || []}
                events={simulationData?.kullanilanOlaylar || []}
                success={simulationData?.basarili || false}
                errorMessage={simulationData?.hataMesaji}
            />

            <AcademicAnalysis
                isOpen={academicOpen}
                onClose={() => setAcademicOpen(false)}
                states={statesForAnalysis}
                transitions={transitionsForAnalysis}
                startState={startState ? { id: startState.id, ad: startState.data.label || 'Başlangıç', tip: 'start' } : null}
                endStates={endStates.map(n => ({ id: n.id, ad: n.data.label || 'Bitiş', tip: 'end' }))}
                alphabet={alphabet}
            />

            <InteractiveMode
                isOpen={interactiveOpen}
                onClose={() => setInteractiveOpen(false)}
                nodes={nodes}
                edges={edges}
            />
        </div>
    );
}

export default function EditorPage() {
    return (
        <ReactFlowProvider>
            <EditorContent />
        </ReactFlowProvider>
    );
}
