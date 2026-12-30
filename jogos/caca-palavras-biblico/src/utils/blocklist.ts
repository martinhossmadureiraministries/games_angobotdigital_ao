// Palavras que nunca podem aparecer por acaso entre as letras soltas do tabuleiro:
// palavrões e outras impróprias para um jogo bíblico e para crianças.
// Estão em base64 só para não ficarem à vista de quem abre o código. Para juntar uma,
// escreve btoa('PALAVRA') na consola do navegador (maiúsculas, sem acentos, 3 letras ou mais).
const encoded = [
  'TUVSREE=', 'UFVUQQ==', 'Q0FSQUxITw==', 'Rk9EQQ==', 'Rk9ERQ==', 'Q09OQQ==', 'UElMQQ==',
  'UElDSEE=', 'UElTU0E=', 'UEVJRE8=', 'TUlKTw==', 'Q0FHQQ==', 'UkFCTw==', 'VEVUQQ==', 'RlVGQQ==',
  'QklDSEE=', 'Qk9TVEE=', 'UE9SUkE=', 'QlVDRVRB', 'WE9UQQ==', 'WEFOQQ==', 'UElDQQ==', 'Q0FDRVRF',
  'VklBRE8=', 'Q09STk8=', 'VEVTQU8=', 'VEFSQURP', 'UEVOSVM=', 'VkFHSU5B', 'QU5VUw==', 'WElYSQ==',
  'UFVN', 'U0VYTw==', 'UE9STk8=', 'UE9STg==', 'U0VY', 'RlVDSw==', 'U0hJVA==', 'RElDSw==',
  'Q1VOVA==', 'TkFaSQ==', 'VFVKSQ==', 'TUFUQUtP', 'TUFUQUNP', 'U0FUQQ==', 'RElBQk8=',
  'REVNT05JTw==',
]

export const BLOCKED = encoded.map((word) => atob(word))
