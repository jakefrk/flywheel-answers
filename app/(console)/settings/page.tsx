import { currentBuyer } from '../../../lib/console.ts'

// Placeholder: read-only account details.
export default async function SettingsPage() {
  const buyer = await currentBuyer()
  return (
    <>
      <div className="page-head">
        <h1>Settings</h1>
        <span className="muted">Read-only in this demo</span>
      </div>
      <section className="card form">
        <label>Company<input value={buyer.name} disabled /></label>
        <label>Account ID<input value={buyer.id} disabled /></label>
        <label>Buying through<input value="Flywheel DSP" disabled /></label>
        <label>Billing contact<input value="" placeholder="Not set" disabled /></label>
      </section>
    </>
  )
}
