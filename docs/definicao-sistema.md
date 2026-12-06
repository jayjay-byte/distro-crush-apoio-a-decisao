# Distro Crush: decisões do sistema

Sistema de Apoio à Decisão (SAD) que recomenda distribuições Linux.
Base teórica principal: CASTRO, J. D. *Introducing Linux Distros*. Apress, 2016 (Cap. 2, Figura 2-1).
Arquivo de dados: `backend/dados/ficha_distros.xlsx` (abas `criterios_decisao`, `pesos`, `agrupamento`, `criterios`, `ficha_completa`).

---

## 1. Base de dados

- **34 distribuições**, escolhidas a partir do ranking de 6 meses do DistroWatch, com prioridade para as distros do livro.
- Os dados foram atualizados com fontes atuais, porque o livro é de 2016:
  - requisitos de RAM e disco: somente de sites oficiais;
  - demais campos: DistroWatch (páginas das distros e busca avançada).
- Requisito sem fonte oficial: o campo fica vazio, e a distro passa pela triagem com aviso.
- Campos com vários valores usam o separador `|`.
- Distros removidas:
  - ZimaOS: era a única da tarefa NAS. Fica como trabalho futuro.
  - Valor de ambiente `embarcado_movel`.

---

## 2. Variáveis do sistema (quadro teórico: 10 variáveis)

| # | Variável | Indicadores (colunas) | Modelo de decisão | Agrupamento |
|---|---|---|---|---|
| 1 | Propósito de uso | `proposito`, `tarefa_tipo` | Critério ponderado + regra de tarefa | Sim (`tarefa_tipo`) |
| 2 | Ambiente de execução | `ambiente` | Restrição | Sim |
| 3 | Requisitos de hardware | `ram_min_gb`, `disco_min_gb`, `arquitetura` | Restrição | Sim (RAM) |
| 4 | Usabilidade | `amigabilidade` (1 a 5) | Critério ponderado | Sim |
| 5 | Suporte | `suporte_comunidade`, `suporte_comercial` | Critério ponderado | Sim |
| 6 | Estabilidade | `modelo_lancamento` | Critério ponderado | Sim |
| 7 | Sistema de inicialização | `init` | Critério ponderado | Sim (usa systemd?) |
| 8 | Ambiente gráfico | `desktop_padrao`, `desktops` | Critério ponderado | Não |
| 9 | Gerenciador de pacotes | `gerenciador_pacotes` | Não (só informativo) | Sim |
| 10 | Família da distribuição | `familia` | Não | Sim |

- **Variável x indicador:** a variável é o conceito; o indicador é a coluna que o mede.
- **Gerenciador de pacotes:** saiu do modelo de decisão para respeitar o limite de 10 variáveis. Motivos: é o último critério da Figura 2-1, tem o menor peso (2%), a pergunta era opcional e, nos testes, só trocou a 4ª e a 5ª posição da persona P6.

---

## 3. Perguntas da tela de simulação

| # | Pergunta | Opções | Tipo |
|---|---|---|---|
| a | Propósito de uso | Uso geral / Tarefa específica: Jogos, Segurança, Hardware antigo | Critério + regra de tarefa |
| b | Em qual ambiente você vai usar? | Desktop / Servidor / Nuvem | Eliminatória |
| c | Memória RAM disponível | valor em GB | Eliminatória |
| d | Armazenamento disponível | valor em GB | Eliminatória |
| e | Arquitetura do processador | 64 bits (x86_64) / 32 bits (i686) / ARM | Eliminatória |
| f | Nível de experiência | Iniciante / Intermediário / Avançado | Critério |
| g | Que tipo de ajuda é importante para você? | Fórum oficial / Suporte pago / Sem preferência | Critério |
| h | Como você prefere receber atualizações? | Versão fixa / Rolling / Sem preferência | Critério |
| i | Sistema init (opcional) | systemd, SysV, OpenRC, runit etc. (valores da ficha) | Critério |
| j | Ambiente gráfico (opcional) | GNOME, KDE Plasma, Xfce, Cinnamon etc. | Critério |

Botões: **Atualizar recomendação** (análise what-if, antes de salvar) e **Salvar**.

Além das perguntas, o usuário pode definir a **importância de cada um dos 6 critérios ponderados** (nota inteira de 0 a 10). Os valores sugeridos vêm do ROC (seção 4.3). RAM, armazenamento, arquitetura e ambiente não recebem peso: são só triagem.

Campo de peso vazio: enquanto houver algum campo de peso vazio, **Atualizar recomendação** e **Salvar** ficam bloqueados (mensagem "Informe uma nota de 0 a 10."). Ao sair de um campo vazio, ele volta ao **último valor válido daquele campo** (a nota digitada antes ou, se não houve, a sugerida), e não ao valor sugerido.

---

## 4. Modelo de decisão (duas fases)

### 4.1 Fase 1: triagem eliminatória (satisficing / regra conjuntiva, Simon 1955)

A distro só segue para o cálculo se passar em **todas** as regras:

| Restrição | Regra |
|---|---|
| RAM | `ram_min_gb <= RAM informada`. Sem valor na ficha: passa com aviso |
| Disco | `disco_min_gb <= armazenamento informado`. Sem valor: passa com aviso |
| Arquitetura | a arquitetura escolhida está em `arquitetura` |
| Ambiente | o ambiente escolhido está em `ambiente`. Justificativa: livro, Cap. 2, uma das primeiras perguntas da seleção |
| Tarefa | distro com `proposito = tarefa` só passa se o usuário escolher a tarefa dela |

Mapeamento de tarefas:

| Tarefa na tela | `tarefa_tipo` |
|---|---|
| Jogos | `jogos` |
| Segurança | `seguranca_forense`, `anonimato`, `seguranca_embarcado` |
| Hardware antigo | `hardware_antigo` |

### 4.2 Fase 2: Índice de Aderência (IA), por soma ponderada (SAW / modelo de pontuação)

```
IA = Σ (peso_i × nota_i) / Σ (pesos dos critérios respondidos)      (0 a 1 → 0 a 100%)
```

- Critério respondido com "Sem preferência" ou deixado em branco: sai do numerador e do denominador, e os demais pesos são redistribuídos.
- O IA **não** é probabilidade de sucesso.

### 4.3 Pesos: pontuação direta normalizada (SMART, Edwards 1977), com ROC como sugestão padrão

**Pesos do usuário.** O usuário dá a cada critério ponderado uma nota inteira de 0 a 10 (pontuação direta, SMART). O peso é a nota normalizada:

```
peso_k = nota_k / Σ notas (dos 6 critérios)
```

- As 6 notas são obrigatórias quando o usuário define pesos.
- A fórmula do IA (seção 4.2) não muda: critério não respondido continua fora do numerador e do denominador.
- Se a soma dos pesos dos critérios **respondidos** for 0, a simulação é recusada: *"Defina ao menos um peso maior que zero"*.
- Peso 0 num critério significa que ele não importa para o usuário; ele continua aparecendo no Detalhamento, com contribuição 0.

**Sem pesos definidos (padrão):** o sistema usa os pesos ROC exatos (Barron & Barrett, 1996), sem nenhuma mudança de comportamento. O ROC como padrão segue o método SMARTER (Edwards & Barron, 1994), que usa os pesos ROC quando o decisor só ordena os critérios. A ordem de importância segue a Figura 2-1 do livro. Fórmula: `w_k = (1/n) × Σ_{i=k..n} 1/i`, com n = 6.

**Pesos sugeridos (escala de 0 a 10):** o ROC é convertido para a escala do usuário por `round(10 × w_k / w_1)`, e esses valores aparecem como sugestão inicial.

| Ordem | Critério | Peso ROC | Sugerido (0 a 10) | Pesos iguais (sensibilidade) |
|---|---|---|---|---|
| 1 | Propósito | 0,408 | 10 | 0,167 |
| 2 | Usabilidade | 0,242 | 6 | 0,167 |
| 3 | Suporte | 0,158 | 4 | 0,167 |
| 4 | Estabilidade | 0,103 | 3 | 0,167 |
| 5 | Init | 0,061 | 1 | 0,167 |
| 6 | Ambiente gráfico | 0,028 | 1 | 0,167 |
| | **Soma** | **1,000** | **25** | **1,000** |

Os pesos sugeridos normalizados (10/25, 6/25…) ficam próximos do ROC, mas não são iguais a ele. Por isso, sem pesos definidos, o sistema usa o ROC exato, e não os sugeridos.

### 4.4 Regras de nota (0 a 1)

| Critério | Regra |
|---|---|
| Propósito | Uso geral: distro de propósito geral = 1. Tarefa: distro cujo `tarefa_tipo` corresponde = 1; demais = 0 |
| Usabilidade | Tabela 4.5, conforme o nível de experiência |
| Suporte | Fórum: `suporte_comunidade` sim = 1, não = 0. Pago: `suporte_comercial` sim = 1, parcial = 0,5, não = 0. Os dois marcados: média |
| Estabilidade | Versão fixa: `padrao` ou `padrao\|rolling` = 1. Rolling: `rolling` ou `padrao\|rolling` = 1. Outro = 0 |
| Init | Init escolhido presente em `init` = 1; ausente = 0 |
| Ambiente gráfico | Em `desktop_padrao` = 1; só em `desktops` = 0,5; ausente = 0 |

### 4.5 Usabilidade por nível de experiência

`amigabilidade`: 1 = mais fácil, 5 = mais difícil (escala baseada no livro).

| Amigabilidade | Iniciante | Intermediário | Avançado |
|---|---|---|---|
| 1 | 1,00 | 0,75 | 1 |
| 2 | 0,75 | 1,00 | 1 |
| 3 | 0,50 | 1,00 | 1 |
| 4 | 0,25 | 0,50 | 1 |
| 5 | 0,00 | 0,25 | 1 |

### 4.6 Ordenação e desempate

- As distros são ordenadas por IA decrescente.
- Desempate, nesta ordem:
  1. menor `amigabilidade`;
  2. fórum oficial = sim;
  3. distro analisada no livro (`no_livro = sim`);
  4. menor `ram_min_gb`;
  5. ordem alfabética do nome (último recurso, só quando os 4 critérios empatam).

### 4.7 Contrato do motor (entrada e saída)

**Entrada (respostas):** `tarefa`, `ambiente`, `ram_gb`, `disco_gb`, `arquitetura`, `nivel`, `ajuda`, `atualizacoes`, `init`, `desktop` e o campo opcional `pesos`:

```json
"pesos": {"proposito": 10, "usabilidade": 6, "suporte": 4, "estabilidade": 3, "init": 1, "ambiente_grafico": 1}
```

- `pesos` ausente ou `null`: pesos ROC.
- Presente: as 6 chaves são obrigatórias, cada uma com inteiro de 0 a 10. Nota fora da faixa, não inteira, chave faltando ou chave desconhecida: erro de validação (422).
- Soma dos pesos dos critérios respondidos igual a 0: erro 422, *"Defina ao menos um peso maior que zero"*.
- No what-if, `pesos` não pode ser enviado junto com a opção de pesos iguais da sensibilidade (422).

**Saída (resultado):** além dos campos de antes (`compativeis`, `peso_respondido`, `destaques`, `grupos`, `tambem_compativeis`, `avisos`), traz `pesos_origem`:

- `"roc"`: sem pesos do usuário;
- `"usuario"`: com os pesos do usuário;
- `"iguais"`: só no what-if com pesos iguais (sensibilidade).

As contribuições de cada distro mostram o peso **efetivamente usado** (já normalizado). Snapshots salvos antes desta regra não têm `pesos_origem` e são lidos como `"roc"`.

Cada grupo de `grupos` traz `posicao`, `nome`, `ia` (IA do grupo = média), `rotulo`, `distros` e a faixa do IA das distros compatíveis do grupo:

- `ia_min`: o menor IA entre as distros compatíveis do grupo;
- `ia_max`: o maior IA entre elas.

A faixa serve só para exibição: não muda a triagem, o IA, os pesos, a ordem dos grupos, o desempate nem os destaques. Sempre vale `ia_min ≤ ia ≤ ia_max`. Snapshots salvos antes desse campo não têm `ia_min`/`ia_max` (lidos como `null`); a tela mostra só o IA médio e a quantidade de distros.

---

## 5. Agrupamento

### 5.1 Método

- **Distância de Gower** (Gower, 1971), porque as variáveis são mistas. K-means não se aplica a variáveis qualitativas. Cada tipo de variável é comparado assim:
  - nominal: 0 se igual, 1 se diferente;
  - listas: 1 − Jaccard;
  - ordinal/numérica: |a − b| / amplitude.
- **Agrupamento hierárquico aglomerativo com ligação média** (Kaufman & Rousseeuw, 1990).
- **Número de grupos:** entre 3 e 7, escolhido pela **silhueta** (Rousseeuw, 1987). Resultado: **k = 7**, silhueta 0,384. O k = 6 praticamente empata (0,3835), mas o k = 7 separa as minimalistas.
- **Validação:** K-Medoids (PAM) com a mesma distância chegou a k = 7, silhueta 0,385, índice de Rand ajustado 0,90 em relação ao hierárquico. A única diferença: o Debian vai para "Generalistas".
- **Variáveis usadas (10):** família, tarefa, ambiente, modelo de lançamento, pacotes, init (systemd), suporte comercial, fórum, amigabilidade, RAM.
- **Variáveis retiradas do agrupamento:**
  - `proposito`: redundante com `tarefa_tipo`;
  - `disco_min_gb`: redundante com RAM e com 8 valores ausentes;
  - `arquitetura`: pouca variação e já tratada na triagem.
- Figura: `dendrograma_distros.pdf`.

### 5.2 Grupos fixos (k = 7)

| Grupo | Distros | Qtde |
|---|---|---|
| Amigáveis base Ubuntu | Linux Mint, Pop!_OS, Zorin OS, Ubuntu, elementary OS, Lubuntu | 6 |
| Família Debian | MX Linux, Debian, Tails, Kali, Devuan, Parrot OS, HackerOS, antiX, Q4OS | 9 |
| Generalistas e corporativas | Fedora, openSUSE, NixOS, Mageia, AlmaLinux, Red Hat | 6 |
| Família Arch | CachyOS, Manjaro, Arch Linux, Garuda Linux | 4 |
| Independentes sem systemd | Void Linux, Alpine, Gentoo, Slackware | 4 |
| Jogos | SteamOS, Bazzite, Nobara | 3 |
| Minimalistas | Puppy Linux, Tiny Core Linux | 2 |

### 5.3 Regras de exibição dos grupos

> Nas regras do modelo, "1º grupo" é o grupo com `posicao = 1`; na interface, ele aparece como "Grupo mais aderente".

- Os grupos são **fixos**: não mudam por simulação. O perfil define **quais aparecem** (triagem) e **em que ordem** (IA).
- Cada grupo tem no mínimo **2 distros**. Um grupo de 1 distro é tratado como outlier.
- Um grupo só é exibido se tiver **pelo menos 2 distros compatíveis**. Podem aparecer de 1 a 7 grupos.
- **IA do grupo** = média dos IA das distros compatíveis do grupo.
- Os grupos são ordenados por IA do grupo decrescente. Em empate, vem antes o grupo com a distro mais bem posicionada.
- Dentro do grupo, as distros seguem o IA e o desempate.
- **Distro isolada** (única compatível do seu grupo):
  - IA **maior** que o do 1º grupo: vai para **"Destaque fora dos grupos"**, acima dos grupos;
  - caso contrário: vai para **"Também compatíveis"**, abaixo dos grupos.
  - nenhum grupo exibido: todas as isoladas vão para **"Destaque fora dos grupos"**, junto com o aviso de restrições abaixo.
- Menos de 3 grupos exibidos (mínimo da faixa 3–7 do agrupamento): exibir o aviso *"Suas restrições de hardware/ambiente limitaram as opções."* Ex.: P7 (2 grupos) exibe o aviso; P6 (3 grupos) não.
- **Exibição sem números de posição:** a ordem dos grupos não tem a precisão que "1º grupo, 2º grupo" sugere. Na tela:
  - o texto acima dos grupos: *"Os grupos reúnem distros com características parecidas. A ordem segue a aderência média das distros compatíveis de cada grupo."*;
  - o primeiro grupo exibido aparece como **"Mais aderente ao seu perfil"**, e os demais, na mesma ordem e sem números, na seção **"Também aderentes"**;
  - o card do grupo mostra "IA médio X% · <rótulo>" e, abaixo, "de X% a Y% · N distros compatíveis" (faixa de `ia_min` a `ia_max`, em % inteiro);
  - nos demais textos da interface, "1º grupo" vira "grupo mais aderente";
  - a posição geral das distros ("3ª no geral") continua;
  - **exceção, sensibilidade:** ali o ranking continua com "1º · Nome", porque as setas ↑↓= da coluna alternativa usam a posição como referência;
  - o campo `posicao` continua na saída da API.
- O agrupamento deve ser recalculado sempre que a base mudar (inclusão ou remoção de distros, dados alterados).

---

## 6. Exibição do IA

| Onde | Formato |
|---|---|
| Resultado, Dashboard, Relatórios | % inteiro + barra + rótulo |
| Detalhamento da distro | valor exato (1 casa decimal) + contribuição por critério |

| Rótulo | Faixa (valor exato) |
|---|---|
| Muito alta | ≥ 90% |
| Alta | 75% a 89% |
| Média | 50% a 74% |
| Baixa | < 50% |

Texto de apoio: *"Quanto a distro atende às suas respostas, não é chance de sucesso."*

---

## 7. Telas

| Tela | Conteúdo |
|---|---|
| **Login** | Usuário e senha (placeholders "Digite seu usuário" e "Digite sua senha"). Redirecionamento depois do login: ver abaixo |
| **Dashboard principal** | Simulações salvas: data, perfil resumido, grupo mais aderente e IA do grupo, distro de maior IA. Gráfico de pesos com 6 critérios (opcional) |
| **Módulo de simulação** | Formulário (seção 3) + botões "Atualizar recomendação" e "Salvar" |
| **Resultado** | Destaque fora dos grupos (se houver) → grupo mais aderente → "Também aderentes" (demais grupos, sem números), com IA médio e faixa → distros com IA → Também compatíveis (se houver) → avisos |
| **Detalhamento da distro** | IA exato, grupo, tabela peso × nota × contribuição (6 critérios), "onde perdeu pontos" em linguagem simples, informações técnicas (pacotes, init, modelo) |
| **Relatórios** | Histórico/comparação de simulações com grupos nomeados e IA, análise de sensibilidade (seus pesos × ROC ou ROC × pesos iguais) e "Como interpretar este resultado" |

**Redirecionamento depois do login:**

- Depois do **Sair**, o próximo login vai sempre para o **Dashboard**.
- Se o usuário foi levado ao Login porque a **sessão expirou** (401 da API ou fim das 8 horas) ou porque tentou abrir uma **rota protegida sem estar logado**, o login o leva de volta à rota que ele tentava abrir, com os parâmetros da URL (ex.: `/relatorios?simulacao=7`).
- Só valem rotas internas: o destino precisa começar com `/`, não pode começar com `//` (endereço de outro site) e não pode ser o próprio `/login`. Fora disso, vai para o Dashboard.

**Resultado e Detalhamento no protótipo:** os dois são seções da tela de Simulação, como no Figma, e não telas com rota própria.

- O **Resultado** aparece abaixo do formulário depois de "Atualizar recomendação".
- O **Detalhamento** é um painel expansível ("Ver detalhamento" / "Ocultar detalhamento") logo abaixo do card que contém a distro. Fica um aberto por vez.
- Em Relatórios, os mesmos componentes exibem o snapshot salvo, sem recalcular.

Regras de exibição:

- **Título do resultado:**
  - sem destaque: "Seu perfil combina mais com: <grupo mais aderente>";
  - com destaque: "Destaque para o seu perfil: <distro>" e, abaixo, "Grupo mais aderente: <grupo mais aderente>".
- **Salvar:**
  - fica junto ao título do resultado e no fim dele;
  - grava as respostas atuais;
  - se alguma resposta mudou depois da última análise, aparece um aviso e Salvar fica desabilitado até a recomendação ser atualizada.
- **Tabela do Detalhamento:**
  - Critério | Peso | Nota | Contribuição (peso × nota) + Total (IA);
  - a nota mostra estado + valor:
    - atende (1);
    - parcial (0 < nota < 1, ex.: "parcial · 0,75");
    - não atende (0);
    - não respondido, que não entra no cálculo.
- **"Onde perdeu pontos":** mostra as frases no formato acima, como vêm da API.
- **Informações técnicas** (pacotes, init, modelo de lançamento, desktops): vêm da ficha e não têm peso.

**Onde perdeu pontos:** lista os critérios respondidos com nota < 1, na ordem de importância, no formato "Critério (valor da distro)", para todos os critérios:

- Propósito: "Propósito (geral)" ou "Propósito (tarefa jogos)";
- Usabilidade: "Usabilidade (nota 2)", com o valor de `amigabilidade`;
- Suporte: "Suporte (fórum: não)", "Suporte (pago: parcial)". Com as duas opções marcadas, as que perderam pontos aparecem juntas: "Suporte (fórum: não; pago: parcial)";
- Estabilidade: "Estabilidade (rolling)";
- Init: "Init (OpenRC)";
- Ambiente gráfico: "Ambiente gráfico (padrão GNOME)"; quando a ficha não define padrão ("nenhum (escolha livre)"): "Ambiente gráfico (sem padrão, escolha livre)".

**Avisos por distro**, com acentuação correta e sem duplicatas:

- requisito não informado pelo projeto: gerado quando `ram_min_gb` ou `disco_min_gb` está ausente ("RAM: requisito não informado pelo projeto", "Armazenamento: requisito não informado pelo projeto");
- valor apenas recomendado: gerado quando `req_tipo_ram` ou `req_tipo_disco` = `recomendado` ("RAM: valor apenas recomendado", "Armazenamento: valor apenas recomendado");
- sistema live (Tails) e hardware restrito (SteamOS): vêm da coluna `aviso`. Da coluna, entram só os trechos que não são de requisito, porque esses já são gerados pelos campos acima.

### 7.1 Dados das telas (API do piloto)

- **Acesso:** login simples com usuário e senha (hash bcrypt) e token com validade de 8 horas. Cada usuário vê **só as próprias simulações**; a simulação de outro usuário é tratada como inexistente. Usuários de demonstração: `demo` e `demo2`.
- **Atualizar recomendação** (what-if) calcula sem salvar e não entra em nenhuma contagem. **Salvar** grava as respostas, os pesos do usuário (se houver) e o resultado completo (snapshot), para que o Relatório e o Detalhamento de simulações antigas não sejam recalculados.
- **Tabelas das simulações:**

  | Tabela | Coluna | Conteúdo |
  |---|---|---|
  | `simulacoes` | `respostas` (JSON) | as 10 respostas, sem os pesos |
  | `simulacoes` | `pesos` (JSON, pode ser nulo) | as 6 notas de 0 a 10; nulo = pesos ROC |
  | `simulacoes` | `criado_em` | data em UTC |
  | `resultados` | `dados` (JSON) | snapshot do resultado, com `pesos_origem` |

  A simulação devolvida pela API traz os pesos dentro das respostas (`respostas.pesos`), no mesmo formato da entrada.
- **Perfil resumido** de uma simulação: "Nível · Propósito · Ambiente", ex.: "Iniciante · Uso geral · Desktop".
- **Distro de maior IA** de uma simulação: a 1ª colocada geral do ranking, esteja ela num grupo, nos destaques ou em "também compatíveis".
- **Dashboard** (sumarização, só simulações do usuário logado; os filtros ficam só no visual):
  - total de simulações salvas, quantas no mês atual e a data da última;
  - IA do grupo mais aderente da última simulação;
  - distro mais recomendada (a 1ª do ranking abaixo). Esse card substitui o "Simulações salvas" do Figma, que repetiria o total;
  - distros mais recomendadas: quantas vezes cada distro foi a de maior IA ("Quantas vezes cada distro foi a mais aderente às suas respostas"); o gráfico mostra as 5 primeiras;
  - simulações por propósito: Uso geral, Jogos, Segurança e Hardware antigo, mesmo com zero;
  - linha com o IA do grupo mais aderente de cada simulação, da mais antiga para a mais recente;
  - resumo da última simulação: data, perfil, RAM, grupo mais aderente com suas distros e IA, distro de maior IA, e o botão "Ver relatório", que abre a simulação em Relatórios.
- **Relatórios:** listagem paginada, da mais recente para a mais antiga. A simulação escolhida fica na URL (`/relatorios?simulacao=ID`); sem escolha, abre a mais recente. O relatório mostra:
  - as 10 respostas com os rótulos da tela;
  - o ranking de grupos do snapshot salvo, com o mesmo resultado e detalhamento da Simulação;
  - o comparativo do IA por grupo;
  - a sensibilidade;
  - "Como interpretar este resultado".
- **Sensibilidade:** compara o ranking de grupos com dois conjuntos de pesos, ambos recalculados com as respostas salvas e a base atual, para comparar nas mesmas condições:
  - simulação **com pesos do usuário**: "Seus pesos" (principal) × "Pesos ROC" (alternativo), comparação `usuario_roc`;
  - simulação **sem pesos**: "Pesos ROC" (principal) × "Pesos iguais" (alternativo), comparação `roc_iguais`, como antes.

  A API informa a comparação feita (`comparacao`), os dois lados (`principal` e `alternativo`, cada um com `chave`, `rotulo` e `ranking`) e se o grupo mais aderente é o mesmo nos dois (`mesmo_primeiro_grupo`). Os campos anteriores `roc` e `iguais` continuam sempre preenchidos. Na tela:
  - aviso no topo dizendo se o grupo mais aderente se manteve ou mudou;
  - os dois rankings lado a lado (empilhados no celular), com posição ("1º · Nome"; única tela que mantém o número, porque as setas dependem dele), nome, nº de distros, IA e rótulo, e o 1º de cada lado em destaque;
  - no lado alternativo, quanto cada grupo subiu ou desceu em relação ao principal.
- **Como interpretar este resultado:** três textos-modelo, preenchidos com os dados da simulação, sem explicar "por que" um grupo foi favorecido:
  1. **Perfil e facilidade:** com destaque fora dos grupos, cita primeiro a distro em destaque e o IA dela e depois o grupo mais aderente (mesma regra do título do resultado): "Destaque para o seu perfil: <distro>, com IA de 93% (Muito alta), fora dos grupos. O grupo mais aderente é <grupo>, com IA médio de 87% (Alta)." Sem destaque: "O grupo mais aderente é <grupo>, com IA médio de 92% (Muito alta)." Nos dois casos, termina com "A usabilidade foi avaliada para o nível <nível>.";
  2. **Hardware e preferências:** "<RAM> GB de RAM, <disco> GB de armazenamento, <arquitetura> e ambiente <ambiente> deixaram N distros compatíveis na triagem. As preferências (ajuda, atualizações, init e ambiente gráfico) só alteram o IA." (com tarefa: "A tarefa <tarefa> também filtra as distros de propósito específico.");
  3. **Limites da análise:** "O IA mostra quanto a distro atende às suas respostas, não é chance de sucesso. Verifique cada versão antes da instalação."
- **Sem simulações salvas:** Dashboard e Relatórios mostram uma mensagem e o botão "Fazer uma simulação", sem gráficos vazios.
- Datas gravadas em UTC e trocadas com o front-end em ISO 8601.

---

## 8. Validação: personas

| ID | Perfil | 1º grupo (ROC) | 1º grupo (pesos iguais) | Avaliação |
|---|---|---|---|---|
| P1 | Iniciante, uso geral (persona da tela) | Amigáveis base Ubuntu, 92% | igual | Atende |
| P2 | Avançado, rolling | Família Arch, 99% | igual | Atende |
| P3 | Jogos, intermediário | Jogos, 81% | igual | Atende (Garuda aparece na Família Arch) |
| P4 | Segurança, avançado | Família Debian, 73% (Kali, Parrot) | igual | Atende |
| P5 | Hardware antigo, iniciante | Minimalistas, 87% | igual | Atende |
| P6 | Servidor corporativo | Generalistas e corporativas, 82% | igual | Atende (3 grupos) |
| P7 | PC 32 bits, hardware antigo | Família Debian, 45% + destaque Tiny Core (72%) | igual | Atende à regra de isoladas |

Exemplo da tela (P1). Respostas: uso geral, desktop, fórum, iniciante, 8 GB, 128 GB, x86_64, versão fixa, Xfce, systemd.

1. Amigáveis base Ubuntu, 92%: Mint 100%, Zorin 100%, Ubuntu 97%, Lubuntu 97%, elementary 81%, Pop!_OS 75%
2. Família Debian, 83%: MX 94%, Debian 80%, Devuan 76%
3. Generalistas e corporativas, 83%: openSUSE 88%, Mageia 88%, Fedora 87%, Red Hat 79%, AlmaLinux 79%, NixOS 74%
4. Família Arch, 77%: Manjaro 84%, CachyOS 82%, Arch 64%
5. Independentes sem systemd, 53%: Slackware 59%, Gentoo 58%, Void 42%

### Personas com pesos do usuário

P8 a P10 repetem as respostas de P1, P2 e P3 e mudam só os pesos (notas de 0 a 10, seção 4.3), para mostrar o efeito dos pesos no ranking de grupos. Não têm coluna de pesos iguais: a sensibilidade delas compara seus pesos × ROC.

| ID | Perfil | Respostas | Pesos (0 a 10) | Compatíveis | Grupos | Grupo mais aderente (IA) | Distro de maior IA | Grupo mais aderente com ROC |
|---|---|---|---|---|---|---|---|---|
| P8 | Iniciante, uso geral, prioriza suporte e estabilidade | as da P1 | propósito 5 · usabilidade 5 · suporte 10 · estabilidade 10 · init 1 · ambiente gráfico 1 | 21 | 5 | Família Debian (0,893) | Linux Mint (1,000) | Amigáveis base Ubuntu (muda) |
| P9 | Avançado, rolling, prioriza estabilidade | as da P2 | propósito 5 · usabilidade 5 · suporte — · estabilidade 10 · init 1 · ambiente gráfico 1 | 21 | 5 | Família Arch (0,992) | Manjaro (1,000) | Família Arch (mantém) |
| P10 | Jogos, intermediário, prioriza usabilidade | as da P3 | propósito 4 · usabilidade 10 · suporte 6 · estabilidade — · init — · ambiente gráfico 1 | 26 | 6 | Família Arch (0,762) | Garuda Linux (1,000) | Jogos (muda) |

— = não respondido. Critério não respondido não recebe peso: a tela desabilita o campo, e o critério sai do cálculo. Em `app/personas.py`, esses critérios ficam com o peso sugerido do ROC (o que a tela envia com o campo desabilitado).

- P8: Mint segue com o maior IA (1,000), mas Amigáveis base Ubuntu cai para 3º (86,8%), porque elementary OS (0,656) e Pop!_OS (0,617) baixam a média.
- P9: Família Arch se mantém; Independentes sem systemd sobe para 2º e Generalistas e corporativas cai para 3º.
- P10: com menos peso em propósito, SteamOS, Bazzite e Nobara caem para 0,714, e Família Arch (Garuda 1,000; Manjaro e CachyOS 0,810) passa o grupo Jogos (71,4%).

---

## 9. Técnicas de análise empregadas

| Função | Técnicas |
|---|---|
| Sumarização | Contagem/frequência por categoria; média (IA do grupo); resumo das simulações |
| Agrupamento | Distância de Gower (Jaccard, amplitude); hierárquico aglomerativo com ligação média; silhueta; validação com K-Medoids (PAM) e índice de Rand ajustado |
| Classificação | Por regras: compatível/incompatível (triagem); faixas do IA; escala ordinal de amigabilidade; isolada/em grupo |
| Modelo de decisão | Soma ponderada (SAW); normalização 0–1; pesos do usuário por pontuação direta normalizada (SMART), com pesos ROC como sugestão e padrão; ranking com desempate lexicográfico; análise what-if; análise de sensibilidade (seus pesos × ROC ou ROC × pesos iguais); validação por personas |

Software: Python 3 (SciPy, scikit-learn, NumPy, openpyxl, matplotlib).

---

## 10. Referências

- BARRON, F. H.; BARRETT, B. E. Decision quality using ranked attribute weights. *Management Science*, v. 42, n. 11, p. 1515-1523, 1996.
- CASTRO, J. D. *Introducing Linux Distros*. Apress, 2016.
- EDWARDS, W. How to use multiattribute utility measurement for social decisionmaking. *IEEE Transactions on Systems, Man, and Cybernetics*, v. 7, n. 5, p. 326-340, 1977.
- EDWARDS, W.; BARRON, F. H. SMARTS and SMARTER: improved simple methods for multiattribute utility measurement. *Organizational Behavior and Human Decision Processes*, v. 60, n. 3, p. 306-325, 1994.
- GOWER, J. C. A general coefficient of similarity and some of its properties. *Biometrics*, v. 27, n. 4, p. 857-871, 1971.
- HUANG, Z. Extensions to the k-means algorithm for clustering large data sets with categorical values. *Data Mining and Knowledge Discovery*, v. 2, p. 283-304, 1998.
- KAUFMAN, L.; ROUSSEEUW, P. J. *Finding Groups in Data*. Wiley, 1990.
- KEENEY, R. L.; RAIFFA, H. *Decisions with Multiple Objectives*. Wiley, 1976.
- ROUSSEEUW, P. J. Silhouettes. *Journal of Computational and Applied Mathematics*, v. 20, p. 53-65, 1987.
- SIMON, H. A. A behavioral model of rational choice. *Quarterly Journal of Economics*, v. 69, n. 1, p. 99-118, 1955.
- Bibliografia da disciplina: Laudon & Laudon (2004); Stair & Reynolds (2005); O'Brien & Marakas (2013); Turban, McLean & Wetherbe (2004).
