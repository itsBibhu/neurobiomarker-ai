'use client'

import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Header } from '@/components/layout/header'
import { Hero } from '@/components/layout/hero'
import { DatasetUpload } from '@/components/upload/dataset-upload'
import { DatasetPreviewTable } from '@/components/upload/dataset-preview'
import { AnalysisLoader } from '@/components/loaders/analysis-loader'
import { ResultsDashboard } from '@/components/dashboard/result-dashboard'
import { Button } from '@/components/UI/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/UI/tabs'
import { Card } from '@/components/UI/card'
import { useAnalysis } from '@/hooks/use-analysis'
import { Sparkles, FlaskConical, Dna, FileSpreadsheet } from 'lucide-react'
import type { DatasetPreview } from '@/types/analysis'

export default function HomePage() {
  const [datasetType, setDatasetType] = useState<'rnaseq' | 'microarray'>('rnaseq')
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<DatasetPreview | null>(null)

  const { isAnalyzing, progress, result, error, runAnalysis, resetAnalysis } = useAnalysis()

  const handleUpload = useCallback((file: File, datasetPreview: DatasetPreview) => {
    setUploadedFile(file)
    setPreview(datasetPreview)
  }, [])

  const handleAnalyze = useCallback(() => {
    if (uploadedFile && preview) {
      runAnalysis(uploadedFile, preview)
    }
  }, [uploadedFile, preview, runAnalysis])

  const handleReset = useCallback(() => {
    setUploadedFile(null)
    setPreview(null)
    resetAnalysis()
  }, [resetAnalysis])

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="relative">
        <AnimatePresence mode="wait">
          {/* Show results if analysis is complete */}
          {result?.success && result.analysis && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full px-4 py-8 sm:px-6 lg:px-7"
            >
              <ResultsDashboard result={result.analysis} onReset={handleReset} />
            </motion.div>
          )}

          {result && !result.success && (
            <motion.div
              key="analysis-error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="container mx-auto px-4 py-16"
            >
              <Card className="glass-card mx-auto max-w-2xl p-8 text-center">
                <h2 className="mb-3 text-2xl font-bold text-foreground">Analysis Failed</h2>
                <p className="text-destructive">{result.error || 'Analysis failed'}</p>
                <Button onClick={handleReset} className="mt-6">
                  New Analysis
                </Button>
              </Card>
            </motion.div>
          )}

          {/* Show loader if analyzing */}
          {isAnalyzing && progress && (
            <motion.div
              key="analyzing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="container mx-auto px-4 py-16"
            >
              <AnalysisLoader
                stage={progress.stage}
                progress={progress.progress}
                message={progress.message}
              />
            </motion.div>
          )}

          {/* Show upload interface if not analyzing and no results */}
          {!result && !isAnalyzing && (
            <motion.div
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Hero />

              <section className="container mx-auto px-4 pb-16">
                <div className="max-w-4xl mx-auto space-y-8">
                  {/* Upload Section */}
                  <Card className="glass-card p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="rounded-lg p-2 bg-primary/10">
                        <FlaskConical className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h2 className="font-semibold text-foreground">Upload Your Dataset</h2>
                        <p className="text-sm text-muted-foreground">Select your data type and upload for analysis</p>
                      </div>
                    </div>

                    <Tabs value={datasetType} onValueChange={(v) => setDatasetType(v as 'rnaseq' | 'microarray')}>
                      <TabsList className="mb-6">
                        <TabsTrigger value="rnaseq" className="gap-2">
                          <Dna className="h-4 w-4" />
                          RNA-seq
                        </TabsTrigger>
                        <TabsTrigger value="microarray" className="gap-2">
                          <FileSpreadsheet className="h-4 w-4" />
                          Microarray
                        </TabsTrigger>
                      </TabsList>

                      <TabsContent value="rnaseq">
                        <DatasetUpload
                          datasetType="rnaseq"
                          onUpload={handleUpload}
                          isDisabled={isAnalyzing}
                          selectedFileName={uploadedFile?.name}
                          onClear={handleReset}
                        />
                      </TabsContent>
                      <TabsContent value="microarray">
                        <DatasetUpload
                          datasetType="microarray"
                          onUpload={handleUpload}
                          isDisabled={isAnalyzing}
                          selectedFileName={uploadedFile?.name}
                          onClear={handleReset}
                        />
                      </TabsContent>
                    </Tabs>
                  </Card>

                  {/* Preview Section */}
                  <AnimatePresence>
                    {preview && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                      >
                        <DatasetPreviewTable preview={preview} />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Analyze Button */}
                  {preview && !isAnalyzing && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex justify-center"
                    >
                      <Button
                        size="lg"
                        onClick={handleAnalyze}
                        className="gap-2 px-8 py-6 text-lg font-semibold bg-gradient-to-r from-primary to-purple hover:from-primary/90 hover:to-purple/90 glow-cyan"
                      >
                        <Sparkles className="h-5 w-5" />
                        Analyze Dataset
                      </Button>
                    </motion.div>
                  )}

                  {/* Error display */}
                  {error && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-center"
                    >
                      {error}
                    </motion.div>
                  )}

                  {/* Features Section */}
                  <div className="grid md:grid-cols-3 gap-6 pt-8">
                    {[
                      {
                        title: 'Instant Analysis',
                        description: 'Upload and analyze your data in seconds with our optimized pipeline',
                        icon: Sparkles,
                        color: 'text-cyan',
                      },
                      {
                        title: 'ML Predictions',
                        description: 'XGBoost, Random Forest, and SVM models for accurate disease prediction',
                        icon: FlaskConical,
                        color: 'text-purple',
                      },
                      {
                        title: 'Rich Visualizations',
                        description: 'Interactive heatmaps, volcano plots, PCA, and gene networks',
                        icon: Dna,
                        color: 'text-green',
                      },
                    ].map((feature, i) => (
                      <motion.div
                        key={feature.title}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + i * 0.1 }}
                        className="glass-card rounded-xl p-6"
                      >
                        <feature.icon className={`h-8 w-8 ${feature.color} mb-4`} />
                        <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
                        <p className="text-sm text-muted-foreground">{feature.description}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">

              <div>
                <h3 className="font-bold text-foreground tracking-wide">NEUROGENE <span className="font-light">TECHNOLOGIES</span></h3>
                <p className="text-xs text-muted-foreground mt-1">
                  AI-Powered Neuroinformatics Platform
                </p>
              </div>
            </div>
            <div className="text-center md:text-right">
              <p className="text-sm text-muted-foreground">
                &copy; 2026 Neurogene Technologies. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
