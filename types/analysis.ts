export type DiseaseType = 'alzheimers' | 'parkinsons' | 'als' | 'huntingtons'

export interface Gene {
  id: string
  symbol: string
  name: string
  logFC: number
  pValue: number
  adjPValue: number
  expression: number
  isSignificant: boolean
  importance?: number
}

export interface BiomarkerCandidate {
  gene: Gene
  rank: number
  score: number
  confidence: number
  associatedPathways: string[]
  literatureSupport: number
}

export interface DEGResult {
  upregulated: Gene[]
  downregulated: Gene[]
  total: number
  significantCount: number
}

export interface PathwayEnrichment {
  id: string
  name: string
  source: string
  pValue: number
  adjPValue: number
  overlapRatio: number
  genes: string[]
  category: 'biological_process' | 'cellular_component' | 'molecular_function' | 'kegg' | 'reactome'
}

export interface PCAResult {
  pc1: number[]
  pc2: number[]
  pc3: number[]
  varianceExplained: [number, number, number]
  labels: string[]
  clusters: number[]
}

export interface NetworkNode {
  id: string
  label: string
  type: 'gene' | 'hub' | 'biomarker'
  importance: number
  group: number
}

export interface NetworkEdge {
  source: string
  target: string
  weight: number
  type: 'coexpression' | 'interaction' | 'regulation'
}

export interface GeneNetwork {
  nodes: NetworkNode[]
  edges: NetworkEdge[]
}

export interface PredictionResult {
  disease: DiseaseType
  probability: number
  confidence: number
  topGenes: { gene: string; importance: number }[]
  modelType: 'XGBoost' | 'RandomForest' | 'SVM'
}

export interface SHAPExplanation {
  gene: string
  shapValue: number
  baseValue: number
  contribution: 'positive' | 'negative'
}

export interface HeatmapData {
  genes: string[]
  samples: string[]
  values: number[][]
  clusters: {
    genes: number[]
    samples: number[]
  }
}

export interface VolcanoPlotData {
  genes: Gene[]
  thresholds: {
    pValue: number
    logFC: number
  }
}

export interface AnalysisResult {
  id: string
  timestamp: Date
  datasetName: string
  datasetType: 'rnaseq' | 'microarray'
  sampleCount: number
  geneCount: number
  prediction: PredictionResult
  degResult: DEGResult
  biomarkers: BiomarkerCandidate[]
  pathways: PathwayEnrichment[]
  pca: PCAResult
  network: GeneNetwork
  heatmap: HeatmapData
  volcanoPlot: VolcanoPlotData
  shapExplanations: SHAPExplanation[]
}

export interface AnalysisResponse {
  success: boolean
  analysis?: AnalysisResult
  error?: string
}

export interface DatasetPreview {
  fileName: string
  fileSize: number
  fileType: 'csv' | 'tsv' | 'txt'
  sampleCount: number
  geneCount: number
  // Convenience aliases for UI components
  rowCount?: number
  columnCount?: number
  rows?: string[][]
  headers: string[]
  preview: string[][]
  detectedType: 'rnaseq' | 'microarray' | 'unknown'
}

export interface UploadProgress {
  stage: 'uploading' | 'parsing' | 'validating' | 'analyzing' | 'complete' | 'error'
  progress: number
  message: string
}
