# SelfEngineer

> **Engineering Academy Operating System** — An interactive platform for aspiring AI/Software Engineers to build mastery through structured, competency-based learning.

## 🚀 Quick Start

```bash
# Install all dependencies
npm run install:all

# Run both backend and frontend
npm run dev
```

Or run them separately:

```bash
# Terminal 1 - Backend (port 3001)
cd backend && npm run dev

# Terminal 2 - Frontend (port 5173)
cd frontend && npm run dev
```

Then open **http://localhost:5173** in your browser.

## 🏗️ Architecture

```
SelfEngineer/
├── backend/           # Express.js API server (port 3001)
│   ├── server.js      # Main server entry
│   ├── data/          # Knowledge graph, assessments, projects, agents
│   ├── services/      # Core business logic (8 services)
│   ├── routes/        # API endpoints
│   └── store/         # Student data persistence
├── frontend/          # Vite + React app (port 5173)
│   └── src/
│       ├── api/       # Backend API client
│       ├── contexts/  # React Context providers
│       ├── components/ # Reusable UI components
│       └── pages/     # Application pages
└── package.json       # Root workspace scripts
```

## 🔄 Complete Learning Flow

```
Knowledge Graph → Mastery Engine → Learning Planner → Agent Orchestrator
    → Labs + Projects → Assessment → Mastery Update → Unlock Next Topics
```

### 9-Step Learning Loop (per topic)
1. **Assessment** — Gauge current understanding
2. **Teach** — Professor explains concepts
3. **Practice** — Hands-on exercises
4. **Lab** — Structured lab work
5. **Project** — Build something real
6. **Debugging** — Incident simulation
7. **Review** — Spaced repetition review
8. **Mastery Evaluation** — Final assessment
9. **Unlock** — Progress to next topics

## 🧠 Core Services

| Service | Description |
|---------|-------------|
| **Knowledge Graph** | Directed graph of 25+ topics with prerequisites, difficulty, objectives |
| **Mastery Engine** | 5-dimension scoring (Theory, Practical, Debugging, Architecture, Communication) with forgetting curves |
| **Assessment Engine** | Dynamic quizzes, debugging challenges, oral questions, project evaluations |
| **Agent Orchestrator** | 10 specialized agents (Professor, Lab Instructor, Incident Commander, etc.) |
| **Project Generator** | Capstone projects across 9 difficulty levels |
| **Learning Analytics** | Strengths, weaknesses, knowledge gap prediction, revision scheduling |
| **Learning Planner** | Personalized learning paths and recommendations |
| **Flow Engine** | Orchestrates the complete learning flow end-to-end |

## 🎓 Mastery Levels

| Score | Level |
|-------|-------|
| 0-30 | Novice |
| 31-50 | Beginner |
| 51-70 | Intermediate |
| 71-85 | Advanced |
| 86-100 | Professional |

> **80+ mastery** on all prerequisites required before unlocking advanced topics.

## 📚 Based On

Built from the Engineering Academy Operating System (EAOS) curriculum design document, reimagined as **SelfEngineer** — a self-directed engineering academy.
