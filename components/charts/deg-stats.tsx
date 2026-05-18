'use client'

import { motion } from 'framer-motion'
import { Card } from '@/components/UI/card'
import { Badge } from '@/components/UI/badge'
import { ArrowUp, ArrowDown, TrendingUp, TrendingDown } from 'lucide-react'
import type { DEGResult } from '@/types/analysis'

interface DEGStatsProps {
  data: DEGResult
}

export function DEGStats({ data }: DEGStatsProps) {
  const stats = [
    {
      label: 'Total Genes',
      value: data.total.toLocaleString(),
      icon: null,
      color: 'text-foreground',
      bg: 'bg-secondary',
    },
    {
      label: 'Significant DEGs',
      value: data.significantCount.toLocaleString(),
      icon: null,
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
    {
      label: 'Upregulated',
      value: data.upregulated.length.toLocaleString(),
      icon: TrendingUp,
      color: 'text-green',
      bg: 'bg-green/10',
    },
    {
      label: 'Downregulated',
      value: data.downregulated.length.toLocaleString(),
      icon: TrendingDown,
      color: 'text-destructive',
      bg: 'bg-destructive/10',
    },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
    >
      <Card className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-semibold text-foreground">Differential Expression Summary</h3>
          <Badge variant="secondary" className="font-mono">
            FDR &lt; 0.05
          </Badge>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className={`rounded-xl p-4 ${stat.bg}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">{stat.label}</span>
                {stat.icon && <stat.icon className={`h-4 w-4 ${stat.color}`} />}
              </div>
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Top DEGs Preview */}
        <div className="grid md:grid-cols-2 gap-4">
          {/* Top Upregulated */}
          <div className="rounded-lg border border-green/20 p-4">
            <div className="flex items-center gap-2 mb-3">
              <ArrowUp className="h-4 w-4 text-green" />
              <span className="text-sm font-medium text-green">Top Upregulated</span>
            </div>
            <div className="space-y-2">
              {data.upregulated.slice(0, 5).map((gene, i) => (
                <div key={gene.symbol} className="flex items-center justify-between text-sm">
                  <span className="font-mono text-foreground">{gene.symbol}</span>
                  <span className="text-xs text-green font-mono">+{gene.logFC.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Top Downregulated */}
          <div className="rounded-lg border border-destructive/20 p-4">
            <div className="flex items-center gap-2 mb-3">
              <ArrowDown className="h-4 w-4 text-destructive" />
              <span className="text-sm font-medium text-destructive">Top Downregulated</span>
            </div>
            <div className="space-y-2">
              {data.downregulated.slice(0, 5).map((gene, i) => (
                <div key={gene.symbol} className="flex items-center justify-between text-sm">
                  <span className="font-mono text-foreground">{gene.symbol}</span>
                  <span className="text-xs text-destructive font-mono">{gene.logFC.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  )
}
