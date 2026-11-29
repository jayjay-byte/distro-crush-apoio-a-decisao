// Tipos das respostas da API usadas no front-end (espelham backend/app/schemas.py).

export type Usuario = {
  id: number
  login: string
}

export type LoginIn = {
  login: string
  senha: string
}

export type TokenOut = {
  access_token: string
  token_type: 'bearer'
  /** ISO 8601 em UTC (com Z). */
  expira_em: string
  usuario: Usuario
}

// --- Simulação (POST /recomendacao, POST /simulacoes) ----------------------

export type Tarefa = 'jogos' | 'seguranca' | 'hardware_antigo'
export type Ambiente = 'desktop' | 'servidor' | 'nuvem'
export type Arquitetura = 'x86_64' | 'i686' | 'arm'
export type Nivel = 'iniciante' | 'intermediario' | 'avancado'
export type Ajuda = 'forum' | 'pago'
export type Atualizacoes = 'padrao' | 'rolling'

/** Respostas do formulário no formato da API (`null` = sem preferência / uso geral). */
export type Respostas = {
  tarefa: Tarefa | null
  ambiente: Ambiente
  ram_gb: number
  disco_gb: number
  arquitetura: Arquitetura
  nivel: Nivel
  ajuda: Ajuda[] | null
  atualizacoes: Atualizacoes | null
  init: string | null
  desktop: string | null
  /** Notas de 0 a 10 dos 6 critérios; ausente ou `null` = pesos ROC. */
  pesos?: PesosUsuario | null
}

export type CriterioId = 'proposito' | 'usabilidade' | 'suporte' | 'estabilidade' | 'init' | 'ambiente_grafico'

/** Importância de cada critério, inteiro de 0 a 10 (as 6 chaves são obrigatórias). */
export type PesosUsuario = Record<CriterioId, number>

/** Pesos usados no resultado. Snapshot antigo sem o campo = "roc". */
export type PesosOrigem = 'roc' | 'usuario' | 'iguais'

/** GET /criterios: peso ROC exato e peso sugerido na escala de 0 a 10. */
export type CriterioOut = {
  id: CriterioId
  nome: string
  ordem: number
  peso: number
  peso_sugerido: number
}

export type Rotulo = 'Muito alta' | 'Alta' | 'Média' | 'Baixa'

export type Contribuicao = {
  criterio: CriterioId
  respondido: boolean
  peso: number
  /** `null` quando o critério não foi respondido. */
  nota: number | null
  contribuicao: number
}

export type DistroResultado = {
  id: string
  nome: string
  posicao_geral: number
  ia: number
  rotulo: Rotulo
  contribuicoes: Contribuicao[]
  perdeu_pontos: string[]
  avisos: string[]
}

export type GrupoResultado = {
  posicao: number
  nome: string
  /** Média dos IA das distros compatíveis do grupo. */
  ia: number
  rotulo: Rotulo
  /** Menor e maior IA das distros do grupo (ausentes em snapshots anteriores ao campo). */
  ia_min?: number | null
  ia_max?: number | null
  distros: DistroResultado[]
}

export type Resultado = {
  compativeis: number
  peso_respondido: number
  pesos_origem?: PesosOrigem
  destaques: DistroResultado[]
  grupos: GrupoResultado[]
  tambem_compativeis: DistroResultado[]
  avisos: string[]
}

export type SimulacaoDetalhe = {
  id: number
  /** ISO 8601 em UTC (com Z). */
  data: string
  perfil: string
  respostas: Respostas
  resultado: Resultado
}

// --- Base de distros (GET /distros/{id}, GET /opcoes) ----------------------

export type DistroOut = {
  id: string
  nome: string
  proposito: string
  tarefa_tipo: string[]
  ambiente: string[]
  suporte_comercial: string
  suporte_comunidade: string
  amigabilidade: number
  ram_min_gb: number | null
  req_tipo_ram: string | null
  disco_min_gb: number | null
  req_tipo_disco: string | null
  arquitetura: string[]
  modelo_lancamento: string[]
  desktops: string[]
  desktop_padrao: string[]
  init: string[]
  gerenciador_pacotes: string[]
  categoria: string[]
  aviso: string | null
  grupo: string
  grupo_nome: string
  no_livro: string | null
  familia: string | null
}

export type OpcoesOut = {
  init: string[]
  desktops: string[]
}

// --- Relatórios e Dashboard (GET /simulacoes, /simulacoes/{id}/sensibilidade, /dashboard) ---

export type GrupoResumo = {
  nome: string
  ia: number
  rotulo: Rotulo
}

export type DistroResumo = {
  id: string
  nome: string
  ia: number
  rotulo: Rotulo
}

/** "geral" ou o valor de `tarefa`. */
export type Proposito = 'geral' | Tarefa

export type SimulacaoResumo = {
  id: number
  /** ISO 8601 em UTC (com Z). */
  data: string
  /** Ex.: "Iniciante · Uso geral · Desktop". */
  perfil: string
  proposito: Proposito
  primeiro_grupo: GrupoResumo | null
  distro_maior_ia: DistroResumo | null
}

export type SimulacaoPagina = {
  itens: SimulacaoResumo[]
  total: number
  pagina: number
  por_pagina: number
  total_paginas: number
}

export type GrupoRanking = {
  posicao: number
  nome: string
  ia: number
  rotulo: Rotulo
  /** Quantidade de compatíveis no grupo. */
  distros: number
}

export type RankingGrupos = {
  primeiro_grupo: GrupoRanking | null
  grupos: GrupoRanking[]
}

export type LadoSensibilidade = {
  chave: PesosOrigem
  /** "Seus pesos", "Pesos ROC" ou "Pesos iguais". */
  rotulo: string
  ranking: RankingGrupos
}

export type SensibilidadeOut = {
  simulacao_id: number
  /** Com pesos do usuário: seus pesos × ROC; sem pesos: ROC × pesos iguais. */
  comparacao: 'roc_iguais' | 'usuario_roc'
  /** O peso usado no resultado. */
  principal: LadoSensibilidade
  /** O peso de comparação. */
  alternativo: LadoSensibilidade
  /** Compara principal × alternativo. */
  mesmo_primeiro_grupo: boolean
  roc: RankingGrupos
  iguais: RankingGrupos
}

export type DistroContagem = {
  id: string
  nome: string
  /** Vezes como distro de maior IA. */
  vezes: number
}

export type PropositoContagem = {
  proposito: Proposito
  rotulo: string
  total: number
}

export type PontoIA = {
  simulacao_id: number
  data: string
  ia: number
  rotulo: Rotulo
  grupo: string
}

export type UltimaSimulacao = {
  id: number
  data: string
  perfil: string
  ram_gb: number
  primeiro_grupo: (GrupoResumo & { distros: DistroResumo[] }) | null
  distro_maior_ia: DistroResumo | null
}

export type DashboardOut = {
  total_simulacoes: number
  simulacoes_mes_atual: number
  ultima_simulacao_em: string | null
  /** Decrescente por vezes, depois nome. */
  distros_mais_recomendadas: DistroContagem[]
  /** Sempre as 4 categorias, mesmo com 0. */
  simulacoes_por_proposito: PropositoContagem[]
  /** Da mais antiga para a mais recente. */
  ia_primeiro_grupo_por_simulacao: PontoIA[]
  ultima_simulacao: UltimaSimulacao | null
}
