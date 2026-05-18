import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/UI/table'
import type { DatasetPreview } from '@/types/analysis'

interface DatasetPreviewTableProps {
  preview: DatasetPreview
}

export function DatasetPreviewTable({ preview }: DatasetPreviewTableProps) {
  return (
    <div className="glass-card p-6 rounded-lg overflow-x-auto">
      <div className="mb-4">
        <h3 className="font-semibold text-foreground mb-2">Dataset Preview</h3>
        <p className="text-sm text-muted-foreground">
          {preview.rowCount} rows × {preview.columnCount} columns
        </p>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            {preview.headers.map((header, i) => (
              <TableHead key={i}>{header}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {(preview.rows ?? preview.preview).map((row, i) => (
            <TableRow key={i}>
              {row.map((cell, j) => (
                <TableCell key={j} className="text-xs">{cell}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
