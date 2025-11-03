class PipelineSimulator {
    constructor() {
        this.instructions = [];
        this.stages = [];
        this.pipeline = [];
        this.cycle = 0;
        this.isRunning = false;
        this.autoRunning = false;
        this.autoInterval = null;
        
        this.initializeElements();
        this.bindEvents();
    }
    
    initializeElements() {
        this.instructionsInput = document.getElementById('instructions');
        this.stagesInput = document.getElementById('stages');
        this.stageNamesInput = document.getElementById('stageNames');
        this.startBtn = document.getElementById('startBtn');
        this.stepBtn = document.getElementById('stepBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.autoBtn = document.getElementById('autoBtn');
        this.cycleCount = document.getElementById('cycleCount');
        this.status = document.getElementById('status');
        this.pipelineContainer = document.getElementById('pipelineContainer');
    }
    
    bindEvents() {
        this.startBtn.addEventListener('click', () => this.startSimulation());
        this.stepBtn.addEventListener('click', () => this.nextCycle());
        this.resetBtn.addEventListener('click', () => this.resetSimulation());
        this.autoBtn.addEventListener('click', () => this.toggleAutoRun());
        
        this.stagesInput.addEventListener('change', () => this.updateStageNames());
    }
    
    updateStageNames() {
        const numStages = parseInt(this.stagesInput.value);
        const defaultNames = ['IF', 'ID', 'EX', 'MEM', 'WB', 'S6', 'S7', 'S8'];
        const names = defaultNames.slice(0, numStages).join(',');
        this.stageNamesInput.value = names;
    }
    
    startSimulation() {
        const instructionText = this.instructionsInput.value.trim();
        if (!instructionText) {
            alert('Please enter at least one instruction');
            return;
        }
        
        this.instructions = instructionText.split('\n').filter(line => line.trim());
        const numStages = parseInt(this.stagesInput.value);
        this.stages = this.stageNamesInput.value.split(',').map(s => s.trim()).slice(0, numStages);
        
        if (this.stages.length !== numStages) {
            alert('Number of stage names must match the number of stages');
            return;
        }
        
        this.initializePipeline();
        this.isRunning = true;
        this.cycle = 0;
        
        this.startBtn.disabled = true;
        this.stepBtn.disabled = false;
        this.autoBtn.disabled = false;
        
        this.updateStatus('Simulation started');
        this.renderPipeline();
    }
    
    initializePipeline() {
        this.pipeline = [];
        for (let i = 0; i < this.instructions.length; i++) {
            this.pipeline.push({
                instruction: this.instructions[i],
                currentStage: -1,
                completedStages: [],
                finished: false
            });
        }
    }
    
    nextCycle() {
        if (!this.isRunning) return;
        
        this.cycle++;
        
        // Process pipeline stages in reverse order to avoid conflicts
        for (let i = this.pipeline.length - 1; i >= 0; i--) {
            const instr = this.pipeline[i];
            
            if (instr.finished) continue;
            
            // Check if instruction can advance to next stage
            if (instr.currentStage < this.stages.length - 1) {
                const nextStage = instr.currentStage + 1;
                
                // Check if next stage is available (no other instruction is using it)
                const stageOccupied = this.pipeline.some((other, idx) => 
                    idx !== i && other.currentStage === nextStage && !other.finished
                );
                
                if (!stageOccupied) {
                    // Mark previous stage as completed
                    if (instr.currentStage >= 0) {
                        instr.completedStages.push(instr.currentStage);
                    }
                    
                    // Advance to next stage
                    instr.currentStage = nextStage;
                    
                    // Check if instruction is finished
                    if (instr.currentStage === this.stages.length - 1) {
                        setTimeout(() => {
                            instr.completedStages.push(instr.currentStage);
                            instr.currentStage = -1;
                            instr.finished = true;
                            this.renderPipeline();
                        }, 1000);
                    }
                }
            }
        }
        
        this.renderPipeline();
        this.checkSimulationComplete();
    }
    
    checkSimulationComplete() {
        const allFinished = this.pipeline.every(instr => instr.finished);
        
        if (allFinished) {
            this.isRunning = false;
            this.stepBtn.disabled = true;
            this.autoBtn.disabled = true;
            this.updateStatus('Simulation completed');
            
            if (this.autoRunning) {
                this.toggleAutoRun();
            }
        }
    }
    
    resetSimulation() {
        this.isRunning = false;
        this.cycle = 0;
        this.pipeline = [];
        
        if (this.autoRunning) {
            this.toggleAutoRun();
        }
        
        this.startBtn.disabled = false;
        this.stepBtn.disabled = true;
        this.autoBtn.disabled = true;
        
        this.updateStatus('Ready');
        this.pipelineContainer.innerHTML = '';
        this.cycleCount.textContent = '0';
    }
    
    toggleAutoRun() {
        if (this.autoRunning) {
            clearInterval(this.autoInterval);
            this.autoRunning = false;
            this.autoBtn.textContent = 'Auto Run';
            this.stepBtn.disabled = false;
        } else {
            this.autoRunning = true;
            this.autoBtn.textContent = 'Stop Auto';
            this.stepBtn.disabled = true;
            
            this.autoInterval = setInterval(() => {
                if (this.isRunning) {
                    this.nextCycle();
                }
            }, 1500);
        }
    }
    
    renderPipeline() {
        this.cycleCount.textContent = this.cycle;
        
        const table = document.createElement('table');
        table.className = 'pipeline-table';
        
        // Create header
        const headerRow = document.createElement('tr');
        const instructionHeader = document.createElement('th');
        instructionHeader.textContent = 'Instruction';
        headerRow.appendChild(instructionHeader);
        
        this.stages.forEach(stage => {
            const th = document.createElement('th');
            th.textContent = stage;
            headerRow.appendChild(th);
        });
        
        table.appendChild(headerRow);
        
        // Create rows for each instruction
        this.pipeline.forEach((instr, index) => {
            const row = document.createElement('tr');
            
            // Instruction column
            const instrCell = document.createElement('td');
            instrCell.textContent = instr.instruction;
            instrCell.style.fontFamily = 'Courier New, monospace';
            instrCell.style.fontWeight = 'bold';
            instrCell.style.textAlign = 'left';
            row.appendChild(instrCell);
            
            // Stage columns
            this.stages.forEach((stage, stageIndex) => {
                const cell = document.createElement('td');
                const stageDiv = document.createElement('div');
                stageDiv.className = 'stage-cell';
                
                if (instr.currentStage === stageIndex && !instr.finished) {
                    stageDiv.className += ' active';
                    stageDiv.textContent = `I${index + 1}`;
                } else if (instr.completedStages.includes(stageIndex)) {
                    stageDiv.className += ' completed';
                    stageDiv.textContent = '✓';
                } else {
                    stageDiv.className += ' empty';
                    stageDiv.textContent = '-';
                }
                
                cell.appendChild(stageDiv);
                row.appendChild(cell);
            });
            
            table.appendChild(row);
        });
        
        this.pipelineContainer.innerHTML = '';
        this.pipelineContainer.appendChild(table);
    }
    
    updateStatus(message) {
        this.status.textContent = message;
    }
}

// Initialize the simulator when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new PipelineSimulator();
});