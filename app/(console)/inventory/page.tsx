// Placeholder. Deliberately shows formats and specs only: how much ad space
// Goose+ has, and who else buys it, is never shown to a buyer.
export default function InventoryPage() {
  return (
    <>
      <div className="page-head">
        <h1>Inventory</h1>
        <span className="muted">What you can buy on Goose+</span>
      </div>
      <div className="cards-grid">
        <section className="card">
          <h3>Streaming video, in-break</h3>
          <p className="muted">Ads shown in breaks during shows and live events.</p>
          <dl className="specs"><dt>Lengths</dt><dd>15s, 30s</dd><dt>Devices</dt><dd>TV, mobile, web</dd></dl>
        </section>
        <section className="card">
          <h3>Media file requirements</h3>
          <p className="muted">Files that miss these are skipped, not shown.</p>
          <dl className="specs"><dt>Format</dt><dd>MP4</dd><dt>Bitrate</dt><dd>at least 10,000 kbps</dd><dt>Response time</dt><dd>under 500 ms</dd></dl>
        </section>
        <section className="card">
          <h3>Floor prices</h3>
          <p className="muted">The lowest bid Goose+ accepts.</p>
          <dl className="specs"><dt>Daytime</dt><dd>$14 CPM</dd><dt>Evening</dt><dd>$22 CPM</dd></dl>
        </section>
      </div>
    </>
  )
}
