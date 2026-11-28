import { Link } from 'react-router-dom'
import { BookOpenCheck } from 'lucide-react'

export function Brand() {
  return <Link to="/" className="brand" aria-label="LearnGap home">
    <span className="brand-mark"><BookOpenCheck size={19} strokeWidth={2.3} /></span>
    <span>learn<span className="brand-accent">gap</span></span>
  </Link>
}
