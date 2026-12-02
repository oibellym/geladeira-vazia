// Armazenamento local das receitas favoritas (localStorage).
// Como salva os dados essenciais da receita (id, nome, imagem, categoria, origem),
// o usuário consegue ver seus favoritos no aparelho mesmo sem internet.
const CHAVE_FAVORITOS = 'geladeira:favoritos'

function lerFavoritos() {
  try {
    const salvo = localStorage.getItem(CHAVE_FAVORITOS)
    return salvo ? JSON.parse(salvo) : []
  } catch (erro) {
    return []
  }
}

function gravarFavoritos(lista) {
  try {
    localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(lista))
  } catch (erro) {
    // Sem espaço ou modo privado
  }
}

function estaNosFavoritos(id) {
  return lerFavoritos().some(item => item.id === String(id))
}

function alternarFavorito(receita) {
  const id = String(receita.id)
  const lista = lerFavoritos()

  if (estaNosFavoritos(id)) {
    const novaLista = lista.filter(item => item.id !== id)
    gravarFavoritos(novaLista)
    return false
  }

  const novoItem = {
    id,
    nome: receita.nome,
    imagem: receita.imagem || '',
    categoria: receita.categoria || 'Receita',
    origem: receita.origem || '',
  }
  gravarFavoritos([novoItem, ...lista])
  return true
}

function removerFavorito(id) {
  const lista = lerFavoritos().filter(item => item.id !== String(id))
  gravarFavoritos(lista)
  return lista
}

export {
  lerFavoritos,
  estaNosFavoritos,
  alternarFavorito,
  removerFavorito,
}
