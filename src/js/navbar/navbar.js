import './navbar.css'

// Menu inferior gerado dinamicamente a partir do mapa de rotas.
// Apenas rotas com label preenchido aparecem aqui.
function navbar(rotas, rotaAtiva) {
  const elemento = document.getElementById('navbar')
  elemento.innerHTML = `
    <nav class="navbar" aria-label="Menu principal">
      <ul class="navbar__lista">
        ${rotas
          .filter(rota => rota.label !== '')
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

export { navbar }
