import React, { useEffect, useRef, useState } from 'react';
import { Plus, Link as LinkIcon, Trash2, Save, RotateCcw } from 'lucide-react';
import Button from './Button.jsx';

const NODE_COLORS = {
  suspect: { border: 'border-[#E63946]', tag: 'text-[#E63946] bg-[#E63946]/15', label: 'Suspect' },
  evidence: { border: 'border-[#D4AF37]', tag: 'text-[#D4AF37] bg-[#D4AF37]/15', label: 'Evidence' },
  event: { border: 'border-sky-400', tag: 'text-sky-300 bg-sky-500/15', label: 'Event' },
  location: { border: 'border-emerald-400', tag: 'text-emerald-300 bg-emerald-500/15', label: 'Location' },
  note: { border: 'border-purple-400', tag: 'text-purple-300 bg-purple-500/15', label: 'Note' },
};

export default function InvestigationBoard({
  initialBoard,
  suspects = [],
  evidence = [],
  onSave,
}) {
  const [nodes, setNodes] = useState(initialBoard?.nodes || []);
  const [connections, setConnections] = useState(initialBoard?.connections || []);
  const [draggingId, setDraggingId] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [connectFromId, setConnectFromId] = useState(null);
  const [noteLabel, setNoteLabel] = useState('');
  const [saving, setSaving] = useState(false);
  const boardRef = useRef(null);

  useEffect(() => {
    if (initialBoard) {
      setNodes(initialBoard.nodes || []);
      setConnections(initialBoard.connections || []);
    }
  }, [initialBoard]);

  const addItemNode = (type, refId, label, subtitle = '') => {
    if (refId && nodes.some((n) => n.type === type && n.refId === refId)) return;
    const idx = nodes.length;
    const x = 40 + (idx % 4) * 210;
    const y = 40 + Math.floor(idx / 4) * 140;
    setNodes((prev) => [
      ...prev,
      {
        nodeId: `node-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        refId,
        label: label.slice(0, 140),
        subtitle: subtitle.slice(0, 300),
        x,
        y,
      },
    ]);
  };

  const addCustomNote = (e) => {
    e.preventDefault();
    if (!noteLabel.trim()) return;
    addItemNode('note', null, noteLabel.trim(), 'Custom Observation');
    setNoteLabel('');
  };

  const removeNode = (nodeId) => {
    setNodes((prev) => prev.filter((n) => n.nodeId !== nodeId));
    setConnections((prev) =>
      prev.filter((c) => c.fromNodeId !== nodeId && c.toNodeId !== nodeId)
    );
    if (connectFromId === nodeId) setConnectFromId(null);
  };

  const handleNodePointerDown = (e, node) => {
    if (e.target.closest('button')) return;
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setDraggingId(node.nodeId);
    setDragOffset({
      x: e.clientX - rect.left - node.x,
      y: e.clientY - rect.top - node.y,
    });
  };

  const handlePointerMove = (e) => {
    if (!draggingId) return;
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(8, Math.min(rect.width - 190, e.clientX - rect.left - dragOffset.x));
    const y = Math.max(8, Math.min(rect.height - 96, e.clientY - rect.top - dragOffset.y));
    setNodes((prev) => prev.map((n) => (n.nodeId === draggingId ? { ...n, x, y } : n)));
  };

  const handlePointerUp = () => {
    setDraggingId(null);
  };

  const handleConnectClick = (nodeId) => {
    if (!connectFromId) {
      setConnectFromId(nodeId);
      return;
    }
    if (connectFromId === nodeId) {
      setConnectFromId(null);
      return;
    }
    const exists = connections.some(
      (c) =>
        (c.fromNodeId === connectFromId && c.toNodeId === nodeId) ||
        (c.fromNodeId === nodeId && c.toNodeId === connectFromId)
    );
    if (!exists) {
      setConnections((prev) => [
        ...prev,
        {
          connectionId: `conn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          fromNodeId: connectFromId,
          toNodeId: nodeId,
          label: '',
          color: '#E63946',
        },
      ]);
    }
    setConnectFromId(null);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({ nodes, connections });
    } finally {
      setSaving(false);
    }
  };

  const getNodeCenter = (nodeId) => {
    const n = nodes.find((item) => item.nodeId === nodeId);
    if (!n) return null;
    return { x: n.x + 90, y: n.y + 42 };
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#303B48] bg-[#1B2430] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <select
            defaultValue=""
            onChange={(e) => {
              const s = suspects.find((item) => item._id === e.target.value);
              if (s) addItemNode('suspect', s._id, s.name, s.occupation);
              e.target.value = '';
            }}
            className="rounded-lg border border-[#303B48] bg-[#0B0F14] px-3 py-2 text-xs text-[#F5F5F5]"
          >
            <option value="">+ Add Suspect</option>
            {suspects.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            defaultValue=""
            onChange={(e) => {
              const ev = evidence.find((item) => item._id === e.target.value);
              if (ev) addItemNode('evidence', ev._id, ev.title, ev.timestamp || ev.evidenceType);
              e.target.value = '';
            }}
            className="rounded-lg border border-[#303B48] bg-[#0B0F14] px-3 py-2 text-xs text-[#F5F5F5] max-w-[200px]"
          >
            <option value="">+ Add Evidence</option>
            {evidence.map((ev) => (
              <option key={ev._id} value={ev._id}>
                {ev.title}
              </option>
            ))}
          </select>

          <form onSubmit={addCustomNote} className="flex items-center gap-1.5">
            <input
              type="text"
              value={noteLabel}
              onChange={(e) => setNoteLabel(e.target.value)}
              placeholder="Add custom clue/note..."
              className="rounded-lg border border-[#303B48] bg-[#0B0F14] px-3 py-2 text-xs text-[#F5F5F5] placeholder:text-[#A0AAB5] w-44 sm:w-52"
            />
            <Button type="submit" variant="secondary" size="sm">
              <Plus className="h-3.5 w-3.5" />
              Pin
            </Button>
          </form>
        </div>

        <div className="flex items-center gap-2">
          {connectFromId && (
            <button
              onClick={() => setConnectFromId(null)}
              className="rounded-lg border border-[#E63946]/50 bg-[#E63946]/15 px-3 py-1.5 text-xs text-[#E63946]"
            >
              Cancel Link
            </button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setNodes([]);
              setConnections([]);
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear
          </Button>
          <Button variant="gold" size="sm" loading={saving} onClick={handleSave}>
            <Save className="h-3.5 w-3.5" />
            Save Board
          </Button>
        </div>
      </div>

      {/* Canvas */}
      <div
        ref={boardRef}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="relative h-[540px] w-full overflow-hidden rounded-xl border border-[#303B48] bg-[#0B0F14] investigation-grid-bg select-none"
      >
        {nodes.length === 0 && (
          <div className="pointer-events-none flex h-full flex-col items-center justify-center text-center px-6">
            <LinkIcon className="h-10 w-10 text-[#303B48] mb-3" />
            <p className="font-display text-base text-[#A0AAB5]">
              Your Investigation Board is empty
            </p>
            <p className="mt-1 text-xs text-[#A0AAB5]/80 max-w-md">
              Pin suspects, evidence, or personal notes above. Drag cards anywhere and click the link icon to draw red-string connections between clues.
            </p>
          </div>
        )}

        {/* SVG Connections */}
        <svg className="pointer-events-none absolute inset-0 h-full w-full">
          {connections.map((conn) => {
            const from = getNodeCenter(conn.fromNodeId);
            const to = getNodeCenter(conn.toNodeId);
            if (!from || !to) return null;
            return (
              <line
                key={conn.connectionId}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={conn.color || '#E63946'}
                strokeWidth="2.5"
                strokeDasharray="6 4"
                opacity="0.85"
              />
            );
          })}
        </svg>

        {/* Pinned Cards */}
        {nodes.map((node) => {
          const style = NODE_COLORS[node.type] || NODE_COLORS.note;
          const isSource = connectFromId === node.nodeId;
          return (
            <div
              key={node.nodeId}
              onPointerDown={(e) => handleNodePointerDown(e, node)}
              style={{ left: `${node.x}px`, top: `${node.y}px` }}
              className={`absolute w-[180px] cursor-grab active:cursor-grabbing rounded-lg border-2 ${
                isSource ? 'border-[#D4AF37] ring-2 ring-[#D4AF37]/40' : style.border
              } bg-[#1B2430] p-3 shadow-dossier`}
            >
              <div className="flex items-center justify-between gap-1 mb-1.5">
                <span className={`rounded px-1.5 py-0.5 font-evidence text-[9px] uppercase tracking-wider ${style.tag}`}>
                  {style.label}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleConnectClick(node.nodeId)}
                    title={isSource ? 'Cancel connection' : 'Connect to another card'}
                    className={`rounded p-1 transition-colors ${
                      isSource
                        ? 'bg-[#D4AF37] text-[#0B0F14]'
                        : 'text-[#A0AAB5] hover:text-white hover:bg-[#303B48]'
                    }`}
                  >
                    <LinkIcon className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => removeNode(node.nodeId)}
                    title="Remove card"
                    className="rounded p-1 text-[#A0AAB5] hover:text-[#E63946] hover:bg-[#303B48]"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <p className="text-xs font-semibold text-[#F5F5F5] line-clamp-2 leading-snug">
                {node.label}
              </p>
              {node.subtitle && (
                <p className="mt-1 text-[10px] text-[#A0AAB5] truncate">{node.subtitle}</p>
              )}
            </div>
          );
        })}
      </div>

      {connections.length > 0 && (
        <div className="flex flex-wrap gap-2 text-xs text-[#A0AAB5]">
          <span className="font-evidence text-[#D4AF37]">
            {connections.length} connection{connections.length === 1 ? '' : 's'} pinned
          </span>
        </div>
      )}
    </div>
  );
}
