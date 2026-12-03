// Módulo central de comunicação externa: concentra todas as requisições HTTP via fetch (regra A1)
// Normaliza e traduz os dados recebidos da TheMealDB para o módulo interno em português (regra A2)
// Faz fallback para o chace local em caso de falta de conexão (Regra A4).

import {
  limparTextoPreparo,
  normalizarTexto,
  obterTermosIngredienteApi,
} from '../util/formatos.js'


// Funções de leitura e gravação no cache paara buscas por ingredientes e detalhes de receitas.

import { salvarBusca, lerBusca, salvarDetalhe, lerDetalhe } from './cache.js'

// Endpoints e constantes de configuração da API de receitas, serviço de tradução e limites de tempo.

const URL_BASE_API = 'https://www.themealdb.com/api/json/v1/1'
const URL_TRADUCAO = 'https://translate.googleapis.com/translate_a/single'
const LINK_DOCUMENTACAO_API = 'https://www.themealdb.com/api.php'
const TEMPO_LIMITE_MS = 10000
const TEMPO_LIMITE_TRADUCAO_MS = 4500

// Mapeamento de categorias retornadas em inglês pela API para rótulos em português.

const CATEGORIAS_PT = {
  Beef: 'Carnes',
  Pork: 'Suínos',
  Lamb: 'Cordeiro',
  Chicken: 'Frango',
  Goat: 'Cabrito',
  Seafood: 'Frutos do mar',
  Pasta: 'Massas',
  Miscellaneous: 'Variados',
  Side: 'Acompanhamento',
  Starter: 'Entrada',
  Vegan: 'Vegano',
  Vegetarian: 'Vegetariano',
  Breakfast: 'Café da manhã',
  Dessert: 'Sobremesa',
}

// Mapeamento das regiões/países de origem (strArea) da AIP para gentílicos em português.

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

//Instancia um erro padrão enriquecido com um "tipo" semântico para diferenciar falta de rede de outros erros.

function criarErro(mensagem, tipo) {
  const erro = new Error(mensagem)
  erro.tipo = tipo // 'sem-internet' | 'erro'
  return erro
}

// Realiza uma requisição JSON com controle de timeout via AbortController e tratamento padronizado de falhas. 

async function buscarJson(url, timeoutMs = TEMPO_LIMITE_MS, opcoesFetch = {}) {
  // Falha antecipada caso o navegador já reporte ausência de rede.
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw criarErro('Você está sem conexão com a internet.', 'sem-internet')
  }

// Configura cancelamento automático da requisição se exceder o tempo limite.

  const controlador = new AbortController()
  const temporizador = setTimeout(() => controlador.abort(), timeoutMs)

  let resposta
  try {
    //executa o fetch passando o sinal de abortamento e eventuais opões extras
    resposta = await fetch(url, { ...opcoesFetch, signal: controlador.signal })
  } catch (erro) {
    clearTimeout(temporizador)
    // Diferencia estouro de tempo de falhas de rede ou conexão
    if (erro.name === 'AbortError') {
      throw criarErro('A API demorou para responder (tempo limite esgotado).', 'erro')
    }
    throw criarErro('Não foi possível conectar. Confira sua internet.', 'sem-internet')
  }

  // Cancela o timer assim que a requisição responder dentro do prazo.
  clearTimeout(temporizador)

  // Verifica status HTTP fora da faixa de sucesso (200-299).
  if (!resposta.ok) {
    throw criarErro(`A API TheMealDB respondeu com erro (${resposta.status}).`, 'erro')
  }

  try {
    // Tenta interpretar o corpo da resposta como JSON.
    return await resposta.json()
  } catch (erro) {
    throw criarErro('A resposta da API veio em formato inválido.', 'erro')
  }
}

// Traduz um texto de inglês para português usando o endpoint público do Google Translate
// Em caso de falha ou timout, retorna o texto original sem interpretar.
async function traduzirTextoParaPt(texto) {
  const limpo = String(texto ?? '').trim()
  if (!limpo) return ''

  const url = `${URL_TRADUCAO}?client=gtx&sl=en&tl=pt&dt=t`
  try {
    // Envia o texto via POST form-urlencoded para evitar limites curtos de URL em textos maiores.
    const corpo = await buscarJson(url, TEMPO_LIMITE_TRADUCAO_MS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ q: limpo }).toString(),
    })

    // A resposta vem como matriz aninhada e concatena cada segmento traduzido.
    if (Array.isArray(corpo?.[0])) {
      return corpo[0].map(parte => parte?.[0] || '').join('').trim() || limpo
    }
    return limpo
  } catch (erro) {
    // Fallback silencioso para manter a usabilidade mesmo se a tradução falhar.
    return limpo
  }
}

// Traduz vários textos curtos agrupados em lotes separados por '/n' para reduzir o número de requisições.

async function traduzirListaCurtaParaPt(itens) {
  if (!itens.length) return []
  const LIMITE_POR_LOTE = 25
  const resultado = []

  for (let i = 0; i < itens.length; i += LIMITE_POR_LOTE) {
    // Remove quebra de linhas internas de cada item para não quebrar o separador do lote.
    const lote = itens.slice(i, i + LIMITE_POR_LOTE).map(t => String(t ?? '').replace(/\n/g, ' ').trim())
    const juntado = lote.join('\n')
    const traduzido = await traduzirTextoParaPt(juntado)
    const linhas = traduzido.split('\n')

    // Só aproveita a divisão linha a linha se a quantidade de linhas corresponder ao lote enviado.

    if (linhas.length === lote.length) {
      resultado.push(...linhas.map((linha, idx) => linha.trim() || lote[idx]))
    } else {
      resultado.push(...lote)
    }
  }

  return resultado
}

// Formata um objeto de receita resumida (usado na listagem de busca) para o padrão da aplicação.
function traduzirResumoReceita(itemApi, nomeTraduzido) {
  return {
    id: String(itemApi.idMeal),
    nome: nomeTraduzido || itemApi.strMeal,
    imagem: itemApi.strMealThumb || '',
  }
}

// Converte o objeto completo de uma receita da TheMealDB para o formato estruturado e traduzido.
async function traduzirDetalheReceita(itemApi) {
  // A TheMealDB expõe até 20 campos numerados 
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
// Monta um único array com título, nomes dos ingredientes e respectivas medidas para tradução em lote.
  const textosCurtos = [
    itemApi.strMeal,
    ...ingredientesApi.map(item => item.nome),
    ...ingredientesApi.map(item => item.medida || '-'),
  ]

  // Limpa o texto bruto do modo de preparo antes de traduzir.
  const preparoLimpo = limparTextoPreparo(itemApi.strInstructions)

  // Executa a tradução dos textos curtos e do modo de preparo em paralelo.

  const [curtosTraduzidos, preparoTraduzido] = await Promise.all([
    traduzirListaCurtaParaPt(textosCurtos),
    traduzirTextoParaPt(preparoLimpo),
  ])

  // Reconstrói  os ingredientes combinando nome e medida traduzidos com fallback para os valores originais.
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

  // Retorna o objeto final padronizado consumido pela tela de detalhe e favoritos.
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

// Busca receitas por ingrediente consultando variações do termo na API
// Retorna receitas, doCache, horário e termoAPI.

async function buscarReceitasPorIngrediente(ingredienteDigitado) {
  //Gera possíveis variações do ingrediente
  const termosApi = obterTermosIngredienteApi(ingredienteDigitado)
  const chaveCache = normalizarTexto(ingredienteDigitado)
  const termoPrincipal = termosApi[0] || chaveCache

  try {
    // Consulta a API para todos os termos candidatos em paralelo.
    const respostas = await Promise.all(
      termosApi.map(termo =>
        buscarJson(`${URL_BASE_API}/filter.php?i=${encodeURIComponent(termo)}`)
      )
    )

    // Consolidada os resultados em um map usando IdMeal como chave para evitar receitas duplicadas.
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

    // Ordena dando prioridade a receitas cujjo nome já contem algum dos termos buscados.
    listaBruta.sort((a, b) => {
      const nomeA = normalizarTexto(a.strMeal)
      const nomeB = normalizarTexto(b.strMeal)
      const aTem = termosApi.some(t => nomeA.includes(normalizarTexto(t))) ? 0 : 1
      const bTem = termosApi.some(t => nomeB.includes(normalizarTexto(t))) ? 0 : 1
      return aTem - bTem
    })

    // Traduz os títulos das receitas encontradas e monta a lista final.
    const nomesTraduzidos = await traduzirListaCurtaParaPt(listaBruta.map(item => item.strMeal))
    const receitas = listaBruta.map((item, idx) =>
      traduzirResumoReceita(item, nomesTraduzidos[idx])
    )

    // Persiste o resultado atualizado no cache e devolve o horário do salvamento.
    const horario = salvarBusca(chaveCache, receitas)

    return {
      receitas,
      doCache: false,
      horario,
      termoApi: termoPrincipal,
    }
  } catch (erro) {

    // Se estiver sem internet e houver busca salva anteriormente para o termo, entrega os dados do cache.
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
    // Extrai o primeiro (e único esperado) registro retornado para o ID resultado.
    const itemApi = Array.isArray(corpo.meals) && corpo.meals.length > 0 ? corpo.meals[0] : null
    const receita = itemApi ? await traduzirDetalheReceita(itemApi) : null

    if (receita) {
      // Salva o detalhe completo no cache para consulta offline posterior.
      const horario = salvarDetalhe(id, receita)
      return { receita, doCache: false, horario }
    }

    return { receita: null, doCache: false, horario: null }
  } catch (erro) {
    // Em falha por falta de conexão, tenta recuperar o detalhe previamente salvo no cache.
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

// Exporta apenas as constantes e funções públicas consumidas pelo restante da aplicação.
export {
  URL_BASE_API,
  LINK_DOCUMENTACAO_API,
  buscarReceitasPorIngrediente,
  buscarDetalheReceita,
}
