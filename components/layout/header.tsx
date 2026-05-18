'use client'

import { motion } from 'framer-motion'
import { Activity, Brain, Dna, Sparkles } from 'lucide-react'

export function Header() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative z-10"
    >
      <div className="glass border-b border-border/50">
        <div className="w-full px-4 py-4 sm:px-6 lg:px-7">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 rounded-xl bg-primary/20 blur-lg" />
                <div className="relative rounded-xl bg-gradient-to-br from-primary/20 to-purple/20 p-2.5">
                  <Brain className="h-6 w-6 text-primary" />
                </div>
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-foreground">
                  Neuro<span className="text-primary">BioMarker</span>
                  <span className="ml-1 text-purple">AI</span>
                </h1>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  AI-Powered Neuroinformatics Platform
                </p>
              </div>
            </div>

            <div className="hidden items-center gap-6 md:flex">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <div className="h-2 w-2 animate-pulse rounded-full bg-green" />
                <span>ML Models Ready</span>
              </div>
              <div className="flex items-center gap-2">
                <Dna className="h-4 w-4 text-cyan" />
                <Activity className="h-4 w-4 text-purple" />
                <Sparkles className="h-4 w-4 text-amber" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.header>
  )
}
