'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Card } from '@/components/UI/card'
import { Badge } from '@/components/UI/badge'
import { ScatterChart } from 'lucide-react'
import type { PCAResult } from '@/types/analysis'

const CLUSTER_COLORS = ['#22d3ee', '#a855f7', '#22c55e', '#f59e0b', '#ef4444']

interface PCAChartProps {
  data: PCAResult
}

export function PCAChart({ data }: PCAChartProps) {
  const totalVariance = data.varianceExplained[0] + data.varianceExplained[1]
  const plot = useMemo(() => {
    const width = 760
    const height = 430
    const margin = { top: 28, right: 42, bottom: 58, left: 64 }
    const innerWidth = width - margin.left - margin.right
    const innerHeight = height - margin.top - margin.bottom
    const minX = Math.min(...data.pc1)
    const maxX = Math.max(...data.pc1)
    const minY = Math.min(...data.pc2)
    const maxY = Math.max(...data.pc2)
    const xPad = Math.max(2, (maxX - minX) * 0.18)
    const yPad = Math.max(2, (maxY - minY) * 0.18)
    const xMin = Math.floor(minX - xPad)
    const xMax = Math.ceil(maxX + xPad)
    const yMin = Math.floor(minY - yPad)
    const yMax = Math.ceil(maxY + yPad)
    const scaleX = (value: number) => margin.left + ((value - xMin) / (xMax - xMin)) * innerWidth
    const scaleY = (value: number) => margin.top + innerHeight - ((value - yMin) / (yMax - yMin)) * innerHeight
    const clusters = Array.from(new Set(data.clusters)).sort((a, b) => a - b)

    return {
      width,
      height,
      margin,
      innerWidth,
      innerHeight,
      xMin,
      xMax,
      yMin,
      yMax,
      zeroX: scaleX(0),
      zeroY: scaleY(0),
      clusters,
      points: data.labels.map((label, index) => ({
        id: `${label}-${index}`,
        label,
        x: scaleX(data.pc1[index] ?? 0),
        y: scaleY(data.pc2[index] ?? 0),
        cluster: data.clusters[index] ?? 0,
        color: CLUSTER_COLORS[(data.clusters[index] ?? 0) % CLUSTER_COLORS.length],
      })),
    }
  }, [data])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.4 }}
    >
      <Card className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg p-2 bg-cyan/10">
              <ScatterChart className="h-5 w-5 text-cyan" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">PCA Analysis</h3>
              <p className="text-sm text-muted-foreground">Principal component clustering</p>
            </div>
          </div>
          <Badge variant="outline" className="font-mono">
            {totalVariance.toFixed(1)}% variance
          </Badge>
        </div>
        <div className="overflow-x-auto rounded-lg bg-background/40 p-2">
          <svg
            viewBox={`0 0 ${plot.width} ${plot.height}`}
            className="h-[420px] min-w-[680px] w-full"
            role="img"
            aria-label="PCA scatter plot by sample cluster"
          >
            <rect width={plot.width} height={plot.height} fill="transparent" />
            {Array.from({ length: 5 }, (_, index) => plot.yMin + ((plot.yMax - plot.yMin) / 4) * index).map((tick) => {
              const y = plot.margin.top + plot.innerHeight - ((tick - plot.yMin) / (plot.yMax - plot.yMin)) * plot.innerHeight
              return (
                <g key={`y-${tick}`}>
                  <line x1={plot.margin.left} x2={plot.width - plot.margin.right} y1={y} y2={y} stroke="currentColor" className="text-border" opacity="0.45" />
                  <text x={plot.margin.left - 14} y={y + 4} textAnchor="end" className="fill-muted-foreground text-xs">{tick.toFixed(0)}</text>
                </g>
              )
            })}
            {Array.from({ length: 5 }, (_, index) => plot.xMin + ((plot.xMax - plot.xMin) / 4) * index).map((tick) => {
              const x = plot.margin.left + ((tick - plot.xMin) / (plot.xMax - plot.xMin)) * plot.innerWidth
              return (
                <g key={`x-${tick}`}>
                  <line x1={x} x2={x} y1={plot.margin.top} y2={plot.margin.top + plot.innerHeight} stroke="currentColor" className="text-border" opacity="0.28" />
                  <text x={x} y={plot.height - 20} textAnchor="middle" className="fill-muted-foreground text-xs">{tick.toFixed(0)}</text>
                </g>
              )
            })}
            <line x1={plot.margin.left} x2={plot.width - plot.margin.right} y1={plot.zeroY} y2={plot.zeroY} stroke="currentColor" className="text-muted-foreground" opacity="0.42" />
            <line x1={plot.zeroX} x2={plot.zeroX} y1={plot.margin.top} y2={plot.margin.top + plot.innerHeight} stroke="currentColor" className="text-muted-foreground" opacity="0.42" />

            {plot.points.map((point) => (
              <circle
                key={point.id}
                cx={point.x}
                cy={point.y}
                r="7"
                fill={point.color}
                stroke="currentColor"
                className="text-foreground"
                strokeWidth="1.5"
                opacity="0.9"
              >
                <title>{point.label}</title>
              </circle>
            ))}

            <g transform={`translate(${plot.width - 176} ${plot.margin.top + 12})`}>
              <rect width="140" height={Math.max(42, plot.clusters.length * 24 + 18)} rx="4" fill="black" opacity="0.18" />
              {plot.clusters.map((cluster, index) => (
                <g key={cluster} transform={`translate(18 ${22 + index * 24})`}>
                  <circle r="6" fill={CLUSTER_COLORS[cluster % CLUSTER_COLORS.length]} stroke="white" strokeOpacity="0.7" />
                  <text x="24" y="4" className="fill-muted-foreground text-xs">Cluster {cluster + 1}</text>
                </g>
              ))}
            </g>

            <text x={plot.width / 2} y={plot.height - 4} textAnchor="middle" className="fill-muted-foreground text-sm">
              PC1 ({data.varianceExplained[0].toFixed(1)}% variance)
            </text>
            <text transform={`translate(20 ${plot.height / 2}) rotate(-90)`} textAnchor="middle" className="fill-muted-foreground text-sm">
              PC2 ({data.varianceExplained[1].toFixed(1)}% variance)
            </text>
          </svg>
        </div>
        
        {/* Variance explained bars */}
        <div className="mt-4 grid grid-cols-3 gap-4">
          {data.varianceExplained.map((variance, i) => (
            <div key={i} className="text-center">
              <div className="text-xs text-muted-foreground mb-1">PC{i + 1}</div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <motion.div
                  className="h-full"
                  style={{ backgroundColor: CLUSTER_COLORS[i] }}
                  initial={{ width: 0 }}
                  animate={{ width: `${variance}%` }}
                  transition={{ delay: 0.5 + i * 0.1, duration: 0.5 }}
                />
              </div>
              <div className="text-xs font-mono text-muted-foreground mt-1">{variance.toFixed(1)}%</div>
            </div>
          ))}
        </div>
      </Card>
    </motion.div>
  )
}
