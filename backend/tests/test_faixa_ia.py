"""Faixa do IA de cada grupo (`ia_min` e `ia_max`): só exibição, não muda o modelo."""

import pytest

from app.grouping import recomendar
from app.personas import PERSONAS
from app.schemas import PesosUsuario, Resultado

APPROX = {"abs": 1e-3}

PESOS_PERSONALIZADOS = [
    {"proposito": 7, "usabilidade": 2, "suporte": 9, "estabilidade": 0, "init": 5, "ambiente_grafico": 10},
    {"proposito": 0, "usabilidade": 10, "suporte": 0, "estabilidade": 3, "init": 0, "ambiente_grafico": 1},
]


def _confere_faixas(resultado: Resultado) -> None:
    assert resultado.grupos, "a persona deve exibir ao menos um grupo"
    for grupo in resultado.grupos:
        ias = [d.ia for d in grupo.distros]
        assert grupo.ia_min is not None and grupo.ia_max is not None
        assert grupo.ia_min == pytest.approx(min(ias), **APPROX)
        assert grupo.ia_max == pytest.approx(max(ias), **APPROX)
        assert grupo.ia_min - 1e-9 <= grupo.ia <= grupo.ia_max + 1e-9


@pytest.mark.parametrize("persona", PERSONAS)
def test_faixa_ia_das_personas(distros, persona):
    _confere_faixas(recomendar(distros, PERSONAS[persona]))


@pytest.mark.parametrize("persona", PERSONAS)
def test_faixa_ia_com_pesos_iguais(distros, persona):
    _confere_faixas(recomendar(distros, PERSONAS[persona], pesos_iguais=True))


@pytest.mark.parametrize("persona", ["P1", "P3", "P5"])
@pytest.mark.parametrize("pesos", PESOS_PERSONALIZADOS)
def test_faixa_ia_com_pesos_personalizados(distros, persona, pesos):
    respostas = PERSONAS[persona].model_copy(update={"pesos": PesosUsuario(**pesos)})
    resultado = recomendar(distros, respostas)
    assert resultado.pesos_origem == "usuario"
    _confere_faixas(resultado)


def test_faixa_nao_muda_ordem_nem_posicao(distros):
    grupos = recomendar(distros, PERSONAS["P1"]).grupos
    assert [g.posicao for g in grupos] == list(range(1, len(grupos) + 1))
    assert [g.ia for g in grupos] == sorted((g.ia for g in grupos), reverse=True)


def test_snapshot_antigo_sem_faixa_continua_valido(distros):
    dados = recomendar(distros, PERSONAS["P1"]).model_dump(mode="json")
    for grupo in dados["grupos"]:
        del grupo["ia_min"], grupo["ia_max"]
    antigo = Resultado.model_validate(dados)
    assert all(g.ia_min is None and g.ia_max is None for g in antigo.grupos)
