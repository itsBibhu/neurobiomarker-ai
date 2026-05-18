'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Card } from '@/components/UI/card'
import { Flame } from 'lucide-react'
import type { VolcanoPlotData } from '@/types/analysis'

interface VolcanoPlotChartProps {
  data: VolcanoPlotData
}

export function VolcanoPlotChart({ data }: VolcanoPlotChartProps) {
  const plot = useMemo(() => {
    const width = 760
    const height = 430
    const margin = { top: 26, right: 34, bottom: 58, left: 62 }
    const innerWidth = width - margin.left - margin.right
    const innerHeight = height - margin.top - margin.bottom
    const maxAbsLogFc = Math.max(6, ...data.genes.map((gene) => Math.abs(gene.logFC)))
    const xMin = -Math.ceil(maxAbsLogFc)
    const xMax = Math.ceil(maxAbsLogFc)
    const maxY = Math.max(10, ...data.genes.map((gene) => -Math.log10(Math.max(gene.pValue, 1e-8))))
    const yMax = Math.ceil(maxY)
    const pCutoffY = -Math.log10(data.thresholds.pValue)

    const scaleX = (value: number) => margin.left + ((value - xMin) / (xMax - xMin)) * innerWidth
    const scaleY = (value: number) => margin.top + innerHeight - (value / yMax) * innerHeight

    const points = data.genes.map((gene, index) => {
      const yValue = -Math.log10(Math.max(gene.pValue, 1e-8))
      const isUpregulated = gene.isSignificant && gene.logFC > data.thresholds.logFC
      const isDownregulated = gene.isSignificant && gene.logFC < -data.thresholds.logFC

      return {
        id: `${gene.symbol}-${index}`,
        x: scaleX(gene.logFC),
        y: scaleY(yValue),
        r: isUpregulated || isDownregulated ? 4.1 : 2.5,
        color: isUpregulated ? '#22c55e' : isDownregulated ? '#ff3b3b' : '#7a7f86',
        opacity: isUpregulated || isDownregulated ? 0.88 : 0.34,
        label: gene.symbol,
      }
    })

    return {
      width,
      height,
      margin,
      innerWidth,
      innerHeight,
      xMin,
      xMax,
      yMax,
      pCutoffY: scaleY(pCutoffY),
      leftCutoffX: scaleX(-data.thresholds.logFC),
      rightCutoffX: scaleX(data.thresholds.logFC),
      zeroX: scaleX(0),
      points,
    }
  }, [data])

  const stats = useMemo(() => {
    const significant = data.genes.filter(g => g.isSignificant)
    const upregulated = significant.filter(g => g.logFC > data.thresholds.logFC)
    const downregulated = significant.filter(g => g.logFC < -data.thresholds.logFC)
    
    return {
      total: data.genes.length,
      significant: significant.length,
      upregulated: upregulated.length,
      downregulated: downregulated.length,
    }
  }, [data])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.6 }}
    >
      <Card className="glass-card p-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-lg bg-destructive/10 p-2">
            <Flame className="h-5 w-5 text-destructive" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Volcano Plot</h3>
            <p className="text-sm text-muted-foreground">Differential expression significance</p>
          </div>
        </div>

        <div className="mb-6 overflow-x-auto rounded-lg bg-background/40 p-2">
          <svg
            viewBox={`0 0 ${plot.width} ${plot.height}`}
            className="h-[420px] min-w-[680px] w-full"
            role="img"
            aria-label="Volcano plot showing log fold change against negative log p-value"
          >
            <rect width={plot.width} height={plot.height} fill="transparent" />
            {[0, 2, 4, 6, 8, 10].filter((tick) => tick <= plot.yMax).map((tick) => {
              const y = plot.margin.top + plot.innerHeight - (tick / plot.yMax) * plot.innerHeight
              return (
                <g key={`y-${tick}`}>
                  <line x1={plot.margin.left} x2={plot.width - plot.margin.right} y1={y} y2={y} stroke="currentColor" className="text-border" opacity="0.45" />
                  <text x={plot.margin.left - 16} y={y + 4} textAnchor="end" className="fill-muted-foreground text-xs">{tick}</text>
                </g>
              )
            })}
            {[plot.xMin, Math.ceil(plot.xMin / 2), 0, Math.floor(plot.xMax / 2), plot.xMax].map((tick) => {
              const x = plot.margin.left + ((tick - plot.xMin) / (plot.xMax - plot.xMin)) * plot.innerWidth
              return (
                <g key={`x-${tick}`}>
                  <line x1={x} x2={x} y1={plot.margin.top} y2={plot.margin.top + plot.innerHeight} stroke="currentColor" className="text-border" opacity="0.25" />
                  <text x={x} y={plot.height - 20} textAnchor="middle" className="fill-muted-foreground text-xs">{tick}</text>
                </g>
              )
            })}
            <line x1={plot.margin.left} x2={plot.width - plot.margin.right} y1={plot.margin.top + plot.innerHeight} y2={plot.margin.top + plot.innerHeight} stroke="currentColor" className="text-muted-foreground" opacity="0.55" />
            <line x1={plot.zeroX} x2={plot.zeroX} y1={plot.margin.top} y2={plot.margin.top + plot.innerHeight} stroke="currentColor" className="text-muted-foreground" opacity="0.42" />
            <line x1={plot.leftCutoffX} x2={plot.leftCutoffX} y1={plot.margin.top} y2={plot.margin.top + plot.innerHeight} stroke="currentColor" className="text-muted-foreground" strokeDasharray="10 10" opacity="0.5" />
            <line x1={plot.rightCutoffX} x2={plot.rightCutoffX} y1={plot.margin.top} y2={plot.margin.top + plot.innerHeight} stroke="currentColor" className="text-muted-foreground" strokeDasharray="10 10" opacity="0.5" />
            <line x1={plot.margin.left} x2={plot.width - plot.margin.right} y1={plot.pCutoffY} y2={plot.pCutoffY} stroke="currentColor" className="text-muted-foreground" strokeDasharray="10 10" opacity="0.5" />

            {plot.points.map((point) => (
              <circle key={point.id} cx={point.x} cy={point.y} r={point.r} fill={point.color} opacity={point.opacity}>
                <title>{point.label}</title>
              </circle>
            ))}

            <g transform={`translate(${plot.width - 210} ${plot.margin.top + 12})`}>
              <rect width="178" height="82" rx="4" fill="black" opacity="0.18" />
              {[
                ['Not Significant', '#7a7f86'],
                ['Upregulated', '#22c55e'],
                ['Downregulated', '#ff3b3b'],
              ].map(([label, color], index) => (
                <g key={label} transform={`translate(18 ${20 + index * 24})`}>
                  <circle r="5" fill={color} />
                  <text x="24" y="4" className="fill-muted-foreground text-xs">{label}</text>
                </g>
              ))}
            </g>

            <text x={plot.width / 2} y={plot.height - 4} textAnchor="middle" className="fill-muted-foreground text-sm">Log2 Fold Change</text>
            <text transform={`translate(20 ${plot.height / 2}) rotate(-90)`} textAnchor="middle" className="fill-muted-foreground text-sm">-Log10(p-value)</text>
          </svg>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-secondary/50 rounded-lg p-3 text-center">
            <p className="text-xs text-muted-foreground mb-1">Total Genes</p>
            <p className="text-lg font-semibold text-foreground">{stats.total}</p>
          </div>
          <div className="bg-secondary/50 rounded-lg p-3 text-center">
            <p className="text-xs text-muted-foreground mb-1">Significant</p>
            <p className="text-lg font-semibold text-foreground">{stats.significant}</p>
          </div>
          <div className="bg-green/10 rounded-lg p-3 text-center">
            <p className="text-xs text-muted-foreground mb-1">Upregulated</p>
            <p className="text-lg font-semibold text-green">{stats.upregulated}</p>
          </div>
          <div className="bg-destructive/10 rounded-lg p-3 text-center">
            <p className="text-xs text-muted-foreground mb-1">Downregulated</p>
            <p className="text-lg font-semibold text-destructive">{stats.downregulated}</p>
          </div>
        </div>
      </Card>
    </motion.div>
  )
}
