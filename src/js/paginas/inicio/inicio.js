import './inicio.css'
import { createIcons, icons } from 'lucide'
import { fotografarIngrediente } from '../../servicos/camera.js'
import { mostrarAvisoInline } from '../../componentes/estado/estado.js'
import { escapar } from '../../util/formatos.js'

const INGREDIENTES_RAPIDOS = [
  { rotulo: 'Ovo', termo: 'ovo' },
  { rotulo: 'Frango', termo: 'frango' },
  { rotulo: 'Batata', termo: 'batata' },
  { rotulo: 'Tomate', termo: 'tomate' },
  { rotulo: 'Queijo', termo: 'queijo' },
  { rotulo: 'Chocolate', termo: 'chocolate' },
]

// Guarda a última foto tirada na sessão para facilitar a busca após fotografar
let ultimaFoto = ''

// Tela 1: Início — pergunta do app, busca por ingrediente e recurso nativo (Câmera)
function inicio(app) {
  app.innerHTML = `
    <section class="tela inicio">
      <p class="inicio__marca">
        <i data-lucide="cooking-pot"></i>
        <span>Geladeira Vazia</span>
      </p>

      <div class="inicio__bloco-busca">
        <h1 class="inicio__pergunta">O que dá para cozinhar com esse ingrediente?</h1>

        <form class="inicio__form" id="form-busca" role="search">
          <label class="inicio__campo">
            <i data-lucide="search"></i>
            <span class="oculto">Ingrediente da geladeira</span>
            <input
              id="input-ingrediente"
              class="inicio__input"
              type="search"
              placeholder="Ex: ovo, frango, batata..."
              autocomplete="off"
              required
            />
          </label>
          <button class="botao botao--destaque inicio__ir" type="submit" aria-label="Buscar receitas">
            <i data-lucide="arrow-right"></i>
          </button>
        </form>

        <p class="apoio">
          Digite um ingrediente em português ou inglês (ex: ovo, frango, chicken).
        </p>
      </div>

      <section class="tela__secao">
        <h2 class="tela__subtitulo">Fotografar o que tem na geladeira</h2>
        <button class="botao inicio__btn-camera" type="button" id="btn-camera">
          <i data-lucide="camera"></i>
          <span>Fotografar ingrediente</span>
        </button>
        <p class="aviso-inline" id="estado-camera" aria-live="polite"></p>
        <div id="area-foto">${ultimaFoto ? montarCartaoFoto(ultimaFoto) : ''}</div>
      </section>

      <section class="tela__secao">
        <h2 class="tela__subtitulo">Sugestões rápidas</h2>
        <ul class="inicio__chips">
          ${INGREDIENTES_RAPIDOS.map(
            item => `
              <li class="inicio__chip-item">
                <a class="inicio__chip" href="#/resultados?ingrediente=${encodeURIComponent(item.termo)}">
                  ${escapar(item.rotulo)}
                </a>
              </li>`
          ).join('')}
        </ul>
      </section>
    </section>`

  adicionarEventos()
}

function montarCartaoFoto(dataUrl) {
  return `
    <div class="cartao inicio__foto-cartao">
      <span class="inicio__foto-thumb">
        <img class="inicio__foto-img" src="${dataUrl}" alt="Foto do ingrediente tirada com a câmera" />
      </span>
      <div class="inicio__foto-info">
        <p class="inicio__foto-titulo">Foto registrada</p>
        <p class="apoio">Digite acima ou toque em uma sugestão para ver as receitas.</p>
        <button class="botao" type="button" id="btn-limpar-foto">Remover foto</button>
      </div>
    </div>`
}

function adicionarEventos() {
  const form = document.getElementById('form-busca')
  const campo = document.getElementById('input-ingrediente')
  const btnCamera = document.getElementById('btn-camera')
  const estadoCamera = document.getElementById('estado-camera')
  const areaFoto = document.getElementById('area-foto')

  form.addEventListener('submit', evento => {
    evento.preventDefault()
    const texto = campo.value.trim()
    if (!texto) {
      campo.focus()
      return
    }
    window.location.hash = `#/resultados?ingrediente=${encodeURIComponent(texto)}`
  })

  btnCamera.addEventListener('click', async () => {
    btnCamera.disabled = true
    mostrarAvisoInline(estadoCamera, 'ok', 'Abrindo câmera...')

    const resultado = await fotografarIngrediente()
    btnCamera.disabled = false

    if (resultado.sucesso) {
      ultimaFoto = resultado.dataUrl
      areaFoto.innerHTML = montarCartaoFoto(ultimaFoto)
      mostrarAvisoInline(
        estadoCamera,
        'ok',
        'Foto capturada! Agora digite o nome do ingrediente para buscar.'
      )
      ligarLimparFoto()
      campo.focus()
      createIcons({ icons })
      return
    }

    mostrarAvisoInline(
      estadoCamera,
      resultado.negada ? 'alerta' : 'erro',
      resultado.mensagem
    )
  })

  ligarLimparFoto()
}

function ligarLimparFoto() {
  const btnLimpar = document.getElementById('btn-limpar-foto')
  if (!btnLimpar) return
  btnLimpar.addEventListener('click', () => {
    ultimaFoto = ''
    document.getElementById('area-foto').innerHTML = ''
    mostrarAvisoInline(document.getElementById('estado-camera'), 'ok', '')
  })
}

export default {
  url: '#/inicio',
  label: 'Início',
  icon: 'search',
  pagina: inicio,
}
