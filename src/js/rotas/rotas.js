// Lista única de telas do aplicativo Geladeira Vazia.
// O roteador usa find() sobre esta lista e a navbar filtra quem tem label.
import inicio from '../paginas/inicio/inicio.js'
import favoritos from '../paginas/favoritos/favoritos.js'
import sobre from '../paginas/sobre/sobre.js'
import resultados from '../paginas/resultados/resultados.js'
import detalhe from '../paginas/detalhe/detalhe.js'

const mapaderotas = [
  inicio,
  favoritos,
  sobre,
  resultados,
  detalhe,
]
// Exportado para o main.js (roteador) e para a navbar
export { mapaderotas }
