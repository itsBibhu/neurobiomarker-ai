'use client'

import { motion } from 'framer-motion'
import { Brain, Dna, Microscope, Network } from 'lucide-react'

export function Hero() {
  return (
    <section className="relative py-16 overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 scientific-grid opacity-30" />
      <div className="absolute top-0 left-1/4 w-96 h-96 gradient-radial-cyan opacity-30" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 gradient-radial-purple opacity-30" />

      <div className="container mx-auto px-4 relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-4xl mx-auto"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </span>
            <span className="text-sm text-primary font-medium">Advanced Biomarker Discovery Platform</span>
          </motion.div>

          {/* Title */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
            <span className="text-balance">
              Unlock Neurological
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-purple to-primary text-glow-cyan">
                Disease Biomarkers
              </span>
              <br />
              with AI
            </span>
          </h1>

          {/* Description */}
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto text-balance">
            Upload your RNA-seq or microarray data and instantly receive disease predictions, 
            biomarker candidates, and comprehensive visualizations powered by machine learning.
          </p>

          {/* Features */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {[
              { icon: Brain, label: "Alzheimer's", color: 'text-purple' },
              { icon: Dna, label: "Parkinson's", color: 'text-cyan' },
              { icon: Microscope, label: 'ALS', color: 'text-amber' },
              { icon: Network, label: "Huntington's", color: 'text-green' },
            ].map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + i * 0.1 }}
                className="glass-card rounded-xl p-4 flex flex-col items-center gap-2"
              >
                <item.icon className={`h-6 w-6 ${item.color}`} />
                <span className="text-sm font-medium text-foreground">{item.label}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
