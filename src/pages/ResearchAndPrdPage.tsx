import { useState } from 'react';
import { Printer } from 'lucide-react';
import {
  COMPETITOR_MATRIX,
  MARKET_RESEARCH_SECTIONS,
  PRD_SECTIONS,
  SWOT_DATA,
} from '../shared/research-data.ts';

export function ResearchAndPrdPage() {
  const [tab, setTab] = useState<'research' | 'competitors' | 'swot' | 'prd'>('research');

  return (
    <div className="ever-page-enter max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#DDE5EF]">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-medium text-[#64748B]">Business Analysis · Market Intelligence · PRD</p>
          <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#0A1F44]">
            EverDrink Business Research & 25-Section PRD
          </h1>
          <p className="text-sm md:text-base text-[#475569] leading-relaxed">
            Strategic foundation separating industry context, planning estimates, and business assumptions alongside the complete Product Requirements Document prepared for stakeholder review.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0A1F44] border border-[#C8D3E0] hover:bg-[#F4F7FB] rounded-md whitespace-nowrap shrink-0 cursor-pointer print:hidden"
        >
          <Printer className="w-4 h-4" />
          Print Report
        </button>
      </div>

      {/* Segmented interactive filter tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F4F7FB] border border-[#DDE5EF] rounded-lg w-fit print:hidden">
        {(
          [
            { id: 'research', label: 'Market Research' },
            { id: 'competitors', label: 'Competitor Matrix' },
            { id: 'swot', label: 'SWOT Analysis' },
            { id: 'prd', label: 'Complete 25-Section PRD' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === item.id
                ? 'bg-[#0A1F44] text-white'
                : 'text-[#475569] hover:text-[#0A1F44]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'research' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {MARKET_RESEARCH_SECTIONS.map((sec, idx) => (
            <section
              key={sec.title}
              className="p-6 md:p-7 border border-[#DDE5EF] rounded-lg bg-white space-y-4"
            >
              <div className="space-y-1.5 pb-3 border-b border-[#EEF2F6]">
                <p className="text-xs font-medium text-[#64748B]">
                  {String(idx + 1).padStart(2, '0')} · {sec.evidenceType}
                </p>
                <h2 className="font-serif text-xl font-semibold text-[#0A1F44]">{sec.title}</h2>
              </div>
              <p className="text-sm text-[#334155] leading-relaxed">{sec.summary}</p>
              <ul className="space-y-2 text-sm text-[#475569]">
                {sec.points.map((pt) => (
                  <li key={pt} className="flex gap-2.5 leading-relaxed">
                    <span className="text-[#0A1F44] font-semibold">·</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {tab === 'competitors' && (
        <div className="space-y-4">
          <p className="text-xs text-[#64748B]">
            Indicative landscape benchmarking domestic Indian leaders and international premium bottled water brands.
          </p>
          <div className="overflow-x-auto border border-[#DDE5EF] rounded-lg">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F4F7FB] border-b border-[#DDE5EF] text-xs font-semibold text-[#0A1F44]">
                  <th className="py-3.5 px-4">Brand</th>
                  <th className="py-3.5 px-4">Market</th>
                  <th className="py-3.5 px-4">Positioning</th>
                  <th className="py-3.5 px-4">Key Formats</th>
                  <th className="py-3.5 px-4">EverDrink Differentiation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6]">
                {COMPETITOR_MATRIX.map((row) => (
                  <tr key={row.brand} className="hover:bg-[#FAFCFF]">
                    <td className="py-3.5 px-4 font-semibold text-[#0A1F44] whitespace-nowrap">{row.brand}</td>
                    <td className="py-3.5 px-4 text-[#475569]">{row.market}</td>
                    <td className="py-3.5 px-4 text-[#334155]">{row.positioning}</td>
                    <td className="py-3.5 px-4 text-[#475569] font-mono text-xs">{row.formats}</td>
                    <td className="py-3.5 px-4 text-[#334155]">{row.everdrinkDifferentiation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'swot' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(
            [
              { title: 'Strengths', subtitle: 'Internal advantages', items: SWOT_DATA.strengths },
              { title: 'Weaknesses', subtitle: 'Early-stage constraints', items: SWOT_DATA.weaknesses },
              { title: 'Opportunities', subtitle: 'Market whitespace', items: SWOT_DATA.opportunities },
              { title: 'Threats', subtitle: 'Competitive & regulatory risks', items: SWOT_DATA.threats },
            ] as const
          ).map((quad) => (
            <div key={quad.title} className="border border-[#DDE5EF] rounded-lg p-6 md:p-7 space-y-4 bg-white">
              <div className="pb-3 border-b border-[#EEF2F6]">
                <p className="text-xs text-[#64748B]">{quad.subtitle}</p>
                <h2 className="font-serif text-xl font-semibold text-[#0A1F44] mt-0.5">{quad.title}</h2>
              </div>
              <ul className="space-y-2.5 text-sm text-[#334155]">
                {quad.items.map((item) => (
                  <li key={item} className="flex gap-2.5 leading-relaxed">
                    <span className="text-[#0A1F44] font-semibold">·</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {tab === 'prd' && (
        <div className="space-y-6">
          <div className="p-6 bg-[#F4F7FB] border border-[#DDE5EF] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#0A1F44]">
                EVERDRINK Product Requirements Document (PRD)
              </h2>
              <p className="text-xs text-[#475569] mt-1">
                All 25 formal sections covering business scope, UX, architecture, PostgreSQL schema, API contracts, RBAC, email security, QA, and roadmap.
              </p>
            </div>
            <span className="font-mono text-xs font-medium text-[#0A1F44] whitespace-nowrap tabular-nums">
              25 Sections
            </span>
          </div>

          <div className="divide-y divide-[#DDE5EF] border border-[#DDE5EF] rounded-lg bg-white">
            {PRD_SECTIONS.map((section) => (
              <article key={section.number} className="p-6 md:p-7 grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-4">
                  <p className="font-mono text-xs text-[#64748B] tabular-nums">
                    Section {String(section.number).padStart(2, '0')}
                  </p>
                  <h3 className="font-serif text-lg font-semibold text-[#0A1F44] mt-1">{section.title}</h3>
                </div>
                <div className="md:col-span-8 space-y-3">
                  <p className="text-sm text-[#334155] leading-relaxed">{section.body}</p>
                  <ul className="space-y-1.5 text-sm text-[#475569]">
                    {section.details.map((d) => (
                      <li key={d} className="flex gap-2.5 leading-relaxed">
                        <span className="text-[#0A1F44]">·</span>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
