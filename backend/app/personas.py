"""Respostas das personas de validação (especificação, seção 8; aba `pesos`, seção 6).

- `PERSONAS` (P1 a P7): sem pesos, o motor usa o ROC. Valores esperados em `tests/test_personas.py`.
- `PERSONAS_PESOS` (P8 a P10): as mesmas respostas de uma persona base, com pesos do usuário.
  Ficam separadas porque `pesos` é incompatível com `pesos=iguais` (sensibilidade de P1 a P7).
  Valores esperados em `tests/test_personas_pesos.py`.
"""

from app.schemas import PesosUsuario, Respostas

PERSONAS: dict[str, Respostas] = {
    "P1": Respostas(
        tarefa=None, ambiente="desktop", ajuda=["forum"], nivel="iniciante",
        ram_gb=8, disco_gb=128, arquitetura="x86_64",
        atualizacoes="padrao", desktop="Xfce", init="systemd",
    ),
    "P2": Respostas(
        tarefa=None, ambiente="desktop", ajuda=None, nivel="avancado",
        ram_gb=16, disco_gb=256, arquitetura="x86_64",
        atualizacoes="rolling", desktop="KDE Plasma", init="systemd",
    ),
    "P3": Respostas(
        tarefa="jogos", ambiente="desktop", ajuda=["forum"], nivel="intermediario",
        ram_gb=16, disco_gb=512, arquitetura="x86_64",
        atualizacoes=None, desktop="KDE Plasma", init=None,
    ),
    "P4": Respostas(
        tarefa="seguranca", ambiente="desktop", ajuda=["forum"], nivel="avancado",
        ram_gb=8, disco_gb=128, arquitetura="x86_64",
        atualizacoes=None, desktop=None, init=None,
    ),
    "P5": Respostas(
        tarefa="hardware_antigo", ambiente="desktop", ajuda=["forum"], nivel="iniciante",
        ram_gb=2, disco_gb=32, arquitetura="x86_64",
        atualizacoes="padrao", desktop=None, init=None,
    ),
    "P6": Respostas(
        tarefa=None, ambiente="servidor", ajuda=["pago"], nivel="intermediario",
        ram_gb=4, disco_gb=64, arquitetura="x86_64",
        atualizacoes="padrao", desktop=None, init="systemd",
    ),
    "P7": Respostas(
        tarefa="hardware_antigo", ambiente="desktop", ajuda=None, nivel="iniciante",
        ram_gb=1, disco_gb=16, arquitetura="i686",
        atualizacoes=None, desktop=None, init=None,
    ),
}

PESOS_SUPORTE_ESTABILIDADE = PesosUsuario(
    proposito=5, usabilidade=5, suporte=10, estabilidade=10, init=1, ambiente_grafico=1,
)
PESOS_USABILIDADE = PesosUsuario(
    proposito=4, usabilidade=10, suporte=6, estabilidade=3, init=1, ambiente_grafico=1,
)

# persona -> persona base (mesmas respostas, sem pesos)
BASE_PERSONAS_PESOS: dict[str, str] = {"P8": "P1", "P9": "P2", "P10": "P3"}


def _com_pesos(base: str, pesos: PesosUsuario) -> Respostas:
    return PERSONAS[base].model_copy(update={"pesos": pesos})


PERSONAS_PESOS: dict[str, Respostas] = {
    "P8": _com_pesos("P1", PESOS_SUPORTE_ESTABILIDADE),   # Iniciante, uso geral, prioriza suporte e estabilidade
    "P9": _com_pesos("P2", PESOS_SUPORTE_ESTABILIDADE),   # Avançado, rolling, prioriza suporte e estabilidade
    "P10": _com_pesos("P3", PESOS_USABILIDADE),           # Jogos, intermediário, prioriza usabilidade
}
