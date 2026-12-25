import dark from '../assets/logo-dark.webp'
import light from '../assets/logo-light.webp'
import full from '../assets/logo-full-dark.webp'
import { SITE } from '../site.js'

/** The brand logo. The style sheet shows the version that suits the light or dark theme. */
export default function Logo() {
  return (
    <>
      <img className="for-light" src={light} alt={SITE.name} width="440" height="198" />
      <img className="for-dark" src={dark} alt={SITE.name} width="440" height="198" />
    </>
  )
}

/** The complete logo with its tagline, for the footer, which is dark in both themes. */
export function FullLogo() {
  return <img className="full-logo" src={full} alt={SITE.name} width="640" height="382" loading="lazy" />
}
