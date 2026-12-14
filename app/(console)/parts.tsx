// Small building blocks shared by the console pages.
import { number } from '../../lib/console.ts'

export function Tiles({ items }: { items: { label: string; value: string; note?: string }[] }) {
  return (
    <div className="tiles">
      {items.map((t) => (
        <div key={t.label} className="tile">
          <span className="tile-label">{t.label}</span>
          <span className="tile-value">{t.value}</span>
          {t.note && <span className="tile-note">{t.note}</span>}
        </div>
      ))}
    </div>
  )
}

// Under 80% of eligible opportunities delivered counts as under-delivering.
// Always an icon and a word, never color alone.
export function Status({ delivered }: { delivered: number }) {
  return delivered < 80 ? (
    <span className="badge warn">▲ Under-delivering</span>
  ) : (
    <span className="badge good">● Delivering</span>
  )
}

// Delivered % per day: one series, so no legend. Hovering a day shows its numbers.
export function DeliveryChart({ days }: { days: { date: string; eligible: number; impressions: number }[] }) {
  return (
    <figure className="chart">
      <figcaption>Delivered, by day <span>(impressions ÷ eligible opportunities)</span></figcaption>
      <div className="plot">
        <div className="grid">
          {[100, 75, 50, 25, 0].map((g) => (
            <span key={g}><em>{g}%</em></span>
          ))}
        </div>
        <div className="bars">
          {days.map((d) => {
            const pct = d.eligible ? Math.round((d.impressions / d.eligible) * 100) : 0
            return (
              <div key={d.date} className="day" tabIndex={0}>
                <div className="bar" style={{ height: `${pct}%` }} />
                <div className="tip">
                  <strong>{d.date}</strong>
                  <span>{pct}% delivered</span>
                  <span>{number(d.impressions)} of {number(d.eligible)}</span>
                </div>
                <span className="x">{Number(d.date.slice(-2))}</span>
              </div>
            )
          })}
        </div>
      </div>
      <p className="x-title">December 2026</p>
    </figure>
  )
}
