// Gerencia o cache offline no localstorage do navegador: persiste os resultados de buscas e detalhes
// de receitas acompanhados do horário formatado para exibição para exibição quando o dispositivo estiver sem rede.

import { formatarHorario, normalizarTexto } from '../util/formatos.js'

// Prefixos e chave global usados para organizar e evitar colisões de nomes no localStorage.
const PREFIXO_BUSCA = 'geladeira:cache:busca:'
const PREFIXO_DETALHE = 'geladeira:cache:detalhe:'
const CHAVE_ULTIMA_ATUALIZACAO = 'geladeira:cache:ultima_atualizacao'

// Serializa e grava um registro (dados + horário legível + timestamp ISO) no localstorage, atualizando
// também o registro da última atualização e retornando o horário formatado.
function salvarNoStorage(chave, dados) {
  const horario = formatarHorario(new Date())
  const registro = {
    dados,
    horario,
    salvoEm: new Date().toISOString(),
  }
  try {
    localStorage.setItem(chave, JSON.stringify(registro))

    // Registra globalmente o momento da última gravação feita no cache.
    localStorage.setItem(
      CHAVE_ULTIMA_ATUALIZACAO,
      JSON.stringify({ horario, salvoEm: registro.salvoEm })
    )
  } catch (erro) {
    // Falha silenciosa se o localstorage esstiver bloqueado ou com cota excedida.
  }
  return horario
}

// Recupera e desserealiza um item salvo no localstorage, retorna null se não existir ou se o JSON estiver corrompido.
function lerDoStorage(chave) {
  try {
    const bruto = localStorage.getItem(chave)
    if (!bruto) return null
    return JSON.parse(bruto)
  } catch (erro) {
    return null
  }
}

// Salva a lista de receitas retornada para um termo de busca, normalizando o termo para compor a chave.
function salvarBusca(termo, receitas) {
  const chave = `${PREFIXO_BUSCA}${normalizarTexto(termo)}`
  return salvarNoStorage(chave, receitas)
}

// Lê do cache a última busca registrada para o termo informado (normalizado).
function lerBusca(termo) {
  const chave = `${PREFIXO_BUSCA}${normalizarTexto(termo)}`
  return lerDoStorage(chave)
}

// Salva os detalhes completos de uma receita identificada pelo seu ID.
function salvarDetalhe(id, receita) {
  const chave = `${PREFIXO_DETALHE}${String(id)}`
  return salvarNoStorage(chave, receita)
}

// Lê do cache os detalhes salvos previamente de uma receita pelo ID.
function lerDetalhe(id) {
  const chave = `${PREFIXO_DETALHE}${String(id)}`
  return lerDoStorage(chave)
}

// Retorna os metadados da última atualização de cache (horário e data), ou null.
function obterUltimaAtualizacao() {
  return lerDoStorage(CHAVE_ULTIMA_ATUALIZACAO)
}

// Exporta a API pública do módulo de cache consumida por api.js e pelas páginas.
export {
  salvarBusca,
  lerBusca,
  salvarDetalhe,
  lerDetalhe,
  obterUltimaAtualizacao,
}

import { formatarHorario, normalizarTexto } from '../util/formatos.js'

const PREFIXO_BUSCA = 'geladeira:cache:busca:'
const PREFIXO_DETALHE = 'geladeira:cache:detalhe:'
const CHAVE_ULTIMA_ATUALIZACAO = 'geladeira:cache:ultima_atualizacao'

function salvarNoStorage(chave, dados) {
  const horario = formatarHorario(new Date())
  const registro = {
    dados,
    horario,
    salvoEm: new Date().toISOString(),
  }
  try {
    localStorage.setItem(chave, JSON.stringify(registro))
    localStorage.setItem(
      CHAVE_ULTIMA_ATUALIZACAO,
      JSON.stringify({ horario, salvoEm: registro.salvoEm })
    )
  } catch (erro) {
    // Armazenamento indisponível ou cheio: segue sem quebrar o app
  }
  return horario
}

function lerDoStorage(chave) {
  try {
    const bruto = localStorage.getItem(chave)
    if (!bruto) return null
    return JSON.parse(bruto)
  } catch (erro) {
    return null
  }
}

function salvarBusca(termo, receitas) {
  const chave = `${PREFIXO_BUSCA}${normalizarTexto(termo)}`
  return salvarNoStorage(chave, receitas)
}

function lerBusca(termo) {
  const chave = `${PREFIXO_BUSCA}${normalizarTexto(termo)}`
  return lerDoStorage(chave)
}

function salvarDetalhe(id, receita) {
  const chave = `${PREFIXO_DETALHE}${String(id)}`
  return salvarNoStorage(chave, receita)
}

function lerDetalhe(id) {
  const chave = `${PREFIXO_DETALHE}${String(id)}`
  return lerDoStorage(chave)
}

function obterUltimaAtualizacao() {
  return lerDoStorage(CHAVE_ULTIMA_ATUALIZACAO)
}

export {
  salvarBusca,
  lerBusca,
  salvarDetalhe,
  lerDetalhe,
  obterUltimaAtualizacao,
}
