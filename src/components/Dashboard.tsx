
import { useState } from 'react'
import {
  Building2,
  TrendingUp,
  IndianRupee,
  FileText,
  ShieldCheck,
  ShieldAlert,
  CalendarDays,
  ArrowUpRight,
  Database,
  CheckCircle2,
  AlertTriangle,
  Clock3,
} from 'lucide-react'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts'

import type { CompanyData, Filing } from '../types/company'
import {
  processFilings,
  formatCurrency,
} from '../utils/dataProcessor'

interface DashboardProps {
  company: CompanyData
  data: ReturnType<typeof processFilings>
}

function MetricCard({
  label,
  value,
  detail,
  icon,
}: {
  label: string
  value: string
  detail: string
  icon: React.ReactNode
}) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">
          {label}
        </p>
        <div className="rounded-lg bg-teal-50 p-2 text-teal-700">
          {icon}
        </div>
      </div>

      <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">
        {value}
      </p>

      <p className="mt-2 text-xs text-slate-500">
        {detail}
      </p>
    </article>
  )
}

function describeEvent(filing: Filing): string {
  switch (filing.form) {
    case 'Incorporation':
      return `Company incorporated with ${formatCurrency(filing.capital_inr ?? 0)} initial capital. Directors: ${filing.directors?.join(', ') ?? 'Not reported'}.`

    case 'Share allotment':
      return `${filing.shares?.toLocaleString('en-IN')} shares allotted, raising ${formatCurrency(filing.raised_inr ?? 0)}.`

    case 'Loan registered':
      return `${formatCurrency(filing.amount_inr ?? 0)} loan registered with ${filing.lender}.`

    case 'Loan repaid':
      return `Reported repayment of ${formatCurrency(filing.amount_inr ?? 0)} to ${filing.lender}. Chronology requires verification.`

    case 'Director joined':
      return `${filing.name} joined the board of directors.`

    case 'Director left':
      return `${filing.name} left the board of directors.`

    case 'Annual return':
      return `${filing.shareholders} shareholders reported for FY ${filing.financial_year}.`

    default:
      return `${filing.form} submitted.`
  }
}

export default function Dashboard({
  company,
  data,
}: DashboardProps) {
  const [filter, setFilter] = useState('all')
  const [activeTab, setActiveTab] = useState('overview')
  const [chartMetric, setChartMetric] = useState('both')

  const latest = data.financials
    .filter(item => item.revenue !== null)
    .at(-1)

  const incorporation = data.filings.find(
    filing => filing.form === 'Incorporation'
  )

  const events = data.filings.filter(
    filing => filing.form !== 'Accounts'
  )

  const chartData = data.financials.map(item => ({
    year: item.year,
    Revenue: item.revenue === null
      ? null
      : item.revenue / 100000,
    Profit: item.profit === null
      ? null
      : item.profit / 100000,
  }))

  const filteredIssues = data.issues.filter(
    issue => filter === 'all' || issue.status === filter
  )

  const resolvedCount = data.issues.filter(
    issue => issue.status === 'resolved'
  ).length

  const reviewCount = data.issues.filter(
    issue => issue.status === 'review'
  ).length

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 lg:px-8">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-slate-900 p-2.5 text-white">
              <ShieldCheck size={23} />
            </div>

            <div>
              <p className="text-xl font-bold tracking-tight">
                FileSure
              </p>
              <p className="text-[10px] uppercase tracking-widest text-slate-500">
                Company Intelligence
              </p>
            </div>
          </div>

         
<nav className="flex flex-wrap gap-2">
  {[
    { id: 'overview', label: 'Overview' },
    { id: 'financials', label: 'Financials' },
    { id: 'journey', label: 'Company journey' },
    { id: 'integrity', label: 'Data integrity' },
    { id: 'filings', label: 'Filings' },
  ].map(tab => (
    <button
      key={tab.id}
      onClick={() => {
        setActiveTab(tab.id)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }}
      aria-current={activeTab === tab.id ? 'page' : undefined}
      className={`rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
        activeTab === tab.id
          ? 'bg-slate-900 text-white'
          : 'text-slate-600 hover:bg-slate-100'
      }`}
    >
      {tab.label}
    </button>
  ))}
</nav>

        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-5 py-8 lg:px-8">

        {/* Company overview */}
        {activeTab === 'overview' && (
        <section id="overview" className="scroll-mt-32">
          <div className="rounded-2xl bg-slate-900 p-7 text-white md:p-10">

            <div className="flex flex-wrap items-center gap-3 text-xs font-medium uppercase tracking-widest text-teal-300">
              <Building2 size={16} />
              Corporate intelligence report
            </div>

            <h1 className="mt-5 max-w-4xl text-3xl font-semibold tracking-tight md:text-5xl">
              {company.company}
            </h1>

            <p className="mt-4 max-w-2xl leading-relaxed text-slate-300">
              A chronological view of the company's financial
              performance, corporate milestones and filing history.
            </p>

            <div className="mt-6 flex flex-wrap gap-5 text-sm text-slate-300">
              <span className="flex items-center gap-2">
                <CalendarDays size={16} />
                {incorporation?.filed.slice(0, 4)} – {latest?.year}
              </span>

              <span className="flex items-center gap-2">
                <Database size={16} />
                {data.rawCount} source records
              </span>

              <span className="rounded-full bg-white/10 px-3 py-1 text-xs">
                Fictional dataset
              </span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

            <MetricCard
              label="Latest revenue"
              value={formatCurrency(latest?.revenue ?? 0)}
              detail={`FY ${latest?.year}`}
              icon={<TrendingUp size={20} />}
            />

            <MetricCard
              label="Latest net profit"
              value={formatCurrency(latest?.profit ?? 0)}
              detail={`FY ${latest?.year}`}
              icon={<IndianRupee size={20} />}
            />

            <MetricCard
              label="Unique filings"
              value={String(data.cleanCount)}
              detail={`${data.rawCount} original source records`}
              icon={<FileText size={20} />}
            />

            <MetricCard
              label="Incorporated"
              value={incorporation?.filed.slice(0, 4) ?? 'N/A'}
              detail="Company establishment"
              icon={<Building2 size={20} />}
            />

          </div>
        </section>
        )}

        {/* Financial chart */}
        {activeTab === 'financials' && (
        <section
          id="financials"
          className="scroll-mt-32 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-7"
        >
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
                Financial analysis
              </p>
              <h2 className="mt-2 text-2xl font-semibold">
                Financial performance
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Annual revenue and net profit in ₹ lakhs
              </p>
            </div>

            <select
              aria-label="Select financial metric"
              value={chartMetric}
              onChange={event => setChartMetric(event.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm"
            >
              <option value="both">Revenue and profit</option>
              <option value="revenue">Revenue only</option>
              <option value="profit">Profit only</option>
            </select>
          </div>

          <div className="h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="year"
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={48}
                />
                <Tooltip />
                <Legend />
                <ReferenceLine y={0} stroke="#94a3b8" />

                {chartMetric !== 'profit' && (
                  <Bar
                    dataKey="Revenue"
                    fill="#29486b"
                    radius={[4, 4, 0, 0]}
                  />
                )}

                {chartMetric !== 'revenue' && (
                  <Bar
                    dataKey="Profit"
                    fill="#0d9488"
                    radius={[4, 4, 0, 0]}
                  />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            <AlertTriangle size={18} className="shrink-0" />
            Missing financial statements are represented as gaps,
            not zero values. Revised statements are used where available.
          </div>
        </section>
        )}

        {/* Financial story */}
        {activeTab === 'financials' && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <h2 className="text-2xl font-semibold">
            Year-by-year financial story
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Performance changes derived from reported accounts.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.financials.map((item, index) => {
              const previous = data.financials[index - 1]

              const growth =
                previous &&
                previous.revenue !== null &&
                previous.revenue > 0 &&
                item.revenue !== null
                  ? ((item.revenue - previous.revenue) /
                      previous.revenue) * 100
                  : null

              return (
                <article
                  key={item.year}
                  className="rounded-xl border border-slate-200 p-5"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">
                      FY {item.year}
                    </h3>

                    {item.revenue !== null ? (
                      <ArrowUpRight size={18} className="text-teal-600" />
                    ) : (
                      <AlertTriangle size={18} className="text-amber-600" />
                    )}
                  </div>

                  {item.revenue === null ? (
                    <p className="mt-4 text-sm leading-relaxed text-amber-700">
                      No accounts available for this financial year.
                      Performance cannot be determined.
                    </p>
                  ) : (
                    <>
                      <p className="mt-4 text-xs text-slate-500">
                        Revenue
                      </p>
                      <p className="text-2xl font-semibold">
                        {formatCurrency(item.revenue)}
                      </p>

                      <div className="mt-4 flex justify-between text-sm">
                        <span className="text-slate-500">
                          Net profit
                        </span>
                        <span className={
                          (item.profit ?? 0) < 0
                            ? 'font-medium text-red-600'
                            : 'font-medium text-teal-700'
                        }>
                          {item.profit === null
                            ? 'Unavailable'
                            : formatCurrency(item.profit)}
                        </span>
                      </div>

                      <p className="mt-4 border-t border-slate-100 pt-3 text-sm leading-relaxed text-slate-600">
                        {growth === null
                          ? 'Year-over-year comparison unavailable.'
                          : `Revenue ${growth >= 0 ? 'increased' : 'decreased'} by ${Math.abs(growth).toFixed(1)}% compared with the previous year.`}
                      </p>

                      <p className="mt-3 text-xs text-slate-400">
                        Source: {item.filingId}
                      </p>
                    </>
                  )}
                </article>
              )
            })}
          </div>
        </section>
  )}

        {/* Corporate events */}
        {activeTab === 'journey' && (
        <section
          id="journey"
          className="scroll-mt-32 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-7"
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
            Corporate history
          </p>

          <h2 className="mt-2 text-2xl font-semibold">
            Company journey
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Key events ordered by reported filing date.
          </p>

          <div className="ml-3 mt-8 border-l-2 border-slate-200 pl-7">
            {events.map(filing => (
              <article key={filing.id} className="relative pb-8 last:pb-0">

                <div className="absolute -left-[37px] top-1 rounded-full border-4 border-white bg-teal-600 p-1" />

                <p className="text-xs font-medium text-slate-500">
                  {new Date(`${filing.filed}T00:00:00`).toLocaleDateString(
                    'en-IN',
                    {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    }
                  )}
                </p>

                <h3 className="mt-1 font-semibold text-slate-900">
                  {filing.form}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {describeEvent(filing)}
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  Filing reference: {filing.id}
                </p>

              </article>
            ))}
          </div>
        </section>
        )}

        {/* Data integrity */}
        {activeTab === 'integrity' && (
        <section
          id="integrity"
          className="scroll-mt-32 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-7"
        >
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-teal-50 p-3 text-teal-700">
              <ShieldAlert size={24} />
            </div>

            <div>
              <h2 className="text-2xl font-semibold">
                Data integrity report
              </h2>
              <p className="text-sm text-slate-500">
                Detected inconsistencies and handling decisions.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3">
            {[
              { label: 'Total findings', value: data.issues.length },
              { label: 'Resolved', value: resolvedCount },
              { label: 'Needs review', value: reviewCount },
            ].map(stat => (
              <div
                key={stat.label}
                className="rounded-lg border border-slate-200 bg-slate-50 p-4"
              >
                <p className="text-xs text-slate-500">
                  {stat.label}
                </p>
                <p className="mt-2 text-2xl font-semibold">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div className="my-6 flex flex-wrap gap-2">
            {[
              ['all', 'All findings'],
              ['resolved', 'Resolved'],
              ['review', 'Needs review'],
              ['missing', 'Missing data'],
            ].map(([value, label]) => (
              <button
                key={value}
                onClick={() => setFilter(value)}
                aria-pressed={filter === value}
                className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                  filter === value
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredIssues.map((issue, index) => (
              <article
                key={`${issue.title}-${index}`}
                className="rounded-lg border border-slate-200 p-4"
              >
                <div className="flex items-start gap-3">
                  <div className={
                    issue.status === 'resolved'
                      ? 'text-teal-600'
                      : 'text-amber-600'
                  }>
                    {issue.status === 'resolved'
                      ? <CheckCircle2 size={20} />
                      : issue.status === 'missing'
                        ? <Clock3 size={20} />
                        : <AlertTriangle size={20} />}
                  </div>

                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold">
                        {issue.title}
                      </h3>

                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs capitalize text-slate-600">
                        {issue.status}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-slate-600">
                      {issue.description}
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-slate-700">
                      <strong>Handling:</strong> {issue.resolution}
                    </p>
                  </div>
                </div>
              </article>
            ))}

            {filteredIssues.length === 0 && (
              <p className="py-6 text-center text-sm text-slate-500">
                No findings in this category.
              </p>
            )}
          </div>
        </section>
        )}

        {/* Filing history */}
        	{activeTab === 'filings' && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <h2 className="text-2xl font-semibold">
            Filing history
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Deduplicated records, including original and revised statements.
          </p>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="p-4">Filing ID</th>
                  <th className="p-4">Form</th>
                  <th className="p-4">Filed date</th>
                  <th className="p-4">Financial year</th>
                  <th className="p-4">Notes</th>
                </tr>
              </thead>

              <tbody>
                {data.filings.map(filing => (
                  <tr
                    key={filing.id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >
                    <td className="p-4 font-medium">
                      {filing.id}
                    </td>
                    <td className="p-4">{filing.form}</td>
                    <td className="p-4">{filing.filed}</td>
                    <td className="p-4">
                      {filing.financial_year ?? '—'}
                    </td>
                    <td className="p-4">
                      {filing.note ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
            )}

        <footer className="border-t border-slate-200 py-6 text-center text-xs leading-relaxed text-slate-500">
          <p>FileSure · Company Intelligence Report</p>
          <p className="mt-2">{company.note}</p>
          <p className="mt-1">
            Generated from supplied filing records for demonstration purposes.
          </p>
        </footer>

      </main>
    </div>
  )
}
