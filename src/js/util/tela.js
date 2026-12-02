// Verifica se a pessoa mudou de rota enquanto aguardava a API responder.
// Evita que uma resposta atrasada desenhe por cima da nova tela.
function saiuDaTela(enderecoInicial) {
  return window.location.hash !== enderecoInicial
}

export { saiuDaTela }
