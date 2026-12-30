
import { useEffect, useState } from 'react'
import type { CompanyData } from './types/company'
import { processFilings } from './utils/dataProcessor'
import Dashboard from './components/Dashboard'

interface LoadedData {
  company: CompanyData
  processed: ReturnType<typeof processFilings>
}

function App() {
  const [result, setResult] = useState<LoadedData | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/filings.json')
      .then(response => {
        if (!response.ok) {
          throw new Error('Unable to load filing records.')
        }
        return response.json()
      })
      .then((company: CompanyData) => {
        if (!company.company || !Array.isArray(company.filings)) {
          throw new Error('Invalid company dataset.')
        }

        setResult({
          company,
          processed: processFilings(company.filings),
        })
      })
      .catch((error: unknown) => {
        setError(
          error instanceof Error
            ? error.message
            : 'An unexpected error occurred.'
        )
      })
  }, [])

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
          <h1 className="text-xl font-semibold text-red-700">
            Unable to load report
          </h1>
          <p className="mt-3 text-sm text-slate-600">
            {error}
          </p>
        </div>
      </div>
    )
  }

  if (!result) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-teal-600" />
          <p className="mt-4 text-sm text-slate-500">
            Processing company filings...
          </p>
        </div>
      </div>
    )
  }

  return (
    <Dashboard
      company={result.company}
      data={result.processed}
    />
  )
}

export default App
