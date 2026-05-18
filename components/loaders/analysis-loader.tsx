'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface AnalysisLoaderProps {
  stage: string
  progress: number
  message: string
}

const stages = [
  { key: 'uploading', label: 'Uploading Dataset' },
  { key: 'preprocessing', label: 'Preprocessing' },
  { key: 'deg', label: 'DEG Analysis' },
  { key: 'biomarkers', label: 'Biomarker Discovery' },
  { key: 'prediction', label: 'ML Prediction' },
  { key: 'network', label: 'Network Analysis' },
  { key: 'visualization', label: 'Generating Visuals' },
]

export function AnalysisLoader({ stage, progress, message }: AnalysisLoaderProps) {
  const currentStageIndex = stages.findIndex(s => s.key === stage)

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card rounded-2xl p-8 max-w-2xl mx-auto"
    >
      {/* DNA Helix Animation */}
      <div className="flex justify-center mb-8">
        <div className="relative w-24 h-24">
          {/* Rotating rings */}
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-primary/30"
            animate={{ rotateY: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            style={{ transformStyle: 'preserve-3d' }}
          />
          <motion.div
            className="absolute inset-2 rounded-full border-2 border-purple/30"
            animate={{ rotateY: -360 }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
            style={{ transformStyle: 'preserve-3d' }}
          />
          <motion.div
            className="absolute inset-4 rounded-full border-2 border-cyan/30"
            animate={{ rotateY: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            style={{ transformStyle: 'preserve-3d' }}
          />
          
          {/* Center pulse */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple glow-cyan" />
          </motion.div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-foreground">Analysis Progress</span>
          <span className="text-sm text-primary font-mono">{Math.round(progress)}%</span>
        </div>
        <div className="h-2 bg-secondary rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-primary via-purple to-primary"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      {/* Stage indicators */}
      <div className="grid grid-cols-7 gap-1 mb-6">
        {stages.map((s, index) => (
          <div key={s.key} className="flex flex-col items-center">
            <motion.div
              className={cn(
                'w-3 h-3 rounded-full transition-colors duration-300',
                index < currentStageIndex && 'bg-green',
                index === currentStageIndex && 'bg-primary glow-cyan',
                index > currentStageIndex && 'bg-secondary'
              )}
              animate={index === currentStageIndex ? { scale: [1, 1.2, 1] } : {}}
              transition={{ duration: 1, repeat: Infinity }}
            />
            <span className={cn(
              'text-[10px] mt-1 text-center leading-tight',
              index === currentStageIndex ? 'text-primary' : 'text-muted-foreground'
            )}>
              {s.label}
            </span>
          </div>
        ))}
      </div>

      {/* Current message */}
      <motion.p
        key={message}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center text-muted-foreground"
      >
        {message}
      </motion.p>
    </motion.div>
  )
}
