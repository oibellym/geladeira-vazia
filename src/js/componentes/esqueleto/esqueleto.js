import './esqueleto.css'

// Estado de carregamento: desenha a silhueta dos cartões enquanto a API responde
function esqueleto(quantidade = 4) {
  const item = `
    <li class="cartao esqueleto">
      <span class="esqueleto__foto"></span>
      <span class="esqueleto__linhas">
        <span class="esqueleto__linha"></span>
        <span class="esqueleto__linha esqueleto__linha--curta"></span>
      </span>
    </li>`

  return `
    <div class="tela__secao" aria-busy="true">
      <p class="apoio" role="status">Buscando receitas na API TheMealDB...</p>
      <ul class="lista">
        ${item.repeat(quantidade)}
      </ul>
    </div>`
}

export { esqueleto }
