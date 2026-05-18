import type {
  AnalysisResult,
  Gene,
  BiomarkerCandidate,
  DEGResult,
  PathwayEnrichment,
  PCAResult,
  GeneNetwork,
  PredictionResult,
  SHAPExplanation,
  HeatmapData,
  VolcanoPlotData,
  DiseaseType,
} from '@/types/analysis'

// Gene symbols commonly associated with neurological diseases
const NEURO_GENES = [
  'APP', 'PSEN1', 'PSEN2', 'APOE', 'MAPT', 'SNCA', 'LRRK2', 'PARK7', 'PINK1',
  'SOD1', 'C9orf72', 'TARDBP', 'FUS', 'HTT', 'BDNF', 'NGF', 'GDNF', 'NRG1',
  'DISC1', 'COMT', 'DRD2', 'SLC6A4', 'GRIN2A', 'GRIN2B', 'CACNA1C', 'ANK3',
  'NRGN', 'GFAP', 'S100B', 'ENO2', 'NSE', 'NFL', 'NFM', 'NFH', 'UCHL1',
  'TAU', 'BACE1', 'ADAM10', 'TREM2', 'CLU', 'BIN1', 'CD33', 'ABCA7', 'EPHA1',
  'SORL1', 'SPI1', 'INPP5D', 'MEF2C', 'NME8', 'PTK2B', 'CELF1', 'FERMT2',
  'SLC24A4', 'DSG2', 'CASS4', 'ECHDC3', 'ACE', 'ZCWPW1', 'NDUFAF6', 'HS3ST1'
]

const DISEASE_NAMES: Record<DiseaseType, string> = {
  alzheimers: "Alzheimer's Disease",
  parkinsons: "Parkinson's Disease",
  als: 'Amyotrophic Lateral Sclerosis',
  huntingtons: "Huntington's Disease",
}

const PATHWAY_NAMES = [
  { id: 'GO:0007399', name: 'Nervous system development', category: 'biological_process' as const },
  { id: 'GO:0048699', name: 'Generation of neurons', category: 'biological_process' as const },
  { id: 'GO:0030182', name: 'Neuron differentiation', category: 'biological_process' as const },
  { id: 'GO:0007409', name: 'Axonogenesis', category: 'biological_process' as const },
  { id: 'GO:0050808', name: 'Synapse organization', category: 'biological_process' as const },
  { id: 'GO:0007268', name: 'Synaptic transmission', category: 'biological_process' as const },
  { id: 'GO:0006954', name: 'Inflammatory response', category: 'biological_process' as const },
  { id: 'GO:0006915', name: 'Apoptotic process', category: 'biological_process' as const },
  { id: 'GO:0045202', name: 'Synapse', category: 'cellular_component' as const },
  { id: 'GO:0043005', name: 'Neuron projection', category: 'cellular_component' as const },
  { id: 'GO:0030424', name: 'Axon', category: 'cellular_component' as const },
  { id: 'GO:0043025', name: 'Neuronal cell body', category: 'cellular_component' as const },
  { id: 'hsa05010', name: 'Alzheimer disease', category: 'kegg' as const },
  { id: 'hsa05012', name: 'Parkinson disease', category: 'kegg' as const },
  { id: 'hsa05014', name: 'Amyotrophic lateral sclerosis', category: 'kegg' as const },
  { id: 'hsa05016', name: 'Huntington disease', category: 'kegg' as const },
  { id: 'R-HSA-112316', name: 'Neuronal System', category: 'reactome' as const },
  { id: 'R-HSA-112315', name: 'Transmission across Chemical Synapses', category: 'reactome' as const },
]

function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min
}

function randomNormal(mean: number, std: number): number {
  const u1 = Math.random()
  const u2 = Math.random()
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
  return mean + z * std
}

function generateGenes(count: number): Gene[] {
  const genes: Gene[] = []
  const usedGenes = new Set<string>()
  
  // Add known neuro genes first
  for (const symbol of NEURO_GENES.slice(0, Math.min(count / 2, NEURO_GENES.length))) {
    const logFC = randomNormal(0, 2)
    const pValue = Math.random() < 0.3 ? randomBetween(0.0001, 0.05) : randomBetween(0.05, 1)
    const adjPValue = pValue * randomBetween(1, 2)
    
    genes.push({
      id: `ENSG${String(Math.floor(Math.random() * 100000000)).padStart(11, '0')}`,
      symbol,
      name: `${symbol} gene`,
      logFC,
      pValue,
      adjPValue: Math.min(adjPValue, 1),
      expression: randomBetween(1, 1000),
      isSignificant: adjPValue < 0.05 && Math.abs(logFC) > 1,
      importance: randomBetween(0, 1),
    })
    usedGenes.add(symbol)
  }
  
  // Generate random genes for the rest
  while (genes.length < count) {
    const suffix = genes.length
    const symbol = `GENE${suffix}`
    if (usedGenes.has(symbol)) continue
    
    const logFC = randomNormal(0, 1.5)
    const pValue = randomBetween(0.001, 1)
    const adjPValue = Math.min(pValue * randomBetween(1, 3), 1)
    
    genes.push({
      id: `ENSG${String(Math.floor(Math.random() * 100000000)).padStart(11, '0')}`,
      symbol,
      name: `Hypothetical protein ${symbol}`,
      logFC,
      pValue,
      adjPValue,
      expression: randomBetween(0.1, 500),
      isSignificant: adjPValue < 0.05 && Math.abs(logFC) > 1,
      importance: randomBetween(0, 0.5),
    })
    usedGenes.add(symbol)
  }
  
  return genes.sort((a, b) => a.pValue - b.pValue)
}

function generateDEGResult(genes: Gene[]): DEGResult {
  const significant = genes.filter(g => g.isSignificant)
  const upregulated = significant.filter(g => g.logFC > 0).sort((a, b) => b.logFC - a.logFC)
  const downregulated = significant.filter(g => g.logFC < 0).sort((a, b) => a.logFC - b.logFC)
  
  return {
    upregulated,
    downregulated,
    total: genes.length,
    significantCount: significant.length,
  }
}

function generateBiomarkers(genes: Gene[]): BiomarkerCandidate[] {
  const topGenes = genes
    .filter(g => g.isSignificant)
    .sort((a, b) => (b.importance || 0) - (a.importance || 0))
    .slice(0, 20)
  
  return topGenes.map((gene, index) => ({
    gene,
    rank: index + 1,
    score: randomBetween(0.7, 0.99),
    confidence: randomBetween(0.6, 0.95),
    associatedPathways: PATHWAY_NAMES.slice(0, randomBetween(2, 5) | 0).map(p => p.name),
    literatureSupport: Math.floor(randomBetween(5, 150)),
  }))
}

function generatePathways(genes: Gene[]): PathwayEnrichment[] {
  const significantGenes = genes.filter(g => g.isSignificant).map(g => g.symbol)
  
  return PATHWAY_NAMES.map(pathway => ({
    id: pathway.id,
    name: pathway.name,
    source: pathway.category.includes('GO') ? 'GO' : pathway.category.toUpperCase(),
    pValue: randomBetween(0.0001, 0.1),
    adjPValue: randomBetween(0.001, 0.2),
    overlapRatio: randomBetween(0.1, 0.5),
    genes: significantGenes.slice(0, Math.floor(randomBetween(3, 15))),
    category: pathway.category,
  })).sort((a, b) => a.pValue - b.pValue)
}

function generatePCA(sampleCount: number): PCAResult {
  const pc1: number[] = []
  const pc2: number[] = []
  const pc3: number[] = []
  const labels: string[] = []
  const clusters: number[] = []
  
  const numClusters = 3
  const clusterCenters = [
    { x: -20, y: 10, z: 5 },
    { x: 15, y: -15, z: -8 },
    { x: 5, y: 20, z: 12 },
  ]
  
  for (let i = 0; i < sampleCount; i++) {
    const cluster = i % numClusters
    const center = clusterCenters[cluster]
    
    pc1.push(center.x + randomNormal(0, 8))
    pc2.push(center.y + randomNormal(0, 6))
    pc3.push(center.z + randomNormal(0, 5))
    labels.push(`Sample_${i + 1}`)
    clusters.push(cluster)
  }
  
  return {
    pc1,
    pc2,
    pc3,
    varianceExplained: [
      randomBetween(35, 50),
      randomBetween(15, 25),
      randomBetween(8, 15),
    ],
    labels,
    clusters,
  }
}

function generateNetwork(genes: Gene[]): GeneNetwork {
  const topGenes = genes.filter(g => g.isSignificant).slice(0, 30)
  
  const nodes: GeneNetwork['nodes'] = topGenes.map((gene, i) => ({
    id: gene.symbol,
    label: gene.symbol,
    type: i < 5 ? 'hub' : i < 10 ? 'biomarker' : 'gene',
    importance: gene.importance || randomBetween(0.3, 1),
    group: Math.floor(i / 10),
  }))
  
  const edges: GeneNetwork['edges'] = []
  for (let i = 0; i < nodes.length; i++) {
    const connectionCount = Math.floor(randomBetween(1, 5))
    for (let j = 0; j < connectionCount; j++) {
      const targetIdx = Math.floor(Math.random() * nodes.length)
      if (targetIdx !== i) {
        edges.push({
          source: nodes[i].id,
          target: nodes[targetIdx].id,
          weight: randomBetween(0.3, 1),
          type: ['coexpression', 'interaction', 'regulation'][Math.floor(Math.random() * 3)] as 'coexpression' | 'interaction' | 'regulation',
        })
      }
    }
  }
  
  return { nodes, edges }
}

function generatePrediction(disease?: DiseaseType): PredictionResult {
  const diseases: DiseaseType[] = ['alzheimers', 'parkinsons', 'als', 'huntingtons']
  const selectedDisease = disease || diseases[Math.floor(Math.random() * diseases.length)]
  
  return {
    disease: selectedDisease,
    probability: randomBetween(0.65, 0.95),
    confidence: randomBetween(0.7, 0.92),
    topGenes: NEURO_GENES.slice(0, 10).map(gene => ({
      gene,
      importance: randomBetween(0.1, 0.4),
    })).sort((a, b) => b.importance - a.importance),
    modelType: ['XGBoost', 'RandomForest', 'SVM'][Math.floor(Math.random() * 3)] as 'XGBoost' | 'RandomForest' | 'SVM',
  }
}

function generateSHAPExplanations(genes: Gene[]): SHAPExplanation[] {
  return genes
    .filter(g => g.isSignificant)
    .slice(0, 15)
    .map(gene => ({
      gene: gene.symbol,
      shapValue: randomNormal(0, 0.3),
      baseValue: randomBetween(0.3, 0.5),
      contribution: (Math.random() > 0.5 ? 'positive' : 'negative') as 'positive' | 'negative',
    }))
    .sort((a, b) => Math.abs(b.shapValue) - Math.abs(a.shapValue))
}

function generateHeatmap(genes: Gene[], sampleCount: number): HeatmapData {
  const topGenes = genes.filter(g => g.isSignificant).slice(0, 50).map(g => g.symbol)
  const samples = Array.from({ length: sampleCount }, (_, i) => `Sample_${i + 1}`)
  
  const values: number[][] = []
  for (let i = 0; i < topGenes.length; i++) {
    const row: number[] = []
    for (let j = 0; j < sampleCount; j++) {
      row.push(randomNormal(0, 2))
    }
    values.push(row)
  }
  
  return {
    genes: topGenes,
    samples,
    values,
    clusters: {
      genes: topGenes.map((_, i) => i % 3),
      samples: samples.map((_, i) => i % 3),
    },
  }
}

function generateVolcanoPlot(genes: Gene[]): VolcanoPlotData {
  return {
    genes,
    thresholds: {
      pValue: 0.05,
      logFC: 1,
    },
  }
}

export function generateMockAnalysis(
  datasetName: string,
  datasetType: 'rnaseq' | 'microarray',
  sampleCount: number = 50,
  geneCount: number = 500
): AnalysisResult {
  const genes = generateGenes(geneCount)
  
  return {
    id: `analysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date(),
    datasetName,
    datasetType,
    sampleCount,
    geneCount,
    prediction: generatePrediction(),
    degResult: generateDEGResult(genes),
    biomarkers: generateBiomarkers(genes),
    pathways: generatePathways(genes),
    pca: generatePCA(sampleCount),
    network: generateNetwork(genes),
    heatmap: generateHeatmap(genes, sampleCount),
    volcanoPlot: generateVolcanoPlot(genes),
    shapExplanations: generateSHAPExplanations(genes),
  }
}

export { DISEASE_NAMES, NEURO_GENES, PATHWAY_NAMES }
