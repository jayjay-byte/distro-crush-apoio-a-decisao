# Distro Crush

Sistema de Apoio à Decisão (SAD) que recomenda distribuições Linux a partir do perfil do usuário.

O usuário responde a um questionário sobre uso, hardware e preferências. O sistema elimina as distribuições incompatíveis, ranqueia as restantes por um índice multicritério (soma ponderada) e apresenta o resultado organizado em grupos de distros parecidas.

## Sumário

1. [Descrição e contexto](#1-descrição-e-contexto)
2. [Acesso](#2-acesso)
3. [Funcionalidades por tela](#3-funcionalidades-por-tela)
4. [Arquitetura](#4-arquitetura)
5. [Modelo de decisão](#5-modelo-de-decisão)
6. [Funções analíticas](#6-funções-analíticas)
7. [Tecnologias](#7-tecnologias)
8. [Como executar](#8-como-executar)
9. [Testes](#9-testes)
10. [Estrutura de pastas](#10-estrutura-de-pastas)
11. [Design (Figma)](#11-design-figma)
12. [Limitações e trabalhos futuros](#12-limitações-e-trabalhos-futuros)
13. [Autoria e referências](#13-autoria-e-referências)

---

## 1. Descrição e contexto

Projeto desenvolvido para a disciplina de **Sistemas de Apoio à Decisão** do curso de Sistemas de Informação da **Universidade Federal da Bahia (UFBA)**. O escopo é um **protótipo executável (piloto)**.

**Problema de decisão.** Escolher uma distribuição Linux é difícil para quem está começando: há centenas de opções, com propósitos, requisitos de hardware, facilidade de uso, suporte e modelos de atualização diferentes. O Distro Crush organiza essa escolha em critérios explícitos e mostra quanto cada distro atende às respostas do usuário. **A escolha final é sempre do usuário.**

**Base de dados.** São **34 distribuições**, escolhidas a partir do **ranking de 6 meses do DistroWatch**, com prioridade para as distros analisadas no livro de referência. Como o livro é de 2016, os dados foram atualizados:

- requisitos de RAM e disco: somente de sites oficiais;
- demais campos: DistroWatch (páginas das distros e busca avançada);
- requisito sem fonte oficial: o campo fica vazio, e a distro passa pela triagem com aviso.

**Critérios.** Os critérios e a ordem de importância seguem **CASTRO (2016), *Introducing Linux Distros*, Cap. 2, Figura 2-1**: propósito, usabilidade, suporte, estabilidade, sistema init e ambiente gráfico. Ambiente de execução, RAM, armazenamento e arquitetura entram como restrições (triagem). O gerenciador de pacotes, último critério da figura, ficou só como informação técnica.

A especificação completa das regras está em [docs/definicao-sistema.md](docs/definicao-sistema.md).

---

## 2. Acesso

**Aplicação publicada:** https://distro-crush-apoio-a-decisao.vercel.app/#/login

As credenciais de acesso à demonstração estão no relatório do trabalho.

---

## 3. Funcionalidades por tela

Todas as telas usam o mesmo layout: barra lateral (Dashboard, Simulação, Relatórios, Sair) no desktop e menu superior no celular. A interface é responsiva e tem tema claro e escuro.

### Login

- Acesso por usuário e senha.
- Se a sessão expirar (fim das 8 horas ou resposta 401 da API) ou se o usuário abrir uma rota protegida sem estar logado, o login o leva de volta à rota que ele tentava abrir, com os parâmetros da URL (ex.: `/relatorios?simulacao=7`). Só valem rotas internas.
- Depois de **Sair**, o próximo login vai sempre para o **Dashboard**.

### Simulação

- **Questionário com 10 perguntas:** propósito de uso (uso geral ou tarefa específica: jogos, segurança, hardware antigo), ambiente (desktop, servidor, nuvem), memória RAM, armazenamento, arquitetura (64 bits, 32 bits, ARM), nível de experiência, tipo de ajuda (fórum oficial, suporte pago), atualizações (versão fixa, rolling), sistema init e ambiente gráfico (opcionais). As opções de init e ambiente gráfico vêm da base de dados.
- **Pesos opcionais de 0 a 10:** ao lado das perguntas dos 6 critérios ponderados, o usuário pode dar uma nota de 0 a 10 para o quanto aquele critério importa. Os valores iniciais são os **pesos sugeridos pelo método ROC** (10, 6, 4, 3, 1, 1), e o botão "Restaurar pesos sugeridos (ROC)" volta a eles. O que conta é a proporção entre as notas.
- **What-if:** o botão **Atualizar recomendação** recalcula o resultado sem salvar. Se alguma resposta mudar depois da análise, aparece um aviso, e **Salvar** fica bloqueado até a recomendação ser atualizada.
- **Resultado:** distro em destaque fora dos grupos (se houver) → grupo mais aderente → "Também aderentes" (demais grupos, sem número de posição, com IA médio e faixa de IA) → "Também compatíveis" → avisos.
- **Detalhamento inline:** painel expansível abaixo do card da distro, com o IA exato, o grupo, a tabela peso × nota × contribuição de cada critério, "onde perdeu pontos", os avisos da distro e as informações técnicas (pacotes, init, modelo de lançamento, desktops).
- **Salvar** grava as respostas, os pesos e o resultado completo (snapshot).

### Dashboard

Sumarização das simulações salvas do usuário logado:

- indicadores: total de simulações (com as do mês atual e a data da última), IA do grupo mais aderente da última simulação e distro mais recomendada;
- distros mais recomendadas (barras): quantas vezes cada distro foi a de maior IA;
- simulações por propósito (rosca), sempre com as 4 categorias;
- IA do grupo mais aderente por simulação (linha), da mais antiga para a mais recente;
- resumo da última simulação, com o botão **Ver relatório**.

Sem simulações salvas, a tela mostra um convite para fazer a primeira simulação.

### Relatórios

- **Histórico:** tabela paginada das simulações salvas (data, perfil, grupo mais aderente com IA, distro de maior IA). A simulação escolhida fica na URL.
- **Todas as respostas**, com os rótulos da tela, e os **pesos usados**: "Pesos sugeridos (ROC)" ou as notas que o usuário deu a cada critério.
- **Grupos por Índice de Aderência**, com os mesmos componentes do resultado e do detalhamento da Simulação, a partir do snapshot salvo (sem recalcular).
- **Comparativo do IA por grupo** (barras).
- **Análise de sensibilidade:** ranking de grupos com os pesos usados × um conjunto alternativo (seus pesos × ROC, ou ROC × pesos iguais), com a variação de posição de cada grupo.
- **Como interpretar este resultado:** três textos-modelo preenchidos com a simulação (perfil e facilidade, hardware e preferências, limites da análise).

### Elementos só visuais ("Disponível em versão futura")

Estes elementos aparecem desabilitados, com a dica "Disponível em versão futura":

- Login: "Lembrar-me", "Esqueci minha senha" e "Criar conta";
- Dashboard: filtros de período e propósito, "Limpar filtros" e chips de filtros aplicados;
- Relatórios: filtros (período, propósito, distro no grupo mais aderente), "Limpar", chips, **Exportar PDF** e **Compartilhar**.

---

## 4. Arquitetura

```mermaid
flowchart LR
    U([Usuário]) --> FE["Front-end<br/>React + Vite + TypeScript"]
    FE -- "HTTP /api (JWT)" --> API["API FastAPI<br/>rotas, login, validação (Pydantic)"]
    API --> MOTOR["Motor de decisão<br/>funções puras<br/>decision · grouping · explain · summary"]
    API <--> DB[("SQLite<br/>distros, grupos, critérios,<br/>usuários, simulações, resultados")]
    XLSX["backend/dados/ficha_distros.xlsx"] -- "scripts/seed.py" --> DB
    XLSX -. "scripts/cluster.py<br/>(recalcula grupos)" .-> GR["Grupos fixos<br/>(coluna grupo)"]
```

- O front-end chama a API pelo prefixo `/api`: em desenvolvimento, o Vite encaminha para `http://localhost:8000`; na Vercel, uma regra de reescrita leva `/api` ao serviço do back-end.
- A API lê as distros do banco e entrega os dados ao motor. O motor de decisão não acessa o banco: são funções puras, testáveis isoladamente.
- O snapshot do resultado de cada simulação salva fica na tabela `resultados`, para que o Relatório e o Detalhamento de simulações antigas não sejam recalculados.

### Fluxo do modelo

```mermaid
flowchart TD
    R["Respostas do usuário<br/>+ pesos opcionais (0 a 10)"] --> T["1. Triagem<br/>RAM, disco, arquitetura,<br/>ambiente e regra de tarefa"]
    T -- "incompatível" --> X["Eliminada"]
    T -- "compatível" --> IA["2. Índice de Aderência (IA)<br/>soma ponderada dos 6 critérios"]
    IA --> O["Ordenação por IA<br/>+ desempate"]
    O --> G["3. Grupos fixos (k = 7)<br/>exibido com ≥ 2 compatíveis<br/>IA do grupo = média"]
    G --> D{"Distro isolada<br/>(única do grupo)?"}
    D -- "IA maior que o do<br/>grupo mais aderente" --> DEST["Destaques"]
    D -- "caso contrário" --> TC["Também compatíveis"]
    D -- "não" --> GR["Exibida no grupo"]
```

---

## 5. Modelo de decisão

O modelo tem duas fases: uma **triagem eliminatória** (regra conjuntiva, Simon 1955) e um **Índice de Aderência** por soma ponderada (SAW).

### 5.1 Triagem (elimina)

A distro só segue para o cálculo se passar em **todas** as regras:

| Restrição | Regra |
|---|---|
| RAM | requisito mínimo ≤ RAM informada. Sem valor na ficha: passa com aviso |
| Disco | requisito mínimo ≤ armazenamento informado. Sem valor na ficha: passa com aviso |
| Arquitetura | a arquitetura escolhida está entre as da distro |
| Ambiente | o ambiente escolhido está entre os da distro |
| Tarefa | distro de propósito específico só passa se o usuário escolher a tarefa dela (Jogos → jogos; Segurança → forense, anonimato, embarcado; Hardware antigo → hardware antigo) |

### 5.2 Os 6 critérios ponderados (nota de 0 a 1)

| Ordem | Critério | Regra da nota |
|---|---|---|
| 1 | Propósito | Uso geral: distro de propósito geral = 1. Tarefa: distro da tarefa escolhida = 1. Demais = 0 |
| 2 | Usabilidade | Tabela de amigabilidade × nível de experiência (abaixo) |
| 3 | Suporte | Fórum: comunidade sim = 1, não = 0. Pago: comercial sim = 1, parcial = 0,5, não = 0. Os dois marcados: média |
| 4 | Estabilidade | Versão fixa: `padrao` ou `padrao\|rolling` = 1. Rolling: `rolling` ou `padrao\|rolling` = 1. Outro = 0 |
| 5 | Init | Init escolhido presente na distro = 1; ausente = 0 |
| 6 | Ambiente gráfico | Desktop padrão da distro = 1; disponível, mas não padrão = 0,5; ausente = 0 |

Usabilidade (amigabilidade: 1 = mais fácil, 5 = mais difícil):

| Amigabilidade | Iniciante | Intermediário | Avançado |
|---|---|---|---|
| 1 | 1,00 | 0,75 | 1 |
| 2 | 0,75 | 1,00 | 1 |
| 3 | 0,50 | 1,00 | 1 |
| 4 | 0,25 | 0,50 | 1 |
| 5 | 0,00 | 0,25 | 1 |

### 5.3 Pesos

**Pesos do usuário: pontuação direta normalizada (SMART, Edwards 1977).** O usuário dá a cada critério uma nota inteira de 0 a 10, e o peso é a nota normalizada:

```
peso_k = nota_k / Σ notas (dos 6 critérios)
```

- As 6 notas são obrigatórias quando o usuário define pesos.
- Peso 0 significa que o critério não importa; ele continua no Detalhamento, com contribuição 0.
- Se a soma dos pesos dos critérios respondidos for 0, a simulação é recusada: "Defina ao menos um peso maior que zero".

**Padrão sugerido: ROC (Barron & Barrett, 1996; SMARTER, Edwards & Barron, 1994).** O método SMARTER usa os pesos ROC quando o decisor só ordena os critérios. Sem pesos definidos, o sistema usa os pesos ROC exatos, calculados pela fórmula, com a ordem de importância da Figura 2-1:

```
w_k = (1/n) × Σ_{i=k..n} 1/i,   com n = 6
```

Os pesos sugeridos na escala de 0 a 10 são `round(10 × w_k / w_1)`.

| Ordem | Critério | Peso ROC | Sugerido (0 a 10) | Pesos iguais (sensibilidade) |
|---|---|---|---|---|
| 1 | Propósito | 0,408 | 10 | 0,167 |
| 2 | Usabilidade | 0,242 | 6 | 0,167 |
| 3 | Suporte | 0,158 | 4 | 0,167 |
| 4 | Estabilidade | 0,103 | 3 | 0,167 |
| 5 | Init | 0,061 | 1 | 0,167 |
| 6 | Ambiente gráfico | 0,028 | 1 | 0,167 |
| | **Soma** | **1,000** | **25** | **1,000** |

Os sugeridos normalizados (10/25, 6/25…) ficam próximos do ROC, mas não são iguais a ele. Por isso, sem pesos definidos, o sistema usa o ROC exato.

RAM, armazenamento, arquitetura e ambiente não têm peso: são só triagem.

### 5.4 Índice de Aderência (IA)

```
IA = Σ (peso_i × nota_i) / Σ (pesos dos critérios respondidos)      (0 a 1 → 0 a 100%)
```

- Critério respondido com "Sem preferência" (ou em branco) sai do numerador e do denominador.
- Propósito e usabilidade são sempre respondidos.
- **O IA mostra quanto a distro atende às suas respostas, não é chance de sucesso.**

### 5.5 Ordenação e desempate

As distros são ordenadas por IA decrescente. Em empate, nesta ordem:

1. menor amigabilidade (mais fácil);
2. fórum oficial (suporte da comunidade) = sim;
3. distro analisada no livro;
4. menor RAM mínima (sem valor vai para o fim);
5. ordem alfabética do nome, sem diferenciar maiúsculas (último recurso).

### 5.6 Rótulos do IA

Calculados pelo valor exato:

| Rótulo | Faixa |
|---|---|
| Muito alta | ≥ 90% |
| Alta | ≥ 75% e < 90% |
| Média | ≥ 50% e < 75% |
| Baixa | < 50% |

No Resultado, no Dashboard e nos Relatórios, o IA aparece em % inteiro, com barra e rótulo. No Detalhamento, aparece o valor exato com 1 casa decimal.

> Como o percentual exibido é arredondado, uma distro com 89,5% aparece como 90%, mas recebe o rótulo Alta.

### 5.7 Grupos no resultado

- Os grupos são **fixos** (não são recalculados por simulação). O perfil define quais aparecem (triagem) e em que ordem (IA).
- Um grupo só é exibido com **pelo menos 2 distros compatíveis**. **IA do grupo** = média dos IA das compatíveis; o card mostra também a faixa (menor e maior IA do grupo).
- Os grupos são ordenados pelo IA do grupo, decrescente. Em empate, vem antes o grupo com a distro mais bem posicionada.
- **Distro isolada** (única compatível do seu grupo): vai para **Destaques** se o IA dela for maior que o do grupo mais aderente; senão, para **Também compatíveis**. Sem nenhum grupo exibido, todas as isoladas vão para Destaques.
- Com **menos de 3 grupos** exibidos (ou nenhuma distro compatível), aparece o aviso "Suas restrições de hardware/ambiente limitaram as opções."

### 5.8 Análise de sensibilidade

Em Relatórios, o ranking de grupos é recalculado com as respostas salvas e a base atual, com dois conjuntos de pesos:

- simulação **com pesos do usuário**: seus pesos (usados no resultado) × pesos ROC;
- simulação **sem pesos**: pesos ROC (usados no resultado) × pesos iguais (1/6 cada).

A tela informa se o grupo mais aderente se manteve ou mudou e quanto cada grupo subiu ou desceu. Nas 7 personas de validação, o grupo mais aderente é o mesmo com ROC e com pesos iguais.

---

## 6. Funções analíticas

| Função | Técnicas |
|---|---|
| **Sumarização** | Contagem e frequência por categoria (simulações por propósito, distros mais recomendadas); média (IA do grupo); resumo das simulações no Dashboard e nos Relatórios |
| **Agrupamento** | Distância de Gower; agrupamento hierárquico aglomerativo com ligação média; escolha de k pela silhueta; validação com K-Medoids (PAM) e índice de Rand ajustado |
| **Classificação** | Por regras: compatível/incompatível (triagem); faixas do IA (Muito alta, Alta, Média, Baixa); escala ordinal de amigabilidade; distro isolada ou em grupo |

### Agrupamento das distros

- **Distância de Gower** (Gower, 1971), porque as variáveis são mistas (K-means não se aplica a variáveis qualitativas):
  - nominal: 0 se igual, 1 se diferente;
  - listas: 1 − Jaccard;
  - ordinal/numérica: |a − b| / amplitude.
- **Variáveis (10):** família, tarefa, ambiente, modelo de lançamento, pacotes, init (usa systemd?), suporte comercial, fórum, amigabilidade e RAM.
- **Método:** hierárquico aglomerativo com **ligação média** (Kaufman & Rousseeuw, 1990).
- **Número de grupos:** entre 3 e 7, pela **silhueta** (Rousseeuw, 1987). Resultado: **k = 7, silhueta 0,384**. O k = 6 praticamente empata (0,3835), mas o k = 7 separa as minimalistas.
- **Validação:** K-Medoids (PAM) com a mesma distância chegou a k = 7, silhueta 0,385 e **índice de Rand ajustado de 0,90** em relação ao hierárquico. A única diferença: o Debian vai para "Generalistas e corporativas".
- **Dendrograma:** [docs/dendrograma_distros.pdf](docs/dendrograma_distros.pdf).

| Grupo | Distros | Qtde |
|---|---|---|
| Amigáveis base Ubuntu | Linux Mint, Pop!_OS, Zorin OS, Ubuntu, elementary OS, Lubuntu | 6 |
| Família Debian | MX Linux, Debian, Tails, Kali, Devuan, Parrot OS, HackerOS, antiX, Q4OS | 9 |
| Generalistas e corporativas | Fedora, openSUSE, NixOS, Mageia, AlmaLinux, Red Hat | 6 |
| Família Arch | CachyOS, Manjaro, Arch Linux, Garuda Linux | 4 |
| Independentes sem systemd | Void Linux, Alpine, Gentoo, Slackware | 4 |
| Jogos | SteamOS, Bazzite, Nobara | 3 |
| Minimalistas | Puppy Linux, Tiny Core Linux | 2 |

Os grupos ficam gravados na planilha (coluna `grupo`). O script `scripts/cluster.py` serve para recalculá-los quando a base mudar.

---

## 7. Tecnologias

| Camada | Tecnologias |
|---|---|
| Front-end | React, Vite, TypeScript, Tailwind CSS v4, React Router, Recharts, lucide-react |
| Back-end | Python 3.11+, FastAPI, Pydantic, SQLAlchemy, bcrypt, PyJWT |
| Banco de dados | SQLite |
| Dados | Planilha `ficha_distros.xlsx`, lida com openpyxl |
| Análise (agrupamento) | NumPy, SciPy, scikit-learn, matplotlib |
| Testes | pytest |
| Deploy | Vercel |

---

## 8. Como executar

Pré-requisitos: Python 3.11 ou mais recente e Node.js com npm.

### Back-end

**PowerShell (Windows):**

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
python scripts/seed.py
uvicorn app.main:app --reload
```

**bash (Linux/macOS):**

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # no Git Bash do Windows: source .venv/Scripts/activate
pip install -r requirements-dev.txt
python scripts/seed.py
uvicorn app.main:app --reload
```

- `requirements-dev.txt` instala a API, os testes e as bibliotecas do agrupamento. O `requirements.txt` tem só a API (é o usado na Vercel).
- `python scripts/seed.py` cria e popula o banco `backend/distro_crush.db` a partir da planilha. Rode de novo sempre que a planilha ou o esquema do banco mudar (não há migração).
- A API fica em `http://localhost:8000`, e a documentação interativa (Swagger) em `http://localhost:8000/docs`. Para testar as rotas protegidas no Swagger, faça o login em `POST /auth/login` e use o token em **Authorize**. As credenciais de acesso à demonstração estão no relatório do trabalho.
- Fora do ambiente local, defina a variável `DISTRO_CRUSH_SECRET_KEY` com uma chave própria para assinar os tokens.

### Front-end

Em outro terminal (igual no PowerShell e no bash):

```bash
cd frontend
npm install
npm run dev
```

Acesse `http://localhost:5173`. O Vite encaminha as chamadas `/api` para o back-end em `http://localhost:8000`.

### Recalcular o agrupamento

Dentro de `backend/`, com o ambiente virtual ativo:

```bash
python scripts/cluster.py
```

O script imprime a silhueta de cada k, os grupos, a comparação com a coluna `grupo` da planilha e a validação com K-Medoids, e salva o dendrograma em `docs/dendrograma_distros.pdf`. Ele não altera a planilha nem o banco. Use `--saida caminho.png` para gravar em outro lugar ou formato.

---

## 9. Testes

Dentro de `backend/`, com o ambiente virtual ativo:

```bash
pytest
```

| Arquivo | O que cobre |
|---|---|
| `tests/test_personas.py` | As 7 personas de validação com pesos ROC, P1 a P7 (compatíveis, grupos, grupo mais aderente e IA, distro de maior IA, destaques e também compatíveis); soma dos pesos ROC = 1; sensibilidade com pesos iguais; aviso de poucos grupos; desempate dentro do grupo; "onde perdeu pontos"; avisos sem duplicatas; rótulos do IA |
| `tests/test_personas_pesos.py` | Personas P8 a P10, com pesos do usuário: compatíveis, grupos, grupo mais aderente e IA, distro de maior IA, `pesos_origem = "usuario"`, pesos normalizados nas contribuições e comparação do grupo mais aderente com o ROC da persona base |
| `tests/test_pesos_usuario.py` | Pesos sugeridos (10, 6, 4, 3, 1, 1); normalização dos pesos do usuário; notas iguais = pesos iguais; erros 422 (nota fora da faixa, não inteira, chave faltando, soma zero, pesos junto com pesos iguais); simulação salva com pesos e sensibilidade seus pesos × ROC |
| `tests/test_faixa_ia.py` | Faixa do IA dos grupos (`ia_min ≤ ia ≤ ia_max`) nas personas, com ROC, pesos iguais e pesos personalizados; snapshot antigo sem a faixa |
| `tests/test_api.py` | Login, rotas protegidas (401), what-if sem salvar, salvar/listar/detalhar, isolamento entre usuários (404), paginação, sensibilidade e dashboard |
| `tests/test_seed.py` | Carga da planilha: 34 distros, 7 grupos, ordem dos critérios, opções de init e desktop, senhas com hash bcrypt |
| `tests/test_cluster.py` | Agrupamento: k = 7, silhueta ≈ 0,384 e mesma partição da coluna `grupo` da planilha |

Personas de validação (pesos ROC):

| ID | Perfil | Compatíveis | Grupos | Grupo mais aderente (IA) | Distro de maior IA |
|---|---|---|---|---|---|
| P1 | Iniciante, uso geral, desktop | 21 | 5 | Amigáveis base Ubuntu (0,9185) | Linux Mint (1,000) |
| P2 | Avançado, uso geral, rolling | 21 | 5 | Família Arch (0,9943) | Manjaro (1,000) |
| P3 | Intermediário, jogos | 26 | 6 | Jogos (0,811) | Garuda Linux (1,000) |
| P4 | Avançado, segurança | 25 | 5 | Família Debian (0,7276) | Kali (1,000) |
| P5 | Iniciante, hardware antigo | 19 | 5 | Minimalistas (0,8675) | Puppy Linux (0,934) |
| P6 | Intermediário, servidor, suporte pago | 9 | 3 | Generalistas e corporativas (0,8152) | Red Hat (0,876) |
| P7 | Iniciante, hardware antigo, 32 bits | 6 | 2 | Família Debian (0,4535) | antiX (0,814) |

Na P5, Arch Linux (0,174) aparece em "Também compatíveis". Na P7, Tiny Core Linux (0,721) aparece em Destaques e openSUSE (0,186) em "Também compatíveis", com o aviso de poucos grupos.

Personas com pesos do usuário (P8 a P10: mesmas respostas de P1, P2 e P3, com outros pesos; nenhuma tem destaques nem também compatíveis):

| ID | Perfil | Respostas | Pesos (0 a 10) | Compatíveis | Grupos | Grupo mais aderente (IA) | Distro de maior IA | Grupo mais aderente com ROC |
|---|---|---|---|---|---|---|---|---|
| P8 | Iniciante, uso geral, prioriza suporte e estabilidade | as da P1 | propósito 5 · usabilidade 5 · suporte 10 · estabilidade 10 · init 1 · ambiente gráfico 1 | 21 | 5 | Família Debian (0,893) | Linux Mint (1,000) | Amigáveis base Ubuntu (muda) |
| P9 | Avançado, rolling, prioriza estabilidade | as da P2 | propósito 5 · usabilidade 5 · suporte — · estabilidade 10 · init 1 · ambiente gráfico 1 | 21 | 5 | Família Arch (0,992) | Manjaro (1,000) | Família Arch (mantém) |
| P10 | Jogos, intermediário, prioriza usabilidade | as da P3 | propósito 4 · usabilidade 10 · suporte 6 · estabilidade — · init — · ambiente gráfico 1 | 26 | 6 | Família Arch (0,762) | Garuda Linux (1,000) | Jogos (muda) |

— = não respondido. Critério não respondido não recebe peso: a tela desabilita o campo, e o critério sai do cálculo. Em `app/personas.py`, esses critérios ficam com o peso sugerido do ROC (o que a tela envia com o campo desabilitado).

Para conferir uma persona no terminal: `python scripts/simular.py P1` (ou `--pesos-iguais`, só de P1 a P7). De P8 a P10, o cabeçalho mostra "seus pesos" e as notas usadas.

---

## 10. Estrutura de pastas

```
distro-crush-apoio-a-decisao/
├── README.md
├── vercel.json                 # serviços do deploy (back-end e front-end) e reescrita de /api
├── docs/
│   ├── definicao-sistema.md    # especificação completa das regras
│   └── dendrograma_distros.pdf # dendrograma do agrupamento
├── backend/
│   ├── dados/
│   │   └── ficha_distros.xlsx  # base de dados das 34 distros (seed)
│   ├── app/
│   │   ├── main.py             # FastAPI e rotas
│   │   ├── models.py           # tabelas (SQLAlchemy)
│   │   ├── schemas.py          # entrada e saída (Pydantic)
│   │   ├── db.py               # conexão com o SQLite
│   │   ├── auth.py             # login (bcrypt + JWT)
│   │   ├── criteria.py         # critérios, pesos ROC e pesos sugeridos
│   │   ├── decision.py         # motor de decisão: triagem e IA
│   │   ├── grouping.py         # grupos, destaques e também compatíveis
│   │   ├── explain.py          # "onde perdeu pontos" e avisos
│   │   ├── summary.py          # listagem, sensibilidade e dashboard
│   │   └── personas.py         # personas de validação
│   ├── scripts/
│   │   ├── seed.py             # planilha → SQLite
│   │   ├── cluster.py          # recalcula o agrupamento e o dendrograma
│   │   └── simular.py          # roda uma persona no terminal
│   ├── tests/                  # pytest
│   ├── requirements.txt        # só a API (Vercel)
│   └── requirements-dev.txt    # API + testes + agrupamento
└── frontend/
    └── src/
        ├── pages/              # Login, Dashboard, Simulacao, Relatorios
        ├── components/         # interface (resultado, simulação, dashboard, relatórios, gráficos…)
        ├── hooks/              # acesso à API e cores dos gráficos
        ├── api/                # cliente HTTP e tipos
        ├── auth/               # contexto de login e rota protegida
        ├── theme/              # tema claro e escuro
        ├── utils/              # formatação pt-BR e rótulos
        └── index.css           # tokens de design (Tailwind)
```

---

## 11. Design (Figma)

Protótipo com as telas em desktop e celular, nos temas claro e escuro:
https://www.figma.com/design/JdlZEFiqxe0mBQC5yCR38U/Distro-Crush

---

## 12. Limitações e trabalhos futuros

- **Persistência na Vercel:** o SQLite fica em `/tmp` (único diretório gravável), então as simulações salvas se perdem quando a função reinicia. Um banco gerenciado resolveria isso.
- **Cadastro de usuários:** não existe no piloto; só há usuários de demonstração.
- **Filtros, exportação e compartilhamento:** os filtros do Dashboard e dos Relatórios e os botões Exportar PDF e Compartilhar são só visuais.
- **"Lembrar-me" e "Esqueci minha senha"** não funcionam.
- **Detalhamento:** falta um filtro de critérios.
- **Tarefa NAS:** ficou de fora, porque a única distro dessa tarefa (ZimaOS) foi removida da base.

---

## 13. Autoria e referências

**Autora:** Jaiana Santana

**Referências**

- BARRON, F. H.; BARRETT, B. E. Decision quality using ranked attribute weights. *Management Science*, v. 42, n. 11, p. 1515-1523, 1996.
- CASTRO, J. D. *Introducing Linux Distros*. Apress, 2016.
- DISTROWATCH. Disponível em: https://distrowatch.com.
- EDWARDS, W. How to use multiattribute utility measurement for social decisionmaking. *IEEE Transactions on Systems, Man, and Cybernetics*, v. 7, n. 5, p. 326-340, 1977.
- EDWARDS, W.; BARRON, F. H. SMARTS and SMARTER: improved simple methods for multiattribute utility measurement. *Organizational Behavior and Human Decision Processes*, v. 60, n. 3, p. 306-325, 1994.
- GOWER, J. C. A general coefficient of similarity and some of its properties. *Biometrics*, v. 27, n. 4, p. 857-871, 1971.
- KAUFMAN, L.; ROUSSEEUW, P. J. *Finding Groups in Data*. Wiley, 1990.
- ROUSSEEUW, P. J. Silhouettes. *Journal of Computational and Applied Mathematics*, v. 20, p. 53-65, 1987.
- SIMON, H. A. A behavioral model of rational choice. *Quarterly Journal of Economics*, v. 69, n. 1, p. 99-118, 1955.

**Referências da disciplina**

- LAUDON, K. C.; LAUDON, J. P. *Sistemas de Informação Gerenciais*. 5. ed. São Paulo: Pearson, 2004.
- O'BRIEN, J. A.; MARAKAS, G. M. *Administração de sistemas de informação*. 15. ed. Porto Alegre: AMGH, 2013.
- STAIR, R. M.; REYNOLDS, G. W. *Princípios de Sistemas de Informação*. 5. ed. Rio de Janeiro: LTC, 2005.
- TURBAN, E.; McLEAN, E.; WETHERBE, J. *Tecnologia da Informação para Gestão*. 3. ed. Porto Alegre: Bookman, 2004.
