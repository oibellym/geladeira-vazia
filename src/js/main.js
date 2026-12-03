// Ícones do Lucide, mapa de rotas, barra de navegação e a página 404
import { createIcons, icons } from 'lucide'
import { mapaderotas } from './rotas/rotas.js'
import { navbar } from './navbar/navbar.js'
import naoEncontrada from './paginas/naoEncontrada/naoEncontrada.js'

// Container onde cada página será renderizada
const app = document.getElementById('app')

// Lê o hash da URL (#/rota?param=valor) e devolve a rota e seus parâmetros
function lerEndereco() {
  const bruto = window.location.hash
// Redireciona para a página inicial
  const completo = bruto === '' || bruto === '#' || bruto === '#/' ? '#/inicio' : bruto
// Separa o caminho da query string
  const [caminhoLimpo, consulta = ''] = completo.split('?')
  const parametros = new URLSearchParams(consulta)

// Rota com parâmetro no caminho 
  if (caminhoLimpo.startsWith('#/detalhe/')) {
    const id = caminhoLimpo.slice('#/detalhe/'.length).trim()
    if (id && !id.includes('/')) {
      parametros.set('id', id)
      return { url: '#/detalhe', parametros }
    }
  }

  return { url: caminhoLimpo, parametros }
}

async function renderizarPagina() {
  const { url, parametros } = lerEndereco()
  const rota = mapaderotas.find(tela => tela.url === url)

  navbar(mapaderotas, rota ? (rota.aba || rota.url) : '')
  window.scrollTo(0, 0)

  if (!rota) {
    naoEncontrada.pagina(app, parametros)
    createIcons({ icons })
    return
  }

  const desenhando = rota.pagina(app, parametros)
  createIcons({ icons })

  // Espera a página terminar de carregar os dados e recria os ícones
  await desenhando
  createIcons({ icons })
}

window.addEventListener('hashchange', renderizarPagina)
renderizarPagina()
