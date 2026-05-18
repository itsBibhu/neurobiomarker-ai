'use client'

import { useState, useCallback } from 'react'
import type { AnalysisResponse, AnalysisResult, DatasetPreview, UploadProgress } from '@/types/analysis'

const ANALYSIS_STAGES = [
  { key: 'uploading', message: 'Uploading dataset to server...', duration: 500 },
  { key: 'preprocessing', message: 'Normalizing expression data...', duration: 800 },
  { key: 'deg', message: 'Performing differential expression analysis...', duration: 1000 },
  { key: 'biomarkers', message: 'Identifying biomarker candidates...', duration: 800 },
  { key: 'prediction', message: 'Running ML disease prediction models...', duration: 1200 },
  { key: 'network', message: 'Constructing gene interaction network...', duration: 600 },
  { key: 'visualization', message: 'Generating visualizations...', duration: 500 },
]

export function useAnalysis() {
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [progress, setProgress] = useState<UploadProgress | null>(null)
  const [result, setResult] = useState<AnalysisResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const runAnalysis = useCallback(async (file: File, preview: DatasetPreview) => {
    setIsAnalyzing(true)
    setError(null)
    setResult(null)

    try {
      // Simulate progress through stages
      let currentProgress = 0
      const progressIncrement = 100 / ANALYSIS_STAGES.length

      for (const stage of ANALYSIS_STAGES) {
        setProgress({
          stage: stage.key as UploadProgress['stage'],
          progress: currentProgress,
          message: stage.message,
        })

        await new Promise(resolve => setTimeout(resolve, stage.duration))
        currentProgress += progressIncrement
        
        setProgress({
          stage: stage.key as UploadProgress['stage'],
          progress: Math.min(currentProgress, 99),
          message: stage.message,
        })
      }

      // Make actual API call
      const formData = new FormData()
      formData.append('file', file)
      formData.append('datasetType', preview.detectedType)

      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => null)
        throw new Error(errorData?.error || errorData?.detail || 'Analysis failed')
      }

      const data = await response.json()
      
      setProgress({
        stage: 'complete',
        progress: 100,
        message: 'Analysis complete!',
      })

      setResult(data)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred during analysis'
      setError(message)
      setResult({ success: false, error: message })
      setProgress({
        stage: 'error',
        progress: 0,
        message,
      })
    } finally {
      setIsAnalyzing(false)
    }
  }, [])

  const resetAnalysis = useCallback(() => {
    setIsAnalyzing(false)
    setProgress(null)
    setResult(null)
    setError(null)
  }, [])

  return {
    isAnalyzing,
    progress,
    result,
    error,
    runAnalysis,
    resetAnalysis,
  }
}
