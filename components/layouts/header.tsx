'use client'

import { motion } from 'framer-motion'
import { Brain, Dna, Activity, Sparkles } from 'lucide-react'

export function Header() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative z-10"
    >
      <div className="glass border-b border-border/50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 rounded-xl blur-lg" />
                <div className="relative rounded-xl bg-gradient-to-br from-primary/20 to-purple/20 p-2.5">
                  <Brain className="h-6 w-6 text-primary" />
                </div>
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground tracking-tight">
                  Neuro<span className="text-primary">BioMarker</span>
                  <span className="text-purple ml-1">AI</span>
                </h1>
                <p className="text-[10px] text-muted-foreground tracking-wider uppercase">
                  AI-Powered Neuroinformatics Platform
                </p>
              </div>
            </div>

            {/* Status indicators */}
            <div className="hidden md:flex items-center gap-6">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-green animate-pulse" />
                  <span>ML Models Ready</span>
                </div>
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
