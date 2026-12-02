import './cabecalho.css'
import { escapar } from '../../util/formatos.js'

// Topo das telas internas com botão de voltar, título e ação opcional à direita.
function cabecalho({ titulo = '', voltar = '#/inicio', icone = 'chevron-left', acoes = '' }) {
  return `
    <header class="topo">
      ${
        voltar
          ? `<a class="topo__voltar" href="${voltar}" aria-label="Voltar">
               <i data-lucide="${icone}"></i>
             </a>`
          : ''
      }
      <h1 class="topo__titulo">${escapar(titulo)}</h1>
      <div class="topo__acoes">${acoes}</div>
    </header>`
}

export { cabecalho }
