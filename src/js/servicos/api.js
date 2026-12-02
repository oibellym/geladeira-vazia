// Único arquivo do aplicativo autorizado a chamar fetch (Regra A1).
// Toda chamada usa async/await com try/catch, traduz os campos da TheMealDB
// para o formato interno do app em português (Regra A2) e integra com o cache offline (Regra A4).
import {
  limparTextoPreparo,
  normalizarTexto,
  obterTermosIngredienteApi,
} from '../util/formatos.js'
import { salvarBusca, lerBusca, salvarDetalhe, lerDetalhe } from './cache.js'

const URL_BASE_API = 'https://www.themealdb.com/api/json/v1/1'
const URL_TRADUCAO = 'https://translate.googleapis.com/translate_a/single'
const LINK_DOCUMENTACAO_API = 'https://www.themealdb.com/api.php'
const TEMPO_LIMITE_MS = 10000
const TEMPO_LIMITE_TRADUCAO_MS = 4500

const CATEGORIAS_PT = {
  Beef: 'Carnes',
  Chicken: 'Frango',
  Dessert: 'Sobremesa',
  Lamb: 'Cordeiro',
  Miscellaneous: 'Variados',
  Pasta: 'Massas',
  Pork: 'Suínos',
  Seafood: 'Frutos do mar',
  Side: 'Acompanhamento',
  Starter: 'Entrada',
  Vegan: 'Vegano',
  Vegetarian: 'Vegetariano',
  Breakfast: 'Café da manhã',
  Goat: 'Cabrito',
}

const ORIGENS_PT = {
  Algerian: 'Argelina',
  American: 'Americana',
  Argentinian: 'Argentina',
  Australian: 'Australiana',
  Brazilian: 'Brasileira',
  British: 'Britânica',
  Canadian: 'Canadense',
  Chinese: 'Chinesa',
  Croatian: 'Croata',
  Danish: 'Dinamarquesa',
  Dutch: 'Holandesa',
  Egyptian: 'Egípcia',
  Filipino: 'Filipina',
  French: 'Francesa',
  Greek: 'Grega',
  Indian: 'Indiana',
  Irish: 'Irlandesa',
  Italian: 'Italiana',
  Jamaican: 'Jamaicana',
  Japanese: 'Japonesa',
  Kenyan: 'Queniana',
  Malaysian: 'Malaia',
  Mexican: 'Mexicana',
  Moroccan: 'Marroquina',
  Norwegian: 'Norueguesa',
  Polish: 'Polonesa',
  Portuguese: 'Portuguesa',
  Russian: 'Russa',
  'Saudi Arabian': 'Árabe Saudita',
  Slovakian: 'Eslovaca',
  Spanish: 'Espanhola',
  Syrian: 'Síria',
  Thai: 'Tailandesa',
  Tunisian: 'Tunisiana',
  Turkish: 'Turca',
  Ukrainian: 'Ucraniana',
  Uruguayan: 'Uruguaia',
  Vietnamese: 'Vietnamita',
  Unknown: 'Internacional',
}

function criarErro(mensagem, tipo) {
  const erro = new Error(mensagem)
  erro.tipo = tipo // 'sem-internet' | 'erro'
  return erro
}

// Executa o fetch com timeout e distinção entre falha de rede e erro HTTP
async function buscarJson(url, timeoutMs = TEMPO_LIMITE_MS, opcoesFetch = {}) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw criarErro('Você está sem conexão com a internet.', 'sem-internet')
  }

  const controlador = new AbortController()
  const temporizador = setTimeout(() => controlador.abort(), timeoutMs)

  let resposta
  try {
    resposta = await fetch(url, { ...opcoesFetch, signal: controlador.signal })
  } catch (erro) {
    clearTimeout(temporizador)
    if (erro.name === 'AbortError') {
      throw criarErro('A API demorou para responder (tempo limite esgotado).', 'erro')
    }
    throw criarErro('Não foi possível conectar. Confira sua internet.', 'sem-internet')
  }

  clearTimeout(temporizador)

  if (!resposta.ok) {
    throw criarErro(`A API TheMealDB respondeu com erro (${resposta.status}).`, 'erro')
  }

  try {
    return await resposta.json()
  } catch (erro) {
    throw criarErro('A resposta da API veio em formato inválido.', 'erro')
  }
}

// Traduz um texto (curto ou longo) de inglês para português com fallback seguro
async function traduzirTextoParaPt(texto) {
  const limpo = String(texto ?? '').trim()
  if (!limpo) return ''

  const url = `${URL_TRADUCAO}?client=gtx&sl=en&tl=pt&dt=t`
  try {
    const corpo = await buscarJson(url, TEMPO_LIMITE_TRADUCAO_MS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ q: limpo }).toString(),
    })
    if (Array.isArray(corpo?.[0])) {
      return corpo[0].map(parte => parte?.[0] || '').join('').trim() || limpo
    }
    return limpo
  } catch (erro) {
    return limpo
  }
}

// Traduz uma lista de frases curtas em uma única chamada (separando por quebra de linha)
async function traduzirListaCurtaParaPt(itens) {
  if (!itens.length) return []
  const LIMITE_POR_LOTE = 25
  const resultado = []

  for (let i = 0; i < itens.length; i += LIMITE_POR_LOTE) {
    const lote = itens.slice(i, i + LIMITE_POR_LOTE).map(t => String(t ?? '').replace(/\n/g, ' ').trim())
    const juntado = lote.join('\n')
    const traduzido = await traduzirTextoParaPt(juntado)
    const linhas = traduzido.split('\n')

    if (linhas.length === lote.length) {
      resultado.push(...linhas.map((linha, idx) => linha.trim() || lote[idx]))
    } else {
      resultado.push(...lote)
    }
  }

  return resultado
}

// Converte um item resumido da TheMealDB para o formato do app
function traduzirResumoReceita(itemApi, nomeTraduzido) {
  return {
    id: String(itemApi.idMeal),
    nome: nomeTraduzido || itemApi.strMeal,
    imagem: itemApi.strMealThumb || '',
  }
}

// Converte um item completo da TheMealDB (ingredientes 1..20 + modo de preparo)
async function traduzirDetalheReceita(itemApi) {
  const ingredientesApi = []
  for (let i = 1; i <= 20; i++) {
    const nome = itemApi[`strIngredient${i}`]
    const medida = itemApi[`strMeasure${i}`]
    if (nome && nome.trim() !== '') {
      ingredientesApi.push({
        nome: nome.trim(),
        medida: medida ? medida.trim() : '',
      })
    }
  }

  const textosCurtos = [
    itemApi.strMeal,
    ...ingredientesApi.map(item => item.nome),
    ...ingredientesApi.map(item => item.medida || '-'),
  ]

  const preparoLimpo = limparTextoPreparo(itemApi.strInstructions)

  const [curtosTraduzidos, preparoTraduzido] = await Promise.all([
    traduzirListaCurtaParaPt(textosCurtos),
    traduzirTextoParaPt(preparoLimpo),
  ])

  const qtd = ingredientesApi.length
  const nomeReceita = curtosTraduzidos[0] || itemApi.strMeal
  const ingredientes = ingredientesApi.map((item, idx) => {
    const medidaOriginal = item.medida
    const medidaTraduzida = curtosTraduzidos[1 + qtd + idx]
    return {
      nome: curtosTraduzidos[1 + idx] || item.nome,
      medida: medidaOriginal ? (medidaTraduzida && medidaTraduzida !== '-' ? medidaTraduzida : medidaOriginal) : '',
    }
  })

  return {
    id: String(itemApi.idMeal),
    nome: nomeReceita,
    categoria: CATEGORIAS_PT[itemApi.strCategory] || itemApi.strCategory || 'Geral',
    origem: ORIGENS_PT[itemApi.strArea] || itemApi.strArea || 'Internacional',
    imagem: itemApi.strMealThumb || '',
    preparo: preparoTraduzido || preparoLimpo || 'Modo de preparo não informado pela API.',
    ingredientes,
    video: itemApi.strYoutube || '',
  }
}

// Busca receitas por ingrediente (suportando variações singular/plural na TheMealDB).
// Devolve: { receitas, doCache, horario, termoApi }
async function buscarReceitasPorIngrediente(ingredienteDigitado) {
  const termosApi = obterTermosIngredienteApi(ingredienteDigitado)
  const chaveCache = normalizarTexto(ingredienteDigitado)
  const termoPrincipal = termosApi[0] || chaveCache

  try {
    const respostas = await Promise.all(
      termosApi.map(termo =>
        buscarJson(`${URL_BASE_API}/filter.php?i=${encodeURIComponent(termo)}`)
      )
    )

    // Une resultados sem duplicar IDs
    const mapaReceitas = new Map()
    for (const corpo of respostas) {
      if (Array.isArray(corpo?.meals)) {
        for (const item of corpo.meals) {
          if (!mapaReceitas.has(item.idMeal)) {
            mapaReceitas.set(item.idMeal, item)
          }
        }
      }
    }

    const listaBruta = Array.from(mapaReceitas.values())

    // Prioriza receitas que já trazem o ingrediente no título (ex: Bolo de Cenoura antes de Curry)
    listaBruta.sort((a, b) => {
      const nomeA = normalizarTexto(a.strMeal)
      const nomeB = normalizarTexto(b.strMeal)
      const aTem = termosApi.some(t => nomeA.includes(normalizarTexto(t))) ? 0 : 1
      const bTem = termosApi.some(t => nomeB.includes(normalizarTexto(t))) ? 0 : 1
      return aTem - bTem
    })

    const nomesTraduzidos = await traduzirListaCurtaParaPt(listaBruta.map(item => item.strMeal))
    const receitas = listaBruta.map((item, idx) =>
      traduzirResumoReceita(item, nomesTraduzidos[idx])
    )

    const horario = salvarBusca(chaveCache, receitas)

    return {
      receitas,
      doCache: false,
      horario,
      termoApi: termoPrincipal,
    }
  } catch (erro) {
    if (erro.tipo === 'sem-internet') {
      const emCache = lerBusca(chaveCache)
      if (emCache) {
        return {
          receitas: emCache.dados,
          doCache: true,
          horario: emCache.horario,
          termoApi: termoPrincipal,
        }
      }
    }
    throw erro
  }
}

// Busca os detalhes completos de uma receita pelo ID.
// Devolve: { receita (ou null), doCache, horario }
async function buscarDetalheReceita(id) {
  const url = `${URL_BASE_API}/lookup.php?i=${encodeURIComponent(id)}`

  try {
    const corpo = await buscarJson(url)
    const itemApi = Array.isArray(corpo.meals) && corpo.meals.length > 0 ? corpo.meals[0] : null
    const receita = itemApi ? await traduzirDetalheReceita(itemApi) : null

    if (receita) {
      const horario = salvarDetalhe(id, receita)
      return { receita, doCache: false, horario }
    }

    return { receita: null, doCache: false, horario: null }
  } catch (erro) {
    if (erro.tipo === 'sem-internet') {
      const emCache = lerDetalhe(id)
      if (emCache) {
        return {
          receita: emCache.dados,
          doCache: true,
          horario: emCache.horario,
        }
      }
    }
    throw erro
  }
}

export {
  URL_BASE_API,
  LINK_DOCUMENTACAO_API,
  buscarReceitasPorIngrediente,
  buscarDetalheReceita,
}
