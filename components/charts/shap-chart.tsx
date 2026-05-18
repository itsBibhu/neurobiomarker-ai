'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Card } from '@/components/UI/card'
import { Lightbulb } from 'lucide-react'
import type { SHAPExplanation } from '@/types/analysis'

interface SHAPChartProps {
  data: SHAPExplanation[]
}

export function SHAPChart({ data }: SHAPChartProps) {
  const sortedData = useMemo(() => 
    [...data].sort((a, b) => Math.abs(b.shapValue) - Math.abs(a.shapValue)).slice(0, 12),
  [data])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.7 }}
    >
      <Card className="glass-card p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="rounded-lg p-2 bg-amber/10">
            <Lightbulb className="h-5 w-5 text-amber" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">SHAP Explanations</h3>
            <p className="text-sm text-muted-foreground">Feature contribution to prediction</p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-6 mb-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-green" />
            <span className="text-muted-foreground">Positive impact (increases risk)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-destructive" />
            <span className="text-muted-foreground">Negative impact (decreases risk)</span>
          </div>
        </div>

        <div className="space-y-2">
          {sortedData.map((item) => (
            <div key={item.gene} className="flex items-center gap-3">
              <div className="w-20 text-sm font-mono text-muted-foreground truncate">{item.gene}</div>
              <div className="flex-1 h-6 bg-secondary/50 rounded overflow-hidden flex items-center">
                <motion.div
                  className={`h-full ${item.shapValue > 0 ? 'bg-green' : 'bg-destructive'}`}
                  style={{ width: `${Math.abs(item.shapValue) * 100}%` }}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.abs(item.shapValue) * 100}%` }}
                  transition={{ delay: 0.1 }}
                />
              </div>
              <div className="w-16 text-sm text-right text-muted-foreground font-mono">{item.shapValue.toFixed(4)}</div>
            </div>
          ))}
        </div>
      </Card>
    </motion.div>
  )
}
