import './navbar.css'

// Menu inferior gerado dinamicamente a partir do mapa de rotas.
// Apenas rotas com label preenchido aparecem aqui.
function navbar(rotas, rotaAtiva) {
// Container fixo do index.html; o conteúdo é refeito a cada troca de página
  const elemento = document.getElementById('navbar')
  elemento.innerHTML = `
    <nav class="navbar" aria-label="Menu principal">
      <ul class="navbar__lista">
        ${rotas
          .filter(rota => rota.label !== '')
          // Monta um item de menu para cada rota visível
          .map(
            rota => `
            <li class="navbar__item">
              <a href="${rota.url}"
                 class="navbar__link ${rota.url === rotaAtiva ? 'navbar__link--ativo' : ''}"
                 ${rota.url === rotaAtiva ? 'aria-current="page"' : ''}>
                <i data-lucide="${rota.icon}"></i>
                <span class="navbar__rotulo">${rota.label}</span>
              </a>
            </li>`
          )
          .join('')}
      </ul>
    </nav>`
}
// Exportado para o main.js chamar a cada renderização
export { navbar }
