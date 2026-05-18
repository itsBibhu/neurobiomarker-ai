'use client'

import { motion } from 'framer-motion'
import { Card } from '@/components/UI/card'
import { Badge } from '@/components/UI/badge'
import { Progress } from '@/components/UI/progress'
import { Brain, Activity, Shield, TrendingUp } from 'lucide-react'
import type { PredictionResult } from '@/types/analysis'

const DISEASE_INFO: Record<string, { label: string; color: string; icon: typeof Brain }> = {
  alzheimers: { label: "Alzheimer's Disease", color: 'text-purple', icon: Brain },
  parkinsons: { label: "Parkinson's Disease", color: 'text-cyan', icon: Activity },
  als: { label: 'ALS', color: 'text-amber', icon: Shield },
  huntingtons: { label: "Huntington's Disease", color: 'text-green', icon: TrendingUp },
}

interface PredictionCardProps {
  prediction: PredictionResult
}

export function PredictionCard({ prediction }: PredictionCardProps) {
  const diseaseInfo = DISEASE_INFO[prediction.disease] || DISEASE_INFO.alzheimers
  const Icon = diseaseInfo.icon
  const probabilityPercent = Math.round(prediction.probability * 100)
  const confidencePercent = Math.round(prediction.confidence * 100)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="glass-card p-6 overflow-hidden relative">
        {/* Background glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        
        <div className="relative">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl p-3 bg-gradient-to-br from-primary/20 to-purple/20">
                <Icon className={`h-6 w-6 ${diseaseInfo.color}`} />
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Disease Prediction</h3>
                <p className={`text-xl font-bold ${diseaseInfo.color}`}>{diseaseInfo.label}</p>
              </div>
            </div>
            <Badge variant="outline" className="font-mono">
              {prediction.modelType}
            </Badge>
          </div>

          {/* Prediction Score */}
          <div className="mb-6">
            <div className="flex justify-between items-end mb-2">
              <span className="text-sm text-muted-foreground">Prediction Probability</span>
              <span className="text-3xl font-bold text-primary text-glow-cyan">{probabilityPercent}%</span>
            </div>
            <Progress value={probabilityPercent} className="h-3" />
          </div>

          {/* Confidence Score */}
          <div className="mb-6">
            <div className="flex justify-between items-end mb-2">
              <span className="text-sm text-muted-foreground">Model Confidence</span>
              <span className="text-xl font-semibold text-foreground">{confidencePercent}%</span>
            </div>
            <Progress value={confidencePercent} className="h-2" />
          </div>

          {/* Top Contributing Genes */}
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3">Top Contributing Genes</h4>
            <div className="space-y-2">
              {prediction.topGenes.slice(0, 5).map((item, index) => (
                <div key={item.gene} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-4">{index + 1}</span>
                  <span className="text-sm font-mono text-foreground flex-1">{item.gene}</span>
                  <div className="w-24 h-1.5 bg-secondary rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-primary to-purple"
                      initial={{ width: 0 }}
                      animate={{ width: `${item.importance * 100}%` }}
                      transition={{ delay: index * 0.1, duration: 0.5 }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground w-12 text-right">
                    {(item.importance * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  )
}
