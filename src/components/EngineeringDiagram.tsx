import React from 'react';
import { DiagramSpec, DiagramType } from '../types/norik';

interface EngineeringDiagramProps {
  diagram: DiagramSpec;
  onCycleDiagram?: () => void;
  isGenerating?: boolean;
}

const DIAGRAM_LABELS: Record<DiagramType, string> = {
  'osi-layers': 'OSI 7-Layer Model',
  'os-process-states': 'OS Process State Machine',
  'system-pipeline': '5-Stage System Pipeline',
  'neural-network': 'Neural Network Architecture',
  'dsa-tree': 'Balanced Binary Search Tree',
};

export const EngineeringDiagram: React.FC<EngineeringDiagramProps> = ({
  diagram,
  onCycleDiagram,
  isGenerating = false,
}) => {
  return (
    <figure className="my-6 rounded-lg border border-[#e8e8e6] dark:border-[#2e2e2e] bg-[#fbfbfa] dark:bg-[#202020] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[#e8e8e6] dark:border-[#2e2e2e]">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-[#1f1f1d] dark:text-[#ebebea] truncate">
            {diagram.title}
          </div>
          <div className="text-xs text-[#6f6f6a] dark:text-[#9b9b96]">
            {DIAGRAM_LABELS[diagram.type]}
          </div>
        </div>
        {onCycleDiagram && (
          <button
            type="button"
            onClick={onCycleDiagram}
            disabled={isGenerating}
            className="px-3 py-1.5 text-xs font-medium rounded-md border border-[#dededc] dark:border-[#363636] bg-white dark:bg-[#262626] text-[#1f1f1d] dark:text-[#ebebea] hover:bg-[#f2f2ef] dark:hover:bg-[#2f2f2f] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
          >
            {isGenerating ? 'Generating…' : 'Cycle / AI Diagram'}
          </button>
        )}
      </div>

      <div className="p-4 sm:p-6 overflow-x-auto">
        {diagram.type === 'osi-layers' && <OsiLayersSvg />}
        {diagram.type === 'os-process-states' && <OsProcessStatesSvg />}
        {diagram.type === 'system-pipeline' && <SystemPipelineSvg />}
        {diagram.type === 'neural-network' && <NeuralNetworkSvg />}
        {diagram.type === 'dsa-tree' && <DsaTreeSvg />}
      </div>

      <figcaption className="px-4 py-2.5 text-xs text-[#6f6f6a] dark:text-[#9b9b96] border-t border-[#e8e8e6] dark:border-[#2e2e2e] bg-[#f7f7f5] dark:bg-[#1c1c1c]">
        {diagram.caption}
      </figcaption>
    </figure>
  );
};

function OsiLayersSvg() {
  const layers = [
    { num: 'L7', name: 'Application', proto: 'HTTP/3, DNS, gRPC', pdu: 'Data' },
    { num: 'L6', name: 'Presentation', proto: 'TLS 1.3, Protobuf, UTF-8', pdu: 'Data' },
    { num: 'L5', name: 'Session', proto: 'RPC, NetBIOS, Checkpoints', pdu: 'Data' },
    { num: 'L4', name: 'Transport', proto: 'TCP, UDP, QUIC Ports', pdu: 'Segment' },
    { num: 'L3', name: 'Network', proto: 'IPv4/IPv6, BGP, OSPF', pdu: 'Packet' },
    { num: 'L2', name: 'Data Link', proto: 'Ethernet 802.3, MAC, FCS', pdu: 'Frame' },
    { num: 'L1', name: 'Physical', proto: 'Fiber, QAM, 10GbE Signals', pdu: 'Bits' },
  ];

  return (
    <svg
      viewBox="0 0 680 310"
      className="w-full max-w-[680px] mx-auto h-auto text-[#1f1f1d] dark:text-[#ebebea]"
      role="img"
      aria-label="OSI 7-Layer Protocol Stack Diagram"
    >
      <defs>
        <marker
          id="norik-arrow-osi"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" opacity="0.6" />
        </marker>
      </defs>

      {layers.map((layer, idx) => {
        const y = 12 + idx * 41;
        const isLower = idx >= 3;
        return (
          <g key={layer.num}>
            <rect
              x="24"
              y={y}
              width="480"
              height="33"
              rx="6"
              className={
                isLower
                  ? 'fill-white dark:fill-[#262626] stroke-[#d6d6d2] dark:stroke-[#3a3a3a]'
                  : 'fill-[#f4f4f1] dark:fill-[#222222] stroke-[#dededc] dark:stroke-[#333333]'
              }
              strokeWidth="1"
            />
            <text
              x="40"
              y={y + 21}
              className="fill-[#2563eb] dark:fill-[#60a5fa] font-mono text-[11px] font-semibold"
            >
              {layer.num}
            </text>
            <text
              x="76"
              y={y + 21}
              className="fill-current text-[12px] font-semibold"
            >
              {layer.name}
            </text>
            <text
              x="210"
              y={y + 21}
              className="fill-[#6f6f6a] dark:fill-[#9b9b96] font-mono text-[11px]"
            >
              {layer.proto}
            </text>
            <text
              x="490"
              y={y + 21}
              textAnchor="end"
              className="fill-[#52524e] dark:fill-[#b3b3ae] font-mono text-[10.5px]"
            >
              {layer.pdu}
            </text>
          </g>
        );
      })}

      {/* Encapsulation flow arrow on right */}
      <line
        x1="548"
        y1="26"
        x2="548"
        y2="282"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1.5"
        markerEnd="url(#norik-arrow-osi)"
      />
      <text
        x="564"
        y="138"
        className="fill-[#1f1f1d] dark:fill-[#ebebea] text-[11px] font-semibold"
      >
        Encapsulation
      </text>
      <text
        x="564"
        y="156"
        className="fill-[#6f6f6a] dark:fill-[#9b9b96] font-mono text-[10px]"
      >
        + Header / L2 FCS
      </text>
      <text
        x="564"
        y="174"
        className="fill-[#6f6f6a] dark:fill-[#9b9b96] font-mono text-[10px]"
      >
        MTU = 1500 B
      </text>
    </svg>
  );
}

function OsProcessStatesSvg() {
  return (
    <svg
      viewBox="0 0 680 250"
      className="w-full max-w-[680px] mx-auto h-auto text-[#1f1f1d] dark:text-[#ebebea]"
      role="img"
      aria-label="Operating System 5-State Process Lifecycle Diagram"
    >
      <defs>
        <marker
          id="norik-arrow-os"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" opacity="0.65" />
        </marker>
      </defs>

      {/* Arrows */}
      {/* New -> Ready */}
      <line x1="112" y1="74" x2="184" y2="74" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.5" markerEnd="url(#norik-arrow-os)" />
      <text x="148" y="64" textAnchor="middle" className="fill-[#6f6f6a] dark:fill-[#9b9b96] font-mono text-[10px]">admitted</text>

      {/* Ready -> Running */}
      <path d="M 294 64 Q 340 42 384 64" fill="none" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.5" markerEnd="url(#norik-arrow-os)" />
      <text x="340" y="42" textAnchor="middle" className="fill-[#2563eb] dark:fill-[#60a5fa] font-mono text-[10px]">dispatch</text>

      {/* Running -> Ready */}
      <path d="M 384 86 Q 340 108 294 86" fill="none" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" strokeDasharray="4 3" markerEnd="url(#norik-arrow-os)" />
      <text x="340" y="114" textAnchor="middle" className="fill-[#6f6f6a] dark:fill-[#9b9b96] font-mono text-[10px]">interrupt</text>

      {/* Running -> Terminated */}
      <line x1="496" y1="74" x2="564" y2="74" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.5" markerEnd="url(#norik-arrow-os)" />
      <text x="530" y="64" textAnchor="middle" className="fill-[#6f6f6a] dark:fill-[#9b9b96] font-mono text-[10px]">exit()</text>

      {/* Running -> Waiting */}
      <path d="M 440 100 Q 440 182 396 196" fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.5" markerEnd="url(#norik-arrow-os)" />
      <text x="488" y="162" textAnchor="middle" className="fill-[#6f6f6a] dark:fill-[#9b9b96] font-mono text-[10px]">I/O wait / lock</text>

      {/* Waiting -> Ready */}
      <path d="M 284 196 Q 240 182 240 102" fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.5" markerEnd="url(#norik-arrow-os)" />
      <text x="190" y="162" textAnchor="middle" className="fill-[#6f6f6a] dark:fill-[#9b9b96] font-mono text-[10px]">I/O complete</text>

      {/* Nodes */}
      {[
        { x: 16, y: 48, w: 94, label: 'New', sub: 'fork()' },
        { x: 188, y: 48, w: 104, label: 'Ready', sub: 'Run Queue' },
        { x: 388, y: 48, w: 106, label: 'Running', sub: 'On CPU Core', accent: true },
        { x: 568, y: 48, w: 96, label: 'Terminated', sub: 'Reaped PCB' },
        { x: 286, y: 170, w: 108, label: 'Waiting', sub: 'Blocked Queue' },
      ].map((n) => (
        <g key={n.label}>
          <rect
            x={n.x}
            y={n.y}
            width={n.w}
            height="52"
            rx="8"
            className={
              n.accent
                ? 'fill-[#eff6ff] dark:fill-[#1d2b40] stroke-[#2563eb] dark:stroke-[#60a5fa]'
                : 'fill-white dark:fill-[#262626] stroke-[#d6d6d2] dark:stroke-[#3a3a3a]'
            }
            strokeWidth={n.accent ? '1.5' : '1'}
          />
          <text
            x={n.x + n.w / 2}
            y={n.y + 23}
            textAnchor="middle"
            className="fill-current text-[12px] font-semibold"
          >
            {n.label}
          </text>
          <text
            x={n.x + n.w / 2}
            y={n.y + 39}
            textAnchor="middle"
            className="fill-[#6f6f6a] dark:fill-[#9b9b96] font-mono text-[9.5px]"
          >
            {n.sub}
          </text>
        </g>
      ))}
    </svg>
  );
}

function SystemPipelineSvg() {
  const stages = [
    { id: '01', title: 'Ingress / IF', detail: 'Fetch & Frame' },
    { id: '02', title: 'Decode / Parse', detail: 'Header & Lookup' },
    { id: '03', title: 'Execute / ALU', detail: 'Core Transform' },
    { id: '04', title: 'Memory / Cache', detail: 'TLB & Buffer' },
    { id: '05', title: 'Commit / ACK', detail: 'Writeback' },
  ];

  return (
    <svg
      viewBox="0 0 680 185"
      className="w-full max-w-[680px] mx-auto h-auto text-[#1f1f1d] dark:text-[#ebebea]"
      role="img"
      aria-label="5-Stage Engineering System Pipeline Diagram"
    >
      <defs>
        <marker
          id="norik-arrow-pipe"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" opacity="0.6" />
        </marker>
      </defs>

      {stages.map((s, idx) => {
        const x = 16 + idx * 132;
        return (
          <g key={s.id}>
            <rect
              x={x}
              y="32"
              width="112"
              height="68"
              rx="8"
              className={
                idx === 2
                  ? 'fill-[#eff6ff] dark:fill-[#1d2b40] stroke-[#2563eb] dark:stroke-[#60a5fa]'
                  : 'fill-white dark:fill-[#262626] stroke-[#d6d6d2] dark:stroke-[#3a3a3a]'
              }
              strokeWidth={idx === 2 ? '1.5' : '1'}
            />
            <text
              x={x + 12}
              y="52"
              className="fill-[#2563eb] dark:fill-[#60a5fa] font-mono text-[10px] font-semibold"
            >
              STAGE {s.id}
            </text>
            <text x={x + 12} y="70" className="fill-current text-[11.5px] font-semibold">
              {s.title}
            </text>
            <text
              x={x + 12}
              y="86"
              className="fill-[#6f6f6a] dark:fill-[#9b9b96] font-mono text-[9.5px]"
            >
              {s.detail}
            </text>

            {idx < stages.length - 1 && (
              <line
                x1={x + 112}
                y1="66"
                x2={x + 130}
                y2="66"
                stroke="currentColor"
                strokeOpacity="0.55"
                strokeWidth="1.5"
                markerEnd="url(#norik-arrow-pipe)"
              />
            )}
          </g>
        );
      })}

      {/* Feedback path */}
      <path
        d="M 600 100 L 600 144 L 72 144 L 72 104"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1.4"
        strokeDasharray="5 4"
        markerEnd="url(#norik-arrow-pipe)"
      />
      <rect
        x="230"
        y="132"
        width="218"
        height="24"
        rx="4"
        className="fill-[#f7f7f5] dark:fill-[#1c1c1c] stroke-[#e2e2df] dark:stroke-[#333333]"
        strokeWidth="1"
      />
      <text
        x="339"
        y="148"
        textAnchor="middle"
        className="fill-[#6f6f6a] dark:fill-[#9b9b96] font-mono text-[10px]"
      >
        Feedback / Forwarding & Backpressure
      </text>
    </svg>
  );
}

function NeuralNetworkSvg() {
  const layers = [
    { x: 96, nodes: [48, 108, 168], label: 'Input x', sub: 'd_in' },
    { x: 266, nodes: [32, 82, 132, 182], label: 'Hidden h(1)', sub: 'ReLU(W1x+b1)' },
    { x: 436, nodes: [32, 82, 132, 182], label: 'Hidden h(2)', sub: 'LayerNorm' },
    { x: 590, nodes: [78, 138], label: 'Output y', sub: 'Softmax' },
  ];

  const edges: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  for (let l = 0; l < layers.length - 1; l++) {
    for (const y1 of layers[l].nodes) {
      for (const y2 of layers[l + 1].nodes) {
        edges.push({ x1: layers[l].x, y1, x2: layers[l + 1].x, y2 });
      }
    }
  }

  return (
    <svg
      viewBox="0 0 680 236"
      className="w-full max-w-[680px] mx-auto h-auto text-[#1f1f1d] dark:text-[#ebebea]"
      role="img"
      aria-label="Layered Neural Network and Computation DAG Diagram"
    >
      {edges.map((e, i) => (
        <line
          key={i}
          x1={e.x1}
          y1={e.y1}
          x2={e.x2}
          y2={e.y2}
          stroke="currentColor"
          strokeOpacity="0.16"
          strokeWidth="1.1"
        />
      ))}

      {layers.map((layer, lIdx) => (
        <g key={layer.label}>
          {layer.nodes.map((cy, nIdx) => (
            <circle
              key={`${lIdx}-${nIdx}`}
              cx={layer.x}
              cy={cy}
              r="14"
              className={
                lIdx === 3
                  ? 'fill-[#eff6ff] dark:fill-[#1d2b40] stroke-[#2563eb] dark:stroke-[#60a5fa]'
                  : 'fill-white dark:fill-[#262626] stroke-[#c7c7c2] dark:stroke-[#454545]'
              }
              strokeWidth="1.5"
            />
          ))}
          <text
            x={layer.x}
            y="212"
            textAnchor="middle"
            className="fill-current text-[11px] font-semibold"
          >
            {layer.label}
          </text>
          <text
            x={layer.x}
            y="227"
            textAnchor="middle"
            className="fill-[#6f6f6a] dark:fill-[#9b9b96] font-mono text-[9.5px]"
          >
            {layer.sub}
          </text>
        </g>
      ))}
    </svg>
  );
}

function DsaTreeSvg() {
  const nodes = [
    { id: '40', x: 340, y: 40, bf: '0', accent: true },
    { id: '20', x: 200, y: 112, bf: '0' },
    { id: '60', x: 480, y: 112, bf: '-1' },
    { id: '10', x: 130, y: 184, bf: '0' },
    { id: '30', x: 270, y: 184, bf: '0' },
    { id: '50', x: 410, y: 184, bf: '0' },
    { id: '75', x: 550, y: 184, bf: '0' },
  ];

  const links = [
    [340, 40, 200, 112],
    [340, 40, 480, 112],
    [200, 112, 130, 184],
    [200, 112, 270, 184],
    [480, 112, 410, 184],
    [480, 112, 550, 184],
  ];

  return (
    <svg
      viewBox="0 0 680 232"
      className="w-full max-w-[680px] mx-auto h-auto text-[#1f1f1d] dark:text-[#ebebea]"
      role="img"
      aria-label="Height-Balanced AVL Binary Search Tree Diagram"
    >
      {links.map(([x1, y1, x2, y2], idx) => (
        <line
          key={idx}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke="currentColor"
          strokeOpacity="0.32"
          strokeWidth="1.5"
        />
      ))}

      {nodes.map((n) => (
        <g key={n.id}>
          <circle
            cx={n.x}
            cy={n.y}
            r="22"
            className={
              n.accent
                ? 'fill-[#eff6ff] dark:fill-[#1d2b40] stroke-[#2563eb] dark:stroke-[#60a5fa]'
                : 'fill-white dark:fill-[#262626] stroke-[#c7c7c2] dark:stroke-[#454545]'
            }
            strokeWidth="1.5"
          />
          <text
            x={n.x}
            y={n.y + 4}
            textAnchor="middle"
            className="fill-current font-mono text-[12px] font-semibold"
          >
            {n.id}
          </text>
          <text
            x={n.x + 28}
            y={n.y - 10}
            className="fill-[#6f6f6a] dark:fill-[#9b9b96] font-mono text-[9.5px]"
          >
            bf:{n.bf}
          </text>
        </g>
      ))}
    </svg>
  );
}
