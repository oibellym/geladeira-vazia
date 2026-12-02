// Módulo de cache local (localStorage).
// Guarda a última resposta de cada busca e de cada receita com o horário (ex: "14h32"),
// permitindo mostrar o conteúdo guardado quando o aparelho está sem internet.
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
