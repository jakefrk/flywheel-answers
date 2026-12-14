import { currentBuyer } from '../../../lib/console.ts'

// Placeholder: read-only account details.
export default async function SettingsPage() {
  const buyer = await currentBuyer()
  return (
    <>
      <h1>Settings</h1>
      <p className="muted">Placeholder page in this demo.</p>
      <dl className="settings">
        <dt>Company</dt><dd>{buyer.name}</dd>
        <dt>Account ID</dt><dd>{buyer.id}</dd>
        <dt>Connected DSP</dt><dd>Test DSP seat</dd>
        <dt>Billing contact</dt><dd>—</dd>
      </dl>
    </>
  )
}
