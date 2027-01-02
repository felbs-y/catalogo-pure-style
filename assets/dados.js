/* Catálogo Pure Style — DADOS dos produtos (PRECO, PROMOS,
   SWATCH e o array ITEMS). Separado do aplicativo em 29/12
   (celular fraco levava ~10s pra abrir): este arquivo NÃO
   baixa na abertura da página inicial — só quando a pessoa
   entra em Moda Masculina/Feminina, busca, abre favoritos/
   sacola, rola até os recentes ou abre um link de item.
   Editar produto/preço/tamanho/estoque é AQUI.
   A CADA edição deste arquivo, trocar o ?v= do dados.js
   dentro do assets/app.js (função ensureData), senão o
   celular do cliente pode ficar com a versão velha. */

/* Finalização por copiar e colar: o botão direto pro WhatsApp
   não abre pro visitante na moldura da página compartilhada,
   então a pessoa copia a mensagem do pedido e cola no WhatsApp
   de quem mandou o link (número da loja escrito no carrinho). */
var PRECO = 250;

/* Códigos promocionais cadastrados pelo Felipe.
   BDC = Batalha da Cultura (evento patrocinado pela loja):
   10% sem mínimo, sem validade, qualquer categoria. Aceito
   em maiúsculas ou minúsculas.
   REGRA (Felipe, 23/12/2026): cupom NÃO se aplica sobre item
   que já está em promoção (oldPrice/oferta) — o desconto
   incide só sobre o subtotal dos itens sem promoção, e o
   item promocional entra no total pelo preço de oferta, sem
   desconto extra. Sacola só com item em promoção: avisa de
   forma amigável e não desconta nada.
   Formato de cada código:
     { code: "PURE10", percent: 10 }                 -> 10% off
     { code: "MENOS20", amount: 20 }                 -> R$ 20 off
     { code: "KIT15", percent: 15, min: 300 }        -> mínimo de
        R$ 300 nos itens elegíveis
     { code: "TENIS10", percent: 10, category: "Tênis" }
        -> desconto só sobre os itens daquela categoria
     { code: "NATAL", percent: 10, validUntil: "2026-12-25" }
        -> vale até o fim daquele dia
   Um cupom por pedido, só sobre os itens sem promoção.
   O código e o desconto vão escritos na mensagem copiada pro
   Felipe conferir no WhatsApp. Sem servidor, código pode ser
   compartilhado e não tem uso único. */
var PROMOS = [
  { code: "BDC", percent: 10 }
];

var SWATCH = {
  "preto": "#17181c", "branco": "#f2f2f0", "prata": "#b9bec7",
  "vermelho": "#d92b2b", "marinho": "#1d2f6e", "marinho petrol": "#1e3a5f",
  "roxo": "#7b2bd9", "rosa": "#f24d9d", "dourado": "#c9a227",
  "cinza": "#6d7681", "verde menta": "#8fe3c8", "verde-água": "#19b8c4",
  "verde neon": "#b6f09c", "bege": "#d8c7a8", "bordô cereja": "#6e1423",
  "caramelo": "#b07a3f", "marrom": "#5b3a29", "bordô": "#6e1423",
  "laranja": "#ff6a00", "azul": "#2563eb", "amarelo": "#f5c542",
  "verde": "#1f9d55", "lilás": "#c9b8e8",
  "azul claro": "#a8c4dc", "azul escuro": "#1e3a5f", "off-white": "#f3ead8",
  "vinho": "#6e1423"
};

/* code = código estável do item na categoria (ex.: TEN-02), mostrado
   junto do título pra identificar o item sem precisar do nome:
   o Felipe pode pedir "adiciona essas fotos no TEN-02". Nunca
   renumerar nem reaproveitar código de item removido; item novo de
   tênis entra com o próximo número livre (TEN-12, TEN-13...).
   NOVIDADE PRIMEIRO (regra do Felipe, 23/12): a grade ordena
   sozinha pelo código decrescente dentro de cada categoria
   (TEN-27, TEN-26, TEN-25...; BON-10, BON-09...), então item
   novo com o próximo código já aparece no topo da categoria
   (e no topo do bloco dela em Todos) sem precisar mover nada
   neste array. Só oferta ativa fica acima das novidades.
   brand = marca do item: os chips do filtro de marca são gerados
   daqui, então marca nova (Nike, Adidas, Vans...) entra sozinha
   no filtro ao adicionar o primeiro item dela.
   category = categoria do item (Tênis, Bonés e as próximas que
   o Felipe mandar): o filtro é Categoria primeiro, depois o
   botão Marca expande as marcas daquela categoria, e o tamanho
   segue o jeito de cada categoria.
   stock = unidades por tamanho (pronta entrega): sem declarar,
   vale 1 unidade por tamanho/item; exceção declara só o tamanho
   diferente, ex.: stock: { 39: 2 } = tamanho 39 com 2 unidades
   (2, 3... conforme o Felipe avisar).
   soldOut = tamanhos vendidos/esgotados daquele item. Quando o
   Felipe avisar que vendeu uma peça, registrar aqui o tamanho
   vendido com a data da venda, ex.:
   soldOut: [{ size: 39, since: "2026-12-23" }]
   (também aceita soldOut: [39], ["M"] em camiseta ou
   ["Regulagem"] em boné). O tamanho em soldOut continua no
   catálogo com X por cima do botão, acinzentado e não clicável,
   por 7 dias da venda: se o cliente se arrepender ou trocar, é
   só tirar a entrada de soldOut que a opção volta; passados os
   7 dias, excluir o tamanho de sizes (e de soldOut) — ou o item
   inteiro, se era o único tamanho. Sem soldOut = tudo
   disponível. Esgotados atuais: SUR-01 tamanho P
   (separada em 28/12/2026; excluir o item
   após 04/01/2027 se não houver estorno/troca) e ACE-11
   tamanho Único (carteira Calvin Klein preta separada
   em 28/12/2026; excluir o item após
   04/01/2027 se não houver estorno/troca). Separados em 30/12/2026: TEN-08 tamanho 39 (único
   restante; excluir o item após 06/01/2027 se não houver
   estorno/troca), TEN-09 tamanho 40 (único; excluir o
   item após 06/01/2027) e PER-21 tamanho 230ml (único;
   excluir o item após 06/01/2027). PER-07 212 VIP Black
   saiu mais 1 em 30/12/2026: estoque 3→2, sem X
   (o anterior separado continua separado, este é outro).
   Saída em 30/12/2026: PER-23 Amber Romance
   shimmer 230ml (único; esgotado X, excluir o item após
   06/01/2027 se não houver estorno/troca), PER-24 Ayra
   estoque 3→2, PER-01 212 Sexy Men estoque 2→1 e PER-02
   Black XS estoque 3→2 (estes três sem X). Saindo em 30/12/2026: TEN-03 Mizuno tamanho 42 (único;
   esgotado X, excluir o item após 06/01/2027 se não
   houver estorno/troca) e TEN-13 New Balance tamanho 42
   (esgotado X, excluir o tamanho após 06/01/2027 se não
   houver estorno/troca). Vendidas em 31/12/2026: STR-01 tamanho M (único; esgotado
   X, excluir o item após 07/01/2027 se não houver
   estorno/troca) e STR-05 tamanho M (único; esgotado X,
   excluir o item após 07/01/2027 se não houver
   estorno/troca). Também em 31/12/2026: TEN-12 tamanho 42
   (esgotado X, excluir o tamanho após 07/01/2027 se não
   houver estorno/troca), SUR-13 tamanho XG1 (único;
   esgotado X, excluir o item após 07/01/2027 se não houver
   estorno/troca) e SUR-14 tamanho XG1 (único; esgotado X,
   excluir o item após 07/01/2027 se não houver
   estorno/troca). Também em 31/12/2026: POL-03 tamanho GG
   (esgotado X, excluir o tamanho após 07/01/2027 se não
   houver estorno/troca; sobra o M). Também em 31/12/2026:
   ACE-09 tamanho Único (carteira Lacoste preta/branca;
   único; esgotado X, excluir o item após 07/01/2027 se
   não houver estorno/troca). Saíram em 01/01/2027:
   MEI-15, MEI-10 e MEI-03 (tamanho único de cada; esgotado
   X, excluir os itens após 08/01/2027 se não houver
   estorno/troca).
   oldPrice = preço anterior REAL de uma promoção (opcional):
   só entra quando o Felipe mandar a oferta, ex.: price: 199,
   oldPrice: 250. Item em oferta sobe pro topo da categoria e
   de Todos, ganha selo "OFERTA −X%" e "de R$ X por R$ Y" no
   card, no detalhe, na sacola e na mensagem, com a economia.
   Só mostra desconto se oldPrice > price; item todo esgotado
   não ganha selo. Nenhum item atual está em oferta.
   id = identificador do item, também usado no endereço
   "#<categoria>/<id>" (ex.: "#tenis/<id>", "#bones/<id>")
   que abre direto nele */
var ITEMS = [
  { id: "prophecy-14-marinho-petrol", code: "TEN-01", brand: "Mizuno", model: "Wave Prophecy 14", color: "marinho petrol", sizes: [40, 41], img: "assets/tenis/ten-01-1.webp", studio: true },
  { id: "inspire-18-preto-branco-prata", code: "TEN-02", brand: "Mizuno", model: "Wave Inspire 18", color: "preto/branco/prata", sizes: [40], img: "assets/tenis/ten-02-1.webp", studio: true },
  { id: "prophecy-x-branco-vermelho-marinho", code: "TEN-03", brand: "Mizuno", model: "Wave Prophecy X", color: "branco/vermelho/marinho", sizes: [42], soldOut: [{ size: 42, since: "2026-12-30" }], img: "assets/tenis/ten-03-1.webp", studio: true },
  { id: "prophecy-14-roxo-rosa", code: "TEN-04", brand: "Mizuno", model: "Wave Prophecy 14", color: "roxo/rosa", sizes: [41], img: "assets/tenis/ten-04-1.webp", studio: true },
  { id: "prophecy-14-cinza-verde-menta", code: "TEN-06", brand: "Mizuno", model: "Wave Prophecy 14", color: "cinza/verde menta", sizes: [42], soldOut: [{ size: 42, since: "2026-12-29" }], img: "assets/tenis/ten-06-1.webp", studio: true },
  { id: "prophecy-14-marinho-vermelho-prata", code: "TEN-07", brand: "Mizuno", model: "Wave Prophecy 14", color: "marinho/vermelho/prata", sizes: [41], img: "assets/tenis/ten-07-1.webp", studio: true },
  { id: "prophecy-14-preto", code: "TEN-08", brand: "Mizuno", model: "Wave Prophecy 14", color: "preto", sizes: [39], soldOut: [{ size: 39, since: "2026-12-30" }], img: "assets/tenis/ten-08-1.webp", studio: true },
  { id: "prophecy-14-preto-vermelho-verde-agua", code: "TEN-09", brand: "Mizuno", model: "Wave Prophecy 14", color: "preto/vermelho/verde-água", sizes: [40], soldOut: [{ size: 40, since: "2026-12-30" }], img: "assets/tenis/ten-09-1.webp", studio: true },
  { id: "prophecy-14-branco-prata", code: "TEN-10", brand: "Mizuno", model: "Wave Prophecy 14", color: "branco/prata", sizes: [38, 39], img: "assets/tenis/ten-10-1.webp", studio: true },
  { id: "prophecy-x-preto-verde-neon", code: "TEN-11", brand: "Mizuno", model: "Wave Prophecy X", color: "preto/verde neon", sizes: [43], img: "assets/tenis/ten-11-1.webp", studio: true },

  /* Lote 2 de tênis (22/12): Nike, New Balance e Vans a R$ 230,
     foto studio no mesmo padrão dos Mizuno. */
  { id: "air-force-all-black", code: "TEN-12", category: "Tênis", femType: "Tênis", brand: "Nike", model: "Air Force All Black", color: "preto", sizes: [39, 40, 41, 42], soldOut: [{ size: 42, since: "2026-12-31" }], price: 230, studio: true,
    imgs: [{ src: "assets/tenis/ten-12-1.webp", label: "" }] },
  { id: "new-balance-9060-branco-cinza", code: "TEN-13", category: "Tênis", femType: "Tênis", brand: "New Balance", model: "9060", color: "branco/cinza", sizes: [34, 35, 36, 37, 39, 42], stock: { 39: 2 }, soldOut: [{ size: 42, since: "2026-12-30" }], price: 230, studio: true,
    imgs: [{ src: "assets/tenis/ten-13-1.webp", label: "" }] },
  { id: "new-balance-9060-bordo-cereja", code: "TEN-14", category: "Tênis", femType: "Tênis", brand: "New Balance", model: "9060", color: "bordô cereja", sizes: [37], price: 230, studio: true,
    imgs: [{ src: "assets/tenis/ten-14-1.webp", label: "" }] },
  { id: "vans-knu-tradicional", code: "TEN-15", category: "Tênis", femType: "Tênis", brand: "Vans", model: "KNU Tradicional", color: "preto/branco", sizes: [34, 35, 41], soldOut: [{ size: 34, since: "2026-12-30" }], price: 230, studio: true,
    imgs: [{ src: "assets/tenis/ten-15-1.webp", label: "" }] },

  /* Lote 3 de tênis (22/12): Air Force e SB Dunk são Nike no
     filtro de marca; Adidas entra como marca nova. Todos
     R$ 230, 1 unidade por tamanho. O Dunk é um item só com
     4 fotos na galeria (lateral é a capa; topo, costas e sola
     aparecem inteiras, sem corte). */
  { id: "air-force-caramelo", code: "TEN-16", category: "Tênis", femType: "Tênis", brand: "Nike", model: "Air Force", color: "bege/caramelo", sizes: [38, 39], price: 230, studio: true,
    imgs: [{ src: "assets/tenis/ten-16-1.webp", label: "" }] },
  { id: "air-force-white-detalhe-preto", code: "TEN-17", category: "Tênis", femType: "Tênis", brand: "Nike", model: "Air Force White", color: "branco/preto", sizes: [38], price: 230, studio: true,
    imgs: [{ src: "assets/tenis/ten-17-1.webp", label: "" }] },
  { id: "air-force-preto-couro", code: "TEN-18", category: "Tênis", femType: "Tênis", brand: "Nike", model: "Air Force Couro", color: "preto/branco", sizes: [38], price: 230, studio: true,
    imgs: [{ src: "assets/tenis/ten-18-1.webp", label: "" }] },
  { id: "adidas-campus-branco-preto", code: "TEN-19", category: "Tênis", femType: "Tênis", brand: "Adidas", model: "Campus", color: "branco/preto", sizes: [41], price: 230, studio: true,
    imgs: [{ src: "assets/tenis/ten-19-1.webp", label: "" }] },
  { id: "nike-sb-dunk-low-branco-preto", code: "TEN-20", category: "Tênis", femType: "Tênis", brand: "Nike", model: "SB Dunk Low", color: "branco/preto/caramelo", sizes: [39], price: 230, studio: true,
    imgs: [
      { src: "assets/tenis/ten-20-1.webp", label: "Lateral" },
      { src: "assets/tenis/ten-20-2.webp", label: "Topo", contain: true },
      { src: "assets/tenis/ten-20-3.webp", label: "Costas", contain: true },
      { src: "assets/tenis/ten-20-4.webp", label: "Sola", contain: true }
    ] },

  /* Lote 4 de tênis (23/12): Nike Just a R$ 250, 1 unidade
     por tamanho. O rosa é um item só com 4 fotos na galeria
     (lateral é a capa; topo, costas e sola inteiras). */
  { id: "nike-just-preto", code: "TEN-21", category: "Tênis", femType: "Tênis", brand: "Nike", model: "Just", color: "preto", sizes: [36, 37, 39, 40, 42], price: 250, studio: true,
    imgs: [{ src: "assets/tenis/ten-21-1.webp", label: "" }] },
  { id: "nike-just-branco", code: "TEN-22", category: "Tênis", femType: "Tênis", brand: "Nike", model: "Just", color: "branco", sizes: [37, 38, 39], price: 250, studio: true,
    imgs: [{ src: "assets/tenis/ten-22-1.webp", label: "" }] },
  { id: "nike-just-marrom", code: "TEN-23", category: "Tênis", femType: "Tênis", brand: "Nike", model: "Just", color: "marrom", sizes: [37], price: 250, studio: true,
    imgs: [{ src: "assets/tenis/ten-23-1.webp", label: "" }] },
  { id: "nike-just-rosa", code: "TEN-24", category: "Tênis", femType: "Tênis", brand: "Nike", model: "Just", color: "rosa", sizes: [36], price: 250, studio: true,
    imgs: [
      { src: "assets/tenis/ten-24-1.webp", label: "Lateral" },
      { src: "assets/tenis/ten-24-2.webp", label: "Topo", contain: true },
      { src: "assets/tenis/ten-24-3.webp", label: "Costas", contain: true },
      { src: "assets/tenis/ten-24-4.webp", label: "Sola", contain: true }
    ] },

  /* Lote 5 de tênis (23/12): Nike Vomero rosa a R$ 250,
     tamanho 37, 1 unidade. Galeria de 4 fotos (lateral é a
     capa; topo, costas e sola inteiras). */
  { id: "nike-vomero-rosa", code: "TEN-25", category: "Tênis", femType: "Tênis", brand: "Nike", model: "Vomero", color: "rosa", sizes: [37], price: 250, studio: true,
    imgs: [
      { src: "assets/tenis/ten-25-1.webp", label: "Lateral" },
      { src: "assets/tenis/ten-25-2.webp", label: "Topo", contain: true },
      { src: "assets/tenis/ten-25-3.webp", label: "Costas", contain: true },
      { src: "assets/tenis/ten-25-4.webp", label: "Sola", contain: true }
    ] },

  /* Lote 6 de tênis (23/12): Nike Air Jordan Retrô 1 a
     R$ 250, 1 unidade por tamanho. Galeria de 3 fotos em
     cada um (lateral é a capa; topo e sola/detalhe inteiras). */
  { id: "nike-air-jordan-retro-1-rosa-claro", code: "TEN-26", category: "Tênis", femType: "Tênis", brand: "Nike", model: "Air Jordan Retrô 1", color: "rosa claro", sizes: [37, 38], price: 250, studio: true,
    imgs: [
      { src: "assets/tenis/ten-26-1.webp", label: "Lateral" },
      { src: "assets/tenis/ten-26-2.webp", label: "Topo", contain: true },
      { src: "assets/tenis/ten-26-3.webp", label: "Sola", contain: true }
    ] },
  { id: "nike-air-jordan-retro-1-azul-claro", code: "TEN-27", category: "Tênis", femType: "Tênis", brand: "Nike", model: "Air Jordan Retrô 1", color: "azul claro", sizes: [36, 37, 38, 39], price: 250, studio: true,
    imgs: [
      { src: "assets/tenis/ten-27-1.webp", label: "Lateral" },
      { src: "assets/tenis/ten-27-2.webp", label: "Topo", contain: true },
      { src: "assets/tenis/ten-27-3.webp", label: "Detalhe", contain: true }
    ] },

  /* Tênis avulso (23/12): Nike Air Force 1 branco
     tradicional a R$ 230, tamanho 34, 1 unidade. Galeria
     de 3 fotos (lateral studio é a capa; topo e sola
     inteiras). */
  { id: "nike-air-force-1-branco-tradicional", code: "TEN-28", category: "Tênis", femType: "Tênis", brand: "Nike", model: "Air Force 1 Tradicional", color: "branco", sizes: [34], price: 230, studio: true,
    imgs: [
      { src: "assets/tenis/ten-28-1.webp", label: "Lateral" },
      { src: "assets/tenis/ten-28-2.webp", label: "Topo", contain: true },
      { src: "assets/tenis/ten-28-3.webp", label: "Sola", contain: true }
    ] },

  /* Tênis infantil avulso (23/12): Nike Vomero infantil
     branco/laranja a R$ 250, tamanho 33, 1 unidade.
     Galeria de 3 fotos (lateral studio é a capa; topo e
     sola inteiras). */
  { id: "nike-vomero-infantil-branco-laranja", code: "TEN-29", category: "Tênis", infType: "Tênis", brand: "Nike", model: "Vomero infantil", color: "branco/laranja", sizes: [33], price: 250, studio: true,
    keywords: "infantil crianca kids vomero premium air laranja",
    imgs: [
      { src: "assets/tenis/ten-29-1.webp", label: "Lateral" },
      { src: "assets/tenis/ten-29-2.webp", label: "Topo", contain: true },
      { src: "assets/tenis/ten-29-3.webp", label: "Sola", contain: true }
    ] },

  /* Tênis avulso (23/12): Vans KNU Potato preto/branco a
     R$ 230, tamanhos 37/39/40/43, 1 unidade por tamanho.
     Galeria de 3 fotos (lateral studio é a capa; topo e
     costas inteiras). Caminhos renomeados em 01/01/2027
     (ten-30-lateral/topo/costas, mesmas fotos): no site da
     loja publicado as 3 fotos grandes do detalhe estavam
     quebradas com a miniatura carregando; caminho novo
     força manifesto/cache novos na republicação. */
  { id: "vans-knu-potato-preto-branco", code: "TEN-30", category: "Tênis", femType: "Tênis", brand: "Vans", model: "KNU Potato", color: "preto/branco", sizes: [39, 43], soldOut: [{ size: 43, since: "2026-12-31" }], price: 230, studio: true,
    keywords: "vans knu potato preto branco skate",
    imgs: [
      { src: "assets/tenis/ten-30-lateral.webp", label: "Lateral" },
      { src: "assets/tenis/ten-30-topo.webp", label: "Topo", contain: true },
      { src: "assets/tenis/ten-30-costas.webp", label: "Costas", contain: true }
    ] },

  /* Bonés: qualquer modelo R$ 60, preço só no item (nunca no
     título/topo). Fechamento no lugar do tamanho: os dois
     Lacoste são dry fit de velcro; os demais, de regulagem. Frente e costas são
     duas fotos do MESMO item: a frente é a capa da grade e as
     costas aparecem deslizando/tocando dentro do produto.
     model = complemento do nome ("" quando é só "Boné"). */
  { id: "lacoste-preto", code: "BON-01", category: "Bonés", brand: "Lacoste", model: "", color: "preto", sizes: ["Dry fit · velcro"], price: 60, square: true,
    imgs: [{ src: "assets/01-lacoste-preto-frente.webp", label: "Frente" }, { src: "assets/02-lacoste-preto-costas.webp", label: "Costas" }] },
  { id: "lacoste-cinza", code: "BON-02", category: "Bonés", brand: "Lacoste", model: "", color: "cinza", sizes: ["Dry fit · velcro"], price: 60, square: true,
    imgs: [{ src: "assets/03-lacoste-cinza-frente.webp", label: "Frente" }, { src: "assets/04-lacoste-cinza-costas.webp", label: "Costas" }] },
  { id: "polo-ralph-lauren-preto", code: "BON-03", category: "Bonés", brand: "Polo", model: "Ralph Lauren", color: "preto", sizes: ["Regulagem"], price: 60, square: true,
    imgs: [{ src: "assets/05-polo-ralph-preto.webp", label: "Frente" }] },
  { id: "oakley-preto", code: "BON-04", category: "Bonés", brand: "Oakley", model: "", color: "preto", sizes: ["Regulagem"], price: 60, square: true,
    imgs: [{ src: "assets/06-oakley-preto.webp", label: "Frente" }] },
  { id: "polo-play-preto-bordado-grande", code: "BON-05", category: "Bonés", brand: "Polo", model: "Play bordado grande", color: "preto", sizes: ["Regulagem"], price: 60, square: true,
    imgs: [{ src: "assets/07-polo-play-preto-grande.webp", label: "Frente" }] },
  { id: "polo-play-branco-escrito", code: "BON-06", category: "Bonés", brand: "Polo", model: "Play escrito", color: "branco", sizes: ["Regulagem"], price: 60, square: true,
    imgs: [{ src: "assets/08-polo-play-branco.webp", label: "Frente" }] },
  { id: "polo-play-preto-bordado-pequeno", code: "BON-07", category: "Bonés", brand: "Polo", model: "Play bordado pequeno colorido", color: "preto", sizes: ["Regulagem"], price: 60, square: true,
    imgs: [{ src: "assets/09-polo-play-preto-pequeno.webp", label: "Frente" }] },
  /* zoom = escala só na exibição: BON-08 e BON-09 vieram menores
     no enquadramento e o Felipe pediu alinhados com os outros;
     o arquivo da foto não muda, só aproxima na tela. */
  { id: "tommy-hilfiger-preto", code: "BON-08", category: "Bonés", brand: "Tommy Hilfiger", model: "", color: "preto", sizes: ["Regulagem"], price: 60, square: true, zoom: 1.38,
    imgs: [{ src: "assets/10-tommy-preto.webp", label: "Frente" }] },
  { id: "polo-play-branco-bordado-preto", code: "BON-09", category: "Bonés", brand: "Polo", model: "Play bordado preto", color: "branco", sizes: ["Regulagem"], price: 60, square: true, zoom: 1.22,
    imgs: [{ src: "assets/11-polo-play-branco-preto.webp", label: "Frente" }] },
  { id: "polo-play-bege", code: "BON-10", category: "Bonés", brand: "Polo", model: "Play bordado pequeno colorido", color: "bege", sizes: ["Regulagem"], price: 60, square: true,
    imgs: [{ src: "assets/12-polo-play-bege.webp", label: "Frente" }] },

  /* Chinelos (23/12): categoria nova, código CHI. Tamanhos
     combinados do jeito da Havaianas (37/38, 39/40, 43/44),
     com estoque por tamanho: 37/38 = 1 unidade (regra),
     39/40 = 3 (exceção em stock) e 43/44 = 1 (era 2; saída
     em 26/12). Lateral é a capa; topo
     aparece inteira na galeria. */
  { id: "havaianas-branco", code: "CHI-01", category: "Chinelos", brand: "Havaianas", model: "", color: "branco", sizes: ["37/38", "39/40", "43/44"], stock: { "39/40": 3, "43/44": 1 }, price: 45, square: true,
    imgs: [
      { src: "assets/chi-01-havaianas-branco-lateral.webp", label: "Lateral" },
      { src: "assets/chi-01-havaianas-branco-topo.webp", label: "Topo", contain: true }
    ] },

  /* Acessórios (23/12): categoria nova, código ACE. Cintos
     a R$ 50, tamanho único dupla face, 1 unidade de cada
     (regra do estoque, sem stock). noun = o que a peça é
     ("Cinto"), model = complemento; accessoryOption = a
     subcategoria do filtro "Opções" (Bag/Pochetes/Cintos) —
     acessório futuro de outro tipo declara a opção dele
     (ex.: accessoryOption: "Carteiras") e o chip entra
     sozinho no filtro; keywords = palavras de
     busca que não aparecem no nome/cor (fivela, LV...).
     Capa é o cinto fora da caixinha; a segunda foto é ele
     na caixinha. */
  { id: "cinto-gucci-preto-fivela-dourada", code: "ACE-01", category: "Acessórios", accessoryOption: "Cintos", brand: "Gucci", noun: "Cinto", model: "fivela dourada", color: "preto", sizes: ["Único · dupla face"], price: 50, square: true,
    keywords: "dourado gold",
    imgs: [
      { src: "assets/ace-01-cinto-gucci-preto.webp", label: "Fivela dourada" },
      { src: "assets/ace-01-cinto-gucci-caixa.webp", label: "Na caixinha" }
    ] },
  { id: "cinto-louis-vuitton-quadriculado-bege-preto", code: "ACE-02", category: "Acessórios", accessoryOption: "Cintos", brand: "Louis Vuitton", noun: "Cinto", model: "quadriculado", color: "bege/preto", sizes: ["Único · dupla face"], soldOut: [{ size: "Único · dupla face", since: "2026-12-27" }], price: 50, square: true,
    keywords: "lv fivela preta xadrez",
    imgs: [
      { src: "assets/ace-02-cinto-lv-quadriculado.webp", label: "Lado quadriculado" },
      { src: "assets/ace-02-cinto-lv-caixa.webp", label: "Na caixinha · lado preto" }
    ] },

  /* Pochetes e bag (24/12): lote novo em Acessórios, todos
     R$ 45, tamanho único, 1 unidade de cada (regra do
     estoque, sem stock). Capa é a frente da peça; a segunda
     foto é o detalhe da alça/fivela. Fotos tratadas em fundo
     de estúdio escuro, sem mão, sem alterar peça nem logo. */
  { id: "pochete-nike-preta", code: "ACE-06", category: "Acessórios", accessoryOption: "Pochetes", brand: "Nike", noun: "Pochete", model: "", color: "preto", sizes: ["Único"], price: 45, square: true,
    keywords: "pochete nike preta cintura transversal alca fivela logo branco",
    imgs: [
      { src: "assets/ace-06-pochete-nike-preta-frente.webp", label: "Frente" },
      { src: "assets/ace-06-pochete-nike-preta-fivela.webp", label: "Alça e fivela" }
    ] },
  { id: "pochete-onbongo-preta", code: "ACE-07", category: "Acessórios", accessoryOption: "Pochetes", brand: "Onbongo", noun: "Pochete", model: "", color: "preto", sizes: ["Único"], price: 45, square: true,
    keywords: "pochete onbongo preta cintura transversal alca fivela always ahead logo branco",
    imgs: [
      { src: "assets/ace-07-pochete-onbongo-preta-frente.webp", label: "Frente" },
      { src: "assets/ace-07-pochete-onbongo-preta-fivela.webp", label: "Alça e fivela" }
    ] },
  /* Carteiras (24/12): lote novo em Acessórios, opção
     "Carteiras" no filtro Opções, todas R$ 35, tamanho
     único, 1 unidade de cada (regra do estoque, sem
     stock). Capa é a carteira na caixinha (Mormaii, sem
     caixa, é a frente); segunda foto quando tem é ela
     aberta por dentro (Mormaii: o zíper). Fotos tratadas
     em fundo de estúdio escuro, sem mão, sem alterar
     carteira nem logo. */
  { id: "carteira-lacoste-preta-branca", code: "ACE-09", category: "Acessórios", accessoryOption: "Carteiras", brand: "Lacoste", noun: "Carteira", model: "", color: "preto/branco", sizes: ["Único"], soldOut: [{ size: "Único", since: "2026-12-31" }], price: 35, square: true,
    keywords: "carteira lacoste preta branca jacare caixa porta cartao documento",
    imgs: [
      { src: "assets/ace-09-carteira-lacoste-preta-branca-caixa.webp", label: "Na caixinha" },
      { src: "assets/ace-09-carteira-lacoste-preta-branca-aberta.webp", label: "Aberta por dentro" }
    ] },
  { id: "carteira-adidas-preta", code: "ACE-10", category: "Acessórios", accessoryOption: "Carteiras", brand: "Adidas", noun: "Carteira", model: "", color: "preto", sizes: ["Único"], price: 35, square: true,
    keywords: "carteira adidas preta caixa azul tres listras porta cartao documento",
    imgs: [
      { src: "assets/ace-10-carteira-adidas-preta-caixa.webp", label: "Na caixinha" }
    ] },
  { id: "carteira-calvin-klein-preta", code: "ACE-11", category: "Acessórios", accessoryOption: "Carteiras", brand: "Calvin Klein", noun: "Carteira", model: "", color: "preto", sizes: ["Único"], soldOut: [{ size: "Único", since: "2026-12-28" }], price: 35, square: true,
    keywords: "carteira calvin klein ck preta caixa porta cartao documento",
    imgs: [
      { src: "assets/ace-11-carteira-calvin-klein-preta-caixa.webp", label: "Na caixinha" }
    ] },
  { id: "carteira-vans-preta", code: "ACE-12", category: "Acessórios", accessoryOption: "Carteiras", brand: "Vans", noun: "Carteira", model: "", color: "preto", sizes: ["Único"], price: 35, square: true,
    keywords: "carteira vans preta off the wall authentic caixa porta cartao documento",
    imgs: [
      { src: "assets/ace-12-carteira-vans-preta-caixa.webp", label: "Na caixinha" }
    ] },
  { id: "carteira-mormaii-preta-ziper", code: "ACE-14", category: "Acessórios", accessoryOption: "Carteiras", brand: "Mormaii", noun: "Carteira", model: "com zíper", color: "preto", sizes: ["Único"], price: 35, square: true,
    keywords: "carteira mormaii preta ziper couro porta cartao documento moeda",
    imgs: [
      { src: "assets/ace-14-carteira-mormaii-preta-frente.webp", label: "Frente" },
      { src: "assets/ace-14-carteira-mormaii-preta-ziper.webp", label: "Zíper" }
    ] },
  { id: "carteira-louis-vuitton-preta", code: "ACE-15", category: "Acessórios", accessoryOption: "Carteiras", brand: "Louis Vuitton", noun: "Carteira", model: "", color: "preto", sizes: ["Único"], price: 35, square: true,
    keywords: "carteira louis vuitton lv preta caixa porta cartao documento",
    imgs: [
      { src: "assets/ace-15-carteira-louis-vuitton-preta-caixa.webp", label: "Na caixinha" },
      { src: "assets/ace-15-carteira-louis-vuitton-preta-aberta.webp", label: "Aberta por dentro" }
    ] },
  { id: "carteira-quiksilver-preta", code: "ACE-16", category: "Acessórios", accessoryOption: "Carteiras", brand: "Quiksilver", noun: "Carteira", model: "", color: "preto", sizes: ["Único"], soldOut: [{ size: "Único", since: "2026-12-27" }], price: 35, square: true,
    keywords: "carteira quiksilver preta caixa surf porta cartao documento",
    imgs: [
      { src: "assets/ace-16-carteira-quiksilver-preta-caixa.webp", label: "Na caixinha" },
      { src: "assets/ace-16-carteira-quiksilver-preta-aberta.webp", label: "Aberta por dentro" }
    ] },

  /* Óculos (23/12): categoria própria, separada de
     Acessórios (que fica só com os cintos) a pedido do
     Felipe — códigos ACE mantidos. glassesModel é o filtro
     Modelo da categoria (Plantaris/Juliette). 1 unidade de
     cada (regra do estoque, sem stock). Plantaris com narigueira
     removível a R$ 90 (bege e verde, lente marrom) e Juliette
     de metal pesado preto/dourado a R$ 130. Galeria de 3
     fotos em cada um: no rosto de frente é a capa, lateral no
     rosto e foto de estúdio (sem mão, fundo escuro). Fotos no
     rosto só com qualidade/enquadramento, sem alterar rosto
     nem óculos. */
  { id: "oculos-oakley-plantaris-bege", code: "ACE-03", category: "Óculos", glassesModel: "Plantaris", brand: "Oakley", noun: "Óculos", model: "Plantaris", color: "bege/marrom", sizes: ["Único · narigueira removível"], price: 90, square: true,
    keywords: "oculos de sol plantaris narigueira removivel lente marrom oakley bege creme",
    imgs: [
      { src: "assets/ace-03-oculos-plantaris-bege-frente.webp", label: "No rosto" },
      { src: "assets/ace-03-oculos-plantaris-bege-lateral.webp", label: "Lateral" },
      { src: "assets/ace-03-oculos-plantaris-bege-estudio.webp", label: "Estúdio" }
    ] },
  { id: "oculos-oakley-plantaris-verde", code: "ACE-04", category: "Óculos", glassesModel: "Plantaris", brand: "Oakley", noun: "Óculos", model: "Plantaris", color: "verde/marrom", sizes: ["Único · narigueira removível"], price: 90, square: true,
    keywords: "oculos de sol plantaris narigueira removivel lente marrom oakley verde prizm",
    imgs: [
      { src: "assets/ace-04-oculos-plantaris-verde-frente.webp", label: "No rosto" },
      { src: "assets/ace-04-oculos-plantaris-verde-lateral.webp", label: "Lateral" },
      { src: "assets/ace-04-oculos-plantaris-verde-estudio.webp", label: "Estúdio" }
    ] },
  { id: "oculos-oakley-juliette-preto-dourado", code: "ACE-05", category: "Óculos", glassesModel: "Juliette", brand: "Oakley", noun: "Óculos", model: "Juliette", color: "preto/dourado", sizes: ["Único · metal pesado"], price: 130, square: true,
    keywords: "oculos de sol juliette juliet metal pesado oakley preto dourado ouro",
    imgs: [
      { src: "assets/ace-05-oculos-juliette-preto-dourado-frente.webp", label: "No rosto" },
      { src: "assets/ace-05-oculos-juliette-preto-dourado-lateral.webp", label: "Lateral" },
      { src: "assets/ace-05-oculos-juliette-preto-dourado-estudio.webp", label: "Estúdio" }
    ] },

  /* Perfumes e Cremes (23/12, nome novo em 24/12): categoria
     dos cheiros, código PER. Dentro dela a caixinha fechada
     "Opções" abre o seletor de tipo
     (perfumeType: "Perfumes", "Cremes" ou "Body Splash") e,
     ao selecionar um tipo, aparecem Masculino/Feminino
     (perfumeGender) só quando houver item dos dois — tipo
     com um gênero só não mostra o seletor de gênero, e Body
     Splash aparece no seletor mesmo vazio até o lote chegar
     (item novo: category "Perfumes e Cremes" + perfumeType
     "Body Splash" + perfumeGender + sizes com o ml).
     Perfumes: todos R$ 50, frasco de 50ml, qualidade
     premium — primeiro lote só Masculino (PER-01 a PER-10,
     na sequência das fotos que o Felipe mandou) e o segundo
     lote (PER-11 a PER-17) trouxe os primeiros Femininos
     (PER-11 a PER-14) e mais três Masculinos (PER-15 a
     PER-17). Estoque por frasco trava a
     sacolinha igual aos tamanhos: stock declara as unidades
     quando passa de 1 (PER-04, PER-08, PER-10 e PER-12 têm
     1, regra).
     noun = "Perfume", model = nome da fragrância, color =
     cor da caixa. Foto tratada aprovada pelo Felipe em
     23/12: caixa inteira em fundo de estúdio escuro, sem mão,
     sem alterar caixa nem texto (arquivos -estudio). */
  { id: "perfume-212-sexy-men", code: "PER-01", category: "Perfumes e Cremes", perfumeType: "Perfumes", perfumeGender: "Masculino", brand: "Carolina Herrera", noun: "Perfume", model: "212 Sexy Men", color: "bordô", sizes: ["50ml"], price: 50, square: true,
    keywords: "perfume fragrancia masculino 50 ml caixa sexy men",
    imgs: [{ src: "assets/per-01-212-sexy-men-estudio.webp", label: "" }] },
  { id: "perfume-black-xs", code: "PER-02", category: "Perfumes e Cremes", perfumeType: "Perfumes", perfumeGender: "Masculino", brand: "Paco Rabanne", noun: "Perfume", model: "Black XS", color: "preto", sizes: ["50ml"], stock: { "50ml": 2 }, price: 50, square: true,
    keywords: "perfume fragrancia masculino 50 ml caixa black xs rosa",
    imgs: [{ src: "assets/per-02-black-xs-estudio.webp", label: "" }] },
  { id: "perfume-1-million", code: "PER-03", category: "Perfumes e Cremes", perfumeType: "Perfumes", perfumeGender: "Masculino", brand: "Paco Rabanne", noun: "Perfume", model: "1 Million", color: "dourado", sizes: ["50ml"], stock: { "50ml": 2 }, price: 50, square: true,
    keywords: "perfume fragrancia masculino 50 ml caixa one million ouro",
    imgs: [{ src: "assets/per-03-1-million-estudio.webp", label: "" }] },
  { id: "perfume-1-million-lucky", code: "PER-04", category: "Perfumes e Cremes", perfumeType: "Perfumes", perfumeGender: "Masculino", brand: "Paco Rabanne", noun: "Perfume", model: "1 Million Lucky", color: "dourado/prata", sizes: ["50ml"], price: 50, square: true,
    keywords: "perfume fragrancia masculino 50 ml caixa one million lucky sorte",
    imgs: [{ src: "assets/per-04-1-million-lucky-estudio.webp", label: "" }] },
  { id: "perfume-invictus-legend", code: "PER-05", category: "Perfumes e Cremes", perfumeType: "Perfumes", perfumeGender: "Masculino", brand: "Paco Rabanne", noun: "Perfume", model: "Invictus Legend", color: "prata/marinho", sizes: ["50ml"], stock: { "50ml": 2 }, price: 50, square: true,
    keywords: "perfume fragrancia masculino 50 ml caixa invictus legend asas",
    imgs: [{ src: "assets/per-05-invictus-legend-estudio.webp", label: "" }] },
  { id: "perfume-212-men", code: "PER-06", category: "Perfumes e Cremes", perfumeType: "Perfumes", perfumeGender: "Masculino", brand: "Carolina Herrera", noun: "Perfume", model: "212 Men", color: "prata", sizes: ["50ml"], stock: { "50ml": 3 }, price: 50, square: true,
    keywords: "perfume fragrancia masculino 50 ml caixa 212 men tradicional",
    imgs: [{ src: "assets/per-06-212-men-estudio.webp", label: "" }] },
  { id: "perfume-212-vip-black", code: "PER-07", category: "Perfumes e Cremes", perfumeType: "Perfumes", perfumeGender: "Masculino", brand: "Carolina Herrera", noun: "Perfume", model: "212 VIP Black", color: "preto", sizes: ["50ml"], stock: { "50ml": 2 }, price: 50, square: true,
    keywords: "perfume fragrancia masculino 50 ml caixa 212 vip black own the party",
    imgs: [{ src: "assets/per-07-212-vip-black-estudio.webp", label: "" }] },
  { id: "perfume-212-vip-men", code: "PER-08", category: "Perfumes e Cremes", perfumeType: "Perfumes", perfumeGender: "Masculino", brand: "Carolina Herrera", noun: "Perfume", model: "212 VIP Men", color: "branco/dourado", sizes: ["50ml"], price: 50, square: true,
    keywords: "perfume fragrancia masculino 50 ml caixa 212 vip men are you on the list",
    imgs: [{ src: "assets/per-08-212-vip-men-estudio.webp", label: "" }] },
  { id: "perfume-asad-lattafa", code: "PER-09", category: "Perfumes e Cremes", perfumeType: "Perfumes", perfumeGender: "Masculino", brand: "Lattafa", noun: "Perfume", model: "Asad", color: "preto/dourado", sizes: ["50ml"], stock: { "50ml": 3 }, price: 50, square: true,
    keywords: "perfume fragrancia masculino 50 ml caixa asad lattafa arabe leao",
    imgs: [{ src: "assets/per-09-asad-lattafa-estudio.webp", label: "" }] },
  { id: "perfume-phantom-parfum", code: "PER-10", category: "Perfumes e Cremes", perfumeType: "Perfumes", perfumeGender: "Masculino", brand: "Paco Rabanne", noun: "Perfume", model: "Phantom Parfum", color: "prata", sizes: ["50ml"], price: 50, square: true,
    keywords: "perfume fragrancia masculino 50 ml caixa phantom parfum robo",
    imgs: [{ src: "assets/per-10-phantom-parfum-estudio.webp", label: "" }] },

  { id: "perfume-fantasy-britney-spears", code: "PER-11", category: "Perfumes e Cremes", femType: "Perfumes", perfumeType: "Perfumes", perfumeGender: "Feminino", brand: "Britney Spears", noun: "Perfume", model: "Fantasy", color: "marrom", sizes: ["50ml"], stock: { "50ml": 4 }, price: 50, square: true,
    keywords: "perfume fragrancia feminino 50 ml caixa fantasy britney colorido rosa verde",
    imgs: [{ src: "assets/per-11-fantasy-britney-estudio.webp", label: "" }] },
  { id: "perfume-212-vip-rose", code: "PER-12", category: "Perfumes e Cremes", femType: "Perfumes", perfumeType: "Perfumes", perfumeGender: "Feminino", brand: "Carolina Herrera", noun: "Perfume", model: "212 VIP Rosé", color: "rosa", sizes: ["50ml"], price: 50, square: true,
    keywords: "perfume fragrancia feminino 50 ml caixa 212 vip rose this is a private party",
    imgs: [{ src: "assets/per-12-212-vip-rose-estudio.webp", label: "" }] },
  { id: "perfume-velvet-petals", code: "PER-13", category: "Perfumes e Cremes", femType: "Perfumes", perfumeType: "Perfumes", perfumeGender: "Feminino", brand: "Victoria's Secret", noun: "Perfume", model: "Velvet Petals", color: "rosa", sizes: ["50ml"], stock: { "50ml": 2 }, price: 50, square: true,
    keywords: "perfume fragrancia feminino 50 ml caixa velvet petals victorias secret lilas mist",
    imgs: [{ src: "assets/per-13-velvet-petals-estudio.webp", label: "" }] },
  { id: "perfume-yara-lattafa", code: "PER-14", category: "Perfumes e Cremes", femType: "Perfumes", perfumeType: "Perfumes", perfumeGender: "Feminino", brand: "Lattafa", noun: "Perfume", model: "Yara", color: "rosa/branco", sizes: ["50ml"], stock: { "50ml": 2 }, price: 50, square: true,
    keywords: "perfume fragrancia feminino 50 ml caixa yara lattafa arabe flores",
    imgs: [{ src: "assets/per-14-yara-lattafa-estudio.webp", label: "" }] },
  { id: "perfume-al-noble-ameer", code: "PER-15", category: "Perfumes e Cremes", perfumeType: "Perfumes", perfumeGender: "Masculino", brand: "Lattafa", noun: "Perfume", model: "Al Noble Ameer", color: "dourado/preto", sizes: ["50ml"], stock: { "50ml": 1 }, price: 50, square: true,
    keywords: "perfume fragrancia masculino 50 ml caixa al noble ameer lattafa arabe cervo",
    imgs: [{ src: "assets/per-15-al-noble-ameer-estudio.webp", label: "" }] },
  { id: "perfume-al-noble-wazeer", code: "PER-16", category: "Perfumes e Cremes", perfumeType: "Perfumes", perfumeGender: "Masculino", brand: "Lattafa", noun: "Perfume", model: "Al Noble Wazeer", color: "dourado/marrom", sizes: ["50ml"], stock: { "50ml": 2 }, price: 50, square: true,
    keywords: "perfume fragrancia masculino 50 ml caixa al noble wazeer lattafa arabe cervo",
    imgs: [{ src: "assets/per-16-al-noble-wazeer-estudio.webp", label: "" }] },
  { id: "perfume-lacoste-l1212-blanc", code: "PER-17", category: "Perfumes e Cremes", perfumeType: "Perfumes", perfumeGender: "Masculino", brand: "Lacoste", noun: "Perfume", model: "L.12.12 Blanc Pure", color: "branco/verde", sizes: ["50ml"], stock: { "50ml": 3 }, price: 50, square: true,
    keywords: "perfume fragrancia masculino 50 ml caixa lacoste l1212 blanc pure jacare",
    imgs: [{ src: "assets/per-17-lacoste-l1212-blanc-estudio.webp", label: "" }] },

  /* Cremes corporais (24/12): tipo "Cremes" dentro de
     Perfumes e Cremes, todos R$ 40,
     frasco de 250ml, 1 unidade de cada (regra do estoque,
     sem stock). Mesmo comportamento do perfume: sem
     seletor, só a informação "Frasco de 250ml" (o rótulo
     vem do sizes[0] do item). Fotos tratadas em fundo de
     estúdio escuro, sem mão e sem etiqueta de preço, sem
     alterar frasco nem rótulo. */
  { id: "creme-bleu-de-chanel", code: "PER-18", category: "Perfumes e Cremes", perfumeType: "Cremes", perfumeGender: "Masculino", brand: "Chanel", noun: "Creme corporal", model: "Bleu de Chanel", color: "branco/marinho", sizes: ["250ml"], price: 40, square: true,
    keywords: "creme corporal hidratante locao chanel bleu de chanel masculino 250 ml",
    imgs: [{ src: "assets/per-18-creme-bleu-de-chanel-estudio.webp", label: "" }] },
  { id: "creme-diesel-only-the-brave-tattoo", code: "PER-19", category: "Perfumes e Cremes", perfumeType: "Cremes", perfumeGender: "Masculino", brand: "Diesel", noun: "Creme corporal", model: "Only The Brave Tattoo", color: "branco/preto", sizes: ["250ml"], price: 40, square: true,
    keywords: "creme corporal hidratante locao diesel only the brave tattoo masculino 250 ml",
    imgs: [{ src: "assets/per-19-creme-diesel-only-the-brave-tattoo-estudio.webp", label: "" }] },
  { id: "creme-marina-de-bourbon-rouge-royal", code: "PER-20", category: "Perfumes e Cremes", femType: "Cremes", perfumeType: "Cremes", perfumeGender: "Feminino", brand: "Marina de Bourbon", noun: "Creme corporal", model: "Rouge Royal", color: "vermelho/creme", sizes: ["250ml"], price: 40, square: true,
    keywords: "creme corporal hidratante locao marina de bourbon rouge royal princesse feminino 250 ml",
    imgs: [{ src: "assets/per-20-creme-marina-de-bourbon-rouge-royal-estudio.webp", label: "" }] },

  /* Body Splash feminino (27/12, primeiro lote, na sequência
     das fotos do Felipe): tipo "Body Splash" dentro de
     Perfumes e Cremes. Os três Victoria's Secret shimmer
     230ml são R$ 40, 1 unidade de cada (sem stock); o Ayra
     Primacial 100ml é R$ 25 (stock trava a sacolinha).
     Em 29/12/2026 saiu 1 de cada:
     PER-22 Radiant Berry esgotado (X desde 29/12/2026,
     excluir o item após 05/01/2027 se não voltar) e
     PER-24 Ayra caiu de 4 pra 3 unidades (sem X).
     Em 30/12/2026 saiu 1 PER-21 Secret Charm:
     esgotado (X desde 30/12/2026, excluir o item após
     06/01/2027 se não houver estorno/troca). Em 30/12/2026 saiu também 1 PER-23 Amber
     Romance shimmer: esgotado (X desde 30/12/2026,
     excluir o item após 06/01/2027) e o PER-24 Ayra
     caiu de 3 pra 2 unidades (sem X).
     Fotos tratadas no padrão 27/12: frasco em
     mesa escura premium, fundo de estúdio, sem mão, rótulo
     fiel; segunda foto é detalhe em zoom do rótulo. */
  { id: "body-splash-secret-charm", code: "PER-21", category: "Perfumes e Cremes", femType: "Body Splash", perfumeType: "Body Splash", perfumeGender: "Feminino", brand: "Victoria's Secret", noun: "Body Splash", model: "Secret Charm shimmer", color: "azul", sizes: ["230ml"], soldOut: [{ size: "230ml", since: "2026-12-30" }], price: 40, square: true,
    keywords: "body splash bodysplash feminino victorias secret secret charm shimmer brilho azul 230 ml fragrancia mist",
    imgs: [
      { src: "assets/per-21-body-splash-secret-charm-estudio.webp", label: "" },
      { src: "assets/per-21-body-splash-secret-charm-detalhe.webp", label: "Detalhe" }
    ] },
  { id: "body-splash-radiant-berry", code: "PER-22", category: "Perfumes e Cremes", femType: "Body Splash", perfumeType: "Body Splash", perfumeGender: "Feminino", brand: "Victoria's Secret", noun: "Body Splash", model: "Radiant Berry shimmer", color: "rosa/vermelho", sizes: ["230ml"], soldOut: [{ size: "230ml", since: "2026-12-29" }], price: 40, square: true,
    keywords: "body splash bodysplash feminino victorias secret radiant berry shimmer brilho rosa vermelho 230 ml fragrancia mist",
    imgs: [
      { src: "assets/per-22-body-splash-radiant-berry-estudio.webp", label: "" },
      { src: "assets/per-22-body-splash-radiant-berry-detalhe.webp", label: "Detalhe" }
    ] },
  { id: "body-splash-amber-romance", code: "PER-23", category: "Perfumes e Cremes", femType: "Body Splash", perfumeType: "Body Splash", perfumeGender: "Feminino", brand: "Victoria's Secret", noun: "Body Splash", model: "Amber Romance shimmer", color: "âmbar/dourado", sizes: ["230ml"], soldOut: [{ size: "230ml", since: "2026-12-30" }], price: 40, square: true,
    keywords: "body splash bodysplash feminino victorias secret amber romance shimmer brilho ambar dourado 230 ml fragrancia mist",
    imgs: [
      { src: "assets/per-23-body-splash-amber-romance-estudio.webp", label: "" },
      { src: "assets/per-23-body-splash-amber-romance-detalhe.webp", label: "Detalhe" }
    ] },
  { id: "body-splash-ayra-primacial", code: "PER-24", category: "Perfumes e Cremes", femType: "Body Splash", perfumeType: "Body Splash", perfumeGender: "Feminino", brand: "Primacial", noun: "Body Splash", model: "Ayra", color: "rosa", sizes: ["100ml"], stock: { "100ml": 2 }, price: 25, square: true,
    keywords: "body splash bodysplash feminino primacial ayra rosa orquidea frutas tropicais baunilha 100 ml",
    imgs: [
      { src: "assets/per-24-body-splash-ayra-primacial-estudio.webp", label: "" },
      { src: "assets/per-24-body-splash-ayra-primacial-detalhe.webp", label: "Detalhe" }
    ] },

  /* Camisetas (23/12): categoria única na página inicial;
     shirtModel é o modelo da peça dentro dela e vira o filtro
     Modelo ao abrir a categoria — Street hoje (código STR,
     oversized, R$ 75, faixa M ao GG; este primeiro lote é só
     tamanho M, 1 unidade de cada, sem stock; tamanhos novos
     entram no mesmo item quando o Felipe mandar G/GG da mesma
     estampa). Padrão de foto (Felipe, 27/12, refeito em
     tudo): camiseta pendurada em cabide de madeira, parede
     clara limpa, frente e verso na galeria (detalhe em zoom
     pode manter o fundo antigo; capa com pessoa real usando
     a peça fica como está). Gola Polo e Time entraram em
     24/12 (código POL,
     no fim do array); Surf entra do mesmo jeito quando ele
     mandar o lote: category "Camisetas" + shirtModel
     "Surf" + sizes daquela peça — o chip do
     modelo aparece sozinho, o filtro Marca passa a mostrar
     só as marcas daquele modelo e o Tamanho só o que ele tem
     (marca de peça nova: confirmar com o Felipe quando não
     der pra identificar na foto). noun = "Camiseta", model =
     "oversized" + estampa; frente é a capa e o verso entra na
     galeria do mesmo item (a Thrasher traz o detalhe da
     estampa no lugar do verso). */
  { id: "camiseta-coringa-branca", code: "STR-01", category: "Camisetas", shirtModel: "Street", brand: "Chronic", noun: "Camiseta", model: "branca coringa", color: "branco", sizes: ["M"], soldOut: [{ size: "M", since: "2026-12-31" }], price: 75, square: true,
    keywords: "streetwear oversized joker palhaco vermelho",
    imgs: [
      { src: "assets/str-01-coringa-branca-frente-cabide.webp", label: "Frente" },
      { src: "assets/str-01-coringa-branca-verso-cabide.webp", label: "Verso" }
    ] },
  { id: "camiseta-nike-caveira-vermelha", code: "STR-02", category: "Camisetas", shirtModel: "Street", brand: "Nike", noun: "Camiseta", model: "oversized caveira", color: "vermelho", sizes: ["M"], price: 75, square: true,
    keywords: "streetwear skull swoosh verde",
    imgs: [
      { src: "assets/str-02-nike-vermelha-frente-cabide.webp", label: "Frente" },
      { src: "assets/str-02-nike-vermelha-verso-cabide.webp", label: "Verso" }
    ] },
  { id: "camiseta-trip-side-mago-verde-branca", code: "STR-03", category: "Camisetas", shirtModel: "Street", brand: "Trip Side", noun: "Camiseta", model: "oversized mago verde", color: "branco", sizes: ["M"], price: 75, square: true,
    keywords: "streetwear verde bruxo",
    imgs: [
      { src: "assets/str-03-trip-side-mago-frente.webp", label: "Frente" },
      { src: "assets/str-03-trip-side-mago-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-trip-side-chora-agora-ri-depois-branca", code: "STR-04", category: "Camisetas", shirtModel: "Street", brand: "Trip Side", noun: "Camiseta", model: "oversized Chora Agora, Ri Depois", color: "branco", sizes: ["M"], price: 75, square: true,
    keywords: "streetwear palhaco cartas",
    imgs: [
      { src: "assets/str-04-trip-side-chora-agora-frente.webp", label: "Frente" },
      { src: "assets/str-04-trip-side-chora-agora-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-chronic-dragao-branca", code: "STR-05", category: "Camisetas", shirtModel: "Street", brand: "Chronic", noun: "Camiseta", model: "oversized dragão", color: "branco", sizes: ["M"], soldOut: [{ size: "M", since: "2026-12-31" }], price: 75, square: true,
    keywords: "streetwear dragon yin yang verde",
    imgs: [
      { src: "assets/str-05-chronic-dragao-ensaio.webp", label: "No corpo" },
      { src: "assets/str-05-chronic-dragao-frente.webp", label: "Frente" },
      { src: "assets/str-05-chronic-dragao-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-anti-social-social-club-fanta-roxa", code: "STR-06", category: "Camisetas", shirtModel: "Street", brand: "Anti Social Social Club", noun: "Camiseta", model: "oversized Fanta", color: "roxo", sizes: ["M"], price: 75, square: true,
    keywords: "streetwear assc laranja refrigerante",
    imgs: [
      { src: "assets/str-06-anti-social-fanta-frente.webp", label: "Frente" },
      { src: "assets/str-06-anti-social-fanta-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-thrasher-preta", code: "STR-07", category: "Camisetas", shirtModel: "Street", brand: "Thrasher", noun: "Camiseta", model: "oversized rosto em chamas", color: "preto", sizes: ["M"], price: 75, square: true,
    keywords: "streetwear skate rosto verde amarelo vermelho",
    imgs: [
      { src: "assets/str-07-thrasher-preta-frente-cabide.webp", label: "Frente" },
      { src: "assets/str-07-thrasher-preta-detalhe.webp", label: "Detalhe da estampa" }
    ] },
  /* Lote G (23/12): STR-08 a STR-11, tamanho G, 1 unidade
     cada; a Syna não tem estampa nas costas (só a frente) e
     a vermelha é Sufgang. */
  { id: "camiseta-syna-london-branca", code: "STR-08", category: "Camisetas", shirtModel: "Street", brand: "Syna's London", noun: "Camiseta", model: "oversized London Forgive Me", color: "branco", sizes: ["G"], price: 75, square: true,
    keywords: "streetwear synas london forgive me vermelho amarelo",
    imgs: [
      { src: "assets/str-08-syna-branca-frente-cabide.webp", label: "Frente" }
    ] },
  { id: "camiseta-sufgang-vermelha", code: "STR-09", category: "Camisetas", shirtModel: "Street", brand: "Sufgang", noun: "Camiseta", model: "oversized olho", color: "vermelho", sizes: ["G"], price: 75, square: true,
    keywords: "streetwear olho monstro costas",
    imgs: [
      { src: "assets/str-09-sufgang-vermelha-frente-cabide.webp", label: "Frente" },
      { src: "assets/str-09-sufgang-vermelha-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-cactus-jack-branca", code: "STR-10", category: "Camisetas", shirtModel: "Street", brand: "Cactus Jack", noun: "Camiseta", model: "oversized logo colorido", color: "branco", sizes: ["G"], price: 75, square: true,
    keywords: "streetwear travis scott colorido costas",
    imgs: [
      { src: "assets/str-10-cactus-jack-branca-frente-cabide.webp", label: "Frente" },
      { src: "assets/str-10-cactus-jack-branca-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-santa-cruz-branca", code: "STR-11", category: "Camisetas", shirtModel: "Street", brand: "Santa Cruz", noun: "Camiseta", model: "oversized logo circular", color: "branco", sizes: ["G"], price: 75, square: true,
    keywords: "streetwear skate monstro verde costas",
    imgs: [
      { src: "assets/str-11-santa-cruz-branca-frente-cabide.webp", label: "Frente" },
      { src: "assets/str-11-santa-cruz-branca-verso.webp", label: "Verso" }
    ] },

  /* Lote GG (23/12): STR-12 a STR-15, tamanho GG, 1 unidade
     cada. STR-12 é frente lisa com logo camuflado embaixo
     (capa tratada pendurada; galeria com os detalhes reais
     do logo e da gola); STR-13 tem foto de ensaio vestida
     como capa (regra: foto no corpo é sempre a capa). */
  { id: "camiseta-north-face-branca", code: "STR-12", category: "Camisetas", shirtModel: "Street", brand: "The North Face", noun: "Camiseta", model: "oversized logo camuflado", color: "branco", sizes: ["GG"], price: 75, square: true,
    keywords: "streetwear tnf north face camuflado camo lisa",
    imgs: [
      { src: "assets/str-12-north-face-branca-frente-cabide.webp", label: "Frente" },
      { src: "assets/str-12-north-face-branca-detalhe-logo.webp", label: "Detalhe do logo" },
      { src: "assets/str-12-north-face-branca-detalhe-gola.webp", label: "Detalhe da gola" }
    ] },
  { id: "camiseta-jordan-golf-branca", code: "STR-13", category: "Camisetas", shirtModel: "Street", brand: "Jordan", noun: "Camiseta", model: "oversized Golf bola amarela", color: "branco", sizes: ["GG"], price: 75, square: true,
    keywords: "streetwear jordan golf nike bola amarela costas",
    imgs: [
      { src: "assets/str-13-jordan-golf-branca-ensaio.webp", label: "No corpo" },
      { src: "assets/str-13-jordan-golf-branca-frente.webp", label: "Frente" },
      { src: "assets/str-13-jordan-golf-branca-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-high-company-dragao-branca", code: "STR-14", category: "Camisetas", shirtModel: "Street", brand: "High Company", noun: "Camiseta", model: "oversized dragão", color: "branco", sizes: ["GG"], price: 75, square: true,
    keywords: "streetwear high co dragao laranja azul costas",
    imgs: [
      { src: "assets/str-14-high-dragao-branca-frente.webp", label: "Frente" },
      { src: "assets/str-14-high-dragao-branca-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-high-company-chama-branca", code: "STR-15", category: "Camisetas", shirtModel: "Street", brand: "High Company", noun: "Camiseta", model: "oversized chama", color: "branco", sizes: ["GG"], price: 75, square: true,
    keywords: "streetwear high co chama fogo amarelo verde costas",
    imgs: [
      { src: "assets/str-15-high-chama-branca-frente.webp", label: "Frente" },
      { src: "assets/str-15-high-chama-branca-verso.webp", label: "Verso" }
    ] },

  /* Lote GG 2 (23/12): STR-16 a STR-20, tamanho GG, 1 unidade
     cada. STR-16 é só frente (capa tratada pendurada, sem a
     mão da foto original); STR-18 tem foto de ensaio vestida
     como capa (regra: foto no corpo é sempre a capa),
     sem alteração de rosto. */
  { id: "camiseta-nike-court-roxa", code: "STR-16", category: "Camisetas", shirtModel: "Street", brand: "Nike", noun: "Camiseta", model: "oversized Court tenista", color: "roxo", sizes: ["GG"], price: 75, square: true,
    keywords: "streetwear nike court tenis tenista roxa azul",
    imgs: [
      { src: "assets/str-16-nike-court-roxa-frente-cabide.webp", label: "Frente" }
    ] },
  { id: "camiseta-trip-side-anel-amarelo-branca", code: "STR-17", category: "Camisetas", shirtModel: "Street", brand: "Trip Side", noun: "Camiseta", model: "oversized anel amarelo", color: "branco", sizes: ["GG"], price: 75, square: true,
    keywords: "streetwear tripside trip side anel amarelo costas",
    imgs: [
      { src: "assets/str-17-trip-side-anel-amarelo-frente.webp", label: "Frente" },
      { src: "assets/str-17-trip-side-anel-amarelo-verso.webp", label: "Verso" },
      { src: "assets/str-17-trip-side-anel-amarelo-verso-detalhe.webp", label: "Detalhe do verso" }
    ] },
  { id: "camiseta-trip-side-chora-agora-ri-depois-branca-gg", code: "STR-18", category: "Camisetas", shirtModel: "Street", brand: "Trip Side", noun: "Camiseta", model: "oversized Chora Agora, Ri Depois", color: "branco", sizes: ["GG"], soldOut: [{ size: "GG", since: "2026-12-27" }], price: 75, square: true,
    keywords: "streetwear tripside trip side chora agora ri depois palhacos cartas costas",
    imgs: [
      { src: "assets/str-18-trip-side-chora-agora-ensaio.webp", label: "No corpo" },
      { src: "assets/str-18-trip-side-chora-agora-frente.webp", label: "Frente" },
      { src: "assets/str-18-trip-side-chora-agora-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-jordan-23-branca", code: "STR-19", category: "Camisetas", shirtModel: "Street", brand: "Jordan", noun: "Camiseta", model: "oversized 23", color: "branco", sizes: ["GG"], price: 75, square: true,
    keywords: "streetwear jordan 23 nike vermelho estrelas",
    imgs: [
      { src: "assets/str-19-jordan-23-branca-frente.webp", label: "Frente" },
      { src: "assets/str-19-jordan-23-branca-detalhe-gola.webp", label: "Detalhe da gola" }
    ] },
  { id: "camiseta-trip-side-nota-verde-branca", code: "STR-20", category: "Camisetas", shirtModel: "Street", brand: "Trip Side", noun: "Camiseta", model: "oversized nota verde", color: "branco", sizes: ["GG"], price: 75, square: true,
    keywords: "streetwear tripside trip side nota verde macacos dinheiro costas",
    imgs: [
      { src: "assets/str-20-trip-side-nota-verde-frente.webp", label: "Frente" },
      { src: "assets/str-20-trip-side-nota-verde-verso.webp", label: "Verso" }
    ] },

  /* Shorts (24/12): categoria nova na página inicial,
     código SHO, todos R$ 55 (valor da etiqueta), 1 unidade
     de cada (regra do estoque, sem stock). shortsModel é o
     filtro Modelo da categoria (Tactel/Mauricinho), com
     Tamanho do lado: tactel numera (38, 42), mauricinho é
     letra (GG). Capa é a frente; segunda foto é o verso.
     Padrão de foto (Felipe, 27/12, refeito em tudo): peça
     pendurada em cabide de madeira de presilha, parede clara
     limpa, sem mão nem etiqueta, sem alterar a estampa. */
  { id: "shorts-tactel-bob-marley-reggae", code: "SHO-01", category: "Shorts", shortsModel: "Tactel", brand: "Lost", noun: "Shorts", model: "Bob Marley reggae", color: "vermelho/amarelo/verde", sizes: [38], price: 55, square: true,
    keywords: "shorts tactel lost bermuda bob marley reggae rasta jamaica praia piscina",
    imgs: [
      { src: "assets/sho-01-shorts-tactel-bob-marley-frente.webp", label: "Frente" },
      { src: "assets/sho-01-shorts-tactel-bob-marley-verso.webp", label: "Verso" }
    ] },
  { id: "shorts-tactel-palhaco", code: "SHO-02", category: "Shorts", shortsModel: "Tactel", brand: "Lost", noun: "Shorts", model: "palhaço", color: "preto", sizes: [42], price: 55, square: true,
    keywords: "shorts tactel lost bermuda palhaco caveira coringa praia piscina",
    imgs: [
      { src: "assets/sho-02-shorts-tactel-palhaco-frente.webp", label: "Frente" },
      { src: "assets/sho-02-shorts-tactel-palhaco-verso.webp", label: "Verso" }
    ] },
  { id: "shorts-mauricinho-diesel-verde", code: "SHO-03", category: "Shorts", shortsModel: "Mauricinho", brand: "Diesel", noun: "Shorts", model: "mauricinho elastano", color: "verde", sizes: ["GG"], price: 55, square: true,
    keywords: "shorts mauricinho elastano diesel verde liso praia piscina",
    imgs: [
      { src: "assets/sho-03-shorts-mauricinho-diesel-verde-frente.webp", label: "Frente" }
    ] },

  /* Bermudas jeans (27/12): dentro de Shorts, botão Jeans
     no filtro Modelo + botões de tamanho (38 a 44), todas
     R$ 90, 1 unidade de cada. Frente de capa, verso e
     detalhe na galeria; padrão 27/12: cabide de madeira de
     presilha em parede clara limpa, sem mão nem etiqueta,
     sem alterar a peça nem a estampa. */
  { id: "bermuda-jeans-onbongo-cinza-38", code: "SHO-04", category: "Shorts", shortsModel: "Jeans", brand: "Onbongo", noun: "Bermuda jeans", model: "cinza", color: "cinza", sizes: [38], price: 90, square: true,
    keywords: "bermuda jeans shorts jeans onbongo cinza escuro masculino",
    imgs: [
      { src: "assets/sho-04-bermuda-jeans-onbongo-cinza-frente.webp", label: "Frente" },
      { src: "assets/sho-04-bermuda-jeans-onbongo-cinza-verso.webp", label: "Verso" }
    ] },
  { id: "bermuda-jeans-town-country-azul-38", code: "SHO-05", category: "Shorts", shortsModel: "Jeans", brand: "Town & Country", noun: "Bermuda jeans", model: "azul", color: "azul escuro", sizes: [38], price: 90, square: true,
    keywords: "bermuda jeans shorts jeans town country azul escuro masculino",
    imgs: [
      { src: "assets/sho-05-bermuda-jeans-town-country-azul-frente.webp", label: "Frente" },
      { src: "assets/sho-05-bermuda-jeans-town-country-azul-verso.webp", label: "Verso" }
    ] },
  { id: "bermuda-jeans-onbongo-cinza-claro-40", code: "SHO-06", category: "Shorts", shortsModel: "Jeans", brand: "Onbongo", noun: "Bermuda jeans", model: "cinza claro", color: "cinza claro", sizes: [40], price: 90, square: true,
    keywords: "bermuda jeans shorts jeans onbongo cinza claro lavagem clara masculino",
    imgs: [
      { src: "assets/sho-06-bermuda-jeans-onbongo-cinza-claro-frente.webp", label: "Frente" },
      { src: "assets/sho-06-bermuda-jeans-onbongo-cinza-claro-verso.webp", label: "Verso" }
    ] },
  { id: "bermuda-jeans-onbongo-azul-42", code: "SHO-07", category: "Shorts", shortsModel: "Jeans", brand: "Onbongo", noun: "Bermuda jeans", model: "azul", color: "azul escuro", sizes: [42], price: 90, square: true,
    keywords: "bermuda jeans shorts jeans onbongo azul escuro bordado masculino",
    imgs: [
      { src: "assets/sho-07-bermuda-jeans-onbongo-azul-frente.webp", label: "Frente" },
      { src: "assets/sho-07-bermuda-jeans-onbongo-azul-verso.webp", label: "Verso" },
      { src: "assets/sho-07-bermuda-jeans-onbongo-azul-detalhe.webp", label: "Detalhe do bordado" }
    ] },
  { id: "bermuda-jeans-osascorte-clara-42", code: "SHO-08", category: "Shorts", shortsModel: "Jeans", brand: "Osascorte", noun: "Bermuda jeans", model: "clara", color: "azul claro", sizes: [42], price: 90, square: true,
    keywords: "bermuda jeans shorts jeans osascorte clara claro lavagem clara moto masculino",
    imgs: [
      { src: "assets/sho-08-bermuda-jeans-osascorte-clara-frente.webp", label: "Frente" },
      { src: "assets/sho-08-bermuda-jeans-osascorte-clara-verso.webp", label: "Verso" },
      { src: "assets/sho-08-bermuda-jeans-osascorte-clara-detalhe.webp", label: "Detalhe do bordado" }
    ] },
  { id: "bermuda-jeans-town-country-clara-destroyed-44", code: "SHO-09", category: "Shorts", shortsModel: "Jeans", brand: "Town & Country", noun: "Bermuda jeans", model: "clara destroyed", color: "azul claro", sizes: [44], price: 90, square: true,
    keywords: "bermuda jeans shorts jeans town country clara claro destroyed puido puidos rasgado masculino",
    imgs: [
      { src: "assets/sho-09-bermuda-jeans-town-country-clara-destroyed-frente-cabide.webp", label: "Frente" },
      { src: "assets/sho-09-bermuda-jeans-town-country-clara-destroyed-verso.webp", label: "Verso" },
      { src: "assets/sho-09-bermuda-jeans-town-country-clara-destroyed-detalhe-bordado.webp", label: "Detalhe do bordado" },
      { src: "assets/sho-09-bermuda-jeans-town-country-clara-destroyed-detalhe-estampa.webp", label: "Detalhe da estampa" }
    ] },

  /* Meias (24/12): categoria nova na página inicial, código
     MEI, cano longo estampado a R$ 35, tamanho único 33 ao 43,
     1 par de cada (MEI-17 a MEI-19 têm 2 pares: stock 2).
     Sem marca: brand vazio e o nome é "Meia cano longo" +
     estampa; a categoria não mostra filtro Marcas nem
     Tamanho. Padrão de foto (Felipe, 27/12, refeito em
     tudo): par deitado reto em mesa de madeira clara, vista
     de cima, sem etiqueta, com a estampa intacta. */
  { id: "meia-marvin-marciano-laranja", code: "MEI-01", category: "Meias", brand: "", noun: "Meia cano longo", model: "Marvin, o Marciano", color: "laranja", sizes: ["Único · 33 ao 43"], price: 35, square: true,
    keywords: "meia meias cano longo estampada marvin marciano looney tunes desenho animado",
    imgs: [{ src: "assets/mei-01-marvin-marciano-laranja-mesa.webp", label: "" }] },
  { id: "meia-rick-quadriculado-azul", code: "MEI-02", category: "Meias", brand: "", noun: "Meia cano longo", model: "Rick quadriculado", color: "azul/preto", sizes: ["Único · 33 ao 43"], price: 35, square: true,
    keywords: "meia meias cano longo estampada rick and morty quadriculado xadrez desenho animado",
    imgs: [{ src: "assets/mei-02-rick-quadriculado-azul.webp", label: "" }] },
  { id: "meia-capivara-cinza", code: "MEI-03", category: "Meias", brand: "", noun: "Meia cano longo", model: "Capivara", color: "cinza", sizes: ["Único · 33 ao 43"], soldOut: [{ size: "Único · 33 ao 43", since: "2027-01-01" }], price: 35, square: true,
    keywords: "meia meias cano longo estampada capivara animal fofa",
    imgs: [{ src: "assets/mei-03-capivara-cinza.webp", label: "" }] },
  { id: "meia-coringa-azul-verde", code: "MEI-04", category: "Meias", brand: "", noun: "Meia cano longo", model: "Coringa", color: "azul/verde", sizes: ["Único · 33 ao 43"], price: 35, square: true,
    keywords: "meia meias cano longo estampada coringa joker batman vilao",
    imgs: [{ src: "assets/mei-04-coringa-azul-verde.webp", label: "" }] },
  { id: "meia-relampago-mcqueen-vermelha", code: "MEI-05", category: "Meias", brand: "", noun: "Meia cano longo", model: "Relâmpago McQueen", color: "vermelho", sizes: ["Único · 33 ao 43"], price: 35, square: true,
    keywords: "meia meias cano longo estampada relampago mcqueen carros pixar corrida 95",
    imgs: [{ src: "assets/mei-05-relampago-mcqueen-vermelha.webp", label: "" }] },
  { id: "meia-hufflepuff-amarela", code: "MEI-06", category: "Meias", brand: "", noun: "Meia cano longo", model: "Hufflepuff", color: "amarelo/preto", sizes: ["Único · 33 ao 43"], price: 35, square: true,
    keywords: "meia meias cano longo estampada hufflepuff lufa lufa harry potter hogwarts texugo",
    imgs: [{ src: "assets/mei-06-hufflepuff-amarela.webp", label: "" }] },
  { id: "meia-harry-potter-preta", code: "MEI-07", category: "Meias", brand: "", noun: "Meia cano longo", model: "Harry Potter", color: "preto", sizes: ["Único · 33 ao 43"], price: 35, square: true,
    keywords: "meia meias cano longo estampada harry potter bruxo hogwarts cachecol",
    imgs: [{ src: "assets/mei-07-harry-potter-preta.webp", label: "" }] },
  { id: "meia-yin-yang-branca", code: "MEI-08", category: "Meias", brand: "", noun: "Meia cano longo", model: "Yin Yang", color: "branco/preto", sizes: ["Único · 33 ao 43"], price: 35, square: true,
    keywords: "meia meias cano longo estampada yin yang simbolo equilibrio",
    imgs: [{ src: "assets/mei-08-yin-yang-branca.webp", label: "" }] },
  { id: "meia-caveiras-preta", code: "MEI-09", category: "Meias", brand: "", noun: "Meia cano longo", model: "Caveiras", color: "preto", sizes: ["Único · 33 ao 43"], price: 35, square: true,
    keywords: "meia meias cano longo estampada caveira caveiras skull rock",
    imgs: [{ src: "assets/mei-09-caveiras-preta.webp", label: "" }] },
  { id: "meia-capivara-rosa", code: "MEI-10", category: "Meias", brand: "", noun: "Meia cano longo", model: "Capivara", color: "rosa/azul", sizes: ["Único · 33 ao 43"], soldOut: [{ size: "Único · 33 ao 43", since: "2027-01-01" }], price: 35, square: true,
    keywords: "meia meias cano longo estampada capivara animal fofa rosa",
    imgs: [{ src: "assets/mei-10-capivara-rosa.webp", label: "" }] },
  { id: "meia-gato-de-botas-burro-verde", code: "MEI-11", category: "Meias", brand: "", noun: "Meia cano longo", model: "Gato de Botas e Burro", color: "verde/laranja", sizes: ["Único · 33 ao 43"], price: 35, square: true,
    keywords: "meia meias cano longo estampada gato de botas burro shrek listrada desenho animado",
    imgs: [{ src: "assets/mei-11-gato-de-botas-burro-verde.webp", label: "" }] },
  { id: "meia-one-piece-branca", code: "MEI-12", category: "Meias", brand: "", noun: "Meia cano longo", model: "One Piece", color: "branco", sizes: ["Único · 33 ao 43"], price: 35, square: true,
    keywords: "meia meias cano longo estampada one piece anime luffy caveira chapeu de palha pirata",
    imgs: [{ src: "assets/mei-12-one-piece-branca.webp", label: "" }] },
  { id: "meia-hello-kitty-azul", code: "MEI-13", category: "Meias", brand: "", noun: "Meia cano longo", model: "Hello Kitty", color: "azul/rosa", sizes: ["Único · 33 ao 43"], price: 35, square: true,
    keywords: "meia meias cano longo estampada hello kitty gatinha sanrio",
    imgs: [{ src: "assets/mei-13-hello-kitty-azul.webp", label: "" }] },
  { id: "meia-meninas-superpoderosas-lilas", code: "MEI-14", category: "Meias", brand: "", noun: "Meia cano longo", model: "Meninas Superpoderosas", color: "lilás", sizes: ["Único · 33 ao 43"], price: 35, square: true,
    keywords: "meia meias cano longo estampada meninas superpoderosas powerpuff desenho animado coracao",
    imgs: [{ src: "assets/mei-14-meninas-superpoderosas-lilas.webp", label: "" }] },
  { id: "meia-folhas-rosa", code: "MEI-15", category: "Meias", brand: "", noun: "Meia cano longo", model: "Folhas", color: "rosa", sizes: ["Único · 33 ao 43"], soldOut: [{ size: "Único · 33 ao 43", since: "2027-01-01" }], price: 35, square: true,
    keywords: "meia meias cano longo estampada folhas folha rosa neon",
    imgs: [{ src: "assets/mei-15-folhas-rosa.webp", label: "" }] },
  { id: "meia-barbie-rosa", code: "MEI-16", category: "Meias", brand: "", noun: "Meia cano longo", model: "Barbie", color: "rosa", sizes: ["Único · 33 ao 43"], price: 35, square: true,
    keywords: "meia meias cano longo estampada barbie boneca estrela rosa",
    imgs: [{ src: "assets/mei-16-barbie-rosa.webp", label: "" }] },
  { id: "meia-vaquinha-branca-rosa", code: "MEI-17", category: "Meias", brand: "", noun: "Meia cano longo", model: "Vaquinha", color: "branco/rosa/preto", sizes: ["Único · 33 ao 43"], stock: { "Único · 33 ao 43": 2 }, price: 35, square: true,
    keywords: "meia meias cano longo estampada vaquinha vaca manchada animal fofa",
    imgs: [{ src: "assets/mei-17-vaquinha-branca-rosa.webp", label: "" }] },
  { id: "meia-alienigena-preta-verde", code: "MEI-18", category: "Meias", brand: "", noun: "Meia cano longo", model: "Alienígena", color: "preto/verde", sizes: ["Único · 33 ao 43"], stock: { "Único · 33 ao 43": 2 }, price: 35, square: true,
    keywords: "meia meias cano longo estampada alienigena alien et verde neon espaco",
    imgs: [{ src: "assets/mei-18-alienigena-preta-verde.webp", label: "" }] },
  { id: "meia-homem-aranha-preta", code: "MEI-19", category: "Meias", brand: "", noun: "Meia cano longo", model: "Homem-Aranha", color: "preto/vermelho", sizes: ["Único · 33 ao 43"], stock: { "Único · 33 ao 43": 2 }, price: 35, square: true,
    keywords: "meia meias cano longo estampada homem aranha spider man marvel heroi mascara",
    imgs: [{ src: "assets/mei-19-homem-aranha-preta.webp", label: "" }] },

  /* Camisetas gola polo e de time (24/12): modelos novos no
     filtro Modelo de Camisetas (código POL). Brasil dryfit
     R$ 80 entra em shirtModel "Time" (amarela M/G/GG com 2 no
     GG; verde só GG); marcas de tecido mais grosso R$ 70
     entram em shirtModel "Gola Polo" (Nike verde M/GG,
     Lacoste rosa G, Polo Play rosa GG), 1 unidade por tamanho
     salvo o GG da amarela. Fotos tratadas em fundo de estúdio
     claro, sem mão nem etiqueta, sem alterar a peça; a Nike
     verde veio com 1 foto só e ganhou detalhes em zoom da
     própria foto (logo e gola), sem inventar verso.
     Dentro de Time (Felipe, 24/12) a seleção é Gola (Gola
     Polo / Gola Simples) > Time, sem filtro de Marcas: item
     de time declara team ("Brasil", "Corinthians"...) e
     teamCollar ("Gola Polo" ou "Gola Simples") — as duas do
     Brasil são Gola Polo; os próximos times que o Felipe
     mandar, sem gola, entram com teamCollar "Gola Simples"
     e o chip do time aparece sozinho. brand continua no
     cadastro só pra busca e pro card. */
  { id: "camiseta-polo-brasil-dryfit-amarela", code: "POL-01", category: "Camisetas", shirtModel: "Time", team: "Brasil", teamCollar: "Gola Polo", brand: "Nike", noun: "Camiseta polo", model: "Brasil dryfit amarela", color: "amarelo/verde", sizes: ["M", "G", "GG"], stock: { "GG": 2 }, price: 80, square: true,
    keywords: "polo gola polo brasil selecao cbf dryfit amarela itau guarana vivo copa",
    imgs: [
      { src: "assets/pol-01-brasil-dryfit-amarela-frente.webp", label: "Frente" },
      { src: "assets/pol-01-brasil-dryfit-amarela-detalhe.webp", label: "Detalhe do escudo" },
      { src: "assets/pol-01-brasil-dryfit-amarela-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-polo-brasil-dryfit-verde", code: "POL-02", category: "Camisetas", shirtModel: "Time", team: "Brasil", teamCollar: "Gola Polo", brand: "Nike", noun: "Camiseta polo", model: "Brasil dryfit verde", color: "verde/amarelo", sizes: ["GG"], price: 80, square: true,
    keywords: "polo gola polo brasil selecao cbf dryfit verde itau guarana copa",
    imgs: [
      { src: "assets/pol-02-brasil-dryfit-verde-frente.webp", label: "Frente" },
      { src: "assets/pol-02-brasil-dryfit-verde-detalhe.webp", label: "Detalhe do escudo" }
    ] },
  { id: "camiseta-polo-nike-verde", code: "POL-03", category: "Camisetas", shirtModel: "Gola Polo", brand: "Nike", noun: "Camiseta polo", model: "verde tecido grosso", color: "verde", sizes: ["M", "GG"], soldOut: [{ size: "GG", since: "2026-12-31" }], price: 70, square: true,
    keywords: "polo gola polo nike verde lisa tecido grosso piquet bordado",
    imgs: [
      { src: "assets/pol-03-nike-verde-frente.webp", label: "Frente" },
      { src: "assets/pol-03-nike-verde-detalhe-logo.webp", label: "Detalhe do logo" },
      { src: "assets/pol-03-nike-verde-detalhe-gola.webp", label: "Detalhe da gola" }
    ] },
  { id: "camiseta-polo-lacoste-rosa", code: "POL-04", category: "Camisetas", shirtModel: "Gola Polo", brand: "Lacoste", noun: "Camiseta polo", model: "rosa tecido grosso", color: "rosa", sizes: ["G"], price: 70, square: true,
    keywords: "polo gola polo lacoste rosa lisa tecido grosso piquet jacare bordado",
    imgs: [
      { src: "assets/pol-04-lacoste-rosa-frente.webp", label: "Frente" },
      { src: "assets/pol-04-lacoste-rosa-detalhe.webp", label: "Detalhe do logo" }
    ] },
  { id: "camiseta-polo-polo-play-rosa", code: "POL-05", category: "Camisetas", shirtModel: "Gola Polo", brand: "Polo Play", noun: "Camiseta polo", model: "rosa tecido grosso", color: "rosa", sizes: ["GG"], price: 70, square: true,
    keywords: "polo gola polo polo play rosa lisa tecido grosso piquet bordado",
    imgs: [
      { src: "assets/pol-05-polo-play-rosa-frente.webp", label: "Frente" },
      { src: "assets/pol-05-polo-play-rosa-detalhe.webp", label: "Detalhe do logo" }
    ] },

  /* Camisetas de time dryfit gola simples (27/12, lote 1):
     todas R$ 50, shirtModel "Time" + teamCollar
     "Gola Simples", seleção pelo time (team) e filtro de
     tamanho, sem marcas (brand vazio). P adulto 1 unidade
     por peça, salvo Palmeiras verde (P 2 un. + GG 1 un.,
     confirmado por Felipe em 27/12) e São Paulo preta
     Oscar 8 com 2 unidades no P e 1 no GG. Brasil amarela gola verde
     M 1 / G 6 / GG 4; Brasil amarela gola amarela só M.
     Fotos em cabide de madeira, parede clara limpa, sem
     alterar escudo, patrocínio, nome nem número; Brasil
     verde veio com 1 foto e ganhou detalhe do escudo da
     própria foto. */
  { id: "camiseta-time-palmeiras-verde-dryfit", code: "POL-06", category: "Camisetas", shirtModel: "Time", team: "Palmeiras", teamCollar: "Gola Simples", brand: "", noun: "Camiseta de time", model: "Palmeiras verde dryfit", color: "verde/branco", sizes: ["P", "GG"], stock: { "P": 2, "GG": 1 }, price: 50, square: true,
    keywords: "time gola simples palmeiras verdao verde dryfit crefisa numero 10",
    imgs: [
      { src: "assets/pol-06-palmeiras-verde-frente.webp", label: "Frente" },
      { src: "assets/pol-06-palmeiras-verde-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-time-brasil-verde-dryfit", code: "POL-07", category: "Camisetas", shirtModel: "Time", team: "Brasil", teamCollar: "Gola Simples", brand: "", noun: "Camiseta de time", model: "Brasil verde dryfit", color: "verde/amarelo", sizes: ["P"], price: 50, square: true,
    keywords: "time gola simples brasil selecao cbf verde dryfit copa",
    imgs: [
      { src: "assets/pol-07-brasil-verde-frente.webp", label: "Frente" },
      { src: "assets/pol-07-brasil-verde-detalhe.webp", label: "Detalhe do escudo" }
    ] },
  { id: "camiseta-time-sao-paulo-listrada-dryfit", code: "POL-08", category: "Camisetas", shirtModel: "Time", team: "São Paulo", teamCollar: "Gola Simples", brand: "", noun: "Camiseta de time", model: "São Paulo listrada dryfit", color: "vermelho/preto/branco", sizes: ["P"], price: 50, square: true,
    keywords: "time gola simples sao paulo spfc tricolor listrada dryfit superbet numero 10",
    imgs: [
      { src: "assets/pol-08-sao-paulo-listrada-frente.webp", label: "Frente" },
      { src: "assets/pol-08-sao-paulo-listrada-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-time-corinthians-laranja-dryfit", code: "POL-09", category: "Camisetas", shirtModel: "Time", team: "Corinthians", teamCollar: "Gola Simples", brand: "", noun: "Camiseta de time", model: "Corinthians laranja dryfit", color: "laranja/preto", sizes: ["P"], price: 50, square: true,
    keywords: "time gola simples corinthians timao laranja dryfit memphis 94 esportes da sorte",
    imgs: [
      { src: "assets/pol-09-corinthians-laranja-frente.webp", label: "Frente" },
      { src: "assets/pol-09-corinthians-laranja-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-time-sao-paulo-preta-7-dryfit", code: "POL-10", category: "Camisetas", shirtModel: "Time", team: "São Paulo", teamCollar: "Gola Simples", brand: "", noun: "Camiseta de time", model: "São Paulo preta número 7 dryfit", color: "preto/vermelho/branco", sizes: ["P"], price: 50, square: true,
    keywords: "time gola simples sao paulo spfc tricolor preta dryfit superbet numero 7",
    imgs: [
      { src: "assets/pol-10-sao-paulo-preta-7-frente.webp", label: "Frente" },
      { src: "assets/pol-10-sao-paulo-preta-7-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-time-sao-paulo-branca-lucas-7-dryfit", code: "POL-11", category: "Camisetas", shirtModel: "Time", team: "São Paulo", teamCollar: "Gola Simples", brand: "", noun: "Camiseta de time", model: "São Paulo branca Lucas 7 dryfit", color: "branco/vermelho/preto", sizes: ["P", "G"], price: 50, square: true,
    keywords: "time gola simples sao paulo spfc tricolor branca dryfit lucas 7 superbet",
    imgs: [
      { src: "assets/pol-11-sao-paulo-branca-lucas-7-frente.webp", label: "Frente" },
      { src: "assets/pol-11-sao-paulo-branca-lucas-7-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-time-sao-paulo-preta-oscar-8-dryfit", code: "POL-12", category: "Camisetas", shirtModel: "Time", team: "São Paulo", teamCollar: "Gola Simples", brand: "", noun: "Camiseta de time", model: "São Paulo preta Oscar 8 dryfit", color: "preto/vermelho/branco", sizes: ["P", "GG"], stock: { "P": 2, "GG": 1 }, price: 50, square: true,
    keywords: "time gola simples sao paulo spfc tricolor preta dryfit oscar 8 superbet",
    imgs: [
      { src: "assets/pol-12-sao-paulo-preta-oscar-8-frente.webp", label: "Frente" },
      { src: "assets/pol-12-sao-paulo-preta-oscar-8-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-time-brasil-azul-dryfit", code: "POL-13", category: "Camisetas", shirtModel: "Time", team: "Brasil", teamCollar: "Gola Simples", brand: "", noun: "Camiseta de time", model: "Brasil azul dryfit", color: "azul", sizes: ["P"], price: 50, square: true,
    keywords: "time gola simples brasil selecao cbf azul listrada dryfit numero 10 copa",
    imgs: [
      { src: "assets/pol-13-brasil-azul-frente.webp", label: "Frente" },
      { src: "assets/pol-13-brasil-azul-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-time-brasil-amarela-gola-verde-dryfit", code: "POL-14", category: "Camisetas", shirtModel: "Time", team: "Brasil", teamCollar: "Gola Simples", brand: "", noun: "Camiseta de time", model: "Brasil amarela gola verde dryfit", color: "amarelo/verde", sizes: ["M", "G", "GG"], stock: { "G": 6, "GG": 5 }, price: 50, square: true,
    keywords: "time gola simples brasil selecao cbf amarela gola verde dryfit copa",
    imgs: [
      { src: "assets/pol-14-brasil-amarela-gola-verde-frente.webp", label: "Frente" },
      { src: "assets/pol-14-brasil-amarela-gola-verde-detalhe-selo.webp", label: "Detalhe" },
      { src: "assets/pol-14-brasil-amarela-gola-verde-detalhe-etiqueta.webp", label: "Detalhe da etiqueta" }
    ] },
  { id: "camiseta-time-brasil-amarela-gola-amarela-dryfit", code: "POL-15", category: "Camisetas", shirtModel: "Time", team: "Brasil", teamCollar: "Gola Simples", brand: "", noun: "Camiseta de time", model: "Brasil amarela gola amarela dryfit", color: "amarelo/verde", sizes: ["M", "GG"], price: 50, square: true,
    keywords: "time gola simples brasil selecao cbf amarela gola amarela dryfit copa",
    imgs: [
      { src: "assets/pol-15-brasil-amarela-gola-amarela-frente.webp", label: "Frente" },
      { src: "assets/pol-15-brasil-amarela-gola-amarela-detalhe.webp", label: "Detalhe do escudo" }
    ] },

  /* Camisetas de time dryfit gola simples (27/12, lote 2):
     todas R$ 50, 1 unidade por peça salvo a Brasil preta
     com 2 no G. Palmeiras dourada (POL-16) M e GG (GG
     adicionado em 27/12); o resto só G, salvo a
     São Paulo branca 10 (POL-17), que também tem GG (27/12). A São
     Paulo branca Lucas 7 do lote 2 é o mesmo modelo da
     POL-11, então entrou como tamanho G nela (P e G), sem
     código novo. Fotos em cabide de madeira, parede clara
     limpa, sem alterar escudo, patrocínio, nome nem número;
     detalhes do selo/escudo recortados da própria foto. */
  { id: "camiseta-time-palmeiras-dourada-dryfit", code: "POL-16", category: "Camisetas", shirtModel: "Time", team: "Palmeiras", teamCollar: "Gola Simples", brand: "", noun: "Camiseta de time", model: "Palmeiras dourada dryfit", color: "dourado/verde", sizes: ["M", "GG"], price: 50, square: true,
    keywords: "time gola simples palmeiras verdao dourada dourado dryfit crefisa numero 10",
    imgs: [
      { src: "assets/pol-16-palmeiras-dourada-frente.webp", label: "Frente" },
      { src: "assets/pol-16-palmeiras-dourada-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-time-sao-paulo-branca-10-dryfit", code: "POL-17", category: "Camisetas", shirtModel: "Time", team: "São Paulo", teamCollar: "Gola Simples", brand: "", noun: "Camiseta de time", model: "São Paulo branca número 10 dryfit", color: "branco/vermelho/preto", sizes: ["G", "GG"], price: 50, square: true,
    keywords: "time gola simples sao paulo spfc tricolor branca dryfit superbet numero 10",
    imgs: [
      { src: "assets/pol-17-sao-paulo-branca-10-frente.webp", label: "Frente" },
      { src: "assets/pol-17-sao-paulo-branca-10-verso.webp", label: "Verso" },
      { src: "assets/pol-17-sao-paulo-branca-10-detalhe.webp", label: "Detalhe" }
    ] },
  { id: "camiseta-time-barcelona-dourada-lamine-19-dryfit", code: "POL-18", category: "Camisetas", shirtModel: "Time", team: "Barcelona", teamCollar: "Gola Simples", brand: "", noun: "Camiseta de time", model: "Barcelona dourada Lamine Yamal 19 dryfit", color: "dourado/marinho", sizes: ["G"], price: 50, square: true,
    keywords: "time gola simples barcelona barca dourada dourado dryfit lamine yamal 19 spotify",
    imgs: [
      { src: "assets/pol-18-barcelona-dourada-lamine-19-frente.webp", label: "Frente" },
      { src: "assets/pol-18-barcelona-dourada-lamine-19-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-time-corinthians-preta-10-dryfit", code: "POL-19", category: "Camisetas", shirtModel: "Time", team: "Corinthians", teamCollar: "Gola Simples", brand: "", noun: "Camiseta de time", model: "Corinthians preta número 10 dryfit", color: "preto", sizes: ["G"], price: 50, square: true,
    keywords: "time gola simples corinthians timao preta dryfit esportes da sorte ezze numero 10",
    imgs: [
      { src: "assets/pol-19-corinthians-preta-10-frente.webp", label: "Frente" },
      { src: "assets/pol-19-corinthians-preta-10-verso.webp", label: "Verso" },
      { src: "assets/pol-19-corinthians-preta-10-detalhe.webp", label: "Detalhe do escudo" }
    ] },
  { id: "camiseta-time-corinthians-branca-10-dryfit", code: "POL-20", category: "Camisetas", shirtModel: "Time", team: "Corinthians", teamCollar: "Gola Simples", brand: "", noun: "Camiseta de time", model: "Corinthians branca número 10 dryfit", color: "branco/preto", sizes: ["G"], price: 50, square: true,
    keywords: "time gola simples corinthians timao branca dryfit esportes da sorte ezze numero 10 tetracampeao",
    imgs: [
      { src: "assets/pol-20-corinthians-branca-10-frente.webp", label: "Frente" },
      { src: "assets/pol-20-corinthians-branca-10-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-time-brasil-preta-dryfit", code: "POL-21", category: "Camisetas", shirtModel: "Time", team: "Brasil", teamCollar: "Gola Simples", brand: "", noun: "Camiseta de time", model: "Brasil preta dryfit", color: "preto/verde", sizes: ["G"], stock: { "G": 2 }, price: 50, square: true,
    keywords: "time gola simples brasil selecao cbf preta dryfit copa",
    imgs: [
      { src: "assets/pol-21-brasil-preta-frente.webp", label: "Frente" },
      { src: "assets/pol-21-brasil-preta-detalhe.webp", label: "Detalhe" }
    ] },

  /* Camisetas de time dryfit gola simples (27/12, lote 3):
     todas GG, R$ 50, 1 unidade por peça. São Paulo preta
     grafite (POL-22, frente + detalhe, sem verso na foto),
     Corinthians listrada 10 (POL-23), Santos branca 10
     (POL-24, time novo no filtro) e Brasil azul 10
     (POL-25). Fotos em cabide de madeira, parede clara
     limpa, sem alterar escudo, patrocínio nem número. */
  { id: "camiseta-time-sao-paulo-preta-grafite-dryfit", code: "POL-22", category: "Camisetas", shirtModel: "Time", team: "São Paulo", teamCollar: "Gola Simples", brand: "", noun: "Camiseta de time", model: "São Paulo preta grafite dryfit", color: "preto/vermelho/branco", sizes: ["GG"], price: 50, square: true,
    keywords: "time gola simples sao paulo spfc tricolor preta grafite dryfit superbet",
    imgs: [
      { src: "assets/pol-22-sao-paulo-preta-grafite-frente.webp", label: "Frente" },
      { src: "assets/pol-22-sao-paulo-preta-grafite-detalhe.webp", label: "Detalhe do escudo" }
    ] },
  { id: "camiseta-time-corinthians-listrada-10-dryfit", code: "POL-23", category: "Camisetas", shirtModel: "Time", team: "Corinthians", teamCollar: "Gola Simples", brand: "", noun: "Camiseta de time", model: "Corinthians listrada número 10 dryfit", color: "preto/branco", sizes: ["GG"], price: 50, square: true,
    keywords: "time gola simples corinthians timao listrada preta branca dryfit esportes da sorte frimesa ezze campeao 2025 numero 10",
    imgs: [
      { src: "assets/pol-23-corinthians-listrada-10-frente.webp", label: "Frente" },
      { src: "assets/pol-23-corinthians-listrada-10-detalhe.webp", label: "Detalhe do escudo" },
      { src: "assets/pol-23-corinthians-listrada-10-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-time-santos-branca-10-dryfit", code: "POL-24", category: "Camisetas", shirtModel: "Time", team: "Santos", teamCollar: "Gola Simples", brand: "", noun: "Camiseta de time", model: "Santos branca número 10 dryfit", color: "branco/preto", sizes: ["GG"], price: 50, square: true,
    keywords: "time gola simples santos peixe branca dryfit blaze binance vila belmiro numero 10",
    imgs: [
      { src: "assets/pol-24-santos-branca-10-frente.webp", label: "Frente" },
      { src: "assets/pol-24-santos-branca-10-detalhe.webp", label: "Detalhe do escudo" },
      { src: "assets/pol-24-santos-branca-10-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-time-brasil-azul-10-dryfit", code: "POL-25", category: "Camisetas", shirtModel: "Time", team: "Brasil", teamCollar: "Gola Simples", brand: "", noun: "Camiseta de time", model: "Brasil azul número 10 dryfit", color: "azul/branco", sizes: ["GG"], price: 50, square: true,
    keywords: "time gola simples brasil selecao cbf azul dryfit numero 10 copa",
    imgs: [
      { src: "assets/pol-25-brasil-azul-10-frente.webp", label: "Frente" },
      { src: "assets/pol-25-brasil-azul-10-verso.webp", label: "Verso" }
    ] },
  /* Camisetas surf + regata/dryfit avulsas (28/12, lote 1):
     shirtModel "Surf" (20 peças, R$ 60 P ao GG e R$ 65
     XG1 ao XG3), "Regata" e "Dryfit" pras 2 peças avulsas
     (R$ 50), código SUR estável, 1 unidade por tamanho
     (SUR-19 tem XG1 e XG2, 1 de cada). Dentro de cada
     modelo: Marcas fechado e Tamanho, igual aos outros.
     Fotos refeitas em 29/12 no padrão aprovado pelo
     Felipe (exemplo SUR-06 frente): peça inteira sem
     cortes em cabide de madeira, parede clara limpa,
     iluminação boa e uniforme, máximo de detalhe, cara
     de foto real, sem mão nem etiqueta e NUNCA criando
     nada na peça (só luz, fundo e enquadramento; peça,
     cor, estampa e logo intactos). Frente é a capa,
     verso e detalhe na galeria; peça de 1 foto ganha
     detalhe recortado da própria foto nova e detalhe
     que já era foto própria só ganhou luz/contraste.
     Modelo usando a peça continua a capa onde já era
     (SUR-01, SUR-05, SUR-10 e SUR-20, só as melhores).
     SUR-08 sem marca identificada: brand vazio
     e nome pela estampa, sem inventar marca. */
  { id: "camiseta-surf-cyclone-branca-p", code: "SUR-01", category: "Camisetas", shirtModel: "Surf", brand: "Cyclone", noun: "Camiseta", model: "surf branca logo 22", color: "branco", sizes: ["P"], soldOut: [{ size: "P", since: "2026-12-28" }], price: 60, square: true,
    keywords: "surf cyclone branca logo 22 estampa costas",
    imgs: [
      { src: "assets/sur-01-cyclone-branca-modelo.webp", label: "No corpo" },
      { src: "assets/sur-01-cyclone-branca-frente.webp", label: "Frente" },
      { src: "assets/sur-01-cyclone-branca-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-surf-thug-nine-branca-p", code: "SUR-02", category: "Camisetas", shirtModel: "Surf", brand: "Thug Nine", noun: "Camiseta", model: "surf branca", color: "branco", sizes: ["P"], price: 60, square: true,
    keywords: "surf thug nine branca escrita costas",
    imgs: [
      { src: "assets/sur-02-thug-nine-branca-frente.webp", label: "Frente" },
      { src: "assets/sur-02-thug-nine-branca-verso.webp", label: "Verso" }
    ] },
  { id: "regata-dryfit-verde-m", code: "SUR-03", category: "Camisetas", shirtModel: "Regata", brand: "Nike", noun: "Regata", model: "dryfit verde", color: "verde/preto", sizes: ["M"], price: 50, square: true,
    keywords: "regata dryfit verde nike basquete sem manga",
    imgs: [
      { src: "assets/sur-03-regata-dryfit-verde-frente.webp", label: "Frente" },
      { src: "assets/sur-03-regata-dryfit-verde-detalhe.webp", label: "Detalhe" }
    ] },
  { id: "camiseta-dryfit-preta-m", code: "SUR-04", category: "Camisetas", shirtModel: "Dryfit", brand: "Nike", noun: "Camiseta", model: "dryfit preta", color: "preto", sizes: ["M"], price: 50, square: true,
    keywords: "dryfit preta nike treino academia",
    imgs: [
      { src: "assets/sur-04-camiseta-dryfit-preta-frente.webp", label: "Frente" },
      { src: "assets/sur-04-camiseta-dryfit-preta-detalhe.webp", label: "Detalhe" }
    ] },
  { id: "camiseta-surf-adidas-branca-m", code: "SUR-05", category: "Camisetas", shirtModel: "Surf", brand: "Adidas", noun: "Camiseta", model: "surf branca trefoil", color: "branco/preto", sizes: ["M"], price: 60, square: true,
    keywords: "surf adidas branca trefoil logo preto",
    imgs: [
      { src: "assets/sur-05-adidas-branca-modelo.webp", label: "No corpo" },
      { src: "assets/sur-05-adidas-branca-frente.webp", label: "Frente" },
      { src: "assets/sur-05-adidas-branca-detalhe.webp", label: "Detalhe da estampa" }
    ] },
  { id: "camiseta-surf-cyclone-branca-m", code: "SUR-06", category: "Camisetas", shirtModel: "Surf", brand: "Cyclone", noun: "Camiseta", model: "surf branca estampa vermelha", color: "branco", sizes: ["M"], price: 60, square: true,
    keywords: "surf cyclone branca logo vermelho azul costas",
    imgs: [
      { src: "assets/sur-06-cyclone-branca-frente.webp", label: "Frente" },
      { src: "assets/sur-06-cyclone-branca-detalhe.webp", label: "Detalhe da estampa" },
      { src: "assets/sur-06-cyclone-branca-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-surf-txc-branca-m", code: "SUR-07", category: "Camisetas", shirtModel: "Surf", brand: "TXC", noun: "Camiseta", model: "surf branca", color: "branco/preto", sizes: ["M"], price: 60, square: true,
    keywords: "surf txc branca escrita peito",
    imgs: [
      { src: "assets/sur-07-txc-branca-frente.webp", label: "Frente" },
      { src: "assets/sur-07-txc-branca-detalhe.webp", label: "Detalhe da estampa" }
    ] },
  { id: "camiseta-surf-amarela-espadas-g", code: "SUR-08", category: "Camisetas", shirtModel: "Surf", brand: "", noun: "Camiseta", model: "surf amarela estampa espadas", color: "amarelo/preto", sizes: ["G"], price: 60, square: true,
    keywords: "surf amarela espadas estampa costas dragao",
    imgs: [
      { src: "assets/sur-08-amarela-espadas-frente.webp", label: "Frente" },
      { src: "assets/sur-08-amarela-espadas-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-surf-onbongo-preta-g", code: "SUR-09", category: "Camisetas", shirtModel: "Surf", brand: "Onbongo", noun: "Camiseta", model: "surf preta estampa arvore", color: "preto", sizes: ["G"], price: 60, square: true,
    keywords: "surf onbongo preta arvore skate estampa costas",
    imgs: [
      { src: "assets/sur-09-onbongo-preta-frente.webp", label: "Frente" },
      { src: "assets/sur-09-onbongo-preta-detalhe.webp", label: "Detalhe da estampa" },
      { src: "assets/sur-09-onbongo-preta-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-surf-lacoste-tennis-branca-g", code: "SUR-10", category: "Camisetas", shirtModel: "Surf", brand: "Lacoste", noun: "Camiseta", model: "surf branca tennis raquete", color: "branco", sizes: ["G"], price: 60, square: true,
    keywords: "surf lacoste branca tennis tenis raquete costas",
    imgs: [
      { src: "assets/sur-10-lacoste-tennis-branca-modelo.webp", label: "No corpo" },
      { src: "assets/sur-10-lacoste-tennis-branca-frente.webp", label: "Frente" },
      { src: "assets/sur-10-lacoste-tennis-branca-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-surf-high-azul-gg", code: "SUR-11", category: "Camisetas", shirtModel: "Surf", brand: "High", noun: "Camiseta", model: "surf azul", color: "azul", sizes: ["GG"], price: 60, square: true,
    keywords: "surf high azul estampa colorida costas palhaco",
    imgs: [
      { src: "assets/sur-11-high-azul-frente.webp", label: "Frente" },
      { src: "assets/sur-11-high-azul-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-surf-quiksilver-branca-gg", code: "SUR-12", category: "Camisetas", shirtModel: "Surf", brand: "Quiksilver", noun: "Camiseta", model: "surf branca logos vermelhos", color: "branco/vermelho", sizes: ["GG"], price: 60, square: true,
    keywords: "surf quiksilver branca logos vermelhos lateral",
    imgs: [
      { src: "assets/sur-12-quiksilver-branca-frente.webp", label: "Frente" },
      { src: "assets/sur-12-quiksilver-branca-detalhe.webp", label: "Detalhe da estampa" }
    ] },
  { id: "camiseta-surf-quiksilver-vermelha-xg1", code: "SUR-13", category: "Camisetas", shirtModel: "Surf", brand: "Quiksilver", noun: "Camiseta", model: "surf vermelha logo preto", color: "vermelho/preto", sizes: ["XG1"], soldOut: [{ size: "XG1", since: "2026-12-31" }], price: 65, square: true,
    keywords: "surf quiksilver vermelha logo preto peito plus size",
    imgs: [
      { src: "assets/sur-13-quiksilver-vermelha-frente.webp", label: "Frente" },
      { src: "assets/sur-13-quiksilver-vermelha-detalhe.webp", label: "Detalhe da estampa" }
    ] },
  { id: "camiseta-surf-nike-cinza-xg1", code: "SUR-14", category: "Camisetas", shirtModel: "Surf", brand: "Nike", noun: "Camiseta", model: "surf cinza Just Do It", color: "cinza", sizes: ["XG1"], soldOut: [{ size: "XG1", since: "2026-12-31" }], price: 65, square: true,
    keywords: "surf nike cinza just do it nike sb costas plus size",
    imgs: [
      { src: "assets/sur-14-nike-cinza-frente.webp", label: "Frente" },
      { src: "assets/sur-14-nike-cinza-verso.webp", label: "Verso" }
    ] },
  { id: "camiseta-surf-quiksilver-branca-relevo-xg1", code: "SUR-15", category: "Camisetas", shirtModel: "Surf", brand: "Quiksilver", noun: "Camiseta", model: "surf branca relevo", color: "branco", sizes: ["XG1"], price: 65, square: true,
    keywords: "surf quiksilver branca relevo logo discreto plus size",
    imgs: [
      { src: "assets/sur-15-quiksilver-branca-relevo-frente.webp", label: "Frente" },
      { src: "assets/sur-15-quiksilver-branca-relevo-detalhe.webp", label: "Detalhe da estampa" }
    ] },
  { id: "camiseta-surf-quiksilver-branca-tres-logos-xg1", code: "SUR-16", category: "Camisetas", shirtModel: "Surf", brand: "Quiksilver", noun: "Camiseta", model: "surf branca três logos", color: "branco", sizes: ["XG1"], price: 65, square: true,
    keywords: "surf quiksilver branca tres logos coloridos plus size",
    imgs: [
      { src: "assets/sur-16-quiksilver-branca-tres-logos-frente.webp", label: "Frente" },
      { src: "assets/sur-16-quiksilver-branca-tres-logos-detalhe.webp", label: "Detalhe da estampa" }
    ] },
  { id: "camiseta-surf-quiksilver-branca-escrita-xg1", code: "SUR-17", category: "Camisetas", shirtModel: "Surf", brand: "Quiksilver", noun: "Camiseta", model: "surf branca escrita", color: "branco/preto", sizes: ["XG1"], price: 65, square: true,
    keywords: "surf quiksilver branca escrita peito plus size",
    imgs: [
      { src: "assets/sur-17-quiksilver-branca-escrita-frente.webp", label: "Frente" },
      { src: "assets/sur-17-quiksilver-branca-escrita-detalhe.webp", label: "Detalhe da estampa" }
    ] },
  { id: "camiseta-surf-nike-branca-xg1", code: "SUR-18", category: "Camisetas", shirtModel: "Surf", brand: "Nike", noun: "Camiseta", model: "surf branca swoosh preto", color: "branco/preto", sizes: ["XG1"], price: 65, square: true,
    keywords: "surf nike branca swoosh preto peito plus size",
    imgs: [
      { src: "assets/sur-18-nike-branca-frente.webp", label: "Frente" },
      { src: "assets/sur-18-nike-branca-detalhe.webp", label: "Detalhe da estampa" }
    ] },
  { id: "camiseta-surf-quiksilver-branca-logo-vermelho", code: "SUR-19", category: "Camisetas", shirtModel: "Surf", brand: "Quiksilver", noun: "Camiseta", model: "surf branca logo vermelho", color: "branco/vermelho", sizes: ["XG1", "XG2"], price: 65, square: true,
    keywords: "surf quiksilver branca logo vermelho peito plus size",
    imgs: [
      { src: "assets/sur-19-quiksilver-branca-logo-vermelho-frente.webp", label: "Frente" },
      { src: "assets/sur-19-quiksilver-branca-logo-vermelho-detalhe.webp", label: "Detalhe da estampa" }
    ] },
  { id: "camiseta-surf-onbongo-off-white-xg3", code: "SUR-20", category: "Camisetas", shirtModel: "Surf", brand: "Onbongo", noun: "Camiseta", model: "surf off-white logo rosa", color: "off-white", sizes: ["XG3"], price: 65, square: true,
    keywords: "surf onbongo off white off-white logo rosa amarelo costas plus size",
    imgs: [
      { src: "assets/sur-20-onbongo-off-white-modelo.webp", label: "No corpo" },
      { src: "assets/sur-20-onbongo-off-white-frente.webp", label: "Frente" },
      { src: "assets/sur-20-onbongo-off-white-verso.webp", label: "Verso" },
      { src: "assets/sur-20-onbongo-off-white-detalhe.webp", label: "Detalhe da estampa" },
      { src: "assets/sur-20-onbongo-off-white-frente-2.webp", label: "Frente" }
    ] },
  { id: "camiseta-surf-jordan-branca-xg3", code: "SUR-21", category: "Camisetas", shirtModel: "Surf", brand: "Jordan", noun: "Camiseta", model: "surf branca Air", color: "branco/vermelho", sizes: ["XG3"], price: 65, square: true,
    keywords: "surf jordan branca air jumpman vermelho plus size",
    imgs: [
      { src: "assets/sur-21-jordan-branca-frente.webp", label: "Frente" },
      { src: "assets/sur-21-jordan-branca-detalhe.webp", label: "Detalhe da estampa" }
    ] },
  { id: "camiseta-surf-onbongo-branca-xg3", code: "SUR-22", category: "Camisetas", shirtModel: "Surf", brand: "Onbongo", noun: "Camiseta", model: "surf branca logo azul", color: "branco/azul", sizes: ["XG3"], price: 65, square: true,
    keywords: "surf onbongo branca logo azul onb costas plus size",
    imgs: [
      { src: "assets/sur-22-onbongo-branca-frente.webp", label: "Frente" },
      { src: "assets/sur-22-onbongo-branca-verso.webp", label: "Verso" }
    ] },
  /* Calças (27/12): categoria nova, jeans masculina R$ 80,
     1 unidade por tamanho, código CAL. Sem filtro de marca
     (Felipe, 27/12): brand vazio e a marca vai no model e nas
     keywords, pra busca achar ("oakley 38", "boss clara").
     Mesma marca + mesma cor = um produto com os tamanhos
     selecionáveis: Original clara 44/46 (CAL-01) e Original
     escura 40/44/46 (CAL-02) agrupam 12 peças em 9 produtos.
     Padrão de foto (Felipe, 27/12, refeito em tudo): calça
     pendurada em cabide de madeira de presilha, parede clara
     limpa, frente de capa, verso na galeria e detalhe em
     zoom da própria foto, sem etiqueta. */
  { id: "calca-jeans-original-clara", code: "CAL-01", category: "Calças", brand: "", noun: "Calça jeans masculina", model: "Original clara", color: "azul claro", sizes: [44, 46], price: 80, square: true,
    keywords: "calca calcas jeans masculina original jeans clara claro lavagem clara",
    imgs: [
      { src: "assets/cal-01-original-clara-frente-cabide.webp", label: "Frente" },
      { src: "assets/cal-01-original-clara-verso.webp", label: "Verso" },
      { src: "assets/cal-01-original-clara-detalhe.webp", label: "Detalhe" }
    ] },
  { id: "calca-jeans-original-escura", code: "CAL-02", category: "Calças", brand: "", noun: "Calça jeans masculina", model: "Original escura", color: "azul escuro", sizes: [40, 44, 46], price: 80, square: true,
    keywords: "calca calcas jeans masculina original jeans escura escuro lavagem escura",
    imgs: [
      { src: "assets/cal-02-original-escura-frente.webp", label: "Frente" },
      { src: "assets/cal-02-original-escura-verso.webp", label: "Verso" },
      { src: "assets/cal-02-original-escura-detalhe.webp", label: "Detalhe" }
    ] },
  { id: "calca-jeans-boss-clara", code: "CAL-03", category: "Calças", brand: "", noun: "Calça jeans masculina", model: "Boss clara com puídos", color: "azul claro", sizes: [44], price: 80, square: true,
    keywords: "calca calcas jeans masculina boss hugo boss clara claro puido puidos destroyed",
    imgs: [
      { src: "assets/cal-03-boss-clara-frente.webp", label: "Frente" },
      { src: "assets/cal-03-boss-clara-verso.webp", label: "Verso" },
      { src: "assets/cal-03-boss-clara-detalhe.webp", label: "Detalhe" }
    ] },
  { id: "calca-jeans-king-shop-escura", code: "CAL-04", category: "Calças", brand: "", noun: "Calça jeans masculina", model: "King Shop escura", color: "azul escuro", sizes: [42], soldOut: [{ size: 42, since: "2026-12-29" }], price: 80, square: true,
    keywords: "calca calcas jeans masculina king shop escura escuro lavagem escura",
    imgs: [
      { src: "assets/cal-04-king-shop-escura-frente.webp", label: "Frente" },
      { src: "assets/cal-04-king-shop-escura-verso.webp", label: "Verso" },
      { src: "assets/cal-04-king-shop-escura-detalhe.webp", label: "Detalhe" }
    ] },
  { id: "calca-jeans-original-azul", code: "CAL-05", category: "Calças", brand: "", noun: "Calça jeans masculina", model: "Original azul", color: "azul", sizes: [42], soldOut: [{ size: 42, since: "2026-12-27" }], price: 80, square: true,
    keywords: "calca calcas jeans masculina original jeans azul lavagem media",
    imgs: [
      { src: "assets/cal-05-original-azul-frente.webp", label: "Frente" },
      { src: "assets/cal-05-original-azul-verso.webp", label: "Verso" },
      { src: "assets/cal-05-original-azul-detalhe.webp", label: "Detalhe" }
    ] },
  { id: "calca-jeans-boss-azul", code: "CAL-06", category: "Calças", brand: "", noun: "Calça jeans masculina", model: "Boss azul", color: "azul", sizes: [42], soldOut: [{ size: 42, since: "2026-12-29" }], price: 80, square: true,
    keywords: "calca calcas jeans masculina boss hugo boss azul lavagem media",
    imgs: [
      { src: "assets/cal-06-boss-azul-frente.webp", label: "Frente" },
      { src: "assets/cal-06-boss-azul-verso.webp", label: "Verso" },
      { src: "assets/cal-06-boss-azul-detalhe.webp", label: "Detalhe" }
    ] },
  { id: "calca-jeans-oakley-clara", code: "CAL-07", category: "Calças", brand: "", noun: "Calça jeans masculina", model: "Oakley clara", color: "azul claro", sizes: [40], price: 80, square: true,
    keywords: "calca calcas jeans masculina oakley clara claro lavagem clara",
    imgs: [
      { src: "assets/cal-07-oakley-clara-frente.webp", label: "Frente" },
      { src: "assets/cal-07-oakley-clara-verso.webp", label: "Verso" },
      { src: "assets/cal-07-oakley-clara-detalhe.webp", label: "Detalhe" }
    ] },
  { id: "calca-jeans-reserva-clara", code: "CAL-08", category: "Calças", brand: "", noun: "Calça jeans masculina", model: "Reserva clara", color: "azul claro", sizes: [38], price: 80, square: true,
    keywords: "calca calcas jeans masculina reserva clara claro lavagem clara",
    imgs: [
      { src: "assets/cal-08-reserva-clara-frente.webp", label: "Frente" },
      { src: "assets/cal-08-reserva-clara-verso.webp", label: "Verso" },
      { src: "assets/cal-08-reserva-clara-detalhe.webp", label: "Detalhe" }
    ] },
  { id: "calca-jeans-oakley-escura", code: "CAL-09", category: "Calças", brand: "", noun: "Calça jeans masculina", model: "Oakley escura", color: "azul escuro", sizes: [38], price: 80, square: true,
    keywords: "calca calcas jeans masculina oakley escura escuro lavagem escura",
    imgs: [
      { src: "assets/cal-09-oakley-escura-frente.webp", label: "Frente" },
      { src: "assets/cal-09-oakley-escura-verso.webp", label: "Verso" },
      { src: "assets/cal-09-oakley-escura-detalhe.webp", label: "Detalhe" }
    ] },
  /* Moda Feminina (29/12): categoria nova com botões Calça
     Flare, Perfumes, Cremes, Body Splash e Tênis. As flares
     são 4 modelos (FLA, R$ 130) com os tamanhos dentro, igual
     tênis — 11 peças no total, estoque por tamanho em
     item.stock quando passa de 1; sacolinha trava por
     tamanho e tamanho esgotado ganha o X não clicável.
     Perfume, creme, body splash e tênis femininos entram
     aqui pelo femType no cadastro deles, mesmo código/
     estoque/preço das categorias de origem — baixa e
     esgotado valem nos dois lugares porque é o mesmo
     registro. Nos tênis (29/12) entram todos os unissex —
     Air Force, New Balance, Vans KNU/Potato, Adidas Campus,
     Nike SB Dunk, Nike Just (todas as cores), Vomero rosa e
     Air Jordan (TEN-12 a TEN-28 e TEN-30); Mizuno (TEN-01 a
     TEN-11) é masculino e fica fora, e o TEN-29 infantil
     também. Foto da flare: modelo cintura pra baixo fundo
     branco primeiro (capa, uma por modelo), depois as fotos
     reais da peça (frente/verso/barra/etiqueta). Sem filtro
     de marca, igual Calças: a marca vai no model e nas
     keywords. */
  { id: "calca-flare-cj-azul-escura", code: "FLA-01", category: "Moda Feminina", femType: "Calça Flare", brand: "", noun: "Calça flare feminina", model: "CJ Jeans azul escura lisa", color: "azul escuro", sizes: [40, 42, 44], stock: { 44: 2 }, price: 130, square: true,
    keywords: "moda feminina feminino calca flare jeans feminina cj jeans azul escura escuro solida lisa lavagem escura",
    imgs: [
      { src: "assets/fla-modelo-cj-azul-escura.webp", label: "Modelo", contain: true },
      { src: "assets/fla-01-frente.webp", label: "Frente", contain: true },
      { src: "assets/fla-01-verso.webp", label: "Verso", contain: true },
      { src: "assets/fla-01-detalhe.webp", label: "Detalhe", contain: true },
      { src: "assets/fla-01-etiqueta.webp", label: "Etiqueta", contain: true }
    ] },
  { id: "calca-flare-tex-azul-clara", code: "FLA-02", category: "Moda Feminina", femType: "Calça Flare", brand: "", noun: "Calça flare feminina", model: "Tex Jeans azul clara lisa", color: "azul claro", sizes: [46, 48], stock: { 46: 2, 48: 2 }, price: 130, square: true,
    keywords: "moda feminina feminino calca flare jeans feminina tex jeans azul clara claro lisa lavagem clara",
    imgs: [
      { src: "assets/fla-modelo-tex-azul-clara.webp", label: "Modelo", contain: true },
      { src: "assets/fla-02-frente.webp", label: "Frente", contain: true },
      { src: "assets/fla-02-verso.webp", label: "Verso", contain: true },
      { src: "assets/fla-02-barra.webp", label: "Barra", contain: true },
      { src: "assets/fla-02-etiqueta.webp", label: "Etiqueta", contain: true }
    ] },
  { id: "calca-flare-tex-azul-escura", code: "FLA-03", category: "Moda Feminina", femType: "Calça Flare", brand: "", noun: "Calça flare feminina", model: "Tex Jeans azul escura lisa", color: "azul escuro", sizes: [48], stock: { 48: 2 }, price: 130, square: true,
    keywords: "moda feminina feminino calca flare jeans feminina tex jeans azul escura escuro solida lisa lavagem escura",
    imgs: [
      { src: "assets/fla-modelo-tex-azul-escura.webp", label: "Modelo", contain: true },
      { src: "assets/fla-03-frente.webp", label: "Frente", contain: true },
      { src: "assets/fla-03-verso.webp", label: "Verso", contain: true },
      { src: "assets/fla-03-barra.webp", label: "Barra", contain: true },
      { src: "assets/fla-03-etiqueta.webp", label: "Etiqueta", contain: true }
    ] },
  { id: "calca-flare-tex-preta", code: "FLA-04", category: "Moda Feminina", femType: "Calça Flare", brand: "", noun: "Calça flare feminina", model: "Tex Jeans preta lisa", color: "preto", sizes: [38, 52], price: 130, square: true,
    keywords: "moda feminina feminino calca flare jeans feminina tex jeans preta preto lisa solida",
    imgs: [
      { src: "assets/fla-modelo-tex-preta.webp", label: "Modelo", contain: true },
      { src: "assets/fla-04-frente.webp", label: "Frente", contain: true },
      { src: "assets/fla-04-verso.webp", label: "Verso", contain: true },
      { src: "assets/fla-04-barra.webp", label: "Barra", contain: true },
      { src: "assets/fla-04-etiqueta.webp", label: "Etiqueta", contain: true }
    ] },

  /* Lote 29/12 noite: duas flares 36 novas (FLA-05 estonada
     sky gel e FLA-06 azul escura com risquinhos, R$ 130) e a
     Tex preta FLA-04 ganhando o tamanho 38 (fica 38 + 52,
     mesmo modelo/fotos). Capa modelo cintura pra baixo fundo
     branco, depois os detalhes reais da peça com luz
     corrigida e corte no cenário. */
  { id: "calca-flare-cj-estonada-sky-gel", code: "FLA-05", category: "Moda Feminina", femType: "Calça Flare", brand: "", noun: "Calça flare feminina", model: "CJ Jeans estonada sky gel", color: "azul claro", sizes: [36], price: 130, square: true,
    keywords: "moda feminina feminino calca flare jeans feminina cj jeans estonada lavada sky gel marmorizada",
    imgs: [
      { src: "assets/fla-modelo-cj-estonada.webp", label: "Modelo", contain: true },
      { src: "assets/fla-05-frente.webp", label: "Frente", contain: true },
      { src: "assets/fla-05-barra.webp", label: "Barra", contain: true },
      { src: "assets/fla-05-verso.webp", label: "Verso", contain: true }
    ] },
  { id: "calca-flare-cj-azul-risquinhos", code: "FLA-06", category: "Moda Feminina", femType: "Calça Flare", brand: "", noun: "Calça flare feminina", model: "CJ Jeans azul escura com risquinhos", color: "azul escuro", sizes: [36], price: 130, square: true,
    keywords: "moda feminina feminino calca flare jeans feminina cj jeans azul escura escuro risquinhos riscos",
    imgs: [
      { src: "assets/fla-modelo-cj-risquinhos.webp", label: "Modelo", contain: true },
      { src: "assets/fla-06-frente.webp", label: "Frente", contain: true },
      { src: "assets/fla-06-barra.webp", label: "Barra", contain: true },
      { src: "assets/fla-06-verso.webp", label: "Verso", contain: true }
    ] },

  /* Infantil (29/12 noite): entrada nova na inicial, grade
     Calças/Tênis igual Masculina/Feminina. INF-01 é a calça
     preta corte comum infantil 40 (R$ 70, sem modelo: peça
     limpa fundo claro primeiro, detalhes reais depois). O
     tênis infantil é o TEN-29 já existente, mesmo código/
     estoque via infType — baixa vale nos dois lugares. */
  { id: "calca-infantil-preta-corte-comum", code: "INF-01", category: "Infantil", infType: "Calças", brand: "", noun: "Calça infantil", model: "preta corte comum", color: "preto", sizes: [40], price: 70, square: true,
    keywords: "infantil crianca kids calca preta preto corte comum reta",
    imgs: [
      { src: "assets/inf-01-frente.webp", label: "Frente", contain: true },
      { src: "assets/inf-01-barra.webp", label: "Barra", contain: true },
      { src: "assets/inf-01-verso.webp", label: "Verso", contain: true }
    ] },

  /* Cuecas (02/01/2027): categoria nova na página inicial,
     código CUE, qualquer uma R$ 35, 1 de cada na ordem em
     que o Felipe mandou (M, G, GG, XG1, XG2). Foto da
     embalagem na mesa, quadrada em WebP, sem alterar peça,
     logo nem cor (só luz/enquadramento; as deitadas foram
     giradas). CUE-07 é Falcon cinza GG. A Falke GG era só
     foto de modelo da embalagem, não é item (Felipe,
     02/01): CUE-10 removida, ficam 15 cuecas, sem
     renumerar os outros códigos. Selo NOVIDADE na
     categoria até 09/01/2027. */
  { id: "cueca-somellos-preta-m", code: "CUE-01", category: "Cuecas", brand: "Somellos", noun: "Cueca boxer", model: "preta", color: "preto", sizes: ["M"], price: 35, square: true,
    keywords: "cueca cuecas boxer somellos preta preto masculina microfibra",
    imgs: [{ src: "assets/cue-01-somellos-preta-m.webp", label: "" }] },
  { id: "cueca-somellos-vermelha-m", code: "CUE-02", category: "Cuecas", brand: "Somellos", noun: "Cueca boxer", model: "vermelha", color: "vermelho", sizes: ["M"], price: 35, square: true,
    keywords: "cueca cuecas boxer somellos vermelha vermelho masculina algodao",
    imgs: [{ src: "assets/cue-02-somellos-vermelha-m.webp", label: "" }] },
  { id: "cueca-somellos-azul-marinho-m", code: "CUE-03", category: "Cuecas", brand: "Somellos", noun: "Cueca boxer", model: "azul marinho", color: "marinho", sizes: ["M"], price: 35, square: true,
    keywords: "cueca cuecas boxer somellos azul marinho masculina algodao",
    imgs: [{ src: "assets/cue-03-somellos-azul-marinho-m.webp", label: "" }] },
  { id: "cueca-somellos-cinza-g", code: "CUE-04", category: "Cuecas", brand: "Somellos", noun: "Cueca boxer", model: "cinza", color: "cinza", sizes: ["G"], price: 35, square: true,
    keywords: "cueca cuecas boxer somellos cinza masculina microfibra",
    imgs: [{ src: "assets/cue-04-somellos-cinza-g.webp", label: "" }] },
  { id: "cueca-somellos-azul-marinho-gg", code: "CUE-05", category: "Cuecas", brand: "Somellos", noun: "Cueca boxer", model: "azul marinho", color: "marinho", sizes: ["GG"], price: 35, square: true,
    keywords: "cueca cuecas boxer somellos azul marinho masculina algodao",
    imgs: [{ src: "assets/cue-05-somellos-azul-marinho-gg.webp", label: "" }] },
  { id: "cueca-somellos-azul-gg", code: "CUE-06", category: "Cuecas", brand: "Somellos", noun: "Cueca boxer", model: "azul", color: "azul", sizes: ["GG"], price: 35, square: true,
    keywords: "cueca cuecas boxer somellos azul masculina algodao",
    imgs: [{ src: "assets/cue-06-somellos-azul-gg.webp", label: "" }] },
  { id: "cueca-falcon-cinza-gg", code: "CUE-07", category: "Cuecas", brand: "Falcon", noun: "Cueca", model: "cinza", color: "cinza", sizes: ["GG"], price: 35, square: true,
    keywords: "cueca cuecas falcon cinza masculina",
    imgs: [{ src: "assets/cue-07-falcon-cinza-gg.webp", label: "" }] },
  { id: "cueca-somellos-preta-gg", code: "CUE-08", category: "Cuecas", brand: "Somellos", noun: "Cueca boxer", model: "preta", color: "preto", sizes: ["GG"], price: 35, square: true,
    keywords: "cueca cuecas boxer somellos preta preto masculina microfibra",
    imgs: [{ src: "assets/cue-08-somellos-preta-gg.webp", label: "" }] },
  { id: "cueca-somellos-vinho-gg", code: "CUE-09", category: "Cuecas", brand: "Somellos", noun: "Cueca boxer", model: "vinho", color: "vinho", sizes: ["GG"], price: 35, square: true,
    keywords: "cueca cuecas boxer somellos vinho bordo masculina microfibra",
    imgs: [{ src: "assets/cue-09-somellos-vinho-gg.webp", label: "" }] },
  { id: "cueca-somellos-preta-xg1", code: "CUE-11", category: "Cuecas", brand: "Somellos", noun: "Cueca boxer", model: "preta", color: "preto", sizes: ["XG1"], price: 35, square: true,
    keywords: "cueca cuecas boxer somellos preta preto masculina microfibra exg1 plus",
    imgs: [{ src: "assets/cue-11-somellos-preta-xg1.webp", label: "" }] },
  { id: "cueca-somellos-azul-marinho-xg1", code: "CUE-12", category: "Cuecas", brand: "Somellos", noun: "Cueca boxer", model: "azul marinho", color: "marinho", sizes: ["XG1"], price: 35, square: true,
    keywords: "cueca cuecas boxer somellos azul marinho masculina microfibra exg1 plus",
    imgs: [{ src: "assets/cue-12-somellos-azul-marinho-xg1.webp", label: "" }] },
  { id: "cueca-somellos-azul-marinho-vermelho-xg1", code: "CUE-13", category: "Cuecas", brand: "Somellos", noun: "Cueca boxer", model: "azul marinho/vermelho", color: "marinho/vermelho", sizes: ["XG1"], price: 35, square: true,
    keywords: "cueca cuecas boxer somellos azul marinho vermelho masculina microfibra exg1 plus",
    imgs: [{ src: "assets/cue-13-somellos-azul-marinho-vermelho-xg1.webp", label: "" }] },
  { id: "cueca-somellos-verde-xg1", code: "CUE-14", category: "Cuecas", brand: "Somellos", noun: "Cueca boxer", model: "verde", color: "verde", sizes: ["XG1"], price: 35, square: true,
    keywords: "cueca cuecas boxer somellos verde masculina microfibra exg1 plus",
    imgs: [{ src: "assets/cue-14-somellos-verde-xg1.webp", label: "" }] },
  { id: "cueca-somellos-vinho-xg1", code: "CUE-15", category: "Cuecas", brand: "Somellos", noun: "Cueca boxer", model: "vinho", color: "vinho", sizes: ["XG1"], price: 35, square: true,
    keywords: "cueca cuecas boxer somellos vinho bordo masculina microfibra exg1 plus",
    imgs: [{ src: "assets/cue-15-somellos-vinho-xg1.webp", label: "" }] },
  { id: "cueca-somellos-preta-xg2", code: "CUE-16", category: "Cuecas", brand: "Somellos", noun: "Cueca boxer", model: "preta", color: "preto", sizes: ["XG2"], price: 35, square: true,
    keywords: "cueca cuecas boxer somellos preta preto masculina microfibra exg2 plus",
    imgs: [{ src: "assets/cue-16-somellos-preta-xg2.webp", label: "" }] }
];
