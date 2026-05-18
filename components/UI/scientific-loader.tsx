'use client'

import { motion } from 'framer-motion'

interface DNAHelixProps {
  className?: string
}

export function DNAHelix({ className = '' }: DNAHelixProps) {
  return (
    <div className={`relative ${className}`}>
      <div className="flex flex-col gap-2">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="flex items-center justify-between"
            animate={{
              rotateZ: [0, 180, 360],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              delay: i * 0.1,
              ease: 'linear',
            }}
          >
            <div className="h-2 w-2 rounded-full bg-cyan-400" />
            <div className="h-[2px] w-8 bg-gradient-to-r from-cyan-400 to-purple-500" />
            <div className="h-2 w-2 rounded-full bg-purple-500" />
          </motion.div>
        ))}
      </div>
    </div>
  )
}