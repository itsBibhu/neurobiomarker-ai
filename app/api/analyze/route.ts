import { NextRequest, NextResponse } from 'next/server'

const BACKEND_URL = process.env.NEUROBIOMARKER_API_URL || 'https://neurobiomarker-backend.onrender.com'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file')

    if (!(file instanceof File)) {
      return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 })
    }

    const backendForm = new FormData()
    backendForm.append('file', file, file.name)
    backendForm.append('datasetType', String(formData.get('datasetType') || 'rnaseq'))

    const response = await fetch(`${BACKEND_URL}/analyze`, {
      method: 'POST',
      body: backendForm,
    })

    const data = await response.json()

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: data.detail || data.error || 'RNA-seq analysis failed' },
        { status: response.status }
      )
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Analysis proxy error:', error)
    return NextResponse.json(
      {
        success: false,
        error: `FastAPI backend is not reachable at ${BACKEND_URL}. Start it with: uvicorn backend.main:app --reload --port 8000`,
      },
      { status: 503 }
    )
  }
}
