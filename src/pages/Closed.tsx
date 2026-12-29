import { useNavigate } from 'react-router-dom'
import { useAccount } from '../lib/account'
import { errorText } from '../lib/api'
import { useSettings } from '../lib/settings'

/** What students see while an admin has closed the website. */
export default function Closed() {
  const { settings } = useSettings()
  const { leave } = useAccount()
  const navigate = useNavigate()
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="text-6xl" aria-hidden>🌙</div>
      <h1 className="mt-4 text-3xl font-bold">Closed for now</h1>
      <p className="mt-2 text-lg whitespace-pre-wrap">{settings.closedMessage || 'The website is closed right now. Please come back later.'}</p>
      <p className="mt-2 text-muted">Your progress is safe.</p>
      <button className="btn-ghost mt-6" onClick={() => leave().then((left) => left && navigate('/login'), (e) => alert(errorText(e)))}>Sign out</button>
    </div>
  )
}
