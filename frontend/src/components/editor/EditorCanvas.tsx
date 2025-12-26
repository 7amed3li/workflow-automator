'use client';

import React, { useMemo } from 'react';
import ReactFlow, {
    MiniMap,
    Controls,
    Background,
    Connection,
    Edge,
    Node,
    BackgroundVariant,
} from 'reactflow';
import 'reactflow/dist/style.css';
import CustomNode from './nodes/CustomNode';

interface EditorCanvasProps {
    nodes: Node[];
    edges: Edge[];
    onNodesChange: any;
    onEdgesChange: any;
    onConnect: (params: Connection) => void;
    onDrop: (event: React.DragEvent) => void;
    onDragOver: (event: React.DragEvent) => void;
    onInit: (reactFlowInstance: any) => void;
    editMode?: boolean;
    onDeleteNode?: (id: string) => void;
    onDeleteEdge?: (id: string) => void;
    onNodeClick?: (event: React.MouseEvent, node: Node) => void;
    onEdgeClick?: (event: React.MouseEvent, edge: Edge) => void;
}

// Define nodeTypes outside of the component to prevent re-creation on every render
const nodeTypes = {
    start: CustomNode,
    normal: CustomNode,
    end: CustomNode,
};

export default function EditorCanvas({
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onDrop,
    onDragOver,
    onInit,
    onNodeClick,
    onEdgeClick,
    onDeleteNode,
    onDeleteEdge
}: EditorCanvasProps) {

    return (
        <div style={{ width: '100%', height: '100%' }}>
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onInit={onInit}
                onDrop={onDrop}
                onDragOver={onDragOver}
                nodeTypes={nodeTypes}
                onNodeClick={onNodeClick}
                onEdgeClick={onEdgeClick}
                onNodesDelete={onDeleteNode ? (nodes) => nodes.forEach(n => onDeleteNode(n.id)) : undefined}
                onEdgesDelete={onDeleteEdge ? (edges) => edges.forEach(e => onDeleteEdge(e.id)) : undefined}
                fitView
            >
                <Controls />
                <MiniMap
                    nodeColor={(node) => {
                        switch (node.type) {
                            case 'start': return '#00FF94';
                            case 'end': return '#FF2F2F';
                            default: return '#7B2FF7';
                        }
                    }}
                />
                <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#333" />
            </ReactFlow>
        </div>
    );
}
