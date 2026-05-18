'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Card } from '@/components/UI/card'
import { Badge } from '@/components/UI/badge'
import { Button } from '@/components/UI/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/UI/tabs'
import { GitBranch, ChevronRight } from 'lucide-react'
import type { PathwayEnrichment } from '@/types/analysis'
import { cn } from '@/lib/utils'

interface PathwayEnrichmentCardProps {
  pathways: PathwayEnrichment[]
}

const CATEGORY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  biological_process: { bg: 'bg-cyan/10', text: 'text-cyan', border: 'border-cyan/20' },
  cellular_component: { bg: 'bg-purple/10', text: 'text-purple', border: 'border-purple/20' },
  molecular_function: { bg: 'bg-green/10', text: 'text-green', border: 'border-green/20' },
  kegg: { bg: 'bg-amber/10', text: 'text-amber', border: 'border-amber/20' },
  reactome: { bg: 'bg-destructive/10', text: 'text-destructive', border: 'border-destructive/20' },
}

export function PathwayEnrichmentCard({ pathways }: PathwayEnrichmentCardProps) {
  const [expanded, setExpanded] = useState<string | null>(null)

  const categories = {
    all: pathways,
    go: pathways.filter(p => ['biological_process', 'cellular_component', 'molecular_function'].includes(p.category)),
    kegg: pathways.filter(p => p.category === 'kegg'),
    reactome: pathways.filter(p => p.category === 'reactome'),
  }

  const renderPathway = (pathway: PathwayEnrichment, index: number) => {
    const colors = CATEGORY_COLORS[pathway.category] || CATEGORY_COLORS.biological_process
    const isExpanded = expanded === pathway.id

    return (
      <motion.div
        key={pathway.id}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.05 }}
        className={cn(
          'rounded-lg border p-4 transition-all cursor-pointer',
          colors.border,
          isExpanded ? 'bg-secondary/30' : 'hover:bg-secondary/20'
        )}
        onClick={() => setExpanded(isExpanded ? null : pathway.id)}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="outline" className={cn('text-[10px]', colors.text, colors.border)}>
                {pathway.category.replace('_', ' ')}
              </Badge>
              <span className="text-[10px] text-muted-foreground font-mono">{pathway.id}</span>
            </div>
            <h4 className="font-medium text-foreground text-sm truncate">{pathway.name}</h4>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <p className="text-xs text-muted-foreground">p-value</p>
              <p className={cn(
                'font-mono text-sm',
                pathway.pValue < 0.01 ? 'text-green' : pathway.pValue < 0.05 ? 'text-amber' : 'text-muted-foreground'
              )}>
                {pathway.pValue < 0.0001 ? '<0.0001' : pathway.pValue.toFixed(4)}
              </p>
            </div>
            <ChevronRight className={cn(
              'h-4 w-4 text-muted-foreground transition-transform',
              isExpanded && 'rotate-90'
            )} />
          </div>
        </div>

        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-4 pt-4 border-t border-border"
          >
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Adjusted p-value</p>
                <p className="font-mono text-sm">{pathway.adjPValue.toFixed(4)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Overlap Ratio</p>
                <p className="font-mono text-sm">{(pathway.overlapRatio * 100).toFixed(1)}%</p>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-2">Genes ({pathway.genes.length})</p>
              <div className="flex flex-wrap gap-1">
                {pathway.genes.slice(0, 10).map(gene => (
                  <Badge key={gene} variant="secondary" className="text-[10px] font-mono">
                    {gene}
                  </Badge>
                ))}
                {pathway.genes.length > 10 && (
                  <Badge variant="outline" className="text-[10px]">
                    +{pathway.genes.length - 10} more
                  </Badge>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.6 }}
    >
      <Card className="glass-card p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="rounded-lg p-2 bg-green/10">
            <GitBranch className="h-5 w-5 text-green" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Pathway Enrichment</h3>
            <p className="text-sm text-muted-foreground">Functional annotation analysis</p>
          </div>
        </div>

        <Tabs defaultValue="all">
          <TabsList className="mb-4">
            <TabsTrigger value="all">All ({categories.all.length})</TabsTrigger>
            <TabsTrigger value="go">GO ({categories.go.length})</TabsTrigger>
            <TabsTrigger value="kegg">KEGG ({categories.kegg.length})</TabsTrigger>
            <TabsTrigger value="reactome">Reactome ({categories.reactome.length})</TabsTrigger>
          </TabsList>

          {Object.entries(categories).map(([key, items]) => (
            <TabsContent key={key} value={key} className="space-y-3">
              {items.slice(0, 8).map((pathway, index) => renderPathway(pathway, index))}
              {items.length > 8 && (
                <Button variant="ghost" className="w-full text-muted-foreground">
                  Show {items.length - 8} more pathways
                </Button>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </Card>
    </motion.div>
  )
}
