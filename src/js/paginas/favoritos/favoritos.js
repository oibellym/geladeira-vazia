import './favoritos.css'
import { createIcons, icons } from 'lucide'
import { lerFavoritos, removerFavorito } from '../../servicos/favoritos.js'
import { estadoBloco } from '../../componentes/estado/estado.js'
import { escapar } from '../../util/formatos.js'

// Tela 4: Favoritos — receitas guardadas localmente no aparelho (localStorage).
function favoritos(app) {
  const salvos = lerFavoritos()

  const cabecalhoTela = `
    <header class="favoritos__topo">
      <h1 class="tela__titulo">Favoritos</h1>
      <p class="apoio">Receitas salvas neste aparelho para consultar quando quiser.</p>
    </header>`

  if (salvos.length === 0) {
    app.innerHTML = `
      <section class="tela favoritos">
        ${cabecalhoTela}
        ${estadoBloco({
          tipo: 'vazio',
          icone: 'bookmark',
          titulo: 'Nenhuma receita salva',
          texto: 'Abra uma receita na busca e toque em "Salvar nos favoritos" para guardá-la aqui.',
          textoBotao: 'Buscar receitas',
          href: '#/inicio',
        })}
      </section>`
    return
  }

  app.innerHTML = `
    <section class="tela favoritos">
      ${cabecalhoTela}
      <ul class="lista">
        ${salvos
          .map(
            item => `
            <li class="cartao favoritos__item">
              <a class="favoritos__link" href="#/detalhe/${encodeURIComponent(item.id)}">
                <span class="favoritos__thumb">
                  <img
                    class="favoritos__foto"
                    src="${escapar(item.imagem)}"
                    alt="${escapar(item.nome)}"
                    loading="lazy"
                  />
                </span>
                <div class="favoritos__info">
                  <h2 class="favoritos__nome">${escapar(item.nome)}</h2>
                  <span class="apoio">${escapar(item.categoria)}</span>
                </div>
              </a>
              <button
                class="favoritos__remover"
                type="button"
                data-remover="${escapar(item.id)}"
                aria-label="Remover ${escapar(item.nome)} dos favoritos"
              >
                <i data-lucide="trash-2"></i>
              </button>
            </li>`
          )
          .join('')}
      </ul>
    </section>`

  document.querySelectorAll('[data-remover]').forEach(botao => {
    botao.addEventListener('click', () => {
      removerFavorito(botao.dataset.remover)
      favoritos(app)
      createIcons({ icons })
    })
  })
}

export default {
  url: '#/favoritos',
  label: 'Favoritos',
  icon: 'bookmark',
  pagina: favoritos,
}
