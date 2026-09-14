import { Lightbulb, ChevronRight } from 'lucide-react'

export default function Suggestions({ suggestions }) {
  if (!suggestions || suggestions.length === 0) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-6 flex items-center gap-3">
        <Lightbulb className="h-5 w-5 text-green-600" />
        <p className="text-green-800 font-medium">Great job! No major issues found.</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <Lightbulb className="h-5 w-5 text-amber-500" />
        Actionable Suggestions
      </h3>
      <ul className="space-y-3">
        {suggestions.map((s, i) => (
          <li key={i} className="flex items-start gap-3 text-slate-700">
            <ChevronRight className="h-4 w-4 text-blue-500 mt-1 shrink-0" />
            <span className="text-sm leading-relaxed">{s}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}