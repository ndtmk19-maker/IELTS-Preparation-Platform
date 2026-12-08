import { useState } from 'react'
import type { Chart } from '../data/writing'
import type { MapSpec } from '../lib/types'

const PALETTE = ['var(--accent)', '#c26a2e', '#5a6fb0', '#8f6bb3', '#a08a2c']

function Axis({ w, h, pad, yMax, steps = 4, unit }: { w: number; h: number; pad: number; yMax: number; steps?: number; unit: string }) {
  return (
    <g>
      {Array.from({ length: steps + 1 }, (_, i) => {
        const v = (yMax / steps) * i
        const y = h - pad - ((h - 2 * pad) * i) / steps
        return (
          <g key={i}>
            <line x1={pad} x2={w - 10} y1={y} y2={y} stroke="var(--line)" />
            <text x={pad - 6} y={y + 4} textAnchor="end" fontSize="10" fill="var(--muted)" fontFamily="IBM Plex Mono">{Math.round(v)}</text>
          </g>
        )
      })}
      <text x={12} y={pad - 14} fontSize="10" fill="var(--muted)">{unit}</text>
    </g>
  )
}

function Legend({ names }: { names: string[] }) {
  return (
    <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted">
      {names.map((n, i) => (
        <span key={n} className="inline-flex items-center gap-1.5"><span className="h-2 w-4 rounded-sm" style={{ background: PALETTE[i] }} />{n}</span>
      ))}
    </div>
  )
}

export function TaskChart({ chart, title }: { chart: Chart; title: string }) {
  const W = 560, H = 280, P = 40
  const [tip, setTip] = useState<string | null>(null)
  let body: React.ReactNode = null
  if (chart.kind === 'line' || chart.kind === 'bar') {
    const n = chart.xLabels.length
    const x = (i: number) => P + ((W - P - 20) * (chart.kind === 'line' ? i / (n - 1) : (i + 0.5) / n))
    const y = (v: number) => H - P - ((H - 2 * P) * v) / chart.yMax
    body = (
      <>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={title}>
          <Axis w={W} h={H} pad={P} yMax={chart.yMax} unit={chart.unit} />
          {chart.xLabels.map((l, i) => <text key={l} x={x(i)} y={H - P + 16} textAnchor="middle" fontSize="11" fill="var(--muted)">{l}</text>)}
          {chart.kind === 'line'
            ? chart.series.map((s, si) => (
                <g key={s.name}>
                  <polyline fill="none" stroke={PALETTE[si]} strokeWidth="2.5" points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} />
                  {s.values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="4" fill="var(--surface)" stroke={PALETTE[si]} strokeWidth="2" onMouseEnter={() => setTip(`${s.name}, ${chart.xLabels[i]}: ${v}`)} onMouseLeave={() => setTip(null)} />)}
                </g>
              ))
            : chart.series.map((s, si) => {
                const bw = ((W - P - 20) / n / chart.series.length) * 0.7
                return s.values.map((v, i) => (
                  <rect key={s.name + i} x={x(i) - (bw * chart.series.length) / 2 + si * bw} y={y(v)} width={bw - 2} height={H - P - y(v)} fill={PALETTE[si]} rx="2" onMouseEnter={() => setTip(`${chart.xLabels[i]}, ${s.name}: ${v}`)} onMouseLeave={() => setTip(null)} />
                ))
              })}
        </svg>
        <Legend names={chart.series.map((s) => s.name)} />
      </>
    )
  } else if (chart.kind === 'mixed') {
    const n = chart.xLabels.length
    const x = (i: number) => P + ((W - 2 * P) * (i + 0.5)) / n
    const y = (v: number) => H - P - ((H - 2 * P) * v) / chart.yMax
    const y2 = (v: number) => H - P - ((H - 2 * P) * v) / chart.y2Max
    body = (
      <>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={title}>
          <Axis w={W - 30} h={H} pad={P} yMax={chart.yMax} unit={chart.unit} />
          {[0, 1, 2, 3, 4].map((i) => <text key={i} x={W - 34} y={H - P - ((H - 2 * P) * i) / 4 + 4} fontSize="10" fill="#c26a2e" fontFamily="IBM Plex Mono">{(chart.y2Max / 4) * i}</text>)}
          <text x={W - 150} y={P - 14} fontSize="10" fill="#c26a2e">{chart.unit2}</text>
          {chart.xLabels.map((l, i) => <text key={l} x={x(i)} y={H - P + 16} textAnchor="middle" fontSize="11" fill="var(--muted)">{l}</text>)}
          {chart.bars.values.map((v, i) => <rect key={i} x={x(i) - 24} y={y(v)} width="48" height={H - P - y(v)} fill={PALETTE[0]} rx="2" onMouseEnter={() => setTip(`${chart.xLabels[i]} arrivals: ${v}m`)} onMouseLeave={() => setTip(null)} />)}
          <polyline fill="none" stroke="#c26a2e" strokeWidth="2.5" points={chart.line.values.map((v, i) => `${x(i)},${y2(v)}`).join(' ')} />
          {chart.line.values.map((v, i) => <circle key={i} cx={x(i)} cy={y2(v)} r="4" fill="var(--surface)" stroke="#c26a2e" strokeWidth="2" onMouseEnter={() => setTip(`${chart.xLabels[i]} spending: $${v}`)} onMouseLeave={() => setTip(null)} />)}
        </svg>
        <Legend names={[chart.bars.name + ' (bars, left axis)', chart.line.name + ' (line, right axis)']} />
      </>
    )
  } else if (chart.kind === 'pie') {
    body = (
      <div className="flex flex-wrap justify-around gap-6">
        {chart.pies.map((p) => {
          let a = -Math.PI / 2
          return (
            <figure key={p.title} className="text-center">
              <svg viewBox="-110 -110 220 220" className="h-48 w-48" role="img" aria-label={`${title} ${p.title}: ${p.slices.map((s) => s.label + ' ' + s.value + '%').join(', ')}`}>
                {p.slices.map((s, i) => {
                  const a2 = a + (s.value / 100) * Math.PI * 2
                  const large = a2 - a > Math.PI ? 1 : 0
                  const d = `M0 0 L${100 * Math.cos(a)} ${100 * Math.sin(a)} A100 100 0 ${large} 1 ${100 * Math.cos(a2)} ${100 * Math.sin(a2)} Z`
                  const mid = (a + a2) / 2
                  a = a2
                  return (
                    <g key={s.label}>
                      <path d={d} fill={PALETTE[i]} stroke="var(--surface)" strokeWidth="2" />
                      <text x={65 * Math.cos(mid)} y={65 * Math.sin(mid) + 4} textAnchor="middle" fontSize="13" fontWeight="600" fill="#fff">{s.value}%</text>
                    </g>
                  )
                })}
              </svg>
              <figcaption className="font-serif text-lg">{p.title}</figcaption>
            </figure>
          )
        })}
        <div className="w-full"><Legend names={chart.pies[0].slices.map((s) => s.label)} /></div>
      </div>
    )
  } else if (chart.kind === 'table') {
    body = (
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <caption className="mb-2 text-left text-xs text-muted">{chart.unit}</caption>
          <thead><tr>{chart.head.map((h) => <th key={h} className="border-b-2 border-ink/70 px-3 py-2 text-left font-semibold">{h}</th>)}</tr></thead>
          <tbody>{chart.rows.map((r, i) => <tr key={i} className="border-b border-line">{r.map((c, j) => <td key={j} className={j ? 'px-3 py-2 font-mono' : 'px-3 py-2'}>{typeof c === 'number' ? c.toFixed(1) : c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    )
  } else if (chart.kind === 'process') {
    body = (
      <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {chart.steps.map((s, i) => (
          <li key={s} className="relative rounded-md border border-line bg-sunken p-3 text-sm">
            <span className="mb-1 block font-mono text-[11px] text-accent">Stage {i + 1}</span>{s}
          </li>
        ))}
      </ol>
    )
  } else if (chart.kind === 'map') {
    body = (
      <div className="grid gap-4 sm:grid-cols-2">
        {[chart.before, chart.after].map((m) => (
          <figure key={m.title}>
            <svg viewBox="0 0 260 200" className="w-full rounded border border-line bg-sunken" role="img" aria-label={`Map ${m.title}: ${m.items.map((i) => i.label).join(', ')}`}>
              {m.items.map((it) => (
                <g key={it.label}>
                  <rect x={it.x} y={it.y} width={it.w} height={it.h} fill={/road/i.test(it.label) ? 'var(--line)' : /park/i.test(it.label) ? 'var(--good-soft)' : 'var(--surface)'} stroke="var(--muted)" strokeWidth="1" rx="3" />
                  <text x={it.x + it.w / 2} y={it.y + it.h / 2 + 4} textAnchor="middle" fontSize="10.5" fill="var(--ink)">{it.label}</text>
                </g>
              ))}
            </svg>
            <figcaption className="mt-1 text-center font-serif">{m.title}</figcaption>
          </figure>
        ))}
      </div>
    )
  }
  return (
    <figure className="rounded-lg border border-line bg-surface p-4">
      <figcaption className="mb-3 font-serif text-lg text-ink">{title}</figcaption>
      {body}
      <div aria-live="polite" className="mt-1 h-4 font-mono text-xs text-accent">{tip}</div>
    </figure>
  )
}

/** Plan / map / diagram labelling visual used by question groups. */
export function MapVisual({ spec, labels }: { spec: MapSpec; labels?: Record<string, string> }) {
  return (
    <figure className="rounded-md border border-line bg-surface p-3">
      <figcaption className="mb-2 text-sm font-medium">{spec.title}</figcaption>
      <svg viewBox={`0 0 ${spec.width} ${spec.height}`} className="w-full max-w-[520px]" role="img" aria-label={spec.title}>
        {spec.shapes.map((s, i) => (
          <g key={i}>
            <rect x={s.x} y={s.y} width={s.w} height={s.h} rx="3" fill={s.tone === 'fixed' ? 'var(--sunken)' : 'var(--surface)'} stroke="var(--muted)" strokeDasharray={s.tone === 'slot' && !s.letter ? '4 3' : undefined} />
            {s.letter && <text x={s.x + s.w / 2} y={s.y + s.h / 2 + 6} textAnchor="middle" fontSize="18" fontWeight="600" fill="var(--accent)">{s.letter}</text>}
            {s.label && <text x={s.x + s.w / 2} y={s.y + s.h / 2 + 4} textAnchor="middle" fontSize="11" fill="var(--ink)">{s.label}</text>}
            {s.letter && labels?.[s.letter] && <text x={s.x + s.w / 2} y={s.y + s.h - 6} textAnchor="middle" fontSize="9.5" fill="var(--muted)">{labels[s.letter]}</text>}
          </g>
        ))}
      </svg>
    </figure>
  )
}

// ---------------- analytics charts ----------------

export function TrendChart({ points, yMin = 0, yMax = 9, height = 180, label, format = (v: number) => String(v) }: { points: { x: string; y: number }[]; yMin?: number; yMax?: number; height?: number; label: string; format?: (v: number) => string }) {
  const [hover, setHover] = useState<number | null>(null)
  const W = 600, H = height, P = 30
  if (points.length === 0) return null
  const x = (i: number) => P + (points.length === 1 ? (W - 2 * P) / 2 : ((W - 2 * P) * i) / (points.length - 1))
  const y = (v: number) => H - P - ((H - 2 * P) * (v - yMin)) / (yMax - yMin || 1)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={label + ': ' + points.map((p) => p.x + ' ' + format(p.y)).join(', ')}>
      {[0, 0.5, 1].map((f) => {
        const v = yMin + (yMax - yMin) * f
        return <g key={f}><line x1={P} x2={W - P} y1={y(v)} y2={y(v)} stroke="var(--line)" /><text x={P - 6} y={y(v) + 4} textAnchor="end" fontSize="10" fill="var(--muted)" fontFamily="IBM Plex Mono">{format(v)}</text></g>
      })}
      <polyline fill="none" stroke="var(--accent)" strokeWidth="2.5" points={points.map((p, i) => `${x(i)},${y(p.y)}`).join(' ')} />
      {points.map((p, i) => (
        <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
          <circle cx={x(i)} cy={y(p.y)} r={hover === i ? 6 : 4} fill="var(--surface)" stroke="var(--accent)" strokeWidth="2" />
          <rect x={x(i) - 12} y={P} width="24" height={H - 2 * P} fill="transparent" />
        </g>
      ))}
      {hover !== null && (
        <g>
          <rect x={Math.min(x(hover) + 8, W - 150)} y={y(points[hover].y) - 30} width="140" height="24" rx="4" fill="var(--ink)" />
          <text x={Math.min(x(hover) + 16, W - 142)} y={y(points[hover].y) - 14} fontSize="11" fill="var(--paper)">{points[hover].x}: {format(points[hover].y)}</text>
        </g>
      )}
    </svg>
  )
}

export function HBars({ rows, max = 1, format = (v: number) => Math.round(v * 100) + '%' }: { rows: { label: string; value: number; sub?: string }[]; max?: number; format?: (v: number) => string }) {
  return (
    <ul className="space-y-2.5">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[minmax(110px,180px)_1fr_auto] items-center gap-3 text-sm">
          <span className="truncate text-ink" title={r.label}>{r.label}</span>
          <span className="h-2 overflow-hidden rounded-full bg-sunken"><span className="block h-full rounded-full bg-accent" style={{ width: Math.min(100, (r.value / (max || 1)) * 100) + '%' }} /></span>
          <span className="w-20 text-right font-mono text-xs text-muted">{format(r.value)}{r.sub ? ' · ' + r.sub : ''}</span>
        </li>
      ))}
    </ul>
  )
}
