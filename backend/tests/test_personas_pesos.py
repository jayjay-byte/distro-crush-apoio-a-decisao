"""Personas com pesos do usuário (P8 a P10): mesmas respostas de P1, P2 e P3, com outros pesos.

Ficam fora de test_personas.py porque `pesos` é incompatível com `pesos=iguais`.
Se um teste falhar, o problema está no código, não na expectativa.
"""

import pytest

from app.decision import ranquear
from app.grouping import recomendar
from app.personas import BASE_PERSONAS_PESOS, PERSONAS, PERSONAS_PESOS

APPROX = {"abs": 1e-3}

# persona -> (compatíveis, nº de grupos, grupo mais aderente, IA do grupo, distro de maior IA, IA dela)
ESPERADO = {
    "P8": (21, 5, "Família Debian", 0.893, "Linux Mint", 1.000),
    "P9": (21, 5, "Família Arch", 0.992, "Manjaro", 1.000),
    "P10": (26, 6, "Família Arch", 0.762, "Garuda Linux", 1.000),
}

# persona -> o grupo mais aderente é o mesmo da persona base com ROC?
MESMO_GRUPO_QUE_ROC = {"P8": False, "P9": True, "P10": False}


def test_personas_pesos_separadas_das_personas_roc():
    assert set(PERSONAS_PESOS) == set(ESPERADO)
    assert not set(PERSONAS_PESOS) & set(PERSONAS)
    assert all(r.pesos is None for r in PERSONAS.values())


@pytest.mark.parametrize("persona", ESPERADO)
def test_mesmas_respostas_da_persona_base(persona):
    base = PERSONAS[BASE_PERSONAS_PESOS[persona]]
    r = PERSONAS_PESOS[persona]
    assert r.pesos is not None
    assert r.model_dump(exclude={"pesos"}) == base.model_dump(exclude={"pesos"})


@pytest.mark.parametrize("persona", ESPERADO)
def test_resultado_com_pesos_do_usuario(distros, persona):
    compativeis, n_grupos, grupo, ia_grupo, distro, ia_distro = ESPERADO[persona]
    res = recomendar(distros, PERSONAS_PESOS[persona])

    assert res.pesos_origem == "usuario"
    assert res.compativeis == compativeis
    assert len(res.grupos) == n_grupos
    assert res.grupos[0].nome == grupo
    assert res.grupos[0].ia == pytest.approx(ia_grupo, **APPROX)
    assert res.destaques == []
    assert res.tambem_compativeis == []
    assert res.avisos == []

    ranking = ranquear(distros, PERSONAS_PESOS[persona])
    assert ranking[0].distro.nome == distro
    assert ranking[0].ia == pytest.approx(ia_distro, **APPROX)


@pytest.mark.parametrize("persona", ESPERADO)
def test_grupo_mais_aderente_comparado_com_roc(distros, persona):
    com_pesos = recomendar(distros, PERSONAS_PESOS[persona]).grupos[0].nome
    roc = recomendar(distros, PERSONAS[BASE_PERSONAS_PESOS[persona]])
    assert roc.pesos_origem == "roc"
    assert (com_pesos == roc.grupos[0].nome) is MESMO_GRUPO_QUE_ROC[persona]


@pytest.mark.parametrize("persona", ESPERADO)
def test_pesos_do_usuario_normalizados_nas_contribuicoes(distros, persona):
    notas = PERSONAS_PESOS[persona].pesos.model_dump()
    soma = sum(notas.values())
    d = ranquear(distros, PERSONAS_PESOS[persona])[0]
    usados = {c.criterio: c.peso for c in d.contribuicoes}
    assert usados == pytest.approx({k: v / soma for k, v in notas.items()})


def test_p8_mint_lidera_mas_grupo_amigaveis_cai_para_terceiro(distros):
    res = recomendar(distros, PERSONAS_PESOS["P8"])
    nomes = [g.nome for g in res.grupos]
    assert nomes.index("Amigáveis base Ubuntu") == 2
    amigaveis = res.grupos[2]
    assert amigaveis.distros[0].nome == "Linux Mint"
    assert amigaveis.ia_max == pytest.approx(1.0, **APPROX)
