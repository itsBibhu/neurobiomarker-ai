'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Card } from '@/components/UI/card'
import { Grid3X3 } from 'lucide-react'
import type { HeatmapData } from '@/types/analysis'

interface HeatmapChartProps {
  data: HeatmapData
}

function valueToColor(value: number) {
  const clamped = Math.max(-6, Math.min(6, value))
  const ratio = (clamped + 6) / 12

  if (ratio < 0.5) {
    const t = ratio / 0.5
    const r = Math.round(37 + t * 14)
    const g = Math.round(82 + t * 45)
    const b = Math.round(214 - t * 178)
    return `rgb(${r}, ${g}, ${b})`
  }

  const t = (ratio - 0.5) / 0.5
  const r = Math.round(31 + t * 255)
  const g = Math.round(41 + t * 58)
  const b = Math.round(55 - t * 39)
  return `rgb(${r}, ${g}, ${b})`
}

export function HeatmapChart({ data }: HeatmapChartProps) {
  const heatmap = useMemo(() => {
    const genes = data.genes.slice(0, 22)
    const samples = data.samples.slice(0, 24)
    const values = genes.map((_, row) =>
      samples.map((_, column) => data.values[row]?.[column] ?? 0)
    )

    return { genes, samples, values }
  }, [data])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <Card className="glass-card p-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <Grid3X3 className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Expression Heatmap</h3>
            <p className="text-sm text-muted-foreground">Clustered gene expression patterns</p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg bg-background/40 p-4">
          <div className="grid min-w-[920px] grid-cols-[86px_1fr_82px] gap-4">
            <div className="pt-10">
              <div className="flex h-[392px] flex-col justify-between">
                {heatmap.genes.map((gene) => (
                  <div key={gene} className="h-4 truncate pr-2 text-right font-mono text-[10px] leading-4 text-muted-foreground">
                    {gene}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div
                className="grid h-[392px] overflow-hidden rounded-sm border border-border/50"
                style={{
                  gridTemplateColumns: `repeat(${heatmap.samples.length}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${heatmap.genes.length}, minmax(0, 1fr))`,
                }}
              >
                {heatmap.values.flatMap((row, rowIndex) =>
                  row.map((value, columnIndex) => (
                    <div
                      key={`${rowIndex}-${columnIndex}`}
                      className="min-h-3 min-w-6"
                      style={{ backgroundColor: valueToColor(value) }}
                      title={`${heatmap.genes[rowIndex]} / ${heatmap.samples[columnIndex]}: ${value.toFixed(2)}`}
                    />
                  ))
                )}
              </div>
              <div
                className="mt-3 grid gap-1"
                style={{ gridTemplateColumns: `repeat(${heatmap.samples.length}, minmax(0, 1fr))` }}
              >
                {heatmap.samples.map((sample) => (
                  <div
                    key={sample}
                    className="origin-top-left rotate-[-45deg] whitespace-nowrap font-mono text-[10px] text-muted-foreground"
                  >
                    {sample}
                  </div>
                ))}
              </div>
              <div className="mt-12 text-center text-sm text-muted-foreground">Samples</div>
            </div>

            <div className="grid grid-cols-[36px_1fr] items-center gap-2">
              <div className="flex flex-col items-center gap-2">
                <div className="text-sm text-muted-foreground">Z-score</div>
                <div
                  className="h-[300px] w-9 rounded-sm"
                  style={{
                    background: 'linear-gradient(to top, rgb(37,82,214), rgb(31,41,55), rgb(255,99,16), rgb(255,59,48))',
                  }}
                />
              </div>
              <div className="mt-8 flex h-[300px] flex-col justify-between text-xs text-muted-foreground">
                {[4, 2, 0, -2, -4, -6].map((tick) => (
                  <span key={tick}>{tick}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  )
}
