'use client'

import { motion } from 'framer-motion'
import { Card } from '@/components/UI/card'
import { Badge } from '@/components/UI/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/UI/table'
import { ArrowUp, ArrowDown, Award, BookOpen, GitBranch } from 'lucide-react'
import type { BiomarkerCandidate } from '@/types/analysis'
import { cn } from '@/lib/utils'

interface BiomarkerTableProps {
  biomarkers: BiomarkerCandidate[]
}

export function BiomarkerTable({ biomarkers }: BiomarkerTableProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
      <Card className="glass-card p-6 overflow-hidden">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg p-2 bg-amber/10">
              <Award className="h-5 w-5 text-amber" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Biomarker Candidates</h3>
              <p className="text-sm text-muted-foreground">Top ranked genes with diagnostic potential</p>
            </div>
          </div>
          <Badge variant="secondary">{biomarkers.length} candidates</Badge>
        </div>

        <div className="rounded-lg border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent bg-secondary/30">
                  <TableHead className="w-12 text-xs">Rank</TableHead>
                  <TableHead className="text-xs">Gene</TableHead>
                  <TableHead className="text-xs">Log FC</TableHead>
                  <TableHead className="text-xs">Score</TableHead>
                  <TableHead className="text-xs">Confidence</TableHead>
                  <TableHead className="text-xs">Literature</TableHead>
                  <TableHead className="text-xs">Pathways</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {biomarkers.slice(0, 10).map((biomarker, index) => (
                  <motion.tr
                    key={biomarker.gene.symbol}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-secondary/30 transition-colors"
                  >
                    <TableCell className="font-mono text-xs">
                      <span className={cn(
                        'inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold',
                        index === 0 && 'bg-amber/20 text-amber',
                        index === 1 && 'bg-foreground/20 text-foreground',
                        index === 2 && 'bg-amber/10 text-amber/70',
                        index > 2 && 'bg-secondary text-muted-foreground'
                      )}>
                        {biomarker.rank}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div>
                        <span className="font-mono font-semibold text-foreground">{biomarker.gene.symbol}</span>
                        <p className="text-xs text-muted-foreground truncate max-w-[200px]">{biomarker.gene.name}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {biomarker.gene.logFC > 0 ? (
                          <ArrowUp className="h-3 w-3 text-green" />
                        ) : (
                          <ArrowDown className="h-3 w-3 text-destructive" />
                        )}
                        <span className={cn(
                          'font-mono text-xs',
                          biomarker.gene.logFC > 0 ? 'text-green' : 'text-destructive'
                        )}>
                          {biomarker.gene.logFC.toFixed(2)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-primary to-cyan"
                            style={{ width: `${biomarker.score * 100}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono text-muted-foreground">
                          {(biomarker.score * 100).toFixed(0)}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={cn(
                          'text-xs font-mono',
                          biomarker.confidence > 0.8 && 'border-green/50 text-green',
                          biomarker.confidence <= 0.8 && biomarker.confidence > 0.6 && 'border-amber/50 text-amber',
                          biomarker.confidence <= 0.6 && 'border-destructive/50 text-destructive'
                        )}
                      >
                        {(biomarker.confidence * 100).toFixed(0)}%
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <BookOpen className="h-3 w-3" />
                        {biomarker.literatureSupport}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <GitBranch className="h-3 w-3" />
                        {biomarker.associatedPathways.length}
                      </div>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </Card>
    </motion.div>
  )
}
