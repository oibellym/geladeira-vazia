// Estilos da tela
import './naoEncontrada.css'
// Componente de estado vazio e função que protege o HTML
import { estadoBloco } from '../../componentes/estado/estado.js'
import { escapar } from '../../util/formatos.js'

// Tela 6: Rota inexistente — exibida quando o find() do roteador devolve undefined
function naoEncontrada(app) {
    // Endereço digitado pelo usuário, sem a query string; se vier vazio, assume "#/"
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
// Objeto de rota no mesmo formato das outras telas.
// O main.js chama esta tela diretamente (naoEncontrada.pagina) quando nenhuma rota combina.
export default {
  url: '#/nao-encontrada',
  label: '', // vazio: não aparece como aba na navbar
  icon: 'map-pin-off',
  pagina: naoEncontrada,
}
