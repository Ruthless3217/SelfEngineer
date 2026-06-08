import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DATA_PATH = join(__dirname, '..', 'data', 'knowledgeGraph.json');

let graphData = null;

function loadGraph() {
  if (graphData) return graphData;
  try {
    const raw = readFileSync(DATA_PATH, 'utf-8');
    graphData = JSON.parse(raw);
  } catch (err) {
    console.error('Error loading knowledge graph:', err.message);
    graphData = { nodes: [], edges: [], categories: {} };
  }
  return graphData;
}

export function getGraph() {
  return loadGraph();
}

export function getNode(id) {
  const graph = loadGraph();
  return graph.nodes.find(node => node.id === id) || null;
}

export function getPrerequisites(id) {
  const node = getNode(id);
  if (!node) return [];
  return node.prerequisites || [];
}

export function getAvailableTopics(unlockedTopics = []) {
  const graph = loadGraph();
  return graph.nodes.filter(node => {
    if (unlockedTopics.includes(node.id)) return false;
    return node.prerequisites.every(prereq => unlockedTopics.includes(prereq));
  });
}

export function getTopicsByCategory(category) {
  const graph = loadGraph();
  return graph.nodes.filter(node => node.category === category);
}

export function getDependents(id) {
  const graph = loadGraph();
  return graph.nodes.filter(node => node.prerequisites.includes(id));
}

export function getTopicPath(fromId, toId) {
  const graph = loadGraph();
  const queue = [[fromId]];
  const visited = new Set([fromId]);

  while (queue.length > 0) {
    const path = queue.shift();
    const current = path[path.length - 1];

    if (current === toId) return path;

    const dependents = getDependents(current);
    for (const dep of dependents) {
      if (!visited.has(dep.id)) {
        visited.add(dep.id);
        queue.push([...path, dep.id]);
      }
    }
  }
  return null;
}

export default {
  getGraph,
  getNode,
  getPrerequisites,
  getAvailableTopics,
  getTopicsByCategory,
  getDependents,
  getTopicPath
};
