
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

export const generatePythonCode = (
    workflowName: string,
    states: State[],
    transitions: Transition[],
    startState: State | null
): string => {
    const className = workflowName.replace(/[^a-zA-Z0-9]/g, '') || 'StateMachine';
    const startStateName = startState ? startState.ad : 'None';

    let code = `class ${className}:
    def __init__(self):
        self.current_state = "${startStateName}"
        self.history = []
        print(f"Machine started at state: {self.current_state}")

    def transition(self, event):
        self.history.append(self.current_state)
        
        # Transition Logic
`;

    // Group transitions by source state
    const transitionsByState: Record<string, Transition[]> = {};
    transitions.forEach(t => {
        const sourceName = states.find(s => s.id === t.source)?.ad;
        if (sourceName) {
            if (!transitionsByState[sourceName]) {
                transitionsByState[sourceName] = [];
            }
            transitionsByState[sourceName].push(t);
        }
    });

    // Generate if-else logic
    let firstState = true;
    Object.entries(transitionsByState).forEach(([stateName, stateTransitions]) => {
        const ifType = firstState ? 'if' : 'elif';
        code += `        ${ifType} self.current_state == "${stateName}":\n`;

        let firstEvent = true;
        stateTransitions.forEach(t => {
            const targetName = states.find(s => s.id === t.target)?.ad || 'Unknown';
            const eventIfType = firstEvent ? 'if' : 'elif';
            code += `            ${eventIfType} event == "${t.event}":\n`;
            code += `                self.current_state = "${targetName}"\n`;
            code += `                print(f"Transition: ${stateName} --({t.event})--> ${targetName}")\n`;
            firstEvent = false;
        });
        code += `            else:\n`;
        code += `                print(f"Invalid event '{event}' for state '{stateName}'")\n`;

        firstState = false;
    });

    if (Object.keys(transitionsByState).length > 0) {
        code += `        else:\n`;
        code += `            print(f"No transitions defined for state '{self.current_state}'")\n`;
    } else {
        code += `        pass\n`;
    }

    code += `
    def run(self, events):
        print(f"--- Simulation Start: {className} ---")
        for event in events:
            self.transition(event)
        print(f"--- Simulation End. Final State: {self.current_state} ---")

# Example Usage
if __name__ == "__main__":
    machine = ${className}()
    
    # Define your test events here
    events = [
        # Add events here e.g. "Insert Card", "Correct PIN"
    ]
    
    machine.run(events)
`;

    return code;
};
