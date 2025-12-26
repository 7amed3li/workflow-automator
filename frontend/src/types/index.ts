export interface User {
    id: string;
    email: string;
    adSoyad: string;
}

export interface Workflow {
    id: string;
    ad: string;
    description?: string;
    createdAt: string;
    updatedAt: string;
    nodes: any[]; // React Flow nodes
    edges: any[]; // React Flow edges
    version: number;
}

export interface State {
    id: string;
    name: string;
    type: 'start' | 'normal' | 'end';
    x: number;
    y: number;
    workflowId: string;
}

export interface Transition {
    id: string;
    fromStateId: string;
    toStateId: string;
    eventName: string;
    workflowId: string;
}

export interface ValidationRule {
    rule: string;
    passed: boolean;
    message: string;
}

export interface ValidationResult {
    isValid: boolean;
    errors: string[];
    warnings: string[];
    rules?: ValidationRule[];
}

export interface SimulationStep {
    stateId: string;
    transitionId?: string;
    eventName?: string;
}
