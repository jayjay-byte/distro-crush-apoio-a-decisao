# CLAUDE.md: Distro Crush

Sistema de Apoio à Decisão (SAD) que recomenda distribuições Linux. É um trabalho acadêmico da disciplina de SAD (UFBA), e o escopo é um **protótipo executável (piloto)**.

A especificação completa das regras está em `docs/definicao-sistema.md`. Em caso de dúvida, **ela é a fonte da verdade**. Não invente regras: se algo não estiver especificado, pergunte.

---

## Idioma
- Responda sempre em português do Brasil: explicações, resumos, perguntas, planos e mensagens de commit.
- Identificadores de código continuam em inglês, conforme as convenções abaixo.

## Stack

- **Front-end:** React + Vite + TypeScript + Tailwind CSS v4 (`@tailwindcss/vite`) + React Router + Recharts + lucide-react
- **Back-end:** Python 3.11+ com FastAPI + Pydantic
- **Banco de dados:** SQLite, via SQLAlchemy
- **Testes:** pytest no back-end e Vitest no front-end (opcional)
- **Seed:** `backend/dados/ficha_distros.xlsx`, lida com openpyxl

## Estrutura

```
distro-crush/
├── CLAUDE.md
├── README.md
├── docs/
│   ├── definicao-sistema.md       # especificação (fonte da verdade)
│   └── dendrograma_distros.pdf
├── backend/
│   ├── dados/
│   │   └── ficha_distros.xlsx     # única cópia da planilha (seed)
│   ├── app/
│   │   ├── main.py            # FastAPI, rotas
│   │   ├── models.py          # SQLAlchemy
│   │   ├── schemas.py         # Pydantic (entrada/saída)
│   │   ├── criteria.py        # critérios, pesos ROC e pesos sugeridos (0 a 10)
│   │   ├── decision.py        # motor de decisão (triagem + IA)
│   │   ├── grouping.py        # montagem dos grupos no resultado
│   │   ├── explain.py         # textos de "onde perdeu pontos"
│   │   ├── auth.py            # login (bcrypt + JWT) e get_usuario_atual
│   │   ├── summary.py         # listagem, sensibilidade e dashboard (sobre os snapshots)
│   │   ├── personas.py        # respostas das personas: PERSONAS (P1 a P7, ROC) e PERSONAS_PESOS (P8 a P10)
│   │   └── db.py
│   ├── scripts/
│   │   ├── seed.py            # xlsx -> SQLite
│   │   ├── cluster.py         # recalcula grupos (Gower + hierárquico)
│   │   └── simular.py         # roda uma persona (P1 a P10) no terminal
│   └── tests/
│       ├── test_personas.py
│       └── test_personas_pesos.py
└── frontend/
    └── src/
        ├── pages/             # Login, Dashboard, Simulacao, Relatorios
        ├── components/        # ui/, brand/, layout/, result/ (resultado e detalhamento), simulacao/, dashboard/, relatorios/, charts/ (painel, legenda e tooltip dos gráficos), filters/ (filtros só no visual)
        ├── hooks/             # useDistro (GET /distros/{id} com cache), useRequest, useChartColors (cores dos tokens para o Recharts)
        ├── utils/             # format.ts (números/datas pt-BR) e labels.ts (rótulos tela ↔ API)
        ├── api/               # cliente HTTP (proxy /api, JWT, 401 -> /login) e tipos
        ├── auth/              # contexto de login e rota protegida
        ├── theme/             # tema claro/escuro (localStorage + preferência do SO)
        └── index.css          # tokens de design (@theme)
```

## Comandos

```bash
# back-end
cd backend && pip install -r requirements-dev.txt   # requirements.txt = só a API (usado na Vercel)
python scripts/seed.py          # cria/popula distro_crush.db a partir do xlsx
uvicorn app.main:app --reload   # http://localhost:8000/docs
pytest                          # testes das personas: DEVEM passar

# front-end
cd frontend && npm install && npm run dev   # http://localhost:5173
```

## Convenções

- Interface, mensagens ao usuário e documentação em **português do Brasil**.
- Identificadores de código em inglês. Os nomes de colunas vindos da ficha se mantêm como estão (`ram_min_gb`, `tarefa_tipo`...).
- Campos com vários valores usam o separador `|` (ex.: `desktop|servidor`). Sempre faça split e strip.
- Valor ausente (`None`) em requisito **não elimina** a distro: ela passa com aviso.
- O motor de decisão deve ser **função pura** (sem acesso a banco), para ser testável.
- A ordem alfabética é só o último desempate, depois dos 4 critérios (nunca antes).

### Correspondência entre tela e ficha

- Comparações de texto são feitas após `strip()` e `casefold()`.
- As opções de `init` e `desktop` vêm do banco (valores distintos da ficha), via `GET /opcoes`. Nunca escreva essas opções fixas no front-end.
- Rótulos da tela que diferem da ficha:

| Tela | Valor enviado |
|---|---|
| Uso geral | `tarefa: null` |
| Versão fixa | `padrao` |
| Rolling | `rolling` |
| Fórum oficial / Suporte pago | `forum` / `pago` |
| SysV (sysvinit) | `SysV` |
| Sem preferência / em branco | `null` |

- A coluna `grupo` da ficha não tem acentos. O seed cria a tabela `grupos` com `id` (valor da ficha) e `nome` (com acento, para exibição): Amigáveis base Ubuntu, Família Debian, Generalistas e corporativas, Família Arch, Independentes sem systemd, Jogos, Minimalistas.

---

## Dados (SQLite)

| Tabela | Conteúdo |
|---|---|
| `distros` | aba `criterios_decisao` (34 linhas) + `no_livro` e `familia` da aba `ficha_completa` |
| `grupos` | 7 grupos fixos: `id` (valor da coluna `grupo`) e `nome` com acentos |
| `criterios` | 6 critérios ponderados, ordem e peso ROC (o peso sugerido de 0 a 10 é calculado em `criteria.py`, não fica no banco) |
| `usuarios` | login simples (protótipo) |
| `simulacoes` | respostas do usuário (JSON, sem os pesos) + `pesos` (JSON, nullable; `null` = ROC) + data |
| `resultados` | snapshot do resultado de cada simulação (JSON) |

Colunas usadas de `criterios_decisao`:

- `id`, `nome`, `proposito`, `tarefa_tipo`, `ambiente`
- `suporte_comercial`, `suporte_comunidade`, `amigabilidade`
- `ram_min_gb`, `req_tipo_ram`, `disco_min_gb`, `req_tipo_disco`, `arquitetura`
- `modelo_lancamento`, `desktops`, `desktop_padrao`, `init`
- `gerenciador_pacotes`, `categoria`, `aviso`, `grupo`

A coluna `grupo` já vem calculada na planilha. **Os grupos são fixos e não são recalculados a cada simulação.** O script `scripts/cluster.py` serve só para recalcular quando a base mudar.

---

## Motor de decisão (`decision.py`)

### Entrada (respostas)

| Campo | Valores |
|---|---|
| `tarefa` | `null` (uso geral) \| `jogos` \| `seguranca` \| `hardware_antigo` |
| `ambiente` | `desktop` \| `servidor` \| `nuvem` |
| `ram_gb`, `disco_gb` | número |
| `arquitetura` | `x86_64` \| `i686` \| `arm` |
| `nivel` | `iniciante` \| `intermediario` \| `avancado` |
| `ajuda` | lista com `forum` e/ou `pago`, ou `null` (sem preferência) |
| `atualizacoes` | `padrao` \| `rolling` \| `null` |
| `init` | string ou `null` (opcional) |
| `desktop` | string ou `null` (opcional) |
| `pesos` | objeto com as 6 chaves `proposito`, `usabilidade`, `suporte`, `estabilidade`, `init`, `ambiente_grafico`, cada uma com inteiro de 0 a 10; ou ausente/`null` (= ROC) |

**Não existe pergunta de gerenciador de pacotes.** Ele é só informativo.

### Regras do modelo (resumo)

As regras completas estão em `docs/definicao-sistema.md`, que é a fonte da verdade. Implemente a partir dela, não deste resumo.

- **Triagem** (§4.1): RAM, disco, arquitetura, ambiente e regra de tarefa eliminam; requisito ausente passa com aviso.
- **IA** (§4.2): soma ponderada das notas (0 a 1) dos 6 critérios; critério não respondido sai do numerador e do denominador. Notas por critério e tabela de usabilidade: §4.4 e §4.5.
- **Pesos** (§4.3 e §4.7): sem `pesos`, ROC exato (`pesos_origem = "roc"`); com `pesos`, notas de 0 a 10 normalizadas (`"usuario"`); what-if `pesos=iguais`, 1/6 cada (`"iguais"`). Sugeridos de 0 a 10 em `criteria.suggested_weights`, só como sugestão.
- **Desempate** (§4.6): 4 critérios e, por último, a ordem alfabética.
- **Grupos, isoladas e aviso de poucos grupos** (§5.3); **rótulos do IA** (§6); **"onde perdeu pontos" e avisos por distro** (§7).

Detalhes de implementação que a especificação não fixa:

- Pesos ROC calculados por fórmula (`w_k = (1/n) × Σ_{i=k..n} 1/i`, n = 6), nunca pelos valores arredondados.
- Notas de peso validadas como inteiros `strict` (2.5 → 422).
- Desempate alfabético com `nome.casefold()` (atenção a "elementary OS"); `ram_min_gb` ausente vai para o fim.
- Faixa do IA do grupo em `grouping.faixa_ia` (função pura).

### Saída

```json
{
  "compativeis": 21,
  "peso_respondido": 1.0,
  "pesos_origem": "roc",
  "destaques": [],
  "grupos": [
    {
      "posicao": 1,
      "nome": "Amigáveis base Ubuntu",
      "ia": 0.9185,
      "rotulo": "Muito alta",
      "ia_min": 0.7535,
      "ia_max": 1.0,
      "distros": [
        {
          "id": "ubuntu",
          "nome": "Ubuntu",
          "posicao_geral": 3,
          "ia": 0.9722,
          "rotulo": "Muito alta",
          "contribuicoes": [
            {"criterio": "proposito",        "respondido": true, "peso": 0.4083, "nota": 1.0, "contribuicao": 0.4083},
            {"criterio": "usabilidade",      "respondido": true, "peso": 0.2417, "nota": 1.0, "contribuicao": 0.2417},
            {"criterio": "suporte",          "respondido": true, "peso": 0.1583, "nota": 1.0, "contribuicao": 0.1583},
            {"criterio": "estabilidade",     "respondido": true, "peso": 0.1028, "nota": 1.0, "contribuicao": 0.1028},
            {"criterio": "init",             "respondido": true, "peso": 0.0611, "nota": 1.0, "contribuicao": 0.0611},
            {"criterio": "ambiente_grafico", "respondido": true, "peso": 0.0278, "nota": 0.0, "contribuicao": 0.0}
          ],
          "perdeu_pontos": ["Ambiente gráfico (padrão GNOME)"],
          "avisos": []
        }
      ]
    }
  ],
  "tambem_compativeis": [],
  "avisos": []
}
```

- `destaques` e `tambem_compativeis` usam o mesmo formato de distro (com `contribuicoes`, `perdeu_pontos` e `avisos`).
- `contribuicao = peso × nota`, sem normalizar. `ia = Σ contribuicao / peso_respondido`. O `peso` é o efetivamente usado (ROC, do usuário já normalizado ou igual).
- `pesos_origem`: `"roc"`, `"usuario"` ou `"iguais"`. Snapshot antigo sem o campo é lido como `"roc"`.
- Grupo: `ia` = média dos IA das compatíveis; `ia_min`/`ia_max` = menor e maior IA das compatíveis do grupo (`grouping.faixa_ia`, função pura). Só exibição: não mudam ordem, desempate nem destaques. Sempre `ia_min ≤ ia ≤ ia_max`. Snapshot antigo sem os campos é lido com `null`. `posicao` continua na saída.
- Critério não respondido: `respondido: false`, `nota: null`, `contribuicao: 0`, e não entra em `peso_respondido`.
- `perdeu_pontos`: critérios respondidos com nota < 1, no formato "Critério (valor da distro)" da especificação (§7).
- O JSON completo é salvo em `resultados`, para que o Detalhamento de simulações antigas funcione sem recalcular.
- A informação técnica do Detalhamento (pacotes, init, modelo) vem de `GET /distros/{id}`.

---

## Telas

| Tela | Conteúdo |
|---|---|
| Login | usuário/senha simples (protótipo) |
| Dashboard | filtros (período, propósito); indicadores (minhas simulações, IA do grupo mais aderente, distro mais recomendada); distros mais recomendadas (barras); simulações por propósito (rosca); IA do grupo mais aderente por simulação (linha); resumo da última simulação (grupo mais aderente, distros, IA do grupo, "Ver relatório") |
| Simulação | formulário das 10 perguntas; botões **Atualizar recomendação** (recalcula sem salvar = what-if) e **Salvar** |
| Resultado (seção da Simulação) | destaques → grupo mais aderente → "Também aderentes" (nome, IA médio, faixa, distros; sem números) → também compatíveis → avisos |
| Detalhamento (painel expansível) | IA exato, grupo, contribuição por critério, onde perdeu pontos, info técnica (pacotes, init, modelo) |
| Relatórios | filtros; tabela de simulações salvas com paginação; detalhe da simulação selecionada (todas as respostas, ranking de grupos com "Ver mais grupos", comparativo do IA por grupo, "Como interpretar este resultado"); sensibilidade (seus pesos × ROC, ou ROC × pesos iguais sem pesos) |

Todas as telas usam o mesmo layout: barra lateral (Dashboard, Simulação, Relatórios, Sair) no desktop e menu superior no mobile. Os gráficos usam Recharts.

## Design (Figma)

- Arquivo: https://www.figma.com/design/JdlZEFiqxe0mBQC5yCR38U/Distro-Crush?node-id=0-1
- Use o servidor MCP do Figma (`get_metadata` na página `0:1` para listar todos os frames; `get_design_context` e `get_screenshot` por frame).
- O Figma tem variações **Desktop (1440px) e Mobile (390px)**, nos temas **claro e escuro**, com botão de alternar tema. O front-end deve ser responsivo e ter os dois temas (variante `dark` do Tailwind, ativada pela classe `.dark` no `<html>`).
- Frames da página `0:1`:

| Frame | Claro | Escuro |
|---|---|---|
| Login · Desktop | `10:22110` | `71:22` |
| Login · Mobile | `10:22176` | `71:100` |
| Dashboard principal · Desktop | `51:333` | `13:1807` |
| Dashboard principal · Mobile | `10:22490` | `13:2097` |
| Simulação · Desktop | `10:22744` | `71:153` |
| Simulação · Mobile | `10:23026` | `71:483` |
| Relatórios · Desktop | `10:23293` | `72:34` |
| Relatórios · Mobile | `10:23575` | `72:339` |
| Cadastro · Desktop (fora do piloto) | `87:34` | `87:191` |
| Cadastro · Mobile (fora do piloto) | `87:125` | `87:290` |
| Logo grande / média / ícone pequeno / Logo Card | `18:34` / `18:40` / `18:46` / `27:48` | |

- Não há frames próprios de **Resultado** nem de **Detalhamento**: os dois aparecem **dentro** do frame de Simulação (seção "04 · Resultado" `10:22963` e painel "Detalhamento · Ubuntu" `118:59`). Veja "Decisões da Fase 4b".
- Estilo de painel tipo Power BI, cor primária roxa. O Figma não tem variáveis; os tokens (cores, tipografia, espaçamentos, raios, sombras) foram extraídos dos frames. Com o Tailwind v4, eles ficam em `frontend/src/index.css` (`@theme`), e **não** em `tailwind.config`: variáveis semânticas (`bg`, `surface`, `card`, `line`, `fg`, `fg-muted`, `primary`...) com um valor em `:root` (claro) e outro em `.dark` (escuro). Nos componentes, use só essas classes, sem valores soltos.
- Ícones: `lucide-react` (os mesmos do Figma). Só o logo vem do Figma em SVG.
- Gráficos (Recharts): as cores vêm dos tokens `--c-chart-1..4`, `--c-chart-grid`, `--c-chart-axis`, `--c-chart-track` e `--c-bar`, com um valor por tema, lidos por `hooks/useChartColors.ts`. O Recharts precisa de cores reais no SVG. Nunca escreva cores soltas nos gráficos.

### Decisões da Fase 4a (Figma × especificação)

- **Login:** o campo "E-mail" do Figma vira **"Usuário"** (ícone `user-round`), enviado em `login` (a API não usa e-mail).
- **Placeholders do Login:** "Digite seu usuário" e "Digite sua senha".
- **Redirecionamento depois do login** (`auth/RequireAuth.tsx`, `auth/redirect.ts`):
  - depois do **Sair** (`logout`, `loggedOut = true`), o próximo login vai sempre para `/dashboard`;
  - sessão expirada (401 da API ou fim das 8 h) ou rota protegida aberta sem login: o `RequireAuth` guarda `pathname + search + hash` em `state.from`, e o login volta para essa rota (ex.: `/relatorios?simulacao=7`);
  - `from` só é aceito se começar com `/`, não começar com `//` (outro site) e não for `/login`; senão, `/dashboard`.
- **"Lembrar-me", "Esqueci minha senha" e "Criar conta"** ficam só no visual: desabilitados, com a dica "Disponível em versão futura". **Não há tela de Cadastro** no piloto (frames `87:*` ignorados).
- **Barra superior:** mostra o `login` do usuário, o subtítulo fixo "Conta pessoal" e um avatar com as 2 primeiras letras do login em maiúsculas (a API não tem nome completo).
- O Figma define o **layout**; as **regras** (cálculos, textos de IA, avisos) seguem a especificação. Se os dois divergirem, pergunte.
- Os botões de **exportar** e **compartilhar** da tela de Relatórios ficam só no visual, **sem funcionalidade** no piloto: renderize-os desabilitados (`disabled`, opacidade reduzida) com a dica "Disponível em versão futura". Não crie endpoints nem lógica para eles.
- Os **filtros do Dashboard** (período, propósito, "Limpar filtros" e chips de filtros aplicados) também ficam só no visual no piloto: renderize-os desabilitados, com a mesma dica. Os gráficos e indicadores mostram sempre todas as simulações do usuário logado.
- Na interface, o critério se chama "Usabilidade" (a coluna da ficha continua `amigabilidade`).

### Decisões da Fase 4b (Simulação, Resultado e Detalhamento)

**Rotas**

- Resultado e Detalhamento **não têm rota própria**. São seções da tela `/simulacao`, como no Figma.
- Na Fase 4c, Relatórios usa os mesmos componentes (`components/result/`) com o snapshot de `GET /simulacoes/{id}`.
- O detalhamento recebe só o `DistroResultado`: funciona igual para o what-if e para a simulação salva.

**Formulário**

- RAM e armazenamento: slider do Figma (RAM 0,5–64 GB; disco 8–1.024 GB) + campo numérico em GB.
  - O campo aceita vírgula decimal e valores fora da faixa do slider. Valores abaixo da faixa são necessários para hardware antigo (ex.: RAM 0,25).
  - Valor aceito fora da faixa: a alça fica no limite e aparece, abaixo do slider, a dica "Valor fora da faixa do controle". Com erro, aparece só a mensagem de erro.
  - Validação (bloqueia "Atualizar recomendação"):

    | Caso | RAM | Armazenamento |
    |---|---|---|
    | vazio | "Informe a memória RAM em GB." | "Informe o armazenamento em GB." |
    | não numérico | "Digite a memória RAM só com números (ex.: 8 ou 0,5)." | "Digite o armazenamento só com números (ex.: 128)." |
    | 0 ou negativo | "A memória RAM deve ser maior que zero." | "O armazenamento deve ser maior que zero." |
    | acima do teto | > 1.024 GB: "A memória RAM deve ser de no máximo 1.024 GB." | > 100.000 GB: "O armazenamento deve ser de no máximo 100.000 GB." |

  - Os tetos ficam só no front-end; a API só exige `ram_gb`/`disco_gb` ≥ 0.
- Valores iniciais:
  - Uso geral · Desktop · 64 bits · Iniciante;
  - ajuda, atualizações, init e ambiente gráfico em "Sem preferência";
  - RAM 8 · disco 128.
- "Tarefa específica":
  - sem chip escolhido → "Escolha a tarefa específica.";
  - os chips ficam desabilitados com "Uso geral".
- Ajuda: "Sem preferência" desmarca Fórum/Pago. Marcar um deles desmarca "Sem preferência". Desmarcar tudo volta a "Sem preferência".
- Init e ambiente gráfico: `<select>` com "Sem preferência" + valores de `GET /opcoes`.
- **Pesos dos critérios** (opcional):
  - painel no início do formulário: "Pesos dos critérios (opcional)" + "Ao lado de algumas perguntas, você pode dar uma nota de 0 a 10 para o quanto aquele critério importa para você. O que conta é a proporção entre as notas. Se não alterar nenhuma nota, o sistema usa os pesos sugeridos pelo método ROC." + botão **Restaurar pesos sugeridos (ROC)**;
  - campo "Peso _/10" (`ui/WeightField`, só inteiros de 0 a 10, setas sobem/descem) ao lado de: propósito, nível (usabilidade), ajuda (suporte), atualizações (estabilidade), ambiente gráfico e init. RAM, disco, arquitetura e ambiente não têm peso;
  - valores iniciais = `peso_sugerido` de `GET /criterios` (nada fixo no front). Sem os sugeridos (erro), os campos ficam desabilitados e a simulação usa o ROC;
  - resposta "Sem preferência": campo desabilitado com "Não entra no cálculo";
  - todas as notas iguais às sugeridas → não envia `pesos`; alguma diferente → envia as 6;
  - soma das notas dos critérios respondidos = 0 → "Defina ao menos um peso maior que zero" (bloqueia atualizar e salvar);
  - campo de peso vazio → "Informe uma nota de 0 a 10." e bloqueia atualizar e salvar enquanto estiver vazio. Ao sair do campo vazio, ele volta ao **último valor válido daquele campo** (não ao sugerido);
  - mudar uma nota conta como mudar uma resposta (aviso "respostas mudaram");
  - o percentual de cada nota **não** é exibido (o back-end só o devolve depois da análise, em `contribuicoes[].peso`, visível no Detalhamento).
- Saem do Figma o aviso "Simulação ilustrativa" e o botão "Refazer".
- Ficam, calculados só a partir do estado do formulário:
  - o painel de 4 etapas (Perfil, Hardware, Preferências, Resultado);
  - o rodapé "N respostas preenchidas · última análise em …".

**Resultado** (ordem: destaques → grupos → também compatíveis → avisos gerais)

- Título:
  - sem destaque: "Seu perfil combina mais com: <grupo mais aderente>";
  - com destaque: "Destaque para o seu perfil: <distro>" e, abaixo, "Grupo mais aderente: <grupo mais aderente>";
  - sem grupos: "Distros compatíveis".
- Subtítulo: "N distros compatíveis em G grupos, ordenados pelo Índice de Aderência (IA) do grupo." + o texto fixo "Quanto a distro atende às suas respostas, não é chance de sucesso."
- Destaques e "Também compatíveis" usam o mesmo card dos grupos (`DistroListCard`):
  - os destaques têm borda e fundo de destaque;
  - "Também compatíveis" tem a descrição "Distros sem outra compatível no mesmo grupo e com IA abaixo do grupo mais aderente.". Os destaques: "Única compatível do seu grupo e com IA acima do grupo mais aderente."
- **Grupos sem número de posição** (feedback do professor: "1º grupo, 2º grupo" sugere uma precisão que a ordem não tem):
  - acima dos grupos: "Os grupos reúnem distros com características parecidas. A ordem segue a aderência média das distros compatíveis de cada grupo.";
  - o primeiro grupo exibido tem destaque visual (como no Figma) e o texto "Mais aderente ao seu perfil" acima do nome;
  - os demais ficam sob o título "Também aderentes", na mesma ordem, sem números;
  - resumo do card (`GroupCard`): "IA médio 92%" + `RotuloBadge` e, abaixo, "de 75% a 100% · 6 distros compatíveis" (% inteiro). Sem `ia_min`/`ia_max` (snapshot antigo): só "N distros compatíveis";
  - a posição geral das distros ("3ª no geral") continua;
  - nos textos da interface, "1º grupo" vira "grupo mais aderente". **Exceção:** a sensibilidade mantém "1º · Nome" (as setas ↑↓= dependem da posição).
- No mobile aparecem 3 grupos + "Ver mais grupos (n)".
- Avisos por distro: chips logo abaixo do nome da distro. Avisos gerais: card de aviso no fim.
- **Salvar**:
  - fica junto ao título do resultado e no fim da seção; no mobile, fica fixo no rodapé;
  - envia as respostas atuais;
  - depois de salvar, mostra "Simulação salva em dd/mm/aaaa, às hh:mm." e o botão vira "Salva" (desabilitado) até alguma resposta mudar.
- Se alguma resposta mudar depois da última análise:
  - aparece o aviso "As respostas mudaram desde a última análise. Clique em Atualizar recomendação para ver o resultado novo.";
  - enquanto o aviso estiver visível, Salvar fica desabilitado com a dica "Atualize a recomendação antes de salvar".

**Detalhamento** (painel expansível "Ver detalhamento" / "Ocultar detalhamento", logo abaixo do card que contém a distro; **só um aberto por vez**)

- Cabeçalho: nome + "IA 97,2% · Muito alta" (valor exato, 1 casa decimal).
- Texto de apoio:
  - "Grupo: X. IA = soma(peso × nota) ÷ soma dos pesos dos critérios respondidos. RAM, disco, arquitetura, ambiente e regra de tarefa já foram verificados na triagem.";
  - para destaques e "também compatíveis", o grupo vem de `grupo_nome` em `GET /distros/{id}`.
- Legenda com 4 estados:
  - atende: nota 1;
  - parcial: 0 < nota < 1;
  - não atende: nota 0;
  - não respondido: não entra no cálculo.
- Tabela Critério | Peso | Nota | Contribuição (peso × nota):
  - pesos e contribuições com 3 casas;
  - a Nota mostra estado + valor ("atende · 1", "parcial · 0,75", "não atende · 0", "não respondido");
  - critério não respondido: linha esmaecida, contribuição 0,000;
  - Total (IA) = `peso_respondido` | "Σ contribuição = IA exato" (ex.: "0,972 = 97,2%").
- "Onde perdeu pontos": as strings de `perdeu_pontos` da API, sem reescrever. Lista vazia → "Não perdeu pontos nos critérios respondidos."
- Avisos da distro.
- Informações técnicas, sem peso (`GET /distros/{id}`, carregadas ao abrir, com cache por id):
  - pacotes, init, modelo de lançamento ("versão fixa"/"rolling") e desktops (com "(padrão)");
  - sem padrão na ficha: "sem padrão, escolha livre".

**Formatação**

- Números em pt-BR (vírgula decimal), via `utils/format.ts`.
- O front não calcula IA, rótulo nem agrupamento: só formata o que a API devolve.

### Decisões da Fase 4c (Dashboard e Relatórios)

**Geral**

- Saem do Figma o rodapé "Dados ilustrativos", o chip "Ilustrativa" e as linhas "Aguardando recálculo no novo modelo". Não existem na API.
- O rodapé das duas telas fica só com "O sistema apoia a decisão; a escolha final é sua."
- **Sem simulações** (ex.: usuário que ainda não salvou nenhuma simulação):
  - aparece o card "Você ainda não tem simulações salvas" + "Faça uma simulação e salve o resultado para ver indicadores e relatórios aqui." + botão **Fazer uma simulação** (→ `/simulacao`);
  - os filtros desabilitados continuam visíveis e nenhum gráfico é renderizado.
- **Carregamento:** `LoadingCard`.
- **Erro:** `ErrorAlert`, com "Tentar novamente".
- **Cores da rosca:** 4 tons do roxo do Figma, mais espaçados para separar as fatias vizinhas, inclusive para daltônicos.
  - Claro: `#5b21b6`, `#8b5cf6`, `#b49af8`, `#ddd6fe`. Escuro: `#6d28d9`, `#9b70f5`, `#c2aefa`, `#ede9fe`.
  - A cor segue a categoria, e a identidade nunca depende só da cor: a legenda tem os valores e há 2 px da cor do card entre as fatias.

**Dashboard** (`GET /dashboard`)

- Cabeçalho "MEU PAINEL" / "Meu dashboard" + botão **Nova simulação** (→ `/simulacao`).
- Indicadores:
  - **Minhas simulações:** total + "N em <mês atual (UTC)> · última em dd/mm/aaaa".
  - **Índice de Aderência (IA) do grupo mais aderente:** da última simulação (`ultima_simulacao.primeiro_grupo`), com % + barra + "<rótulo> · Quanto a distro atende às suas respostas, não é chance de sucesso.". Sem grupos: "—" e "A última simulação não exibiu grupos."
  - **Distro mais recomendada** (substitui "Simulações salvas" do Figma, que repetiria o total): 1º item de `distros_mais_recomendadas`, com "N vezes como a de maior IA" e o ícone `trophy`.
- **Distros mais recomendadas** (barras horizontais):
  - texto de apoio "Quantas vezes cada distro foi a mais aderente às suas respostas";
  - legenda "Vezes como distro de maior IA";
  - mostra as 5 primeiras; se houver mais, o texto de apoio ganha "· as 5 primeiras de N";
  - a caixa abaixo do gráfico acompanha a barra em foco (a 1ª por padrão): "<distro> · foi a mais aderente em N das suas T simulações".
- **Minhas simulações por propósito** (rosca):
  - as 4 categorias aparecem sempre na legenda, com "N · xx,x%" (o % é calculado no front);
  - categoria com 0 não tem fatia;
  - o total fica no centro;
  - rodapé "Você simulou mais para <propósito>." (em empate, todos: "uso geral e jogos").
- **IA do grupo mais aderente por simulação** (linha):
  - da mais antiga para a mais recente; eixo X em dd/mm;
  - rótulo com o % inteiro em cada ponto (com mais de 12 pontos, só no último);
  - tooltip com data e hora, grupo, IA e rótulo;
  - topo "Última: 92% · Muito alta";
  - eixo Y de 0 a 100%, começando no múltiplo de 10 abaixo do menor IA (como os 70–100 do Figma);
  - simulações sem grupos ficam fora da linha, e o texto de apoio informa quantas;
  - nenhuma com grupos: mensagem no lugar do gráfico.
- **Última simulação:**
  - "dd/mm/aaaa · <perfil da API> · N GB RAM";
  - "Grupo mais aderente: X" + chips "Distro · %";
  - "Distro de maior IA: X · % (rótulo)";
  - IA do grupo com barra;
  - **Ver relatório** → `/relatorios?simulacao=ID`.

**Relatórios** (`GET /simulacoes`, `GET /simulacoes/{id}`, `GET /simulacoes/{id}/sensibilidade`)

- **URL:** `/relatorios?simulacao=ID&pagina=N`.
  - Sem `simulacao`: seleciona a mais recente da página (com `replace`).
  - Página além da última: vai para a última.
  - ID inexistente ou de outro usuário (404): aviso de erro "Simulação não encontrada. Escolha outra simulação na tabela.", e a tabela continua.
- **Tabela "Minhas simulações":**
  - colunas Data | Perfil (o `perfil` da API) | Grupo mais aderente (IA) ("Nome · 92% (Muito alta)" ou "Sem grupos"; no card do mobile, "Grupo mais aderente: …") | Maior IA ("Distro · %") | Ação ("Ver" / "Selecionada");
  - a linha selecionada fica destacada;
  - no mobile vira lista de cards;
  - paginação com 10 por página: "N simulações · página X de Y", anterior/próxima e números (com reticências acima de 7 páginas).
- **Cabeçalho do relatório:** "SIMULAÇÃO SELECIONADA · #ID", título = perfil, "<login> · dd/mm/aaaa, às hh:mm" e chip "Salva".
- **Todas as respostas:** as 10 respostas com os rótulos da tela (`respostasLabels` em `utils/labels.ts`), em grade de 3 colunas (2 no mobile).
  - Ordem: Propósito, Ambiente, Tipo de ajuda, Usabilidade, Memória RAM, Armazenamento ("128 GB disponíveis"), Arquitetura, Estabilidade, Ambiente gráfico, Sistema init.
  - `null` = "Sem preferência"; ajuda com as duas opções = "Fórum oficial, Suporte pago".
  - Linha inteira no fim, "Pesos dos critérios": "Pesos sugeridos (ROC)" sem `respostas.pesos`; com pesos, "Propósito 10 · Usabilidade 6 · …" (`pesosLabel`).
- **Grupos por Índice de Aderência (IA):** "G grupos com distros compatíveis, em ordem decrescente do IA do grupo." + o texto fixo do IA. Depois, `ResultView` com o snapshot (destaques, grupos, também compatíveis, avisos, detalhamento inline, "Ver mais grupos" no mobile).
- **Comparativo do IA por grupo:** barras horizontais de 0 a 100%, com o grupo mais aderente em `--c-bar` e os demais em `--c-chart-3` (legenda "Grupo mais aderente" / "Também aderentes"), % inteiro no fim e tooltip com IA e rótulo. Não aparece sem grupos.
- **Análise de sensibilidade** (sem frame no Figma; layout aprovado). Usa `principal` e `alternativo` da API, com os rótulos dela ("Seus pesos" × "Pesos ROC", ou "Pesos ROC" × "Pesos iguais"); no meio da frase, só a 1ª letra vai para minúscula. Exemplos para `roc_iguais`:
  - descrição "Ranking de grupos recalculado com as respostas salvas e a base atual: pesos ROC (usados no resultado) × pesos iguais (1/6 cada)." (em `usuario_roc`: "seus pesos (usados no resultado) × pesos ROC.");
  - alerta no topo:
    - `mesmo_primeiro_grupo` → "O grupo mais aderente se manteve: X" + "Com pesos iguais, o grupo mais aderente continua o mesmo.";
    - senão → "O grupo mais aderente mudou: X com pesos ROC; Y com pesos iguais." + "O grupo mais aderente depende da importância dada a cada critério.";
  - duas colunas lado a lado (empilhadas no mobile): **<principal> (usados)** e **<alternativo>**;
  - cada linha: "Nº · Nome", "N distros", IA %, rótulo e barra; o 1º de cada coluna fica destacado. É a única tela que mantém o número do grupo, porque as setas ↑↓= dependem da posição;
  - na coluna alternativa, a variação de posição em relação à principal (pelo nome do grupo): ↑n (subiu), ↓n (desceu), = (manteve), "novo" (sem grupo correspondente na principal), com texto para leitor de tela ("subiu 1 posição");
  - sem grupos nos dois cenários: "Nenhum grupo exibido nos dois cenários.";
  - carrega à parte (carregamento e erro próprios), sem bloquear o resto do relatório.
- **Como interpretar este resultado:** 3 cards com textos-modelo preenchidos com o snapshot e as respostas (nada de explicar "por que" um grupo foi favorecido: a API não diz isso).
  1. **Perfil e facilidade** (mesma regra do título do resultado):
     - com destaque: "Destaque para o seu perfil: <distro>, com IA de 93% (Muito alta), fora dos grupos. O grupo mais aderente é <grupo>, com IA médio de 87% (Alta). A usabilidade foi avaliada para o nível <Nível>.";
     - sem destaque: "O grupo mais aderente é <grupo>, com IA médio de 92% (Muito alta). A usabilidade foi avaliada para o nível <Nível>.";
     - sem grupos: "Nenhum grupo teve duas ou mais distros compatíveis; as N distros compatíveis aparecem fora dos grupos. A usabilidade…";
     - sem compatíveis: "Nenhuma distro passou na triagem."
  2. **Hardware e preferências:** "<RAM> GB de RAM, <disco> GB de armazenamento, <arquitetura> e ambiente <Ambiente> deixaram N distros compatíveis na triagem." Com tarefa, acrescenta "A tarefa <Tarefa> também filtra as distros de propósito específico." No fim: "As preferências (ajuda, atualizações, init e ambiente gráfico) só alteram o IA." + a origem dos pesos pelo `pesos_origem` do snapshot: "Esta simulação usou pesos personalizados: as notas de 0 a 10 que você deu a cada critério." ou "Esta simulação usou os pesos sugeridos pelo método ROC."
  3. **Limites da análise** (fixo): "O IA mostra quanto a distro atende às suas respostas, não é chance de sucesso. Verifique cada versão antes da instalação."
- **Só no visual:** os filtros (Período, Propósito, Distro no grupo mais aderente, Limpar, chips) e os botões Exportar PDF e Compartilhar ficam desabilitados, com a dica "Disponível em versão futura".

## API

Públicas: `GET /health`, `GET /distros`, `GET /distros/{id}`, `GET /criterios` (peso ROC exato + `peso_sugerido` de 0 a 10), `GET /opcoes` (valores distintos de `init` e `desktops`) e `POST /auth/login`. As demais exigem `Authorization: Bearer <token>`; sem token ou com token inválido/expirado → **401**.

| Rota | O que faz |
|---|---|
| `POST /auth/login` | `{login, senha}` → `{access_token, token_type, expira_em, usuario}` |
| `POST /recomendacao?pesos=roc\|iguais` | what-if: devolve o `Resultado` sem salvar nada. Usa `respostas.pesos` se houver; `pesos` + `?pesos=iguais` → 422 |
| `POST /simulacoes` | calcula com os pesos do usuário (ou ROC, sem pesos) e salva respostas + pesos + snapshot (201) |
| `GET /simulacoes?pagina=1&por_pagina=10` | só as do usuário logado, da mais recente para a mais antiga (`criado_em` desc, depois `id` desc); `por_pagina` de 1 a 50 |
| `GET /simulacoes/{id}` | respostas (com `respostas.pesos`, `null` sem pesos) + snapshot salvo; de outro usuário ou inexistente → **404** |
| `GET /simulacoes/{id}/sensibilidade` | com pesos: seus pesos × ROC (`comparacao = "usuario_roc"`); sem pesos: ROC × pesos iguais (`"roc_iguais"`). **Todos recalculados** com as respostas salvas e a base atual |
| `GET /dashboard` | sumarização das simulações do usuário logado |

- **Sensibilidade:** `{simulacao_id, comparacao, principal, alternativo, mesmo_primeiro_grupo, roc, iguais}`. `principal`/`alternativo` = `{chave, rotulo, ranking}`; principal é sempre o peso usado no resultado ("Seus pesos" ou "Pesos ROC") e alternativo, o de comparação ("Pesos ROC" ou "Pesos iguais"). `mesmo_primeiro_grupo` compara principal × alternativo. `roc` e `iguais` (formato anterior) continuam sempre preenchidos.
- As rotas só chamam `grouping.recomendar`; a listagem, a sensibilidade e o dashboard são montados por funções puras em `app/summary.py`, a partir dos snapshots salvos.
- Item da listagem: `id`, `data`, `perfil`, `proposito`, `primeiro_grupo` (nome, IA, rótulo; `null` sem grupos) e `distro_maior_ia` (a de `posicao_geral` 1, em destaques, grupos ou também compatíveis).
- **Perfil resumido:** "Nível · Propósito · Ambiente" com os rótulos da tela (ex.: "Iniciante · Uso geral · Desktop").
- **Dashboard** (decisões da Fase 3, conferidas com o Figma):
  - um só total de simulações (o what-if não é registrado); os cards "Minhas simulações" e "Simulações salvas" usam o mesmo número, mais `simulacoes_mes_atual` (mês corrente em UTC) e `ultima_simulacao_em`;
  - **distros mais recomendadas** = vezes como distro de maior IA (decrescente, depois nome);
  - **simulações por propósito**: sempre as 4 categorias (`geral`, `jogos`, `seguranca`, `hardware_antigo`), mesmo com 0; o % fica no front-end;
  - **gráfico de linha** = IA do grupo mais aderente por simulação, da mais antiga para a mais recente (não há série "por mês");
  - **última simulação**: data, perfil, RAM, grupo mais aderente com as distros e IA, distro de maior IA. A "IA do grupo mais aderente" do card vem daqui.
- **Datas:** gravadas em UTC (`models.UTCDateTime`) e devolvidas em ISO 8601 com `Z`.

---

## Testes obrigatórios (`tests/test_personas.py`)

As 7 personas validam o modelo. Use `pytest.approx(..., abs=1e-3)`.

| ID | Respostas (tarefa, ambiente, ajuda, nível, RAM, disco, arq, atualizações, desktop, init) | Compatíveis | Grupos | 1º grupo (IA) | Distro de maior IA | Destaques / Também |
|---|---|---|---|---|---|---|
| P1 | geral, desktop, [forum], iniciante, 8, 128, x86_64, padrao, Xfce, systemd | 21 | 5 | Amigáveis base Ubuntu (0.9185) | Linux Mint (1.000) | - / - |
| P2 | geral, desktop, null, avancado, 16, 256, x86_64, rolling, KDE Plasma, systemd | 21 | 5 | Família Arch (0.9943) | Manjaro (1.000) | - / - |
| P3 | jogos, desktop, [forum], intermediario, 16, 512, x86_64, null, KDE Plasma, null | 26 | 6 | Jogos (0.811) | Garuda Linux (1.000) | - / - |
| P4 | seguranca, desktop, [forum], avancado, 8, 128, x86_64, null, null, null | 25 | 5 | Família Debian (0.7276) | Kali (1.000) | - / - |
| P5 | hardware_antigo, desktop, [forum], iniciante, 2, 32, x86_64, padrao, null, null | 19 | 5 | Minimalistas (0.8675) | Puppy Linux (0.934) | - / Arch Linux (0.174) |
| P6 | geral, servidor, [pago], intermediario, 4, 64, x86_64, padrao, null, systemd | 9 | 3 | Generalistas e corporativas (0.8152) | Red Hat (0.876) | - / - |
| P7 | hardware_antigo, desktop, null, iniciante, 1, 16, i686, null, null, null | 6 | 2 | Família Debian (0.4535) | antiX (0.814) | Tiny Core Linux (0.721) / openSUSE (0.186) |

### Personas com pesos do usuário (`tests/test_personas_pesos.py`)

Mesmas respostas da persona base, só com pesos diferentes. Ficam em `PERSONAS_PESOS` (`app/personas.py`), **separadas** de `PERSONAS`, porque `pesos` é incompatível com `pesos=iguais` (usado nos testes de P1 a P7). `scripts/simular.py` aceita P1 a P10; de P8 a P10, o cabeçalho mostra "seus pesos" e as notas, e `--pesos-iguais` dá erro.

Base (P8 = P1, P9 = P2, P10 = P3), pesos, perfis e valores esperados (compatíveis, grupos, grupo mais aderente e IA, distro de maior IA, comparação com o ROC): tabela "Personas com pesos do usuário" em `docs/definicao-sistema.md` (§8).

Nas três: `pesos_origem = "usuario"`, sem destaques, sem também compatíveis e sem avisos. Na planilha, ficam nas linhas 66 a 68 da aba `pesos` (a última coluna traz "ROC: <grupo>"). **Critério não respondido não recebe peso:** a tela desabilita o campo, e o critério sai do cálculo. Em `PERSONAS_PESOS`, esses critérios ficam com o peso sugerido do ROC (o que a tela envia com o campo desabilitado): P9 suporte 4 (ajuda `null`); P10 estabilidade 3 e init 1 (atualizações e init `null`). `CRITERIOS_NAO_RESPONDIDOS_PESOS` lista esses critérios por persona. Nunca dê a uma persona peso diferente do sugerido em critério não respondido: o resultado não muda, mas a narrativa fica errada.

Teste também, em `test_personas_pesos.py`: o peso dos critérios não respondidos é o sugerido; e, em P9 e P10, trocar essa nota (por 0 ou 7) não altera os grupos, os IAs (do grupo, faixa e distros) nem o grupo mais aderente.

Teste também:

- **Sensibilidade:** com pesos iguais, o 1º grupo de cada persona é o mesmo da tabela.
- **Pesos do usuário** (`tests/test_pesos_usuario.py`): P1 com as 6 notas = 5 dá o mesmo resultado que `pesos=iguais`; P1 com propósito 10 e o resto 0 dá IA = nota de propósito; 422 para todas em 0, nota 11, nota 2.5, chave faltando e `pesos` + `pesos=iguais`; `GET /criterios` com sugeridos 10, 6, 4, 3, 1, 1; simulação salva com pesos devolve os pesos e a sensibilidade compara usuário × ROC (sem pesos, ROC × iguais).
- **Faixa do IA dos grupos** (`tests/test_faixa_ia.py`): em P1 a P7 (ROC e pesos iguais) e com pesos personalizados, cada grupo tem `ia_min ≤ ia ≤ ia_max`, com `ia_min`/`ia_max` iguais ao menor e ao maior IA das distros do grupo; snapshot antigo sem os campos continua válido.
- **Soma dos pesos ROC = 1.**
- **Na P1, a contribuição do Ubuntu soma 0.972**, porque perde o ambiente gráfico: o padrão é GNOME e a escolha foi Xfce.
- **Aviso de poucos grupos:** presente na P7 (2 grupos) e ausente nas personas P1 a P6.
- **Ordem dentro do grupo:** na P1, Linux Mint vem antes de Zorin OS (empate nos 4 critérios, resolvido pela ordem alfabética) e Ubuntu antes de Lubuntu (`no_livro`).

Se um teste falhar, **o problema está no código, não na expectativa**. Confira a especificação antes de alterar qualquer valor esperado.

---

## Git

- Branches: `main` (estável) ← `develop` (integração) ← `feature/*`, `fix/*`, `docs/*`
- Todo trabalho em branch própria, com PR para `develop`. Nunca commitar direto em `main`.
- Commits: Conventional Commits em português (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`)
- Não versionar: `backend/distro_crush.db`, `.venv/`, `node_modules/`, `.env`

## Back-end: detalhes

- CORS liberado para `http://localhost:5173`
- Senhas armazenadas com hash (bcrypt), mesmo sendo protótipo
- Login por token JWT (PyJWT, HS256, expiração de 8 h, `sub` = id do usuário). Chave em `DISTRO_CRUSH_SECRET_KEY`; o valor padrão do código serve só para desenvolvimento
- O seed cria dois usuários de demonstração para testar o isolamento entre usuários (ver `backend/scripts/seed.py`)
- Pesos ROC calculados por fórmula ao iniciar a aplicação (não usar os valores arredondados)
- Mudou o esquema do banco (ex.: coluna `simulacoes.pesos`)? Não há migração: recrie o banco local com `python scripts/seed.py`

---

## O que NÃO fazer

- Não recalcular os grupos por simulação.
- Não incluir o gerenciador de pacotes como pergunta ou critério.
- Não eliminar a distro por requisito ausente.
- Não exibir o IA como "probabilidade" ou "chance".
- Não usar K-means: as variáveis são qualitativas.
- Não alterar pesos, regras ou dados da ficha sem pedir confirmação.
