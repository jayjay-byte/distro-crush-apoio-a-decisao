import type { GrupoResultado } from '../../api/types'
import { formatPercent } from '../../utils/format'
import { Panel } from '../ui/Panel'
import type { DetailToggle } from './detailToggle'
import { DistroList } from './DistroRow'
import { IaBar } from './IaBar'
import { RotuloBadge } from './RotuloBadge'

type GroupCardProps = DetailToggle & {
  grupo: GrupoResultado
  /** Texto acima do nome (ex.: "Mais aderente ao seu perfil"). */
  eyebrow?: string
  /** Destaque visual (o grupo mais aderente, como no Figma 149:69). */
  highlight?: boolean
  className?: string
}

/** "de 81% a 100% · 4 distros compatíveis"; snapshot sem faixa (anterior a `ia_min`/`ia_max`): só a quantidade. */
function resumo(grupo: GrupoResultado): string {
  const n = grupo.distros.length
  const quantidade = `${n} ${n === 1 ? 'distro compatível' : 'distros compatíveis'}`
  if (grupo.ia_min == null || grupo.ia_max == null) return quantidade
  return `de ${formatPercent(grupo.ia_min)} a ${formatPercent(grupo.ia_max)} · ${quantidade}`
}

/**
 * Card de grupo, sem número de posição: nome, IA médio (% + rótulo), faixa do IA
 * das distros compatíveis, barra e distros do grupo.
 */
export function GroupCard({ grupo, eyebrow, highlight = false, className = '', ...toggle }: GroupCardProps) {
  return (
    <Panel highlight={highlight} gap="gap-3" className={className}>
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          {eyebrow && <p className="text-small font-semibold text-accent">{eyebrow}</p>}
          <h3 className="text-subheading font-semibold break-words text-fg">{grupo.nome}</h3>
        </div>
        <div className="flex flex-col gap-0.5 sm:items-end">
          <p className="flex items-center gap-2">
            <span className="text-label text-fg-muted">IA médio</span>
            <span className="text-ia font-extrabold text-accent">{formatPercent(grupo.ia)}</span>
            <RotuloBadge rotulo={grupo.rotulo} />
          </p>
          <p className="text-small text-fg-muted">{resumo(grupo)}</p>
        </div>
      </div>
      <IaBar ia={grupo.ia} size="grupo" />
      <DistroList distros={grupo.distros} {...toggle} />
    </Panel>
  )
}
