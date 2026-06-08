import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import knowledgeGraphService from './knowledgeGraphService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DATA_PATH = join(__dirname, '..', 'data', 'agents.json');

let agentsData = null;

function loadAgents() {
  if (agentsData) return agentsData;
  try {
    const raw = readFileSync(DATA_PATH, 'utf-8');
    agentsData = JSON.parse(raw);
  } catch (err) {
    console.error('Error loading agents:', err.message);
    agentsData = [];
  }
  return agentsData;
}

// Select the agent responsible for the current step in the learning loop
export function selectAgent(currentStep, topicId) {
  const agents = loadAgents();
  const node = knowledgeGraphService.getNode(topicId);
  const isAITopic = node && node.category === 'ai';

  let agentId = 'orchestrator';

  switch (currentStep) {
    case 1: // Initial Assessment
      agentId = 'assessor';
      break;
    case 2: // Teach
      agentId = isAITopic ? 'ai-mentor' : 'professor';
      break;
    case 3: // Practice
      agentId = 'lab-instructor';
      break;
    case 4: // Lab
      agentId = 'lab-instructor';
      break;
    case 5: // Project
      agentId = 'pair-engineer';
      break;
    case 6: // Debugging
      agentId = 'incident-commander';
      break;
    case 7: // Review
      agentId = 'review-agent';
      break;
    case 8: // Final Evaluation
      agentId = 'assessor';
      break;
    case 9: // Unlock
      agentId = 'orchestrator';
      break;
    default:
      agentId = 'orchestrator';
  }

  return agents.find(a => a.id === agentId) || agents[0];
}

// Get the agent's simulated speech/action output
export function getAgentResponse(agentId, topicId, step, context = {}) {
  const agents = loadAgents();
  const agent = agents.find(a => a.id === agentId) || { name: 'Academy System', role: 'Support coordinator' };
  const node = knowledgeGraphService.getNode(topicId) || { title: topicId, learningObjectives: [], labs: [], description: '' };

  let content = '';
  let actions = [];

  const topicName = node.title;

  if (agentId === 'assessor') {
    if (step === 1) {
      content = `Welcome! I am the Knowledge Assessor. Before we dive into **${topicName}**, we need to assess your baseline familiarity. This helps us tailor the curriculum. I have generated a short diagnostics quiz focusing on core theory and structural concepts. Ready to begin?`;
      actions = [{ type: 'START_QUIZ', label: 'Take Baseline Assessment' }];
    } else {
      content = `Hello again! I am here to conduct your final mastery assessment for **${topicName}**. I will evaluate your Theory, Practical, Debugging, and Architectural grasp of the topic. An overall score of **80+** is required to certify mastery and unlock downstream topics.`;
      actions = [{ type: 'START_QUIZ', label: 'Start Mastery Exam' }];
    }
  } 
  else if (agentId === 'professor' || agentId === 'ai-mentor') {
    const isAI = agentId === 'ai-mentor';
    content = `### Lesson: Introduction to ${topicName}
Hello! I am your ${isAI ? 'AI Engineering Mentor' : 'Professor'}. Today, we are mastering **${topicName}**.

#### 1. What is ${topicName}?
${node.description || 'This topic is a cornerstone of professional software engineering practice.'}

#### 2. Why does it matter?
Understanding this concept allows you to build reliable, high-performance systems. Without it, you run into severe scale limitations, unmaintainable code, and high latency.

#### 3. Core Architecture & How it Works
We model this using structured abstractions:
${(node.learningObjectives || []).map(obj => `- **${obj}**: Critical for building, structuring, and deploying systems.`).join('\n')}

#### 4. Tradeoffs & Decoupling
- **Pros**: Increased modularity, predictable performance patterns, and standardized protocols.
- **Cons**: Added complexity, potential overhead, and a steeper learning curve for configuration.

#### 5. Common Failure Modes
- **Improper Scaling**: Bottlenecks due to single-threaded logic or unindexed tables.
- **Leaked Resources**: File handles, network sockets, or memory buffers left open.
- **Silent Failures**: Swallowing exceptions without proper logging or recovery paths.`;
    actions = [{ type: 'ADVANCE', label: 'Complete Lesson & Start Practice' }];
  } 
  else if (agentId === 'lab-instructor') {
    if (step === 3) {
      content = `### Interactive Practice Exercises
I am your Lab Instructor. Let's do some light practice exercises to build muscle memory for **${topicName}**.

**Instructions**:
Read the problem statements below and implement code that satisfies the requirements.

**Exercise 1**: Write a helper function in Python or JavaScript that demonstrates the core API or logic of ${topicName}. Make sure it implements input validation and handles exceptions properly.

**Reflection**: Why is it important to prevent edge cases from propagating here?`;
      actions = [{ type: 'COMPLETE_STEP', label: 'Complete Exercises' }];
    } else {
      const activeLab = (node.labs && node.labs[0]) || { title: 'Hands-on Infrastructure Lab', description: 'Setup and verify the configuration for this topic.' };
      content = `### Lab: ${activeLab.title}
I have set up your coding environment for the lab session.

**Objectives**:
1. ${activeLab.description}
2. Implement error safety checks.
3. Verify metrics and performance outputs.

**Setup Commands**:
\`\`\`bash
npm run setup-lab --topic=${topicId}
npm run verify-lab
\`\`\`

Review the files and complete the implementation!`;
      actions = [{ type: 'COMPLETE_STEP', label: 'Submit Lab Work' }];
    }
  } 
  else if (agentId === 'pair-engineer') {
    content = `### Project Collaboration
Hey there! I am your Pair Engineer. We are going to build the system architecture and capstone milestones related to **${topicName}**. 

I won't write the code for you, but we will plan it together:
1. **Architecture Draft**: We will draw clear boundaries between services.
2. **Database Schema**: Make sure we design indexing on search parameters.
3. **API Contracts**: REST endpoints must return standard status codes.

Check out the capstone project dashboard and start with Milestone 1. I am here to review your progress!`;
    actions = [{ type: 'VIEW_PROJECTS', label: 'Open Project Board' }];
  } 
  else if (agentId === 'incident-commander') {
    content = `### ALERT: Production Outage Simulated!
This is the Incident Commander. We have a production outage in our system module related to **${topicName}**.

**Outage Symptoms**:
- High latency spike on standard read endpoints.
- Log entries show: \`Error: Database connection pool exhausted - connection timeout\`.
- Health checks are reporting \`503 Service Unavailable\`.

**Your Task**:
Diagnose the failure by investigating the code, identify the root cause, validate a fix, and write a brief Post-Mortem.`;
    actions = [{ type: 'START_DEBUGGING', label: 'Diagnose Outage' }];
  } 
  else if (agentId === 'review-agent') {
    content = `### Spaced Repetition Review Session
I am the Review Agent. We are conducting a review session for **${topicName}** to prevent knowledge decay (Ebbinghaus curve).

Let's test your memory retention:
- What are the main prerequisites of this topic?
- Can you explain how you fixed the incident during the commander's outage simulation?
- What are the critical performance tradeoffs of this approach?`;
    actions = [{ type: 'COMPLETE_STEP', label: 'Finish Review Session' }];
  } 
  else {
    content = `### Curriculum Status
I am the Curriculum Orchestrator. We have completed all teaching and validation cycles for **${topicName}**.

**Next Actions**:
- Evaluate mastery levels.
- Identify new topics in your learning graph.
- Update your active roadmap.

Ready to advance your path?`;
    actions = [{ type: 'ADVANCE', label: 'Unlock Downstream Topics' }];
  }

  return {
    agent,
    content,
    actions
  };
}

export default {
  selectAgent,
  getAgentResponse
};
