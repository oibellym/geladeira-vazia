import './resultados.css'
import { createIcons, icons } from 'lucide'
import { buscarReceitasPorIngrediente } from '../../servicos/api.js'
import { cabecalho } from '../../componentes/cabecalho/cabecalho.js'
import { esqueleto } from '../../componentes/esqueleto/esqueleto.js'
import { estadoBloco } from '../../componentes/estado/estado.js'
import { escapar, normalizarTexto } from '../../util/formatos.js'
import { saiuDaTela } from '../../util/tela.js'

// Tela de resultados: busca receitas pelo ingrediente, trata os estados (vazio, erro, cache) e controla a listagem.
async function resultados(app, parametros) {
  const ingrediente = (parametros.get('ingrediente') || '').trim()
  const topo = cabecalho({
    titulo: ingrediente ? `Com: ${ingrediente}` : 'Resultados',
    voltar: '#/inicio',
  })

  if (!ingrediente) {
    app.innerHTML = `
      ${topo}
      <section class="tela">
        ${estadoBloco({
          tipo: 'vazio',
          icone: 'refrigerator',
          titulo: 'Nenhum ingrediente informado',
          texto: 'Volte ao início e digite o que você tem na geladeira.',
          textoBotao: 'Ir para a busca',
          href: '#/inicio',
        })}
      </section>`
    return
  }

  app.innerHTML = `${topo}<section class="tela">${esqueleto(4)}</section>`
  // Guarda a rota atual para evitar sobrescrever a tela se o usuário navegar antes da resposta chegar.

  const endereco = window.location.hash
  let resposta
  try {
    resposta = await buscarReceitasPorIngrediente(ingrediente)
  } catch (erro) {
    if (saiuDaTela(endereco)) return

    // Estado 2 (Sem internet sem cache) ou Estado 3 (Erro da API)
    const tipo = erro.tipo === 'sem-internet' ? 'sem-internet' : 'erro'
    const titulo =
      tipo === 'sem-internet' ? 'Sem conexão com a internet' : 'Erro ao consultar a API'

    app.innerHTML = `
      ${topo}
      <section class="tela">
        ${estadoBloco({
          tipo,
          icone: tipo === 'sem-internet' ? 'wifi-off' : 'alert-triangle',
          titulo,
          texto: erro.message,
          textoBotao: 'Tentar de novo',
        })}
      </section>`
    ligarTentarNovamente(() => resultados(app, parametros))
    return
  }

  if (saiuDaTela(endereco)) return

  const { receitas, doCache, horario, termoApi } = resposta

  // Estado 4: Vazio (API respondeu sem receitas para o ingrediente)

  if (receitas.length === 0) {
    app.innerHTML = `
      ${topo}
      <section class="tela">
        ${estadoBloco({
          tipo: 'vazio',
          icone: 'search-x',
          titulo: 'Nenhuma receita encontrada',
          texto: `Não achamos pratos com "${ingrediente}" (busca na API: "${termoApi}"). Tente outro ingrediente em inglês ou português.`,
          textoBotao: 'Buscar outro ingrediente',
          href: '#/inicio',
        })}
      </section>`
    return
  }

  // Estado normal ou exibindo cache offline com aviso de horário

  renderizarLista(app, topo, {
    receitas,
    doCache,
    horario,
    ingrediente,
    termoApi,
    ordem: 'relevancia',
    filtro: '',
    recarregar: () => resultados(app, parametros),
  })
}

// Renderiza a lista com filtro local e ordenação sem refazer requisição na API.

function renderizarLista(app, topo, estado) {
  const { receitas, doCache, horario, ingrediente, ordem, filtro, recarregar } = estado

  const termoFiltro = normalizarTexto(filtro)
  const filtradas = receitas.filter(item => normalizarTexto(item.nome).includes(termoFiltro))
  const listaFiltrada =
    ordem === 'relevancia'
      ? filtradas
      : [...filtradas].sort((a, b) =>
          ordem === 'az'
            ? a.nome.localeCompare(b.nome, 'pt-BR')
            : b.nome.localeCompare(a.nome, 'pt-BR')
        )

  app.innerHTML = `
    ${topo}
    <section class="tela resultados">
      ${
        doCache
          ? `<div class="aviso-cache" role="status">
               <span class="aviso-cache__texto">
                 <i data-lucide="wifi-off"></i>
                 <span>Sem internet — dados de ${escapar(horario)}</span>
               </span>
               <button class="botao" type="button" id="btn-recarregar-cache">Atualizar</button>
             </div>`
          : ''
      }

      <div class="resultados__controles">
        <p class="apoio">
          ${receitas.length} ${receitas.length === 1 ? 'receita encontrada' : 'receitas encontradas'}
          com "${escapar(ingrediente)}"
        </p>

        <div class="resultados__linha-ordem">
          <label class="resultados__filtro">
            <i data-lucide="filter"></i>
            <span class="oculto">Filtrar receitas pelo nome</span>
            <input
              id="input-filtro-lista"
              class="resultados__filtro-input"
              type="search"
              placeholder="Filtrar nos resultados..."
              value="${escapar(filtro)}"
            />
          </label>

          <div class="resultados__botoes-ordem" role="group" aria-label="Ordenação">
            <button
              class="resultados__ordem ${ordem === 'relevancia' ? 'resultados__ordem--ativo' : ''}"
              type="button"
              data-ordem="relevancia"
            >
              Principais
            </button>
            <button
              class="resultados__ordem ${ordem === 'az' ? 'resultados__ordem--ativo' : ''}"
              type="button"
              data-ordem="az"
            >
              A-Z
            </button>
            <button
              class="resultados__ordem ${ordem === 'za' ? 'resultados__ordem--ativo' : ''}"
              type="button"
              data-ordem="za"
            >
              Z-A
            </button>
          </div>
        </div>
      </div>

      ${
        listaFiltrada.length === 0
          ? estadoBloco({
              tipo: 'vazio',
              icone: 'filter-x',
              titulo: 'Nada com esse filtro',
              texto: 'Nenhuma receita da lista combina com o texto digitado.',
              textoBotao: 'Limpar filtro',
              idBotao: 'btn-limpar-filtro',
            })
          : `<ul class="lista">
               ${listaFiltrada
                 .map(
                   receita => `
                   <li class="resultados__item">
                     <a class="cartao resultados__cartao" href="#/detalhe/${encodeURIComponent(receita.id)}">
                       <span class="resultados__thumb">
                         <img
                           class="resultados__foto"
                           src="${escapar(receita.imagem)}"
                           alt="${escapar(receita.nome)}"
                           loading="lazy"
                         />
                       </span>
                       <div class="resultados__info">
                         <h2 class="resultados__nome">${escapar(receita.nome)}</h2>
                         <span class="resultados__cta">Ver receita →</span>
                       </div>
                     </a>
                   </li>`
                 )
                 .join('')}
             </ul>`
      }
    </section>`

  createIcons({ icons })

  const btnCache = document.getElementById('btn-recarregar-cache')
  if (btnCache) {
    btnCache.addEventListener('click', recarregar)
  }

  // Reaplica foco e posição do cursor após renderizar de novo a tela ao digitar no filtro.
  const inputFiltro = document.getElementById('input-filtro-lista')
  inputFiltro.addEventListener('input', evento => {
    const pos = evento.target.selectionStart
    renderizarLista(app, topo, { ...estado, filtro: evento.target.value })
    const novoInput = document.getElementById('input-filtro-lista')
    novoInput.focus()
    novoInput.setSelectionRange(pos, pos)
  })

  document.querySelectorAll('[data-ordem]').forEach(botao => {
    botao.addEventListener('click', () => {
      renderizarLista(app, topo, { ...estado, ordem: botao.dataset.ordem })
    })
  })

  const btnLimparFiltro = document.getElementById('btn-limpar-filtro')
  if (btnLimparFiltro) {
    btnLimparFiltro.addEventListener('click', () => {
      renderizarLista(app, topo, { ...estado, filtro: '' })
    })
  }
}

function ligarTentarNovamente(fn) {
  const btn = document.getElementById('btn-tentar-novamente')
  if (!btn) return
  btn.addEventListener('click', async () => {
    btn.disabled = true
    await fn()
    createIcons({ icons })
  })
}

export default {
  url: '#/resultados',
  label: '',
  icon: 'list',
  aba: '#/inicio',
  pagina: resultados,
}
