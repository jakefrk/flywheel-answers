// Placeholder. Deliberately shows formats and specs only: how much ad space
// Goose+ has, and who else buys it, is never shown to a buyer.
export default function InventoryPage() {
  return (
    <>
      <h1>Inventory</h1>
      <p className="muted">Placeholder page in this demo.</p>
      <table>
        <thead>
          <tr><th>Format</th><th>Lengths</th><th>Media file</th></tr>
        </thead>
        <tbody>
          <tr><td>Streaming video, in-break</td><td>15s, 30s</td><td>MP4, at least 10,000 kbps, responds within 500 ms</td></tr>
          <tr><td>Floor prices</td><td colSpan={2}>$14 CPM daytime, $22 CPM evening</td></tr>
        </tbody>
      </table>
    </>
  )
}
