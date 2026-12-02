import { createIcons, icons } from 'lucide'
import { mapaderotas } from './rotas/rotas.js'
import { navbar } from './navbar/navbar.js'
import naoEncontrada from './paginas/naoEncontrada/naoEncontrada.js'

const app = document.getElementById('app')

function lerEndereco() {
  const bruto = window.location.hash
  const completo = bruto === '' || bruto === '#' || bruto === '#/' ? '#/inicio' : bruto
  const [caminhoLimpo, consulta = ''] = completo.split('?')
  const parametros = new URLSearchParams(consulta)

  // Rota com parâmetro no caminho (#/detalhe/52772) exigida pelo enunciado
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
  await desenhando
  createIcons({ icons })
}

window.addEventListener('hashchange', renderizarPagina)
renderizarPagina()
