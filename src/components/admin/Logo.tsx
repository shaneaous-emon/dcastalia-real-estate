import { BrandMark } from '../BrandMark'

export function Logo() {
  return (
    <div className="dre-login-logo">
      <span className="dre-login-logo__mark"><BrandMark size={30} /></span>
      <span>
        <strong>Dcastalia</strong>
        <small>Real estate page admin</small>
      </span>
    </div>
  )
}
