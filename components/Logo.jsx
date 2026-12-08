// Logo MRW — étoile coupée en deux, « MRW » à la verticale au centre.
// `color` pilote la couleur de l'étoile (toutes les variantes du logo partagent le même tracé).
// Les parties blanches ont besoin d'un fond sombre ou coloré pour rester lisibles.

export const LOGO_COLORS = ['#001EFF', '#FF00E1', '#FFEE00', '#6CFF22', '#FF0000', '#000000']

// tracés d'origine (fichiers « logo *.svg »)
const P = {
  outerL: 'M333.5 0.5V230.713L333.5 320.128L333.5 381.056V481.635L309.876 494.691L236.262 537.244L127.386 603.206L187.764 403.299L0 230.713L233.524 215.197L333.5 0.5Z',
  outerR: 'M448.248 0V230.213L448.248 319.628L448.248 380.556V481.135L471.871 494.191L545.486 536.744L654.362 602.706L593.984 402.799L781.748 230.213L548.224 214.697L448.248 0Z',
  colorL: 'M335.748 74.5V237.044V330.5V384.163V457.5L223.5 526L169.5 559L233.248 389.5L63.7476 237.044H270.942L335.748 74.5Z',
  colorR: 'M446 74V236.544V330V383.663V457L558.248 525.5L612.248 558.5L548.5 389L718 236.544H510.806L446 74Z',
  innerL: 'M335.748 145.5V284V350V412.5V433.5L315.5 446.5L269.748 472L214 499.5L269.748 386L124.248 254.5L286.748 268L335.748 145.5Z',
  innerR: 'M446 145V283.5V349.5V412V433L466.248 446L512 471.5L567.748 499L512 385.5L657.5 254L495 267.5L446 145Z',
  m: 'M354.056 44.123H429.525V80.959L391.791 110.383L429.525 139.863V176.643H354.056V147.219H394.317L354.056 117.739V103.027L394.317 73.5469H354.056V44.123Z',
  r: 'M429.469 220.123V292.84C429.637 308.395 416.554 321.59 400.943 321.366C395.272 321.366 390.106 319.85 385.501 316.817C380.953 313.841 377.472 309.854 375.169 304.913L354 321.366V290.033L372.418 275.826V249.547H354V220.123H429.469ZM407.401 285.428V249.547H394.542V285.428C394.542 287.225 395.16 288.741 396.395 289.977C397.687 291.268 399.203 291.886 400.943 291.886C404.537 291.886 407.401 289.022 407.401 285.428Z',
  w: 'M381.627 457.829L429.413 475.349V508.479L353.944 475.349V440.366L391.678 423.801L353.944 407.236V372.253L429.413 339.123V372.253L381.627 389.716L429.413 407.236V440.366L381.627 457.829Z',
}

export default function Logo({ color = '#001EFF', className = '', title = 'MRW — Marwan El-Idrissi Rachidi', style }) {
  return (
    <svg className={`logo ${className}`} viewBox="0 0 782 604" fill="none" role="img" aria-label={title} style={{ '--lc': color, ...style }}>
      <g className="logo__wing logo__wing--l">
        <path d={P.outerL} fill="#fff" />
        <path className="logo__fill" d={P.colorL} />
        <path d={P.innerL} fill="#fff" />
      </g>
      <g className="logo__wing logo__wing--r">
        <path d={P.outerR} fill="#fff" />
        <path className="logo__fill" d={P.colorR} />
        <path d={P.innerR} fill="#fff" />
      </g>
      <g className="logo__letters" fill="#fff">
        <path d={P.m} />
        <path d={P.r} />
        <path d={P.w} />
      </g>
    </svg>
  )
}

// Version chaîne de caractères (pour injecter des mini-logos dans le DOM, ex. les étoiles du contact)
export const logoMarkup = (color) =>
  `<svg viewBox="0 0 782 604" fill="none" xmlns="http://www.w3.org/2000/svg">` +
  [P.outerL, P.outerR].map((d) => `<path d="${d}" fill="#fff"/>`).join('') +
  [P.colorL, P.colorR].map((d) => `<path d="${d}" fill="${color}"/>`).join('') +
  [P.innerL, P.innerR, P.m, P.r, P.w].map((d) => `<path d="${d}" fill="#fff"/>`).join('') +
  `</svg>`
