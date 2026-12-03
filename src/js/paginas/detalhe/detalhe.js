// Estilos da tela e ícones do Lucide
import './detalhe.css'
import { createIcons, icons } from 'lucide'
// Serviços: API TheMealDB e favoritos (salvos no aparelho)
import { buscarDetalheReceita } from '../../servicos/api.js'
import { estaNosFavoritos, alternarFavorito } from '../../servicos/favoritos.js'
// Componentes reutilizáveis de interface
import { cabecalho } from '../../componentes/cabecalho/cabecalho.js'
import { esqueleto } from '../../componentes/esqueleto/esqueleto.js'
import { estadoBloco, mostrarAvisoInline } from '../../componentes/estado/estado.js'
// Utilitários: escapar evita injeção de HTML; saiuDaTela detecta troca de rota
import { escapar } from '../../util/formatos.js'
import { saiuDaTela } from '../../util/tela.js'

// Tela 3: Detalhe — recebe o id pela rota (#/detalhe/52772) e sobrevive ao F5.
// O main.js converte o id do caminho em parâmetro, por isso lemos via parametros.get
async function detalhe(app, parametros) {
  const id = (parametros.get('id') || '').trim()
  const topo = cabecalho({ titulo: 'Receita', voltar: '#/inicio' })
  // Estado vazio: acessou #/detalhe sem informar a receita
  if (!id) {
    app.innerHTML = `
      ${topo}
      <section class="tela">
        ${estadoBloco({
          tipo: 'vazio',
          icone: 'utensils-crossed',
          titulo: 'Receita não informada',
          texto: 'Escolha uma receita pela busca para ver os ingredientes e o preparo.',
          textoBotao: 'Ir para a busca',
          href: '#/inicio',
        })}
      </section>`
    return
  }

  // Estado 1: Carregando
  app.innerHTML = `${topo}<section class="tela">${esqueleto(3)}</section>`
  // Guarda o endereço atual para saber, depois do await, se o usuário já saiu da tela
  const endereco = window.location.hash
  let resposta
  try {
    resposta = await buscarDetalheReceita(id)
  } catch (erro) {
    if (saiuDaTela(endereco)) return
    // Estado de erro: diferencia falta de internet de falha da API
    const tipo = erro.tipo === 'sem-internet' ? 'sem-internet' : 'erro'
    const titulo =
      tipo === 'sem-internet' ? 'Sem conexão com a internet' : 'Erro ao carregar a receita'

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
    // Tentar de novo = executar a tela inteira outra vez
    const btnTentar = document.getElementById('btn-tentar-novamente')
    if (btnTentar) {
      btnTentar.addEventListener('click', () => detalhe(app, parametros))
    }
    return
  }
  // Mesma proteção do catch, agora para o caso de sucesso
  if (saiuDaTela(endereco)) return

  const { receita, doCache, horario } = resposta

  // Estado vazio: ID inexistente na TheMealDB
  if (!receita) {
    app.innerHTML = `
      ${topo}
      <section class="tela">
        ${estadoBloco({
          tipo: 'vazio',
          icone: 'search-x',
          titulo: 'Receita não encontrada',
          texto: `Não existe receita com o código ${id} na API TheMealDB.`,
          textoBotao: 'Voltar para o início',
          href: '#/inicio',
        })}
      </section>`
    return
  }
  // Define se o botão começa como "Salvar" ou "Remover"
  const salva = estaNosFavoritos(receita.id)
  // Estado de sucesso: agora o cabeçalho usa o nome da receita
  app.innerHTML = `
    ${cabecalho({ titulo: receita.nome, voltar: '#/inicio' })}
    <section class="tela detalhe">
      ${
        doCache
          ? `<div class="aviso-cache" role="status">
               <span class="aviso-cache__texto">
                 <i data-lucide="wifi-off"></i>
                 <span>Sem internet — dados de ${escapar(horario)}</span>
               </span>
               <button class="botao" type="button" id="btn-recarregar-detalhe">Atualizar</button>
             </div>`
          : ''
      }

      <div class="cartao detalhe__capa">
        <img class="detalhe__foto" src="${escapar(receita.imagem)}" alt="${escapar(receita.nome)}" />
        <div class="detalhe__meta">
          <h2 class="detalhe__titulo">${escapar(receita.nome)}</h2>
          <p class="apoio">
            Categoria: ${escapar(receita.categoria)} · Cozinha: ${escapar(receita.origem)}
          </p>
        </div>

        <button
          class="botao botao--destaque botao--largo"
          type="button"
          id="btn-favoritar"
          aria-pressed="${salva}"
        >
          <i data-lucide="bookmark"></i>
          <span id="texto-favorito">${salva ? 'Remover dos favoritos' : 'Salvar nos favoritos'}</span>
        </button>
        <p class="aviso-inline" id="estado-favorito" aria-live="polite"></p>
      </div>

      <section class="tela__secao">
        <h2 class="tela__subtitulo">Ingredientes (${receita.ingredientes.length})</h2>
        <ul class="cartao lista detalhe__ingredientes">
          ${receita.ingredientes
            .map(
              item => `
              <li class="detalhe__ingrediente">
                <span>${escapar(item.nome)}</span>
                <span class="apoio">${escapar(item.medida)}</span>
              </li>`
            )
            .join('')}
        </ul>
      </section>

      <section class="tela__secao">
        <h2 class="tela__subtitulo">Modo de preparo</h2>
        <p class="cartao detalhe__preparo">${escapar(receita.preparo)}</p>
      </section>
    </section>`

  const btnCache = document.getElementById('btn-recarregar-detalhe')
  if (btnCache) {
    btnCache.addEventListener('click', () => detalhe(app, parametros))
  }
  // Salva ou remove a receita e atualiza o botão sem redesenhar a tela toda
  document.getElementById('btn-favoritar').addEventListener('click', evento => {
    const botao = evento.currentTarget
    const ficouSalva = alternarFavorito(receita)
    botao.setAttribute('aria-pressed', String(ficouSalva))
    document.getElementById('texto-favorito').textContent = ficouSalva
      ? 'Remover dos favoritos'
      : 'Salvar nos favoritos'
    mostrarAvisoInline(
      document.getElementById('estado-favorito'),
      'ok',
      ficouSalva
        ? 'Receita salva nos favoritos deste aparelho.'
        : 'Receita removida dos favoritos.'
    )
  })
}
// Objeto de rota lido pelo mapaderotas
export default {
  url: '#/detalhe',
  label: '',    // vazio: não aparece como aba na navbar
  icon: 'utensils',
  aba: '#/inicio',  // aba que fica destacada enquanto esta tela está aberta
  pagina: detalhe,
}
