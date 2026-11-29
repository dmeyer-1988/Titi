/** Clavier à chiffres partagé : 1-9, effacer, 0, OK. */
export function Keypad({ onPress, disabled, canOk, small }: { onPress: (k: string) => void; disabled?: boolean; canOk?: boolean; small?: boolean }) {
  return (
    <div className={'keypad' + (small ? ' small' : '')} aria-label="Clavier">
      {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => (
        <button key={d} className="key" onClick={() => onPress(d)} disabled={disabled}>{d}</button>
      ))}
      <button className="key alt" onClick={() => onPress('del')} disabled={disabled} aria-label="Effacer">⌫</button>
      <button className="key" onClick={() => onPress('0')} disabled={disabled}>0</button>
      <button className="key go" onClick={() => onPress('ok')} disabled={disabled || !canOk}>OK</button>
    </div>
  )
}

/** Dizaines et unités dessinées : des barres de 10 cubes et des cubes seuls. */
export function Blocks({ d, u }: { d: number; u: number }) {
  return (
    <div className="blocks" aria-label={`${d} dizaines et ${u} unités`}>
      {Array.from({ length: d }, (_, i) => <span key={'d' + i} className="bar">{Array.from({ length: 10 }, (_, k) => <i key={k} />)}</span>)}
      {u > 0 && <span className="cubes">{Array.from({ length: u }, (_, k) => <i key={k} />)}</span>}
    </div>
  )
}
