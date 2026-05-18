'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Card } from '@/components/UI/card'
import { Badge } from '@/components/UI/badge'
import { Network } from 'lucide-react'
import type { GeneNetwork } from '@/types/analysis'

interface GeneNetworkGraphProps {
  data: GeneNetwork
}

export function GeneNetworkGraph({ data }: GeneNetworkGraphProps) {
  const hubNodes = data.nodes.filter(n => n.type === 'hub')
  const biomarkerNodes = data.nodes.filter(n => n.type === 'biomarker')

  const nodePositions = useMemo(() => {
    const positions = new Map<string, { x: number, y: number }>();

    // Create a deterministic seeded random function based on a string so layout stays stable
    const pseudoRandom = (seedStr: string) => {
      let hash = 0;
      for (let i = 0; i < seedStr.length; i++) {
        hash = Math.imul(31, hash) + seedStr.charCodeAt(i) | 0;
      }
      return () => {
        hash = Math.imul(16807, hash) | 0;
        return (hash & 2147483647) / 2147483648;
      };
    };

    data.nodes.forEach((node) => {
      const random = pseudoRandom(node.id);
      let cx = 200;
      let cy = 200;

      if (node.type !== 'hub') {
        if (node.group === 1) { cx = 130; cy = 130; }
        else if (node.group === 2) { cx = 270; cy = 150; }
        else { cx = 200; cy = 270; }
      }

      const angle = random() * 2 * Math.PI;
      const dist = random() * (node.type === 'hub' ? 40 : 70);

      positions.set(node.id, {
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist
      });
    });

    return positions;
  }, [data.nodes]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.5 }}
    >
      <Card className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg p-2 bg-cyan/10">
              <Network className="h-5 w-5 text-cyan" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Gene Interaction Network</h3>
              <p className="text-sm text-muted-foreground">Relationship graph of key genes</p>
            </div>
          </div>
          <Badge variant="outline" className="font-mono">
            {data.nodes.length} nodes
          </Badge>
        </div>

        {/* Network visualization */}
        <div className="h-[400px] w-full bg-secondary/20 rounded-lg flex items-center justify-center mb-6 relative overflow-hidden border border-border/50">
          <svg viewBox="0 0 400 400" className="w-full h-full max-w-[400px] max-h-[400px]">
            <defs>
              <linearGradient id="edge-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="hsl(var(--cyan))" stopOpacity="0.4" />
                <stop offset="100%" stopColor="hsl(var(--purple))" stopOpacity="0.4" />
              </linearGradient>
            </defs>

            {/* Draw edges */}
            {data.edges.map((edge, i) => {
              const sourcePos = nodePositions.get(edge.source);
              const targetPos = nodePositions.get(edge.target);

              if (!sourcePos || !targetPos) return null;

              return (
                <line
                  key={`edge-${i}`}
                  x1={sourcePos.x}
                  y1={sourcePos.y}
                  x2={targetPos.x}
                  y2={targetPos.y}
                  stroke="url(#edge-grad)"
                  strokeWidth={Math.max(1, edge.weight * 3)}
                  className="transition-all duration-300 hover:stroke-cyan"
                />
              );
            })}

            {/* Draw nodes */}
            {data.nodes.map((node) => {
              const pos = nodePositions.get(node.id);
              if (!pos) return null;

              const isHub = node.type === 'hub';
              const isBiomarker = node.type === 'biomarker';

              const color = isBiomarker ? 'hsl(var(--purple))' : isHub ? 'hsl(var(--cyan))' : 'hsl(var(--primary))';
              const radius = 6 + (node.importance * 6);

              return (
                <g key={`node-${node.id}`} className="group cursor-pointer">
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={radius}
                    fill={color}
                    className="transition-all duration-300"
                    style={{ filter: 'drop-shadow(0 0 8px currentColor)' }}
                  />
                  <text
                    x={pos.x + 12}
                    y={pos.y + 4}
                    fill="currentColor"
                    fontSize="10"
                    className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 font-mono pointer-events-none"
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="absolute bottom-4 left-4 text-xs text-muted-foreground bg-background/80 p-2 rounded border border-border/50 backdrop-blur">
            <div className="flex items-center gap-2 mb-1"><div className="w-2 h-2 rounded-full bg-cyan" /> Hub Gene</div>
            <div className="flex items-center gap-2 mb-1"><div className="w-2 h-2 rounded-full bg-purple" /> Biomarker</div>
            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-primary" /> Regular Gene</div>
          </div>
        </div>

        {/* Node legend and statistics */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-3">Hub Genes ({hubNodes.length})</h4>
            <div className="space-y-2">
              {hubNodes.slice(0, 5).map((node) => (
                <div key={node.id} className="flex items-center justify-between text-sm p-2 bg-secondary/50 rounded">
                  <span className="font-mono text-cyan">{node.label}</span>
                  <span className="text-xs text-muted-foreground">importance: {node.importance.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-3">Biomarker Genes ({biomarkerNodes.length})</h4>
            <div className="space-y-2">
              {biomarkerNodes.slice(0, 5).map((node) => (
                <div key={node.id} className="flex items-center justify-between text-sm p-2 bg-secondary/50 rounded">
                  <span className="font-mono text-purple">{node.label}</span>
                  <span className="text-xs text-muted-foreground">importance: {node.importance.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  )
}
