
import type { Filing } from '../types/company'

export interface FinancialYear {
  year: string
  revenue: number | null
  profit: number | null
  filingId: string | null
}

export interface DataIssue {
  title: string
  description: string
  resolution: string
  status: 'resolved' | 'review' | 'missing'
}

// Convert mixed date formats into YYYY-MM-DD.
export function normalizeDate(date: string): string {
  if (date.includes('/')) {
    const [day, month, year] = date.split('/')
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
  }

  return date
}

// Standardize all financial values to rupees.
export function toRupees(value: number, unit?: string): number {
  switch (unit?.toLowerCase()) {
    case 'rupees':
      return value
    case 'lakhs':
      return value * 100000
    case 'crores':
      return value * 10000000
    default:
      throw new Error(`Unsupported financial unit: ${unit}`)
  }
}

// Format currency using the Indian numbering system.
export function formatCurrency(value: number): string {
  const absolute = Math.abs(value)
  const sign = value < 0 ? '-' : ''

  if (absolute >= 10000000) {
    return `${sign}₹${(absolute / 10000000).toFixed(2)} Cr`
  }

  if (absolute >= 100000) {
    return `${sign}₹${(absolute / 100000).toFixed(2)} L`
  }

  return `${sign}₹${absolute.toLocaleString('en-IN')}`
}

export function processFilings(rawFilings: Filing[]) {
  const issues: DataIssue[] = []
  const uniqueFilings = new Map<string, Filing>()

  let normalizedDates = 0
  let duplicates = 0

  // Normalize dates and identify duplicate records.
  for (const raw of rawFilings) {
    const filing = {
      ...raw,
      filed: normalizeDate(raw.filed),
    }

    if (raw.filed !== filing.filed) {
      normalizedDates++
    }

    const existing = uniqueFilings.get(filing.id)

    if (existing) {
      const keys = new Set([
        ...Object.keys(existing),
        ...Object.keys(filing),
      ])

      const identical = [...keys].every(key =>
        JSON.stringify(existing[key as keyof Filing]) ===
        JSON.stringify(filing[key as keyof Filing])
      )

      if (identical) {
        duplicates++
        continue
      }

      issues.push({
        title: 'Conflicting filing ID',
        description: `${filing.id} contains conflicting records.`,
        resolution: 'First record retained. Manual verification required.',
        status: 'review',
      })

      continue
    }

    uniqueFilings.set(filing.id, filing)
  }

  if (normalizedDates > 0) {
    issues.push({
      title: 'Inconsistent date formats',
      description: `${normalizedDates} date(s) used a different format.`,
      resolution: 'Dates standardized to YYYY-MM-DD.',
      status: 'resolved',
    })
  }

  if (duplicates > 0) {
    issues.push({
      title: 'Duplicate filings',
      description: `${duplicates} duplicate record(s) detected.`,
      resolution: 'Identical records excluded from processed data.',
      status: 'resolved',
    })
  }

  const filings = [...uniqueFilings.values()].sort(
    (a, b) => a.filed.localeCompare(b.filed)
  )

  const accounts = filings.filter(
    filing => filing.form === 'Accounts'
  )

  const units = new Set(accounts.map(filing => filing.unit))

  if (units.size > 1) {
    issues.push({
      title: 'Mixed financial units',
      description: 'Financial records use different currency scales.',
      resolution: 'All monetary values converted to Indian rupees.',
      status: 'resolved',
    })
  }

  const accountsByYear = new Map<string, Filing>()

  // Prefer explicitly revised financial statements.
  for (const filing of accounts) {
    if (!filing.financial_year) continue

    const existing = accountsByYear.get(filing.financial_year)

    if (!existing) {
      accountsByYear.set(filing.financial_year, filing)
      continue
    }

    const revised = filing.note?.toLowerCase() === 'revised'
    const existingRevised = existing.note?.toLowerCase() === 'revised'

    if (revised && (!existingRevised || filing.filed > existing.filed)) {
      accountsByYear.set(filing.financial_year, filing)

      issues.push({
        title: 'Revised financial statement',
        description: `Multiple accounts exist for FY ${filing.financial_year}.`,
        resolution: `Revised filing ${filing.id} selected. Original retained in filing history.`,
        status: 'resolved',
      })
    } else {
      issues.push({
        title: 'Multiple financial statements',
        description: `Multiple accounts exist for FY ${filing.financial_year}.`,
        resolution: `Selected filing ${existing.id} retained.`,
        status: 'review',
      })
    }
  }

  const years = [...accountsByYear.keys()]
    .map(year => Number(year.split('-')[0]))
    .sort((a, b) => a - b)

  const financials: FinancialYear[] = []

  // Include missing financial years without inventing values.
  if (years.length > 0) {
    for (let start = years[0]; start <= years[years.length - 1]; start++) {
      const year = `${start}-${String(start + 1).slice(-2)}`
      const filing = accountsByYear.get(year)

      if (!filing) {
        financials.push({
          year,
          revenue: null,
          profit: null,
          filingId: null,
        })

        issues.push({
          title: `Missing accounts: FY ${year}`,
          description: 'No financial statement is available.',
          resolution: 'Displayed as unavailable, not zero.',
          status: 'missing',
        })

        continue
      }

      financials.push({
        year,
        revenue: filing.revenue == null
          ? null
          : toRupees(filing.revenue, filing.unit),
        profit: filing.profit == null
          ? null
          : toRupees(filing.profit, filing.unit),
        filingId: filing.id,
      })
    }
  }

  // Detect suspicious loan chronology.
  const loans = filings.filter(f => f.form === 'Loan registered')
  const repayments = filings.filter(f => f.form === 'Loan repaid')

  for (const repayment of repayments) {
    const loan = loans.find(
      f => f.lender === repayment.lender &&
        f.amount_inr === repayment.amount_inr
    )

    if (loan && repayment.filed < loan.filed) {
      issues.push({
        title: 'Loan chronology conflict',
        description: `Repayment ${repayment.id} predates matching registration ${loan.id}.`,
        resolution: 'Both records retained. Possible relationship requires manual verification.',
        status: 'review',
      })
    }
  }

  // Detect unusual year-over-year revenue changes.
  for (let i = 1; i < financials.length; i++) {
    const previous = financials[i - 1]
    const current = financials[i]

    if (
      previous.revenue === null ||
      current.revenue === null ||
      previous.revenue <= 0
    ) continue

    const change =
      ((current.revenue - previous.revenue) / previous.revenue) * 100

    if (change <= -80 || change >= 500) {
      issues.push({
        title: `Unusual revenue movement: FY ${current.year}`,
        description: `Revenue changed by ${change.toFixed(1)}% compared with the previous year.`,
        resolution: 'Reported values preserved. No unsupported corrections applied.',
        status: 'review',
      })
    }
  }

  return {
    filings,
    financials,
    issues,
    rawCount: rawFilings.length,
    cleanCount: filings.length,
  }
}
