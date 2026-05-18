import { useState } from 'react'
import { Upload, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/UI/button'
import type { DatasetPreview } from '@/types/analysis'

interface DatasetUploadProps {
  datasetType: 'rnaseq' | 'microarray'
  onUpload: (file: File, preview: DatasetPreview) => void
  isDisabled?: boolean
  selectedFileName?: string
  onClear?: () => void
}

export function DatasetUpload({ datasetType, onUpload, isDisabled, selectedFileName, onClear }: DatasetUploadProps) {
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const text = await file.text()
    const lines = text.trim().split('\n')
    const headers = lines[0]?.split(/[,\t]/) || []
    const rows = lines.slice(1).map(line => line.split(/[,\t]/))

    onUpload(file, {
      fileName: file.name,
      fileSize: file.size,
      fileType: (file.name.split('.').pop() || 'txt') as 'csv' | 'tsv' | 'txt',
      sampleCount: Math.max(headers.length - 1, 0),
      geneCount: rows.length,
      headers,
      preview: rows.slice(0, 5),
      rows: rows.slice(0, 5),
      rowCount: rows.length,
      columnCount: headers.length,
      detectedType: datasetType || 'unknown',
    })
  }

  if (selectedFileName) {
    return (
      <div className="border-2 border-dashed border-green-500/50 rounded-lg p-12 text-center bg-green-500/5">
        <div className="mx-auto w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="h-8 w-8 text-green-500" />
        </div>
        <p className="text-lg font-medium text-green-500 mb-2">{selectedFileName}</p>
        <p className="text-sm text-muted-foreground mb-6">Successfully loaded</p>
        {onClear && (
          <button
            onClick={onClear}
            className="text-sm text-muted-foreground underline hover:text-foreground transition-colors"
          >
            Upload different file
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:bg-secondary/20 transition-colors">
      <Upload className="h-8 w-8 mx-auto mb-4 text-muted-foreground" />
      <input
        type="file"
        id={`upload-${datasetType}`}
        className="hidden"
        onChange={handleFileChange}
        disabled={isDisabled}
        accept=".csv,.tsv,.txt"
      />
      <label htmlFor={`upload-${datasetType}`}>
        <Button asChild disabled={isDisabled} variant="outline" className="cursor-pointer">
          <span>Select File</span>
        </Button>
      </label>
      <p className="text-sm text-muted-foreground mt-4">CSV, TSV, or TXT format</p>
    </div>
  )
}
