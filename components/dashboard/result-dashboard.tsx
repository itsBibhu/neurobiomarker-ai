'use client'

import { motion } from 'framer-motion'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/UI/tabs'
import { PredictionCard } from '@/components/prediction/prediction-card'
import { BiomarkerTable } from '@/components/biomarkers/biomarker-table'
import { DEGStats } from '@/components/charts/deg-stats'
import { HeatmapChart } from '@/components/charts/heatmap-chart'
import { VolcanoPlotChart } from '@/components/charts/volcano-plot'
import { PCAChart } from '@/components/charts/pca-chart'
import { GeneNetworkGraph } from '@/components/network/gene-network'
import { PathwayEnrichmentCard } from '@/components/charts/pathway-enrichment'
import { SHAPChart } from '@/components/charts/shap-chart'
import { Button } from '@/components/UI/button'
import { RefreshCw, FileJson, FileSpreadsheet } from 'lucide-react'
import type { AnalysisResult } from '@/types/analysis'

interface ResultsDashboardProps {
  result: AnalysisResult
  onReset: () => void
}

export function ResultsDashboard({ result, onReset }: ResultsDashboardProps) {
  const handleExport = (format: 'json' | 'csv') => {
    if (format === 'json') {
      const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `neurobiomarker_analysis_${result.id}.json`
      a.click()
      URL.revokeObjectURL(url)
    } else {
      // Export biomarkers as CSV
      const headers = ['Rank', 'Gene', 'LogFC', 'P-Value', 'Score', 'Confidence']
      const rows = result.biomarkers.map(b => [
        b.rank,
        b.gene.symbol,
        b.gene.logFC.toFixed(4),
        b.gene.pValue.toFixed(6),
        b.score.toFixed(4),
        b.confidence.toFixed(4)
      ])
      const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `biomarkers_${result.id}.csv`
      a.click()
      URL.revokeObjectURL(url)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Analysis Results</h2>
          <p className="text-muted-foreground">
            {result.datasetName} | {result.sampleCount} samples | {result.geneCount} genes
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => handleExport('csv')}>
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleExport('json')}>
            <FileJson className="h-4 w-4 mr-2" />
            Export JSON
          </Button>
          <Button variant="outline" size="sm" onClick={onReset}>
            <RefreshCw className="h-4 w-4 mr-2" />
            New Analysis
          </Button>
        </div>
      </div>

      {/* Main content with tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <div className="sticky top-0 z-20 -mx-4 overflow-x-auto border-y border-border/40 bg-background/95 px-4 py-3 backdrop-blur md:top-0">
          <TabsList className="glass h-auto min-w-max">
            <TabsTrigger value="overview" className="px-3 py-2 text-base">Overview</TabsTrigger>
            <TabsTrigger value="biomarkers" className="px-3 py-2 text-base">Biomarkers</TabsTrigger>
            <TabsTrigger value="visualizations" className="px-3 py-2 text-base">Visualizations</TabsTrigger>
            <TabsTrigger value="network" className="px-3 py-2 text-base">Network</TabsTrigger>
            <TabsTrigger value="pathways" className="px-3 py-2 text-base">Pathways</TabsTrigger>
          </TabsList>
        </div>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <PredictionCard prediction={result.prediction} />
            <DEGStats data={result.degResult} />
          </div>
          <BiomarkerTable biomarkers={result.biomarkers.slice(0, 10)} />
          <SHAPChart data={result.shapExplanations} />
        </TabsContent>

        {/* Biomarkers Tab */}
        <TabsContent value="biomarkers" className="space-y-6">
          <BiomarkerTable biomarkers={result.biomarkers} />
          <div className="grid lg:grid-cols-2 gap-6">
            <SHAPChart data={result.shapExplanations} />
            <PredictionCard prediction={result.prediction} />
          </div>
        </TabsContent>

        {/* Visualizations Tab */}
        <TabsContent value="visualizations" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <VolcanoPlotChart data={result.volcanoPlot} />
            <PCAChart data={result.pca} />
          </div>
          <HeatmapChart data={result.heatmap} />
          <DEGStats data={result.degResult} />
        </TabsContent>

        {/* Network Tab */}
        <TabsContent value="network" className="space-y-6">
          <GeneNetworkGraph data={result.network} />
          <div className="grid lg:grid-cols-2 gap-6">
            <PCAChart data={result.pca} />
            <SHAPChart data={result.shapExplanations} />
          </div>
        </TabsContent>

        {/* Pathways Tab */}
        <TabsContent value="pathways" className="space-y-6">
          <PathwayEnrichmentCard pathways={result.pathways} />
          <div className="grid lg:grid-cols-2 gap-6">
            <HeatmapChart data={result.heatmap} />
            <VolcanoPlotChart data={result.volcanoPlot} />
          </div>
        </TabsContent>
      </Tabs>
    </motion.div>
  )
}
