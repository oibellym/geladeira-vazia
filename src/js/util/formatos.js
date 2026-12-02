// Funções auxiliares reutilizadas pelas telas e serviços

// Mapeia termos em português para as variações exatas usadas pela API TheMealDB.
// Como a TheMealDB diferencia singular/plural (ex: carrot = 1 prato, carrots = 80 pratos;
// potato = 0, potatoes = 84), retornamos as variações principais para buscar todas.
const DICIONARIO_INGREDIENTES = {
  ovo: ['egg', 'eggs'],
  ovos: ['eggs', 'egg'],
  frango: ['chicken', 'chicken breast'],
  carne: ['beef', 'minced beef'],
  bife: ['beef', 'beef fillet'],
  porco: ['pork'],
  peixe: ['fish', 'cod', 'salmon'],
  atum: ['tuna'],
  salmao: ['salmon'],
  camarao: ['prawns', 'king prawns'],
  tomate: ['tomato', 'tomatoes'],
  tomates: ['tomatoes', 'tomato'],
  batata: ['potatoes', 'potato'],
  batatas: ['potatoes', 'potato'],
  cenoura: ['carrots', 'carrot'],
  cenouras: ['carrots', 'carrot'],
  cebola: ['onion', 'onions'],
  cebolas: ['onions', 'onion'],
  alho: ['garlic'],
  arroz: ['rice'],
  feijao: ['kidney beans', 'black beans', 'cannellini beans'],
  macarrao: ['spaghetti', 'macaroni'],
  massa: ['spaghetti', 'macaroni', 'lasagne sheets'],
  queijo: ['cheddar cheese', 'mozzarella', 'parmesan cheese', 'cheese'],
  leite: ['milk'],
  manteiga: ['butter'],
  farinha: ['flour', 'plain flour'],
  chocolate: ['dark chocolate', 'milk chocolate', 'cocoa'],
  banana: ['banana', 'bananas'],
  maca: ['apples', 'apple'],
  macas: ['apples', 'apple'],
  limao: ['lemon', 'lime'],
  laranja: ['orange'],
  morango: ['strawberries'],
  pao: ['bread'],
  milho: ['sweetcorn', 'corn'],
  espinafre: ['spinach'],
  brocolis: ['broccoli'],
  abobrinha: ['zucchini', 'courgettes'],
  cogumelo: ['mushrooms', 'mushroom'],
  cogumelos: ['mushrooms', 'mushroom'],
  bacon: ['bacon'],
  linguica: ['sausages', 'chorizo'],
}

function normalizarTexto(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

// Devolve um array com os termos em inglês para consultar a API TheMealDB
function obterTermosIngredienteApi(termo) {
  const limpo = normalizarTexto(termo)
  if (!limpo) return []
  return DICIONARIO_INGREDIENTES[limpo] || [limpo]
}

// Remove quadrados/caracteres de controle estranhos que algumas receitas da TheMealDB trazem
function limparTextoPreparo(texto) {
  return String(texto ?? '')
    .replace(/[\u25a0-\u25ff\u2610-\u2612\ufffd]/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

// Evita XSS quando textos externos (usuário ou API) vão para innerHTML
function escapar(texto) {
  return String(texto ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

// Formata horário no padrão exigido pela prova: "14h32"
function formatarHorario(data = new Date()) {
  const horas = String(data.getHours()).padStart(2, '0')
  const minutos = String(data.getMinutes()).padStart(2, '0')
  return `${horas}h${minutos}`
}

export {
  normalizarTexto,
  obterTermosIngredienteApi,
  limparTextoPreparo,
  escapar,
  formatarHorario,
}
