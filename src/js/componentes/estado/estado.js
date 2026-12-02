import './estado.css'
import { escapar } from '../../util/formatos.js'

// Componente único para renderizar os estados exigidos pela prova:
// - vazio (sem resultados)
// - erro (falha da API com botão "Tentar de novo")
// - sem-internet (sem conexão e sem cache salvo, com botão "Tentar de novo")
function estadoBloco({
  tipo = 'vazio',
  icone = 'search-x',
  titulo = '',
  texto = '',
  textoBotao = '',
  href = '',
  idBotao = 'btn-tentar-novamente',
}) {
  return `
    <section class="estado-bloco estado-bloco--${tipo}" role="${tipo === 'vazio' ? 'status' : 'alert'}">
      <i data-lucide="${icone}" class="estado-bloco__icone"></i>
      <h2 class="estado-bloco__titulo">${escapar(titulo)}</h2>
      <p class="estado-bloco__texto">${escapar(texto)}</p>
      ${
        href
          ? `<a class="botao" href="${href}">${escapar(textoBotao)}</a>`
          : textoBotao
            ? `<button class="botao" type="button" id="${idBotao}">
                 <i data-lucide="rotate-cw"></i>
                 <span>${escapar(textoBotao)}</span>
               </button>`
            : ''
      }
    </section>`
}

// Mensagem inline de feedback (ex: permissão da câmera negada, favorito salvo)
function mostrarAvisoInline(elemento, tipo, texto) {
  if (!elemento) return
  elemento.className = `aviso-inline aviso-inline--${tipo}`
  elemento.textContent = texto
}

export { estadoBloco, mostrarAvisoInline }
