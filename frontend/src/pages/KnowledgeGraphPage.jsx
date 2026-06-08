import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Search,
  ZoomIn,
  ZoomOut,
  Maximize2,
  X,
  Lock,
  CheckCircle,
  Star,
  ArrowRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import './KnowledgeGraphPage.css';

const CATEGORY_COLORS = {
  fundamentals: '#3B82F6',
  'data-structures': '#10B981',
  algorithms: '#F59E0B',
  systems: '#8B5CF6',
  architecture: '#F43F5E',
  networking: '#06B6D4',
  databases: '#10B981',
  security: '#F43F5E',
};

function getCategoryColor(category) {
  return CATEGORY_COLORS[category] || '#6b6b80';
}

function layoutNodes(topics, width, height) {
  if (!topics.length) return [];

  const categories = [...new Set(topics.map((t) => t.category || 'default'))];
  const categoryMap = {};
  categories.forEach((cat, i) => {
    categoryMap[cat] = i;
  });

  const centerX = width / 2;
  const centerY = height / 2;
  const maxRingRadius = Math.min(width, height) * 0.38;

  return topics.map((topic, idx) => {
    const catIdx = categoryMap[topic.category || 'default'] || 0;
    const catTopics = topics.filter((t) => (t.category || 'default') === (topic.category || 'default'));
    const idxInCat = catTopics.indexOf(topic);
    const catCount = catTopics.length;

    const ringRadius = maxRingRadius * 0.4 + (catIdx / Math.max(categories.length - 1, 1)) * maxRingRadius * 0.6;
    const angleOffset = (catIdx * Math.PI * 2) / Math.max(categories.length, 1);
    const angleSpread = (Math.PI * 2) / Math.max(categories.length, 1) * 0.8;
    const angle = angleOffset + (idxInCat / Math.max(catCount - 1, 1) - 0.5) * angleSpread;

    return {
      ...topic,
      x: centerX + ringRadius * Math.cos(angle) + (Math.random() - 0.5) * 20,
      y: centerY + ringRadius * Math.sin(angle) + (Math.random() - 0.5) * 20,
      radius: 18 + (topic.difficulty || 1) * 3,
    };
  });
}

export default function KnowledgeGraphPage() {
  const { graph, mastery } = useApp();
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [nodes, setNodes] = useState([]);

  const topics = Array.isArray(graph) ? graph : [];

  const categories = ['all', ...new Set(topics.map((t) => t.category || 'default'))];

  const filteredTopics = topics.filter((t) => {
    if (activeCategory !== 'all' && (t.category || 'default') !== activeCategory) return false;
    if (search && !(t.title || '').toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !filteredTopics.length) return;
    const { width, height } = container.getBoundingClientRect();
    setNodes(layoutNodes(filteredTopics, width, height));
  }, [filteredTopics.length, activeCategory, search]);

  const drawGraph = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !nodes.length) return;
    const ctx = canvas.getContext('2d');
    const container = containerRef.current;
    if (!container) return;

    const { width, height } = container.getBoundingClientRect();
    canvas.width = width * window.devicePixelRatio;
    canvas.height = height * window.devicePixelRatio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(pan.x, pan.y);
    ctx.scale(zoom, zoom);

    // Draw edges
    const nodeMap = {};
    nodes.forEach((n) => { nodeMap[n.id] = n; });

    nodes.forEach((node) => {
      const prereqs = node.prerequisites || [];
      prereqs.forEach((prereq) => {
        const prereqId = typeof prereq === 'string' ? prereq : prereq.id || prereq;
        const sourceNode = nodeMap[prereqId];
        if (!sourceNode) return;

        ctx.beginPath();
        const midX = (sourceNode.x + node.x) / 2;
        const midY = (sourceNode.y + node.y) / 2 - 20;
        ctx.moveTo(sourceNode.x, sourceNode.y);
        ctx.quadraticCurveTo(midX, midY, node.x, node.y);
        ctx.strokeStyle = 'rgba(42, 42, 62, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
    });

    // Draw nodes
    nodes.forEach((node) => {
      const color = getCategoryColor(node.category);
      const masteryData = mastery[node.id];
      const masteryScore = masteryData?.overall || masteryData?.score || 0;
      const isLocked = node.unlocked === false;
      const isCompleted = masteryScore >= 80;
      const isSelected = selectedTopic?.id === node.id;
      const alpha = isLocked ? 0.3 : 0.6 + (masteryScore / 100) * 0.4;

      // Glow for completed/selected
      if (isCompleted || isSelected) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius + 8, 0, Math.PI * 2);
        const gradient = ctx.createRadialGradient(
          node.x, node.y, node.radius,
          node.x, node.y, node.radius + 12
        );
        gradient.addColorStop(0, isSelected ? `${color}40` : `${color}25`);
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.fill();
      }

      // Node circle
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fillStyle = isLocked ? '#1a1a2e' : `${color}${Math.round(alpha * 40).toString(16).padStart(2, '0')}`;
      ctx.fill();
      ctx.strokeStyle = isSelected ? color : isLocked ? '#333350' : `${color}80`;
      ctx.lineWidth = isSelected ? 2.5 : 1.5;
      ctx.stroke();

      // Inner progress arc
      if (!isLocked && masteryScore > 0) {
        ctx.beginPath();
        const startAngle = -Math.PI / 2;
        const endAngle = startAngle + (masteryScore / 100) * Math.PI * 2;
        ctx.arc(node.x, node.y, node.radius - 3, startAngle, endAngle);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // Icon/text
      ctx.fillStyle = isLocked ? '#50506a' : '#f0f0f5';
      ctx.font = `600 ${Math.max(9, node.radius * 0.55)}px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (isLocked) {
        ctx.fillText('🔒', node.x, node.y);
      } else if (isCompleted) {
        ctx.fillText('✓', node.x, node.y);
      } else {
        const initials = (node.title || '')
          .split(' ')
          .slice(0, 2)
          .map((w) => w[0])
          .join('')
          .toUpperCase();
        ctx.fillText(initials || '?', node.x, node.y);
      }

      // Label
      ctx.fillStyle = isLocked ? '#50506a' : '#a0a0b8';
      ctx.font = `500 10px Inter, sans-serif`;
      ctx.fillText(
        (node.title || '').length > 16 ? (node.title || '').slice(0, 14) + '…' : (node.title || ''),
        node.x,
        node.y + node.radius + 14
      );
    });

    ctx.restore();
  }, [nodes, zoom, pan, mastery, selectedTopic]);

  useEffect(() => {
    drawGraph();
  }, [drawGraph]);

  useEffect(() => {
    const handleResize = () => drawGraph();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawGraph]);

  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left - pan.x) / zoom;
    const y = (e.clientY - rect.top - pan.y) / zoom;

    const clickedNode = nodes.find((n) => {
      const dx = n.x - x;
      const dy = n.y - y;
      return Math.sqrt(dx * dx + dy * dy) <= n.radius + 5;
    });

    setSelectedTopic(clickedNode || null);
  };

  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom((prev) => Math.min(Math.max(prev + delta, 0.3), 3));
  };

  const totalTopics = topics.length;
  const unlockedCount = topics.filter((t) => t.unlocked !== false).length;
  const completedCount = topics.filter((t) => {
    const m = mastery[t.id];
    return (m?.overall || m?.score || 0) >= 80;
  }).length;

  const selectedMastery = selectedTopic ? mastery[selectedTopic.id] : null;

  return (
    <div className="page-container graph-page">
      <div className="graph-toolbar">
        <div className="graph-search">
          <Search size={16} className="graph-search-icon" />
          <input
            type="text"
            placeholder="Search topics..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="category-filters">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`category-btn ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat === 'all' ? 'All' : cat.replace(/-/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="graph-container" ref={containerRef}>
        <canvas
          ref={canvasRef}
          className="graph-canvas"
          onClick={handleCanvasClick}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
        />

        {/* Stats */}
        <div className="graph-stats">
          <div className="graph-stat-badge"><span>{totalTopics}</span> Topics</div>
          <div className="graph-stat-badge"><span>{unlockedCount}</span> Unlocked</div>
          <div className="graph-stat-badge"><span>{completedCount}</span> Completed</div>
        </div>

        {/* Zoom Controls */}
        <div className="graph-controls">
          <button className="graph-control-btn" onClick={() => setZoom((z) => Math.min(z + 0.2, 3))}>
            <ZoomIn size={16} />
          </button>
          <button className="graph-control-btn" onClick={() => setZoom((z) => Math.max(z - 0.2, 0.3))}>
            <ZoomOut size={16} />
          </button>
          <button className="graph-control-btn" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}>
            <Maximize2 size={16} />
          </button>
        </div>

        {/* Legend */}
        <div className="graph-legend">
          {Object.entries(CATEGORY_COLORS).slice(0, 5).map(([cat, color]) => (
            <div key={cat} className="legend-item">
              <div className="legend-dot" style={{ background: color }} />
              {cat.replace(/-/g, ' ')}
            </div>
          ))}
        </div>

        {/* Detail Panel */}
        {selectedTopic && (
          <div className="topic-detail-panel">
            <div className="panel-header">
              <h3>{selectedTopic.title}</h3>
              <button className="panel-close" onClick={() => setSelectedTopic(null)}>
                <X size={14} />
              </button>
            </div>
            <div className="panel-content">
              <div className="panel-section">
                <h4>Category</h4>
                <span
                  className="badge"
                  style={{
                    background: `${getCategoryColor(selectedTopic.category)}20`,
                    color: getCategoryColor(selectedTopic.category),
                    border: `1px solid ${getCategoryColor(selectedTopic.category)}40`,
                  }}
                >
                  {(selectedTopic.category || 'default').replace(/-/g, ' ')}
                </span>
              </div>

              <div className="panel-section">
                <h4>Difficulty</h4>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={16}
                      fill={s <= (selectedTopic.difficulty || 1) ? '#F59E0B' : 'transparent'}
                      color={s <= (selectedTopic.difficulty || 1) ? '#F59E0B' : 'var(--text-muted)'}
                    />
                  ))}
                </div>
              </div>

              <div className="panel-section">
                <h4>Status</h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {selectedTopic.unlocked === false ? (
                    <>
                      <Lock size={14} color="var(--text-muted)" />
                      <span style={{ color: 'var(--text-muted)', fontSize: 'var(--font-sm)' }}>Locked</span>
                    </>
                  ) : (selectedMastery?.overall || selectedMastery?.score || 0) >= 80 ? (
                    <>
                      <CheckCircle size={14} color="var(--emerald)" />
                      <span style={{ color: 'var(--emerald)', fontSize: 'var(--font-sm)' }}>Completed</span>
                    </>
                  ) : (
                    <>
                      <span style={{ color: 'var(--blue)', fontSize: 'var(--font-sm)' }}>Available</span>
                    </>
                  )}
                </div>
              </div>

              {selectedTopic.unlocked !== false && (
                <div className="panel-section">
                  <h4>Mastery</h4>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: 'var(--font-sm)', color: 'var(--text-secondary)' }}>Progress</span>
                    <span style={{ fontSize: 'var(--font-sm)', fontWeight: 700, color: 'var(--blue-light)' }}>
                      {selectedMastery?.overall || selectedMastery?.score || 0}%
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${selectedMastery?.overall || selectedMastery?.score || 0}%` }}
                    />
                  </div>
                </div>
              )}

              {selectedTopic.description && (
                <div className="panel-section">
                  <h4>Description</h4>
                  <p style={{ fontSize: 'var(--font-sm)', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {selectedTopic.description}
                  </p>
                </div>
              )}

              {(selectedTopic.prerequisites || []).length > 0 && (
                <div className="panel-section">
                  <h4>Prerequisites</h4>
                  <div className="panel-prereq-list">
                    {selectedTopic.prerequisites.map((prereq, i) => {
                      const prereqTitle = typeof prereq === 'string'
                        ? topics.find((t) => t.id === prereq)?.title || prereq
                        : prereq.title || prereq.id;
                      return (
                        <div key={i} className="panel-prereq-item">
                          <CheckCircle size={12} color="var(--text-muted)" />
                          <span style={{ fontSize: 'var(--font-sm)' }}>{prereqTitle}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {selectedTopic.unlocked !== false && (
              <div className="panel-actions">
                <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => navigate('/learn')}>
                  Start Learning <ArrowRight size={16} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Empty state */}
        {topics.length === 0 && (
          <div style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: '12px',
          }}>
            <div style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: 'rgba(59,130,246,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Search size={28} color="var(--blue)" />
            </div>
            <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 700 }}>No topics found</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-sm)' }}>
              Topics will appear here once the backend is connected
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
