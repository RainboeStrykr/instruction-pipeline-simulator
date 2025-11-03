# Instruction Pipeline Simulator

## Key Components:

- **HTML**: Clean interface with input controls and visualisation area
- **CSS**: Modern, responsive design with animations and colour coding
- **JavaScript**: Full pipeline simulation logic with step-by-step execution

## Features:

- Configurable Pipeline: Set number of stages (2-8) and custom stage names
- Instruction Input: Enter multiple instructions, one per line
- Visual Pipeline: Table showing instructions flowing through stages
- Step Control: Manual step-through or auto-run mode

### Colour Coding: 

- **Blue (pulsing)**: Active instruction in the stage

- **Green**: Completed stages

- **Grey**: Empty stages

## Controls:

- Start: Initialise simulation with current settings
- Next Cycle: Advance pipeline by one clock cycle
- Auto Run: Automatically advance cycles every 1.5 seconds
- Reset: Clear the simulation and return to setup

## Default Setup:

- 5-stage pipeline (Fetch, Decode, Execute, Memory, Writeback)
- Sample instructions (ADD, SUB, MUL, DIV, LOAD, STORE)

The simulator accurately models pipeline behaviour, including stage conflicts and instruction progression. Instructions advance through stages when available, and the visualization updates in real-time, showing the current state of each pipeline stage.
