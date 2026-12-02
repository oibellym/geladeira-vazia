import './naoEncontrada.css'
import { estadoBloco } from '../../componentes/estado/estado.js'
import { escapar } from '../../util/formatos.js'

// Tela 6: Rota inexistente — exibida quando o find() do roteador devolve undefined
function naoEncontrada(app) {
  const endereco = window.location.hash.split('?')[0] || '#/'

  app.innerHTML = `
    <section class="tela nao-encontrada">
      ${estadoBloco({
        tipo: 'vazio',
        icone: 'map-pin-off',
        titulo: 'Tela não encontrada',
        texto: `O endereço "${escapar(endereco)}" não existe no aplicativo Geladeira Vazia.`,
        textoBotao: 'Voltar para o início',
        href: '#/inicio',
      })}
    </section>`
}

export default {
  url: '#/nao-encontrada',
  label: '',
  icon: 'map-pin-off',
  pagina: naoEncontrada,
}
