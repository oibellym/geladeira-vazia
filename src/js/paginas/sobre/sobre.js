// Estilos da tela
import './sobre.css'
// Constantes da API (link da documentação e URL base) e leitura do cache
import { LINK_DOCUMENTACAO_API, URL_BASE_API } from '../../servicos/api.js'
import { obterUltimaAtualizacao } from '../../servicos/cache.js'

// escapar evita injeção de HTML ao exibir textos dinâmicos
import { escapar } from '../../util/formatos.js'

// Tela 5: Sobre — origem dos dados, link oficial da API e hora da última atualização.
function sobre(app) {
  // Dados da última busca salva no cache (ou null se nunca buscou nada)
  const atualizacao = obterUltimaAtualizacao()

  app.innerHTML = `
    <section class="tela sobre">
      <header class="sobre__topo">
        <h1 class="tela__titulo">Sobre o Geladeira Vazia</h1>
        <p class="apoio">O que dá para cozinhar com o que você tem em casa?</p>
      </header>

      <article class="cartao sobre__bloco">
        <h2 class="tela__subtitulo">De onde vêm os dados</h2>
        <p class="apoio">
          Todas as receitas, fotos, listas de ingredientes e modos de preparo são consultados
          em tempo real na API pública gratuita <strong>TheMealDB</strong>, sem necessidade de
          chave secreta.
        </p>
        <p class="sobre__url">${escapar(URL_BASE_API)}</p>
        <a
          class="botao botao--destaque"
          href="${LINK_DOCUMENTACAO_API}"
          target="_blank"
          rel="noopener noreferrer"
        >
          <i data-lucide="external-link"></i>
          <span>Abrir documentação da API</span>
        </a>
      </article>

      <article class="cartao sobre__bloco">
        <h2 class="tela__subtitulo">Última atualização do cache</h2>
        <p class="sobre__horario">
          ${
            // Sem cache ainda: mostra uma mensagem em vez de um horário vazio
            atualizacao
              ? `Dados atualizados às ${escapar(atualizacao.horario)}`
              : 'Nenhuma busca realizada ainda neste aparelho.'
          }
        </p>
        <p class="apoio">
          Quando a internet cai, o aplicativo exibe os últimos resultados salvos no
          armazenamento local junto com o horário em que foram obtidos.
        </p>
      </article>

      <article class="cartao sobre__bloco">
        <h2 class="tela__subtitulo">Recurso do aparelho</h2>
        <p class="apoio">
          O aplicativo usa o plugin oficial <strong>@capacitor/camera</strong> para fotografar
          o ingrediente disponível na geladeira. Caso a permissão seja negada, a busca por texto
          continua funcionando normalmente.
        </p>
      </article>
    </section>`
}
// Objeto de rota lido pelo mapaderotas
export default {
  url: '#/sobre',
  label: 'Sobre', // texto da aba na navbar
  icon: 'info',
  pagina: sobre,
}
