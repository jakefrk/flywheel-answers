import { publishers } from '../../../ad-server/publishers.ts'

// What each publisher sells and its floor prices: public rate-card information.
// How much ad space each one has, and who else buys it, is never shown to a buyer.
export default function InventoryPage() {
  return (
    <>
      <div className="page-head">
        <h1>Inventory</h1>
        <span className="muted">Publishers you can buy through Flywheel</span>
      </div>
      <section className="card">
        <table>
          <thead>
            <tr><th>Publisher</th><th>Inventory</th><th>Floor, daytime</th><th>Floor, evening</th></tr>
          </thead>
          <tbody>
            {publishers.map((p) => (
              <tr key={p.id}>
                <td>{p.name}<small className="muted block">{p.kind}</small></td>
                <td>{p.inventory.join(', ')}</td>
                <td>${p.floors.daytime} CPM</td>
                <td>${p.floors.evening} CPM</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="card">
        <h3>Media file requirements, on every publisher</h3>
        <dl className="specs"><dt>Format</dt><dd>MP4</dd><dt>Bitrate</dt><dd>at least 10,000 kbps</dd><dt>Response time</dt><dd>under 500 ms</dd></dl>
      </section>
    </>
  )
}
