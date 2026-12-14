export const metadata = { title: 'Flywheel Answers · Product feedback' }

// Jake's candid feedback on building this with Vercel. Starts as a draft of what
// actually happened during the build; Jake rewrites it in his own words.
export default function Feedback() {
  return (
    <main className="doc">
      {/* Remove this banner once the feedback is final. */}
      <p className="draft-banner">DRAFT · Jake is still writing this</p>
      <p className="eyebrow">Product feedback</p>
      <h1>Building this on Vercel</h1>

      <h2>What I liked</h2>
      <ul>
        <li>
          <strong>Vercel OIDC to AWS.</strong> The app gets short-lived AWS credentials from its own project identity, so no AWS key
          is stored anywhere. The AWS side can trust one project and its environments, nothing broader.
        </li>
        <li>
          <strong>Git integration and previews.</strong> Push a branch, get a private preview link; fast-forward main, it's live. It
          made working on a live demo feel safe.
        </li>
        <li>
          <strong>Vercel AI Gateway.</strong> The model is one string in code, and switching or comparing providers doesn't change the
          app.
        </li>
        <li>
          <strong>eve.</strong> Tools, instructions and channels are just files in folders. Approvals (“Open a support case?”) and
          resumable conversations came built in, which are the parts I'd least want to write myself.
        </li>
        <li>
          <strong>A place to refuse a message before it costs anything.</strong> eve's <code>onMessage</code> hook let me add a
          per-visitor rate limit and a length cap in a few lines, before any model call.
        </li>
      </ul>

      <h2>What frustrated me</h2>
      <ul>
        <li>
          <strong>An old CLI failed late.</strong> My installed Vercel CLI was too old to deploy this project. The error was clear,
          but it came at deploy time, not when I started.
        </li>
        <li>
          <strong>A Next.js app detected as “Other”.</strong> The first production build failed looking for a <code>public</code>{' '}
          folder until I set the framework in <code>vercel.json</code>.
        </li>
        <li>
          <strong>Deployment Protection versus the app calling itself.</strong> A server-side check that calls the app's own address
          was blocked on preview links, because each deployment's address sits behind login. I pointed it at the production address
          instead, so on previews, a saved conversation doesn't reopen.
        </li>
      </ul>

      <h2>What I'd change, and ideas</h2>
      <ul>
        <li>Warn about an outdated CLI when a command starts, not when the deploy fails.</li>
        <li>When a project's framework doesn't match what's in the folder, say so before building.</li>
        <li>Make it obvious how a protected deployment can call its own address from the server.</li>
        <li>Show cost per conversation for an agent, so a team can see what each answer costs.</li>
      </ul>
    </main>
  )
}
