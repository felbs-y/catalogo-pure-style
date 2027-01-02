/* Catálogo Pure Style — APLICATIVO (visual, filtros, sacola,
   banner, recentes). Os dados dos produtos moram em
   assets/dados.js e só baixam sob demanda (ensureData):
   entrar numa categoria, buscar, abrir
   favoritos/sacola, rolar até os recentes ou link de item.
   Este arquivo também não baixa na abertura: o arranque no
   index.html só chama ele depois que a página terminou de
   abrir (tempo ocioso) ou no primeiro toque da pessoa —
   a capa (caramelo + grade de categorias) abre sozinha.
   A CADA edição deste arquivo, trocar o ?v= do app.js no
   arranque do index.html.

   DUAS VERSÕES, UMA BASE SÓ (31/12/2026): PS_LOJA vem do
   index.html. false (aqui no Muse) = vendedoras, só
   navegar e ver itens — sem sacolinha, favoritos, cupom
   nem WhatsApp: nada disso monta nem abre. true (site da
   loja no GitHub Pages, gerado por
   gerar-github-pages-export.py a partir desta mesma base)
   = compra completa. Item/foto/tamanho/preço mora no
   dados.js e vale pros dois; nunca duplicar regra de
   compra fora daqui, senão as versões divergem.
   Vendedoras enxuta (31/12/2026): sem banner/carrossel,
   recentes nem feedbacks — nada disso monta, passa sozinho
   ou baixa foto aqui; só categorias e produtos. */
var PS_LOJA = window.PS_LOJA === true;

/* Antes dos dados chegarem, listas vazias: a capa, o banner
   e a grade de categorias funcionam sem produto nenhum.
   dados.js redefine PRECO/PROMOS/SWATCH/ITEMS ao chegar. */
var PRECO = 250;
var PROMOS = [];
var SWATCH = {};
var ITEMS = [];
var dataReady = false;
var dataLoading = false;
var dataQueue = [];
function ensureData(cb) {
  if (dataReady) { if (cb) cb(); return; }
  if (cb) dataQueue.push(cb);
  if (dataLoading) return;
  dataLoading = true;
  loadDataAttempt(1);
}
var dataAttempts = 0;
function loadDataAttempt(attempt) {
  dataAttempts = attempt;
  var s = document.createElement("script");
  s.src = "assets/dados.js?v=20270102-2" + (attempt > 1 ? "&r=" + attempt : "");
  s.async = true;
  if ("fetchPriority" in s) s.fetchPriority = "high";
  var dataTimer = setTimeout(function () {
    if (!dataReady) s.onerror();
  }, 12000);
  s.onload = function () {
    clearTimeout(dataTimer);
    if (dataReady) return;
    dataLoading = false;
    dataReady = true;
    initData();
    var queue = dataQueue;
    dataQueue = [];
    queue.forEach(function (fn) { fn(); });
  };
  s.onerror = function () {
    clearTimeout(dataTimer);
    if (dataReady) return;
    /* Falhou ou travou: tenta de novo sozinho, sem recarregar
       a página e sem perder o toque que pediu a categoria. */
    if (dataAttempts < 4) {
      setTimeout(function () {
        loadDataAttempt(dataAttempts + 1);
      }, dataAttempts * 1000);
      return;
    }
    dataLoading = false;
    /* Aviso sempre visível: sem ele, dados que não baixam
       (ex.: cópia hospedada sem a pasta assets/) deixavam a
       categoria vazia em silêncio. O próximo toque tenta de
       novo (dataLoading já voltou a false). */
    var hint = document.getElementById("loading-hint");
    if (!hint) {
      var home = document.getElementById("home-categories");
      if (home) {
        hint = document.createElement("p");
        hint.className = "loading-hint";
        hint.id = "loading-hint";
        home.appendChild(hint);
      }
    }
    if (hint) hint.textContent = "Não carregou agora — confere a internet e toca de novo.";
    var rc = document.getElementById("result-count");
    if (rc && /Carregando produtos/.test(rc.textContent)) {
      rc.innerHTML = "<strong>Não carregou agora</strong> — confere a internet e toca na categoria de novo.";
    }
  };
  document.head.appendChild(s);
}
/* Dados chegaram: normaliza os itens, remonta filtros,
   recentes, favoritos e sacola salva (só agora dá pra
   validar a sacola contra o catálogo — antes disso ela
   fica guardada no aparelho, sem ser apagada). */
function initData() {
  normalizeItems();
  computePerfumeGenders();
  addItemCategories();
  computeRecentItems();
  buildCategoryChips();
  buildShirtModelChips();
  buildTeamChips();
  buildGlassesModelChips();
  buildShortsModelChips();
  buildAccessoryOptionChips();
  buildPerfumeTypeChips();
  buildPerfumeGenderChips();
  buildCalcaTypeChips();
  buildTenisAudienceChips();
  buildBrandChips();
  buildSizeChips();
  syncFilterVisibility();
  /* Favoritos/sacola só existem na loja. */
  if (PS_LOJA) {
    syncFavCount();
    restoreCart();
    syncCart();
  }
  var hint = document.getElementById("loading-hint");
  if (hint) hint.remove();
  openFromHash();
}

/* Tênis antigos não declaram category/price/imgs: assumem
   categoria Tênis, R$ 250 e a foto única de img. Item novo de
   qualquer categoria declara os três campos. */
function normalizeItems() {
  ITEMS.forEach(function (item, idx) {
    if (!item.category) item.category = "Tênis";
    if (!item.price) item.price = PRECO;
    if (!item.imgs) item.imgs = [{ src: item.img, label: "" }];
    item.img = item.imgs[0].src;
    /* Posição guardada: abrir o item e ordenar a grade não
       precisam varrer a lista inteira a cada card. */
    item._idx = idx;
  });
}

/* Nome grande do card/detalhe/carrinho e nome completo da
   mensagem: boné e chinelo viram "Boné"/"Chinelo" +
   complemento, com a marca no nome completo ("Boné Lacoste",
   "Chinelo Havaianas"); acessório declara o noun da peça
   ("Cinto Gucci fivela dourada") pra categoria aceitar
   outras peças depois; tênis segue marca + modelo. */
function cardName(item) {
  if (item.noun) return item.noun + (item.model ? " " + item.model : "");
  if (item.category === "Bonés") return "Boné" + (item.model ? " " + item.model : "");
  if (item.category === "Chinelos") return "Chinelo" + (item.model ? " " + item.model : "");
  return item.model;
}
function fullName(item) {
  if (item.noun) {
    return item.noun + (item.brand ? " " + item.brand : "") + (item.model ? " " + item.model : "");
  }
  if (item.category === "Bonés") {
    return "Boné " + item.brand + (item.model ? " " + item.model : "");
  }
  if (item.category === "Chinelos") {
    return "Chinelo " + item.brand + (item.model ? " " + item.model : "");
  }
  return item.brand + " " + item.model;
}

/* Estoque a pronta entrega: 1 unidade por tamanho é a regra;
   item.stock declara só as exceções (ex.: { 39: 2 }). */
function stockOf(item, size) {
  return (item.stock && item.stock[size]) || 1;
}
/* Esgotado por tamanho: item.soldOut lista os tamanhos vendidos
   (número, letra ou fechamento), como valor solto ou como
   { size, since } com a data da venda pros 7 dias. Ligar =
   adicionar a entrada; desligar (arrependimento/troca) = tirar. */
function soldOutSizes(item) {
  if (!item.soldOut) return [];
  return item.soldOut.map(function (entry) {
    return entry && typeof entry === "object" ? entry.size : entry;
  });
}
function isSoldOut(item, size) {
  return soldOutSizes(item).indexOf(size) !== -1;
}
function availableSizes(item) {
  return item.sizes.filter(function (s) { return !isSoldOut(item, s); });
}
function isItemSoldOut(item) {
  return item.sizes.length > 0 && availableSizes(item).length === 0;
}
/* Boné não tem tamanho: o que se escolhe é o fechamento. */
function sizeNoun(item) {
  return item.category === "Bonés" ? "fechamento"
    : item.category === "Perfumes e Cremes" ? "frasco" : "tamanho";
}
/* Item de cheiro (perfume, creme corporal, body splash) só
   tem frasco e não leva descrição de cor (diferente das
   roupas): onde os outros itens mostram a cor, ele mostra
   só o frasco, como informação. */
function isPerfume(item) {
  return item.category === "Perfumes e Cremes";
}
/* Tipos dentro de Perfumes e Cremes, na ordem do seletor.
   Body Splash entra mesmo sem item (lote a caminho); os
   gêneros de cada tipo saem dos itens cadastrados, então
   Masculino/Feminino só aparece quando houver os dois. */
var PERFUME_TYPES = ["Perfumes", "Cremes", "Body Splash"];
var PERFUME_GENDERS = {};
function computePerfumeGenders() {
  PERFUME_TYPES.forEach(function (type) {
    PERFUME_GENDERS[type] = ["Masculino", "Feminino"].filter(function (gender) {
      return ITEMS.some(function (item) {
        return isPerfume(item) && item.perfumeType === type &&
          item.perfumeGender === gender;
      });
    });
  });
}
function perfumeGendersIn(type) {
  return PERFUME_GENDERS[type] || [];
}
/* O item passa no tipo + gênero escolhidos? "Todas" (a
   caixinha Opções ainda sem tipo selecionado) mostra tudo
   da categoria. Gênero só filtra quando o tipo tem os dois;
   item sem gênero declarado passa em qualquer um. */
/* Calças unificada (Felipe, 30/12): uma categoria só, com
   tipo dentro dela — Masculina corte padrão (CAL-01 a 09),
   Flare feminina (FLA-01 a 06) e Infantil (INF-01). A flare
   e a infantil nasceram com category própria ("Moda
   Feminina"/"Infantil", via femType/infType) e continuam o
   mesmo registro: código, preço, estoque, baixa e esgotado
   valem em todo lugar, sem duplicar item. Tipo futuro
   (legging, moletom masculina, balão masculina) entra
   declarando calcaType no item e o nome em CALCA_TYPES. */
var CALCA_TYPES = ["Masculina corte padrão", "Flare feminina", "Infantil"];
function calcaTypeOf(item) {
  if (item.calcaType) return item.calcaType;
  if (item.femType === "Calça Flare") return "Flare feminina";
  if (item.infType === "Calças") return "Infantil";
  if (item.category === "Calças") return "Masculina corte padrão";
  return null;
}
function isCalca(item) { return !!calcaTypeOf(item); }
/* Categoria que a pessoa vê: flare/infantil são Calças. */
function effectiveCategory(item) {
  return isCalca(item) ? "Calças" : item.category;
}
function inCategory(item, category) {
  return category === "Todas" || effectiveCategory(item) === category;
}
/* Público do item, pro filtro Tudo/Masculina/Feminina/
   Infantil da inicial e pros botões dentro de Tênis:
   tênis unissex (femType "Tênis") aparece em Masculina e
   Feminina, Mizuno é masculino, TEN-29 é infantil, perfume
   segue o gênero dele e o resto do catálogo é masculino. */
function itemAudiences(item) {
  if (item.infType || item.category === "Infantil") return ["infantil"];
  if (item.femType === "Calça Flare") return ["feminina"];
  if (isPerfume(item)) {
    if (item.perfumeGender === "Feminino") return ["feminina"];
    if (item.perfumeGender === "Masculino") return ["masculina"];
    return ["masculina", "feminina"];
  }
  if (item.femType === "Tênis") return ["masculina", "feminina"];
  if (item.femType) return ["feminina"];
  return ["masculina"];
}
function itemInAudience(item, audience) {
  return audience === "tudo" ||
    itemAudiences(item).indexOf(audience) !== -1;
}
var AUDIENCE_LABELS = {
  tudo: "Tudo", masculina: "Masculina",
  feminina: "Feminina", infantil: "Infantil"
};
function perfumeSelectionMatches(item) {
  if (state.perfumeType === "Todas") return true;
  if (item.perfumeType !== state.perfumeType) return false;
  if (perfumeGendersIn(state.perfumeType).length < 2) return true;
  return !item.perfumeGender || item.perfumeGender === state.perfumeGender;
}
/* Rótulo do frasco a partir do sizes[0]: perfume 50ml,
   creme corporal 250ml. */
function bottleLabel(item) {
  return "Frasco de " + item.sizes[0];
}
function itemDescriptor(item) {
  return isPerfume(item) ? "frasco de " + item.sizes[0] : item.color;
}
function unitWord(n) {
  return n === 1 ? "unidade" : "unidades";
}
function money(v) {
  return "R$ " + v.toFixed(2).replace(".", ",");
}
/* Preço curto da mensagem e do botão verde: sem ",00" quando
   é valor redondo (R$ 250); com centavos, igual ao money. */
function moneyShort(v) {
  return Number.isInteger(v) ? "R$ " + v : money(v);
}
function norm(s) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}
function swatches(color) {
  var parts = color.split("/");
  var html = '<span class="swatches" aria-hidden="true">';
  for (var i = 0; i < parts.length; i++) {
    var hex = SWATCH[parts[i].trim()] || "#999";
    html += '<span class="swatch" style="background:' + hex + '"></span>';
  }
  return html + "</span>";
}

/* Oferta: só com preço anterior real maior que o atual. */
function hasOffer(item) {
  return typeof item.oldPrice === "number" && item.oldPrice > item.price;
}
/* Selo/ordenação de oferta não valem pra item todo esgotado. */
function isOfferLive(item) {
  return hasOffer(item) && !isItemSoldOut(item);
}
function offerPct(item) {
  return Math.round((1 - item.price / item.oldPrice) * 100);
}

/* Novidade primeiro: dentro de cada categoria, o código maior
   (cadastro mais recente) aparece no topo — TEN-27 antes do
   TEN-26, BON-10 antes do BON-09 — e item futuro com o próximo
   código entra no topo sozinho. Em Todos, cada categoria mantém
   seu bloco (na ordem em que a categoria entrou no catálogo)
   com as novidades dela primeiro. Oferta ativa fica acima de
   tudo, inclusive das novidades; entre ofertas vale a mesma
   ordem de novidade. */
/* Ordem dos blocos em Todos e dos chips de categoria: a mesma
   da página inicial. Categoria futura fora da lista entra no
   fim, na ordem em que aparecer nos itens. */
var CATEGORY_ORDER = ["Tênis", "Camisetas", "Calças", "Shorts", "Óculos", "Acessórios", "Meias", "Cuecas", "Chinelos", "Bonés", "Perfumes e Cremes"];
function addItemCategories() {
  ITEMS.forEach(function (item) {
    var cat = effectiveCategory(item);
    if (CATEGORY_ORDER.indexOf(cat) === -1) {
      CATEGORY_ORDER.push(cat);
    }
  });
}
function codeNumber(item) {
  var match = /-(\d+)$/.exec(item.code || "");
  return match ? parseInt(match[1], 10) : 0;
}
function newestFirst(a, b) {
  var offerDiff = (isOfferLive(a) ? 0 : 1) - (isOfferLive(b) ? 0 : 1);
  if (offerDiff) return offerDiff;
  var categoryDiff =
    CATEGORY_ORDER.indexOf(effectiveCategory(a)) -
    CATEGORY_ORDER.indexOf(effectiveCategory(b));
  if (categoryDiff) return categoryDiff;
  return codeNumber(b) - codeNumber(a) || b._idx - a._idx;
}
function priceHtml(item) {
  if (!hasOffer(item)) return '<span class="price-now">' + money(item.price) + "</span>";
  return '<span class="price-old">de ' + money(item.oldPrice) + "</span>" +
    '<span class="price-now">por ' + money(item.price) + "</span>";
}
function priceText(item) {
  return hasOffer(item)
    ? "de " + money(item.oldPrice) + " por " + money(item.price)
    : money(item.price);
}

/* Endereço próprio do item: "#<categoria>/<id>", com a
   categoria sem acento (Tênis -> tenis, Bonés -> bones, e
   qualquer categoria futura entra do mesmo jeito). */
function categorySlug(category) {
  return norm(category).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
function itemHash(item) {
  return "#" + categorySlug(item.category) + "/" + item.id;
}

/* Guardar no aparelho da pessoa (favoritos e sacolinha):
   localStorage primeiro, pra continuar salvo toda vez que ela
   entrar na página; se a moldura/navegador bloquear, cai pro
   sessionStorage (vale enquanto a aba estiver aberta); se
   bloquear os dois, vale só nesta visita, sem quebrar nada. */
function storageGet(key) {
  try {
    var value = window.localStorage.getItem(key);
    if (value !== null) return value;
  } catch (e) {}
  try { return window.sessionStorage.getItem(key); } catch (e) { return null; }
}
function storageSet(key, value) {
  try { window.localStorage.setItem(key, value); return; } catch (e) {}
  try { window.sessionStorage.setItem(key, value); } catch (e) {}
}

/* Favoritos da pessoa: ids guardados no aparelho dela.
   Item que sair do catálogo some da lista sozinho. */
var FAV_KEY = "pure-style-favoritos";
var favorites = [];
try {
  var savedFavs = PS_LOJA ? JSON.parse(storageGet(FAV_KEY) || "[]") : [];
  if (Array.isArray(savedFavs)) {
    favorites = savedFavs.filter(function (id) { return typeof id === "string"; });
  }
} catch (e) { favorites = []; }
function saveFavorites() {
  storageSet(FAV_KEY, JSON.stringify(favorites));
}
function isFavorite(item) {
  return favorites.indexOf(item.id) !== -1;
}
function favoriteItems() {
  return favorites
    .map(function (id) { return findItemById(id); })
    .filter(Boolean);
}
function findItemById(id) {
  for (var i = 0; i < ITEMS.length; i++) {
    if (ITEMS[i].id === id) return ITEMS[i];
  }
  return null;
}

var state = { query: "", category: "Todas", audience: "tudo", calcaType: "Todas", tenisAudience: "Todos", shirtModel: "Todos", teamCollar: "Todas", team: "Todos", glassesModel: "Todos", shortsModel: "Todos", accessoryOption: "Todas", perfumeType: "Todas", perfumeGender: "Masculino", brand: "Todas", size: null };

/* Velocidade (regra do Felipe, 23/12): a página vai ter
   centenas de fotos, então nada pesado baixa sem a pessoa
   pedir. Foto grande só ao abrir o detalhe/zoom; banner e
   galeria só adiantam a próxima foto em tempo ocioso do
   aparelho e nunca no modo de economia de dados. */
var conexao = navigator.connection || {};
var dataSaver = !!conexao.saveData;
/* Rede bem lenta (2g/economia de dados): nada de adiantar foto
   nem banner passando sozinho baixando foto atrás de foto —
   cada foto baixa só quando a pessoa pede/chega nela. */
var slowNet = dataSaver || /(^|-)2g$/.test(conexao.effectiveType || "");
function onIdle(fn, timeout) {
  if (window.requestIdleCallback) {
    return window.requestIdleCallback(fn, { timeout: timeout || 1500 });
  }
  return setTimeout(fn, 600);
}
function cancelIdle(id) {
  if (window.cancelIdleCallback) window.cancelIdleCallback(id);
  else clearTimeout(id);
}
var prefetched = {};
function prefetchImage(src) {
  if (slowNet || !src || prefetched[src]) return;
  prefetched[src] = 1;
  var img = new Image();
  img.decoding = "async";
  if ("fetchPriority" in img) img.fetchPriority = "low";
  img.src = src;
}

/* Capas das categorias e prints de feedback moram no HTML sem
   src (data-lazy-src): só baixam quando a pessoa abre a seção
   ou rola até perto. Antes era loading=lazy, mas navegador
   antigo ignora o atributo e baixava tudo na abertura — era
   parte do peso no celular fraco. Sem IntersectionObserver
   (navegador muito antigo), carrega tudo de uma vez. */
/* Nas vendedoras, só as capas das categorias: os prints de
   feedback nem entram na fila de download. */
var lazyImgs = document.querySelectorAll(
  PS_LOJA ? "img[data-lazy-src]" : ".category-fg[data-lazy-src]");
function loadLazyImg(img) {
  var src = img.getAttribute("data-lazy-src");
  if (!src) return;
  img.removeAttribute("data-lazy-src");
  img.src = src;
}
if (window.IntersectionObserver) {
  var lazyObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      lazyObserver.unobserve(entry.target);
      loadLazyImg(entry.target);
    });
  }, { rootMargin: "200px 0px" });
  Array.prototype.forEach.call(lazyImgs, function (img) {
    lazyObserver.observe(img);
  });
} else {
  Array.prototype.forEach.call(lazyImgs, loadLazyImg);
}

var grid = document.getElementById("grid");
var empty = document.getElementById("empty");
var resultCount = document.getElementById("result-count");
var clearBtn = document.getElementById("clear-filters");

/* Busca combinada (pedido do Felipe, 23/12): cada palavra
   digitada precisa casar com o item (E lógico), sem acento nem
   caixa, olhando código, marca, modelo, cor e categoria — ex.:
   "Mizuno branco" só traz Mizuno com branco na cor, "New
   Balance branco", "Air Force preto", "boné preto" e "chinelo
   havaianas" funcionam do mesmo jeito. Palavra que é um
   tamanho existente filtra pelo tamanho disponível ("Nike rosa
   37"; "39" também acha o chinelo 39/40 e "39/40" acha quem tem
   39 ou 40). Código vale com ou sem hífen (TEN-02, ten02, ten
   02). Palavra de ligação ("tamanho", "cor", "de", "com"...)
   não filtra nada, cor no feminino casa com o masculino do
   cadastro ("branca" acha branco) e começo de palavra já
   filtra enquanto a pessoa digita ("miz bran"). */
var SEARCH_STOPWORDS = {
  tamanho: 1, tam: 1, numero: 1, num: 1, n: 1, cor: 1, modelo: 1,
  marca: 1, codigo: 1, cod: 1, de: 1, do: 1, da: 1, dos: 1, das: 1,
  em: 1, no: 1, na: 1, nos: 1, nas: 1, com: 1, pra: 1, para: 1,
  por: 1, um: 1, uma: 1, uns: 1, umas: 1, e: 1, quero: 1, tem: 1
};
var COLOR_SYNONYMS = {
  branco: "branca white", preto: "preta black", rosa: "pink",
  azul: "blue", vermelho: "vermelha red", verde: "green",
  cinza: "gray grey", marrom: "brown", bege: "beige",
  roxo: "roxa purple", dourado: "dourada gold", prata: "silver",
  marinho: "marinha navy", caramelo: "caramel", bordo: "vinho"
};
function searchTokens(query) {
  var tokens = [];
  norm(query || "")
    .replace(/[^a-z0-9\s\-\/]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .forEach(function (raw) {
      /* Código (ten-02) e tamanho combinado (39/40) ficam
         inteiros; o resto quebra no hífen/barra ("preto/branco"
         e "verde-água" viram duas palavras combinadas). */
      var parts = /^[a-z]{2,4}-\d+$/.test(raw) || /^\d{2}\/\d{2}$/.test(raw)
        ? [raw]
        : raw.split(/[-\/]/).filter(Boolean);
      parts.forEach(function (part) {
        if (!SEARCH_STOPWORDS[part]) tokens.push(part);
      });
    });
  return tokens;
}
/* Palavra é tamanho quando algum item tem esse tamanho
   disponível: número de dois dígitos (37), combinado (39/40),
   letra de roupa (M, G, GG...) ou fechamento por extenso
   (regulagem). Modelo numérico que não é tamanho (14, 18,
   9060) continua buscando no nome. */
function sizeTokenMatches(item, token) {
  var parts = token.split("/");
  return availableSizes(item).some(function (s) {
    var str = norm(String(s));
    if (str === token) return true;
    var sizeParts = str.split("/");
    return parts.some(function (p) { return sizeParts.indexOf(p) !== -1; });
  });
}
function isSizeToken(token) {
  var letterSize = /^(pp|p|m|g|gg|xg|xgg)$/.test(token);
  if (!letterSize && !/^\d{2}(\/\d{2})?$/.test(token) && token.length <= 2) return false;
  return ITEMS.some(function (item) { return sizeTokenMatches(item, token); });
}
/* Termo digitado já classificado (texto x tamanho), guardado
   pra não reclassificar a cada item da grade. */
var parsedQuery = { raw: null, tokens: [] };
function currentSearchTokens() {
  if (parsedQuery.raw !== state.query) {
    parsedQuery = {
      raw: state.query,
      tokens: searchTokens(state.query).map(function (token) {
        return { value: token, isSize: isSizeToken(token) };
      })
    };
  }
  return parsedQuery.tokens;
}
/* Palavras buscáveis do item, com variantes: singular
   (bonés -> boné), feminino da cor (branco -> branca) e
   sinônimo em inglês (branco -> white). Fechamento do boné
   entra como palavra (velcro, regulagem, dry fit). */
function itemSearchWords(item) {
  if (item._searchWords) return item._searchWords;
  var raw = [
    /* Item de cheiro busca pelo tipo (Perfumes/Cremes/Body
       Splash), não pelo nome da categoria: "creme" só traz
       creme, "perfume" só traz perfume. */
    item.perfumeType || item.category, item.shirtModel || "", item.team || "", item.teamCollar || "", item.glassesModel || "", item.shortsModel || "", item.accessoryOption || "", item.perfumeGender || "",
    item.perfumeType ? "fragrancia cheiro" : "", item.femType ? "moda feminina feminino " + item.femType : "", item.infType ? "infantil crianca kids " + item.infType : "", isCalca(item) ? "calcas calca " + calcaTypeOf(item) : "", itemAudiences(item).join(" "), item.brand, item.model, cardName(item),
    fullName(item), item.color, item.code, item.keywords || "",
    /* Street é oversized mesmo quando o nome não traz a
       palavra (ex.: STR-01): busca por oversized acha todas. */
    (item.category === "Camisetas" && item.shirtModel === "Street")
      ? "oversized modelagem caimento solto skatista" : "",
    item.code.replace("-", ""),
    norm(item.brand).replace(/\s+/g, ""),
    norm(item.model).replace(/[^a-z0-9]+/g, ""),
    availableSizes(item).join(" ")
  ].join(" ");
  var seen = {};
  var words = [];
  function add(word) {
    if (word && !seen[word]) { seen[word] = 1; words.push(word); }
  }
  norm(raw).split(/[^a-z0-9]+/).filter(Boolean).forEach(function (word) {
    add(word);
    if (word.length > 3 && word.slice(-1) === "s") add(word.slice(0, -1));
    if (word.slice(-1) === "o") add(word.slice(0, -1) + "a");
    if (COLOR_SYNONYMS[word]) COLOR_SYNONYMS[word].split(" ").forEach(add);
  });
  item._searchWords = words;
  return words;
}
function tokenMatchesItem(item, token) {
  if (token.isSize) return sizeTokenMatches(item, token.value);
  var value = token.value;
  if (value.indexOf("-") !== -1) {
    var code = norm(item.code);
    return code.indexOf(value) === 0 ||
      code.replace("-", "").indexOf(value.replace("-", "")) === 0;
  }
  var numeric = /^\d+$/.test(value);
  return itemSearchWords(item).some(function (word) {
    if (numeric) {
      /* Número curto só casa inteiro ("14" é o Prophecy 14,
         não qualquer tamanho com 1 ou 4); de 3 dígitos pra
         cima o começo já filtra ("906" acha o 9060). */
      return word === value || (value.length >= 3 && word.indexOf(value) === 0);
    }
    return word.indexOf(value) === 0 ||
      (value.length >= 4 && word.indexOf(value) !== -1);
  });
}
function matchesQuery(item) {
  return currentSearchTokens().every(function (token) {
    return tokenMatchesItem(item, token);
  });
}
function matches(item) {
  if (!inCategory(item, state.category)) return false;
  if (!itemInAudience(item, state.audience)) return false;
  if (state.category === "Calças" && state.calcaType !== "Todas" && calcaTypeOf(item) !== state.calcaType) return false;
  if (state.category === "Tênis" && state.tenisAudience !== "Todos" && !itemInAudience(item, state.tenisAudience)) return false;
  if (state.shirtModel !== "Todos" && item.shirtModel !== state.shirtModel) return false;
  if (state.shirtModel === "Time" && state.teamCollar !== "Todas" && item.teamCollar !== state.teamCollar) return false;
  if (state.shirtModel === "Time" && state.team !== "Todos" && item.team !== state.team) return false;
  if (state.glassesModel !== "Todos" && item.glassesModel !== state.glassesModel) return false;
  if (state.shortsModel !== "Todos" && item.shortsModel !== state.shortsModel) return false;
  if (state.accessoryOption !== "Todas" && item.accessoryOption !== state.accessoryOption) return false;
  if (state.category === "Perfumes e Cremes" && !perfumeSelectionMatches(item)) return false;
  if (state.brand !== "Todas" && item.brand !== state.brand) return false;
  if (state.size !== null && availableSizes(item).indexOf(state.size) === -1) return false;
  return matchesQuery(item);
}
/* Base dos chips de Modelo/Marca/Tamanho: o que a categoria +
   o termo buscado trazem, antes de refinar. É daí que saem as
   opções — buscar "Mizuno branco" oferece só os tamanhos que
   os Mizunos brancos têm. Em Camisetas a cascata é Modelo >
   Marca > Tamanho: as marcas saem só do modelo escolhido
   (modelBaseItems) e os tamanhos, da marca escolhida. No
   modelo Time a cascata é Modelo > Gola > Time > Tamanho,
   sem Marca (Felipe, 24/12). */
function queryBaseItems() {
  return ITEMS.filter(function (item) {
    return inCategory(item, state.category) && matchesQuery(item);
  });
}
function modelBaseItems() {
  return queryBaseItems().filter(function (item) {
    return (state.shirtModel === "Todos" || item.shirtModel === state.shirtModel) &&
      (state.shirtModel !== "Time" || state.teamCollar === "Todas" || item.teamCollar === state.teamCollar) &&
      (state.shirtModel !== "Time" || state.team === "Todos" || item.team === state.team) &&
      (state.glassesModel === "Todos" || item.glassesModel === state.glassesModel) &&
      (state.shortsModel === "Todos" || item.shortsModel === state.shortsModel) &&
      (state.accessoryOption === "Todas" || item.accessoryOption === state.accessoryOption) &&
      (state.category !== "Perfumes e Cremes" || perfumeSelectionMatches(item)) &&
      itemInAudience(item, state.audience) &&
      (state.category !== "Calças" || state.calcaType === "Todas" || calcaTypeOf(item) === state.calcaType) &&
      (state.category !== "Tênis" || state.tenisAudience === "Todos" || itemInAudience(item, state.tenisAudience));
  });
}
/* Modelos de camiseta presentes na base, na ordem em que o
   Felipe apresentou (Street, Gola Polo, Time, Surf, Regata
   e Dryfit); modelo futuro
   fora da lista entra depois, em ordem alfabética. Só modelo
   com item na base vira chip — nada de Surf/Time vazios
   antes dos lotes chegarem. */
var SHIRT_MODEL_ORDER = ["Street", "Gola Polo", "Time", "Surf", "Regata", "Dryfit"];
function shirtModelsIn(base) {
  var models = [];
  base.forEach(function (i) {
    if (i.shirtModel && models.indexOf(i.shirtModel) === -1) models.push(i.shirtModel);
  });
  return models.sort(function (a, b) {
    var diff = SHIRT_MODEL_ORDER.indexOf(a) - SHIRT_MODEL_ORDER.indexOf(b);
    if (diff && SHIRT_MODEL_ORDER.indexOf(a) !== -1 && SHIRT_MODEL_ORDER.indexOf(b) !== -1) return diff;
    if (SHIRT_MODEL_ORDER.indexOf(a) !== -1) return -1;
    if (SHIRT_MODEL_ORDER.indexOf(b) !== -1) return 1;
    return a.localeCompare(b, "pt-BR");
  });
}

/* Modelos de óculos presentes na base, na ordem Plantaris,
   Juliette; modelo futuro fora da lista entra depois, em
   ordem alfabética. Só modelo com item na base vira chip. */
var GLASSES_MODEL_ORDER = ["Plantaris", "Juliette"];
function glassesModelsIn(base) {
  var models = [];
  base.forEach(function (i) {
    if (i.glassesModel && models.indexOf(i.glassesModel) === -1) models.push(i.glassesModel);
  });
  return models.sort(function (a, b) {
    var diff = GLASSES_MODEL_ORDER.indexOf(a) - GLASSES_MODEL_ORDER.indexOf(b);
    if (diff && GLASSES_MODEL_ORDER.indexOf(a) !== -1 && GLASSES_MODEL_ORDER.indexOf(b) !== -1) return diff;
    if (GLASSES_MODEL_ORDER.indexOf(a) !== -1) return -1;
    if (GLASSES_MODEL_ORDER.indexOf(b) !== -1) return 1;
    return a.localeCompare(b, "pt-BR");
  });
}

/* Modelos de shorts presentes na base, na ordem Jeans
   (novidade de 27/12), Tactel, Mauricinho; modelo futuro
   fora da lista entra depois, em ordem alfabética. Só
   modelo com item na base vira chip. */
var SHORTS_MODEL_ORDER = ["Jeans", "Tactel", "Mauricinho"];
function shortsModelsIn(base) {
  var models = [];
  base.forEach(function (i) {
    if (i.shortsModel && models.indexOf(i.shortsModel) === -1) models.push(i.shortsModel);
  });
  return models.sort(function (a, b) {
    var diff = SHORTS_MODEL_ORDER.indexOf(a) - SHORTS_MODEL_ORDER.indexOf(b);
    if (diff && SHORTS_MODEL_ORDER.indexOf(a) !== -1 && SHORTS_MODEL_ORDER.indexOf(b) !== -1) return diff;
    if (SHORTS_MODEL_ORDER.indexOf(a) !== -1) return -1;
    if (SHORTS_MODEL_ORDER.indexOf(b) !== -1) return 1;
    return a.localeCompare(b, "pt-BR");
  });
}

/* Opções de acessório presentes na base, na ordem Bag,
   Pochetes, Cintos; tipo futuro fora da lista entra depois,
   em ordem alfabética. Só opção com item na base vira chip —
   cadastrar o primeiro item de um tipo novo já cria o chip
   dele no filtro Opções, sem mexer no filtro. */
var ACCESSORY_OPTION_ORDER = ["Bag", "Pochetes", "Cintos", "Carteiras"];
function accessoryOptionsIn(base) {
  var options = [];
  base.forEach(function (i) {
    if (i.accessoryOption && options.indexOf(i.accessoryOption) === -1) options.push(i.accessoryOption);
  });
  return options.sort(function (a, b) {
    var diff = ACCESSORY_OPTION_ORDER.indexOf(a) - ACCESSORY_OPTION_ORDER.indexOf(b);
    if (diff && ACCESSORY_OPTION_ORDER.indexOf(a) !== -1 && ACCESSORY_OPTION_ORDER.indexOf(b) !== -1) return diff;
    if (ACCESSORY_OPTION_ORDER.indexOf(a) !== -1) return -1;
    if (ACCESSORY_OPTION_ORDER.indexOf(b) !== -1) return 1;
    return a.localeCompare(b, "pt-BR");
  });
}

/* Miniaturas em folhas (27/12): o link publicado tem limite
   de 500 arquivos e o catálogo bateu 502 com uma miniatura
   solta por foto. As capas moram juntas em folhas por
   categoria (assets/folha-<categoria>-N.webp, células de
   384x384, novidade primeiro, até ~12 células / ~90KB por
   folha): cards, sugeridos e sacola recortam a célula do
   item com posição calculada, reproduzindo o mesmo
   enquadramento de antes (cover, studio em 68%, quadrado
   e zoom). A célula de 384px cobre o card do celular
   (~170px, tela retina) com folga e deixa a folha ~40%
   mais leve que a de 512px. A foto grande (960px, WebP
   q75) só baixa quando a pessoa abre o detalhe/zoom.
   REGRA FIXA (Felipe, 29/12): TODA imagem do catálogo em
   WebP sempre, inclusive lotes futuros — nunca JPG/PNG.
   Foto de detalhe que passar de ~110KB desce pra 800px de
   largura (q78), e pra 720px se ainda passar de ~110KB
   (flare/meia, textura pesada): continua bem acima da
   largura da tela do celular. Folhas de miniatura em q70.
   Lote futuro: gerar a foto grande em assets/<nome>.webp
   (960px, q75; 800px/q78 se passar de ~110KB), encaixar a
   miniatura 384px numa célula livre da folha da categoria
   (ou folha nova) e registrar
   em THUMB_SPRITES — código -> [folha, coluna, linha],
   mais [largura, altura, deslocX, deslocY] quando a
   miniatura não for 384x384. Item sem registro cai pra
   foto grande no card: pesa mais, mas nunca quebra. */
var THUMB_CELL = 384;
var THUMB_SHEETS = [
  ["assets/folha-ten-1.webp", 4], ["assets/folha-ten-2.webp", 4],
  ["assets/folha-ten-3.webp", 4], ["assets/folha-bon-1.webp", 4],
  ["assets/folha-out-1.webp", 4], ["assets/folha-ace-1.webp", 4],
  ["assets/folha-ace-2.webp", 4], ["assets/folha-per-1.webp", 4],
  ["assets/folha-per-2.webp", 4], ["assets/folha-str-1.webp", 4],
  ["assets/folha-str-2.webp", 4], ["assets/folha-mei-1.webp", 4],
  ["assets/folha-mei-2.webp", 4], ["assets/folha-mei-3.webp", 4],
  ["assets/folha-mei-4.webp", 4], ["assets/folha-mei-5.webp", 2],
  ["assets/folha-pol-1.webp", 4], ["assets/folha-cal-1.webp", 4],
  ["assets/folha-sho-1.webp", 4], ["assets/folha-per-3.webp", 4],
  ["assets/folha-pol-2.webp", 4], ["assets/folha-pol-3.webp", 4],
  ["assets/folha-pol-4.webp", 4], ["assets/folha-sur-1.webp", 4],
  ["assets/folha-sur-2.webp", 4], ["assets/folha-fla-1.webp", 4]
];
var THUMB_SPRITES = {
  "TEN-30": [0, 0, 0], "TEN-29": [0, 1, 0], "TEN-28": [0, 2, 0, 308, 384, 38, 0], "TEN-27": [0, 3, 0], "TEN-26": [0, 0, 1], "TEN-25": [0, 1, 1], "TEN-24": [0, 2, 1], "TEN-23": [0, 3, 1], "TEN-22": [0, 0, 2], "TEN-21": [0, 1, 2], "TEN-20": [0, 2, 2], "TEN-19": [0, 3, 2],
  "TEN-18": [1, 0, 0], "TEN-17": [1, 1, 0], "TEN-16": [1, 2, 0], "TEN-15": [1, 3, 0], "TEN-14": [1, 0, 1], "TEN-13": [1, 1, 1], "TEN-12": [1, 2, 1], "TEN-11": [1, 3, 1], "TEN-10": [1, 0, 2], "TEN-09": [1, 1, 2], "TEN-08": [1, 2, 2], "TEN-07": [1, 3, 2],
  "TEN-06": [2, 0, 0], "TEN-05": [2, 1, 0], "TEN-04": [2, 2, 0], "TEN-03": [2, 3, 0], "TEN-02": [2, 0, 1], "TEN-01": [2, 1, 1],
  "BON-10": [3, 0, 0], "BON-09": [3, 1, 0], "BON-08": [3, 2, 0], "BON-07": [3, 3, 0], "BON-06": [3, 0, 1], "BON-05": [3, 1, 1], "BON-04": [3, 2, 1], "BON-03": [3, 3, 1], "BON-02": [3, 0, 2], "BON-01": [3, 1, 2],
  "SHO-03": [4, 0, 0], "SHO-02": [4, 1, 0], "CHI-01": [4, 2, 0], "SHO-01": [4, 3, 0],
  "ACE-16": [5, 0, 0], "ACE-15": [5, 1, 0], "ACE-14": [5, 2, 0], "ACE-12": [5, 0, 1], "ACE-11": [5, 1, 1], "ACE-10": [5, 2, 1], "ACE-09": [5, 3, 1], "ACE-07": [5, 1, 2], "ACE-06": [5, 2, 2], "ACE-05": [5, 3, 2],
  "ACE-04": [6, 0, 0], "ACE-03": [6, 1, 0], "ACE-02": [6, 2, 0], "ACE-01": [6, 3, 0],
  "PER-20": [7, 0, 0], "PER-19": [7, 1, 0], "PER-18": [7, 2, 0], "PER-17": [7, 3, 0], "PER-16": [7, 0, 1], "PER-15": [7, 1, 1], "PER-14": [7, 2, 1], "PER-13": [7, 3, 1], "PER-12": [7, 0, 2], "PER-11": [7, 1, 2], "PER-10": [7, 2, 2], "PER-09": [7, 3, 2],
  "PER-08": [8, 0, 0], "PER-07": [8, 1, 0], "PER-06": [8, 2, 0], "PER-05": [8, 3, 0], "PER-04": [8, 0, 1], "PER-03": [8, 1, 1], "PER-02": [8, 2, 1], "PER-01": [8, 3, 1],
  "STR-20": [9, 0, 0], "STR-19": [9, 1, 0], "STR-18": [9, 2, 0], "STR-17": [9, 3, 0], "STR-16": [9, 0, 1], "STR-15": [9, 1, 1], "STR-14": [9, 2, 1], "STR-13": [9, 3, 1], "STR-12": [9, 0, 2], "STR-11": [9, 1, 2], "STR-10": [9, 2, 2], "STR-09": [9, 3, 2],
  "STR-08": [10, 0, 0], "STR-07": [10, 1, 0], "STR-06": [10, 2, 0], "STR-05": [10, 3, 0], "STR-04": [10, 0, 1], "STR-03": [10, 1, 1], "STR-02": [10, 2, 1], "STR-01": [10, 3, 1],
  "MEI-19": [11, 0, 0], "MEI-18": [11, 1, 0], "MEI-17": [11, 2, 0], "MEI-16": [11, 3, 0], "MEI-15": [11, 0, 1],
  "MEI-14": [12, 0, 0], "MEI-13": [12, 1, 0], "MEI-12": [12, 2, 0], "MEI-11": [12, 3, 0],
  "MEI-10": [13, 0, 0], "MEI-09": [13, 1, 0], "MEI-08": [13, 2, 0], "MEI-07": [13, 3, 0],
  "MEI-06": [14, 0, 0], "MEI-05": [14, 1, 0], "MEI-04": [14, 2, 0], "MEI-03": [14, 3, 0],
  "MEI-02": [15, 0, 0], "MEI-01": [15, 1, 0],
  "POL-05": [16, 0, 0], "POL-04": [16, 1, 0], "POL-03": [16, 2, 0], "POL-02": [16, 3, 0], "POL-01": [16, 0, 1],
  "CAL-09": [17, 0, 0], "CAL-08": [17, 1, 0], "CAL-07": [17, 2, 0], "CAL-06": [17, 3, 0], "CAL-05": [17, 0, 1], "CAL-04": [17, 1, 1], "CAL-03": [17, 2, 1], "CAL-02": [17, 3, 1], "CAL-01": [17, 0, 2],
  "SHO-09": [18, 0, 0], "SHO-08": [18, 1, 0], "SHO-07": [18, 2, 0], "SHO-06": [18, 3, 0], "SHO-05": [18, 0, 1], "SHO-04": [18, 1, 1],
  "PER-24": [19, 0, 0], "PER-23": [19, 1, 0], "PER-22": [19, 2, 0], "PER-21": [19, 3, 0],
  "POL-15": [20, 0, 0], "POL-14": [20, 1, 0], "POL-13": [20, 2, 0], "POL-12": [20, 3, 0],
  "POL-11": [20, 0, 1], "POL-10": [20, 1, 1], "POL-09": [20, 2, 1], "POL-08": [20, 3, 1],
  "POL-07": [20, 0, 2], "POL-06": [20, 1, 2],
  "POL-21": [21, 0, 0], "POL-20": [21, 1, 0], "POL-19": [21, 2, 0], "POL-18": [21, 3, 0],
  "POL-17": [21, 0, 1], "POL-16": [21, 1, 1],
  "POL-25": [22, 0, 0], "POL-24": [22, 1, 0], "POL-23": [22, 2, 0], "POL-22": [22, 3, 0],
  "SUR-22": [23, 0, 0], "SUR-21": [23, 1, 0], "SUR-20": [23, 2, 0], "SUR-19": [23, 3, 0],
  "SUR-18": [23, 0, 1], "SUR-17": [23, 1, 1], "SUR-16": [23, 2, 1], "SUR-15": [23, 3, 1],
  "SUR-14": [23, 0, 2], "SUR-13": [23, 1, 2], "SUR-12": [23, 2, 2], "SUR-11": [23, 3, 2],
  "SUR-10": [24, 0, 0], "SUR-09": [24, 1, 0], "SUR-08": [24, 2, 0], "SUR-07": [24, 3, 0],
  "SUR-06": [24, 0, 1], "SUR-05": [24, 1, 1], "SUR-04": [24, 2, 1], "SUR-03": [24, 3, 1],
  "SUR-02": [24, 0, 2], "SUR-01": [24, 1, 2],
  "FLA-04": [25, 0, 0], "FLA-03": [25, 1, 0], "FLA-02": [25, 2, 0], "FLA-01": [25, 3, 0],
  "FLA-06": [25, 0, 1], "FLA-05": [25, 1, 1], "INF-01": [25, 2, 1]
};
/* Recorte da célula: mesma conta do object-fit: cover com
   object-position vertical posY (0,5 centro, 0,68 studio),
   incluindo o zoom de exibição dos bonés. */
function thumbSprite(item, posY) {
  var e = THUMB_SPRITES[item.code];
  if (!e) return null;
  var sheet = THUMB_SHEETS[e[0]];
  var iw = e[3] || THUMB_CELL, ih = e[4] || THUMB_CELL, ox = e[5] || 0, oy = e[6] || 0;
  var a = item.square ? 1 : 2 / 3, r = iw / ih, zoom = item.zoom || 1;
  var dispW = Math.max(1, a * r) * zoom;
  var dispH = dispW / (a * r);
  var cropX = (1 - dispW) / 2, cropY = (1 - dispH) * posY;
  return {
    src: sheet[0],
    style: "width:" + (dispW * sheet[1] * THUMB_CELL / iw * 100).toFixed(3) + "%" +
      ";left:" + ((cropX - (e[1] * THUMB_CELL + ox) / iw * dispW) * 100).toFixed(3) + "%" +
      ";top:" + ((cropY - (e[2] * THUMB_CELL + oy) / ih * dispH) * 100).toFixed(3) + "%"
  };
}
/* Miniatura do card SEM lazy nem prioridade baixa (27/12):
   com loading=lazy + fetchpriority=low a capa do card ficava
   vazia/escura no celular e a foto só aparecia no detalhe.
   A folha é um arquivo só por categoria e os cards montam
   em lotes perto da tela, então eager aqui não pesa: a
   folha baixa uma vez e todas as capas dela aparecem. */
function thumbImgHtml(item, posY) {
  var alt = fullName(item) + " " + itemDescriptor(item);
  var sprite = thumbSprite(item, posY);
  if (sprite) {
    return '<img class="sprite" src="' + sprite.src + '" alt="' + alt +
      '" loading="eager" decoding="async" style="' + sprite.style +
      '" onerror="this.onerror=null;this.removeAttribute(\'style\');this.className=\'\';this.src=\'' + item.img + '\'" />';
  }
  return '<img src="' + item.img + '" alt="' + alt +
    '" width="960" height="960" loading="eager" decoding="async"' +
    (item.zoom ? ' style="transform:scale(' + item.zoom + ')"' : "") + " />";
}

var STAR_SVG = '<svg width="20" height="20" viewBox="0 0 24 24" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true">' +
  '<path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z"></path></svg>';

/* Selo de fotos do card: frente/costas (bonés) e frente/verso
   (camisetas) só quando as fotos são mesmo esses lados;
   lateral/topo e afins mostram a contagem ("2 fotos"...). */
function photoBadgeText(item) {
  if (item.imgs.length < 2) return "";
  var labels = item.imgs.map(function (p) { return p.label; });
  if (labels.indexOf("Frente") !== -1 && labels.indexOf("Costas") !== -1) {
    return "Frente e costas";
  }
  if (labels.indexOf("Frente") !== -1 && labels.indexOf("Verso") !== -1) {
    return "Frente e verso";
  }
  return item.imgs.length + " fotos";
}

/* Card reusado na grade e na janela de favoritos: corpo que
   abre o item + estrela de favorito como botão irmão. */
function buildCard(item) {
  var idx = item._idx;
  var badge = photoBadgeText(item);
  var soldOutAll = isItemSoldOut(item);
  var soldList = soldOutSizes(item);
  var offer = isOfferLive(item);
  var card = document.createElement("div");
  card.className = "card" + (soldOutAll ? " sold-out" : "");
  var main = document.createElement("button");
  main.type = "button";
  main.className = "card-main";
  main.setAttribute("aria-label", item.code + ", " + fullName(item) + ", " + itemDescriptor(item) + ", " +
    (offer ? "em oferta, " + priceText(item) + ", " + offerPct(item) + "% de desconto" : money(item.price)) +
    (soldOutAll ? ", esgotado" : "") +
    (soldList.length && !soldOutAll ? ", esgotado: " + soldList.join(", ") : "") +
    (badge === "Frente e costas"
      ? ", com foto da frente e das costas"
      : badge === "Frente e verso"
        ? ", com foto da frente e do verso"
        : badge ? ", com " + badge : "") +
    (soldOutAll || !PS_LOJA
      ? ". Toque para ver o item."
      : item.category === "Bonés"
        ? ". Toque para escolher o fechamento e adicionar à sacolinha."
        : item.category === "Perfumes e Cremes"
          ? ". Toque para ver e adicionar à sacolinha."
          : ". Toque para escolher o tamanho e adicionar à sacolinha."));
  var pills = isPerfume(item) ? "" : item.sizes.map(function (s) {
    return isSoldOut(item, s)
      ? '<span class="size-pill sold-out"><span class="size-pill-label">' + s +
        '</span> <span class="soldout-x" aria-hidden="true">X</span></span>'
      : '<span class="size-pill">' + s + "</span>";
  }).join("");
  main.innerHTML =
    '<span class="card-photo' + (item.studio ? " studio" : "") + (item.square ? " square" : "") + '">' +
      thumbImgHtml(item, item.square ? 0.5 : item.studio ? 0.68 : 0.5) +
      (soldOutAll ? '<span class="soldout-badge">Esgotado</span>' :
        offer ? '<span class="offer-badge">Oferta −' + offerPct(item) + '%</span>' : "") +
      (badge ? '<span class="photo-badge">' + badge + "</span>" : "") +
    "</span>" +
    '<span class="card-body">' +
      '<span class="card-top"><span class="card-brand">' + (item.brand || effectiveCategory(item)) +
      (item.shirtModel && item.shirtModel !== item.brand ? " · " + item.shirtModel : "") +
      (item.perfumeGender ? " · " + item.perfumeGender : "") + "</span>" +
      '<span class="item-code">' + item.code + "</span></span>" +
      '<span class="card-name">' + cardName(item) + "</span>" +
      (isPerfume(item)
        ? '<span class="card-color">' + bottleLabel(item) + '</span>'
        : '<span class="card-color">' + swatches(item.color) + item.color + "</span>" +
          '<span class="card-sizes">' + pills + "</span>") +
      '<span class="card-foot"><span class="price">' + priceHtml(item) + '</span>' +
      '<span class="card-cta">' + (soldOutAll ? "Esgotado" : PS_LOJA ? "Adicionar →" : "Ver detalhes →") + "</span></span>" +
    "</span>";
  main.addEventListener("click", function () { openItem(idx); });
  card.appendChild(main);
  /* Estrela de favorito só na loja. */
  if (!PS_LOJA) return card;
  var fav = document.createElement("button");
  fav.type = "button";
  fav.className = "fav-btn";
  fav.setAttribute("data-fav-id", item.id);
  fav.innerHTML = STAR_SVG;
  syncFavButton(fav, item);
  fav.addEventListener("click", function () { toggleFavorite(item); });
  card.appendChild(fav);
  return card;
}

function syncFavButton(btn, item) {
  var on = isFavorite(item);
  btn.setAttribute("aria-pressed", on ? "true" : "false");
  btn.setAttribute("aria-label",
    (on ? "Tirar dos favoritos: " : "Favoritar: ") + item.code + " " + fullName(item));
}

/* Grade em lotes: só os primeiros cards entram na página; o
   resto monta sozinho conforme a pessoa rola (sentinela no
   fim da grade), sem botão novo e sem mudar a experiência.
   Com centenas de itens, abrir categoria/buscar continua
   instantâneo e só as folhas dos cards montados baixam
   (miniatura eager, ver thumbImgHtml). Lote de 12 = uma
   folha por categoria: abrir a categoria baixa 1 folha
   (~90KB) em vez de 2, e em "Todas" puxa menos folhas de
   uma vez. Sem IntersectionObserver (navegador muito
   antigo), monta tudo de uma vez como antes. */
var GRID_BATCH = 12;
function mountInBatches(gridEl, sentinelEl, items) {
  gridEl.innerHTML = "";
  var queue = items.slice();
  function appendBatch() {
    var frag = document.createDocumentFragment();
    queue.splice(0, GRID_BATCH).forEach(function (item) {
      frag.appendChild(buildCard(item));
    });
    gridEl.appendChild(frag);
    sentinelEl.hidden = queue.length === 0;
  }
  if (!window.IntersectionObserver) {
    while (queue.length) appendBatch();
    return;
  }
  if (sentinelEl._batchObserver) sentinelEl._batchObserver.disconnect();
  var observer = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting && queue.length) appendBatch();
  }, { rootMargin: "400px 0px" });
  sentinelEl._batchObserver = observer;
  observer.observe(sentinelEl);
  appendBatch();
}

var gridBuilt = false;
function render() {
  gridBuilt = true;
  /* Novidade primeiro (código decrescente por categoria),
     com oferta ativa acima das novidades: ver newestFirst. */
  var visible = ITEMS.filter(matches).sort(
    state.category === "Calças"
    ? function (a, b) {
        /* Em Calças a ordem é a dos botões de tipo
           (masculina, flare, infantil); dentro de cada
           tipo, novidade primeiro. */
        var typeDiff = CALCA_TYPES.indexOf(calcaTypeOf(a)) -
          CALCA_TYPES.indexOf(calcaTypeOf(b));
        return typeDiff || codeNumber(b) - codeNumber(a) || b._idx - a._idx;
      }
    : newestFirst);
  mountInBatches(grid, document.getElementById("grid-sentinel"), visible);
  empty.hidden = visible.length > 0;
  grid.hidden = visible.length === 0;
  var inPerfumeCategory = state.category === "Perfumes e Cremes";
  var inCategoryCount = ITEMS.filter(function (i) {
        return inCategory(i, state.category) &&
          itemInAudience(i, state.audience) &&
          (!inPerfumeCategory || perfumeSelectionMatches(i)) &&
          (state.category !== "Calças" || state.calcaType === "Todas" || calcaTypeOf(i) === state.calcaType) &&
          (state.category !== "Tênis" || state.tenisAudience === "Todos" || itemInAudience(i, state.tenisAudience));
      }).length;
  var unfiltered = !state.query && state.shirtModel === "Todos" && state.teamCollar === "Todas" && state.team === "Todos" && state.glassesModel === "Todos" && state.shortsModel === "Todos" && state.accessoryOption === "Todas" && state.brand === "Todas" && state.size === null;
  /* Tipo ainda sem lote (Body Splash) ou gênero vazio: aviso
     de "em breve" no lugar do vazio genérico de filtro. */
  var perfumeSoon = inPerfumeCategory && state.perfumeType !== "Todas" &&
    !state.query && state.brand === "Todas" && visible.length === 0;
  /* Gola de time ainda sem lote (Gola Simples hoje): mesmo
     aviso de "em breve" do Body Splash, com os botões de
     Gola/Time visíveis pra voltar. */
  var teamSoon = state.shirtModel === "Time" && state.teamCollar !== "Todas" &&
    !state.query && visible.length === 0 &&
    !ITEMS.some(function (i) {
      return i.shirtModel === "Time" && i.teamCollar === state.teamCollar;
    });
  var perfumeSoonLabel = state.perfumeType === "Body Splash"
    ? "Body Splash"
    : state.perfumeType + (state.perfumeGender === "Feminino" ? " femininos" : " masculinos");
  document.getElementById("empty-title").textContent = perfumeSoon
    ? perfumeSoonLabel + " em breve"
    : teamSoon ? "Camisetas de time " + state.teamCollar.toLowerCase() + " em breve"
    : "Nenhum item com esse filtro";
  document.getElementById("empty-text").textContent = teamSoon
    ? "Estamos preparando as camisetas de time de " + state.teamCollar.toLowerCase() + ". Toca em Gola Polo acima pra ver as que já chegaram."
    : perfumeSoon
    ? (state.perfumeType === "Body Splash"
        ? "Estamos preparando os body splash. Toca em Opções acima e escolhe Perfumes ou Cremes pra ver os que já chegaram."
        : "Estamos preparando essa parte. Toca em Opções acima e escolhe outra pra ver o que já chegou.")
    : "Tenta combinar marca + cor + tamanho (ex.: Mizuno branco 41, camiseta branca M), ou buscar pelo código (ex.: TEN-02, BON-01, STR-01, CHI-01, ACE-01 ou PER-01).";
  resultCount.innerHTML = teamSoon
    ? "<strong>Time · " + state.teamCollar + "</strong>&nbsp;em breve"
    : perfumeSoon
    ? "<strong>" + perfumeSoonLabel + "</strong>&nbsp;em breve"
    : unfiltered
      ? (state.category === "Todas"
          ? "<strong>" + visible.length + " itens</strong>" +
            (state.audience === "tudo" ? "&nbsp;no catálogo"
              : " · " + AUDIENCE_LABELS[state.audience])
          : inPerfumeCategory
            ? "<strong>" + visible.length + (visible.length === 1 ? " modelo" : " modelos") + "</strong>&nbsp;em " +
              (state.perfumeType === "Todas" ? "Perfumes e Cremes"
                : state.perfumeType + (perfumeGendersIn(state.perfumeType).length > 1 ? " · " + state.perfumeGender : ""))
            : "<strong>" + visible.length + (visible.length === 1 ? " modelo" : " modelos") + "</strong>&nbsp;em " +
              (state.category === "Calças" && state.calcaType !== "Todas"
                ? "Calças · " + state.calcaType
                : state.category === "Tênis" && state.tenisAudience !== "Todos"
                  ? "Tênis · " + AUDIENCE_LABELS[state.tenisAudience]
                  : state.category))
      : "<strong>" + visible.length + "</strong>&nbsp;de " + inCategoryCount + " itens";
  clearBtn.hidden = !(state.query || state.category !== "Todas" || state.audience !== "tudo" || state.calcaType !== "Todas" || state.tenisAudience !== "Todos" || state.shirtModel !== "Todos" || state.teamCollar !== "Todas" || state.team !== "Todos" || state.glassesModel !== "Todos" || state.shortsModel !== "Todos" || state.accessoryOption !== "Todas" || state.brand !== "Todas" || state.size !== null);
}

/* Filtros enxutos na abertura: só o botão "Categorias", que
   expande Todos/Tênis/Bonés (e as próximas categorias). Em
   Todos sem busca não aparece marca nem tamanho — nada de
   fileira de números poluindo a página inicial. Ao escolher uma
   categoria, aí sim aparecem o botão "Marca" (expande as marcas
   daquela categoria) e o Tamanho do jeito dela (numeração nos
   tênis, fechamento nos bonés (dry fit · velcro / regulagem);
   calça jeans entra do mesmo jeito quando o Felipe mandar o
   lote). Camisetas abre já com o Modelo visível (Street hoje;
   Polo/Surf/Time quando os lotes chegarem), a caixinha fechada
   "Marcas: Todas" (as marcas do modelo escolhido só aparecem
   ao clicar nela, igual em qualquer categoria) e o Tamanho
   dele (em Time, Gola e Time no lugar das Marcas). Buscar
   da página inicial também mostra Modelo, a
   caixinha "Marcas: Todas" fechada (se for camiseta) e o
   Tamanho já na tela de resultados, com as opções tiradas do
   que a busca trouxe (queryBaseItems), pra pessoa só tocar no
   tamanho e refinar sem apagar o termo digitado. Voltar pra
   Todos sem busca esconde marca e tamanho de novo.
   Chips gerados dos itens, então categoria/marca nova entra
   sozinha ao adicionar o primeiro item dela. */
function buildChips(containerId, values, getActive, onPick) {
  var box = document.getElementById(containerId);
  box.innerHTML = "";
  values.forEach(function (v) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.textContent = v.label;
    b.setAttribute("aria-pressed", getActive() === v.value ? "true" : "false");
    b.addEventListener("click", function () {
      onPick(v.value);
      Array.prototype.forEach.call(box.querySelectorAll(".chip"), function (c) {
        c.setAttribute("aria-pressed", "false");
      });
      b.setAttribute("aria-pressed", "true");
      render();
    });
    box.appendChild(b);
  });
}

var categoryToggle = document.getElementById("category-toggle");
var categoryBox = document.getElementById("category-filters");
function setCategoryPanel(open) {
  categoryBox.hidden = !open;
  categoryToggle.setAttribute("aria-expanded", open ? "true" : "false");
}
categoryToggle.addEventListener("click", function () {
  setCategoryPanel(categoryBox.hidden);
});

var brandToggle = document.getElementById("brand-toggle");
var brandBox = document.getElementById("brand-filters");
function setBrandPanel(open) {
  brandBox.hidden = !open;
  brandToggle.setAttribute("aria-expanded", open ? "true" : "false");
}
brandToggle.addEventListener("click", function () {
  setBrandPanel(brandBox.hidden);
});

var accessoryOptionToggle = document.getElementById("accessory-option-toggle");
var accessoryOptionBox = document.getElementById("accessory-option-filters");
function setAccessoryOptionPanel(open) {
  accessoryOptionBox.hidden = !open;
  accessoryOptionToggle.setAttribute("aria-expanded", open ? "true" : "false");
}
accessoryOptionToggle.addEventListener("click", function () {
  setAccessoryOptionPanel(accessoryOptionBox.hidden);
});

var perfumeOptionToggle = document.getElementById("perfume-option-toggle");
var perfumeOptionBox = document.getElementById("perfume-type-filters");
function setPerfumeOptionPanel(open) {
  perfumeOptionBox.hidden = !open;
  perfumeOptionToggle.setAttribute("aria-expanded", open ? "true" : "false");
}
perfumeOptionToggle.addEventListener("click", function () {
  setPerfumeOptionPanel(perfumeOptionBox.hidden);
});

/* Contexto só de camisetas: categoria Camisetas ou busca que
   só traz camiseta (ex.: "street", "trip side"). Aí o caminho
   é Categoria > Modelo > Marca > Tamanho (Marca voltou pras
   camisetas a pedido do Felipe, 23/12): os chips de marca
   saem das peças do modelo escolhido, então Street mostra
   Chronic, Trip Side, High Company etc. e um modelo futuro
   mostra só as marcas dele. Exceção: no modelo Time o
   caminho é Modelo > Gola > Time > Tamanho, sem Marcas
   (Felipe, 24/12). */
function isShirtsContext(base) {
  return state.category === "Camisetas" ||
    (base.length > 0 && base.every(function (i) {
      return i.category === "Camisetas";
    }));
}

/* Contexto só de óculos: categoria Óculos ou busca que só
   traz óculos (ex.: "plantaris", "juliette"). Aí o caminho
   é Categoria > Modelo > Marca, sem filtro de tamanho. */
function isGlassesContext(base) {
  return state.category === "Óculos" ||
    (base.length > 0 && base.every(function (i) {
      return i.category === "Óculos";
    }));
}

/* Contexto só de shorts: categoria Shorts ou busca que só
   traz shorts (ex.: "tactel", "mauricinho"). Aí o caminho é
   Categoria > Modelo > Marca > Tamanho. */
function isShortsContext(base) {
  return state.category === "Shorts" ||
    (base.length > 0 && base.every(function (i) {
      return i.category === "Shorts";
    }));
}

/* Contexto só de acessórios: categoria Acessórios ou busca
   que só traz acessório (ex.: "pochete", "cinto"). Aí o
   caminho é Categoria > Opções, SEM filtro de Marcas nem
   de tamanho (Felipe, 24/12): quem quer uma marca busca
   pelo nome, e a busca de dentro de Acessórios vira global
   (ver queryMentionsBrand no campo de busca). */
function isAccessoriesContext(base) {
  return state.category === "Acessórios" ||
    (base.length > 0 && base.every(function (i) {
      return i.category === "Acessórios";
    }));
}

/* Marca e Tamanho aparecem dentro de uma categoria ou com
   busca ativa (mesmo em Todos, vindo da página inicial), desde
   que a busca/categoria traga algum item pra refinar — inclusive
   em Camisetas, logo abaixo do Modelo. Modelo aparece dentro de
   Camisetas — ou numa busca que só traz camiseta — já visível
   ao abrir, sem precisar expandir nada. */
function syncFilterVisibility() {
  var inCategory = state.category !== "Todas";
  document.getElementById("category-current").textContent =
    inCategory ? state.category : "Todos";
  var base = modelBaseItems();
  var show = (inCategory || state.query.trim() !== "") && base.length > 0;
  /* Modelo Time (Felipe, 24/12): Gola (Polo/Simples) e Time
     aparecem logo abaixo do Modelo e ficam visíveis mesmo
     com a gola ainda sem lote (Gola Simples hoje, base
     vazia), pra pessoa voltar — igual ao Body Splash. */
  var inTeam = state.shirtModel === "Time";
  var showTeam = inTeam && (inCategory || state.query.trim() !== "");
  var shirts = isShirtsContext(base) || inTeam;
  var showModel = (show || showTeam) && shirts && shirtModelsIn(queryBaseItems()).length > 0;
  document.getElementById("shirt-model-filter-row").hidden = !showModel;
  document.getElementById("team-collar-filter-row").hidden = !showTeam;
  document.getElementById("team-filter-row").hidden = !showTeam;
  var glasses = isGlassesContext(base);
  var showGlassesModel = show && glasses && glassesModelsIn(queryBaseItems()).length > 0;
  document.getElementById("glasses-model-filter-row").hidden = !showGlassesModel;
  var shorts = isShortsContext(base);
  var showShortsModel = show && shorts && shortsModelsIn(queryBaseItems()).length > 0;
  document.getElementById("shorts-model-filter-row").hidden = !showShortsModel;
  /* Opções dos acessórios: a caixinha "Opções: Todas" vem
     fechada por padrão e as opções (Bag/Pochetes/Cintos...)
     só abrem no clique. Fora de Acessórios a caixinha e os
     chips somem (e o painel recolhe). É o único filtro de
     Acessórios: Marcas não aparece aqui (Felipe, 24/12). */
  var accessories = isAccessoriesContext(base);
  /* Meias: sem marca e tamanho único 33 ao 43 — nada de
     caixinha Marcas nem seletor de tamanho na categoria
     (nem em busca só de meia); quem filtra é a busca pela
     estampa ("capivara", "barbie"...). */
  var onlySocks = base.length > 0 && base.every(function (i) {
    return i.category === "Meias";
  });
  /* Calças: só filtro de tamanho, sem Marcas (Felipe,
     27/12) — a marca fica na busca pelo nome ("oakley",
     "boss"...). Marca escolhida antes solta aqui. */
  var onlyPants = base.length > 0 && base.every(isCalca);
  var showAccessoryOptions = show && accessories && accessoryOptionsIn(queryBaseItems()).length > 0;
  document.getElementById("accessory-option-toggle-row").hidden = !showAccessoryOptions;
  if (!showAccessoryOptions) setAccessoryOptionPanel(false);
  /* Perfumes e Cremes (Felipe, 24/12): a caixinha fechada
     "Opções: Todas" fica sempre visível dentro da categoria
     — inclusive no Body Splash vazio, pra pessoa voltar.
     Clicar nela abre Perfumes/Cremes/Body Splash; só ao
     selecionar um tipo aparecem o Masculino/Feminino (quando
     o tipo tem item dos dois gêneros) e a caixinha Marcas
     logo abaixo, com as marcas daquele tipo+gênero. Em
     "Todas" não há gênero nem marcas: a grade mostra tudo.
     Fora da categoria tudo some: na busca global quem filtra
     é a palavra digitada ("creme", "perfume feminino"...). */
  var inPerfumeCategory = state.category === "Perfumes e Cremes";
  var perfumeTypeChosen = inPerfumeCategory && state.perfumeType !== "Todas";
  document.getElementById("perfume-option-toggle-row").hidden = !inPerfumeCategory;
  if (!inPerfumeCategory) setPerfumeOptionPanel(false);
  document.getElementById("perfume-gender-filter-row").hidden =
    !(perfumeTypeChosen && perfumeGendersIn(state.perfumeType).length > 1);
  /* Calças unificada: botões de tipo sempre visíveis dentro
     da categoria, sem caixinha Marcas e com o tamanho
     filtrando dentro do tipo escolhido. */
  var inCalcaCategory = state.category === "Calças";
  document.getElementById("calca-type-filter-row").hidden = !inCalcaCategory;
  /* Tênis: botões Masculina/Feminina/Infantil sempre
     visíveis dentro da categoria. */
  var inTenisCategory = state.category === "Tênis";
  document.getElementById("tenis-audience-filter-row").hidden = !inTenisCategory;
  /* Marcas em todas as categorias e na busca global, MENOS
     em Acessórios (só Opções lá — Felipe, 24/12), em
     Perfumes e Cremes antes de selecionar o tipo em Opções
     e no modelo Time das camisetas (lá quem escolhe é a
     gola e o time, a marca não faz diferença — Felipe,
     24/12). Marca escolhida antes de cair num desses
     contextos (ex.: busca global refinada pra "pochete")
     solta aqui, pra não filtrar escondida sem botão pra
     desfazer. */
  document.getElementById("brand-toggle-row").hidden =
    !show || accessories || onlySocks || onlyPants || inTeam || inCalcaCategory || (inPerfumeCategory && !perfumeTypeChosen);
  if (accessories || onlySocks || onlyPants || inTeam || inCalcaCategory || (inPerfumeCategory && !perfumeTypeChosen)) {
    state.brand = "Todas";
    document.getElementById("brand-current").textContent = state.brand;
  }
  /* Perfume só tem frasco de 50ml, óculos e acessório são
     tamanho único: nada de seletor de tamanho/frasco nessas
     categorias nem em busca só deles — nos óculos quem
     filtra é o Modelo (Plantaris/Juliette) e nos acessórios
     são as Opções (Bag/Pochetes/Cintos...). */
  var onlyPerfumes = base.length > 0 && base.every(function (i) {
    return i.category === "Perfumes e Cremes";
  });
  var onlyGlasses = base.length > 0 && base.every(function (i) {
    return i.category === "Óculos";
  });
  var onlyAccessories = base.length > 0 && base.every(function (i) {
    return i.category === "Acessórios";
  });
  document.getElementById("size-filter-row").hidden = !show || onlyPerfumes || onlyGlasses || onlyAccessories || onlySocks;
  /* Onde Marcas aparece (todas as categorias menos
     Acessórios, e a busca global), a caixinha "Marcas: Todas"
     vem fechada por padrão, mostrando todos os itens; as
     opções de marca só abrem quando a pessoa clica nela
     (Felipe, 23/12). Nunca abrir sozinho aqui — quem abre e
     fecha é o toque no botão; escolher uma marca recolhe.
     Sem Marcas na tela, o painel dela recolhe junto. */
  if (!show || accessories || onlySocks || onlyPants || inTeam || inCalcaCategory || (inPerfumeCategory && !perfumeTypeChosen)) setBrandPanel(false);
}

/* Chips de Modelo das camisetas que a categoria + busca
   trouxeram. Escolher o modelo remonta Marca e Tamanho só com
   o que ele tem (e solta marca/tamanho que aquele modelo não
   tiver, pra nunca cair em resultado vazio sem explicação).
   No modelo Time quem entra no lugar da Marca é Gola > Time
   (Felipe, 24/12): abrir Time solta a marca e mostra os
   botões Gola Polo/Gola Simples e os times; sair de Time
   solta gola/time escolhidos. */
function buildShirtModelChips() {
  var models = shirtModelsIn(queryBaseItems());
  buildChips("shirt-model-filters",
    [{ label: "Todos", value: "Todos" }].concat(
      models.map(function (m) { return { label: m, value: m }; })),
    function () { return state.shirtModel; },
    function (v) {
      state.shirtModel = v;
      if (v === "Time") {
        state.brand = "Todas";
        setBrandPanel(false);
      } else {
        state.teamCollar = "Todas";
        state.team = "Todos";
      }
      var base = modelBaseItems();
      if (state.brand !== "Todas" && !base.some(function (i) {
        return i.brand === state.brand;
      })) {
        state.brand = "Todas";
      }
      if (state.size !== null && !base.some(function (i) {
        return (state.brand === "Todas" || i.brand === state.brand) &&
          availableSizes(i).indexOf(state.size) !== -1;
      })) {
        state.size = null;
      }
      buildTeamChips();
      buildBrandChips();
      buildSizeChips();
      syncFilterVisibility();
      /* Trocar de modelo não abre as marcas: a caixinha
         "Marcas: Todas" segue fechada até a pessoa clicar
         nela (Felipe, 23/12). Em Time ela nem aparece. */
    });
}

/* Times presentes na gola escolhida (ou em todas, com Gola
   "Todas"), tirados do que a categoria + busca trouxeram e
   em ordem alfabética: time novo entra sozinho ao cadastrar
   o primeiro item dele. */
function teamsIn(collar) {
  var teams = [];
  queryBaseItems().forEach(function (i) {
    if (i.shirtModel === "Time" && i.team &&
        (collar === "Todas" || i.teamCollar === collar) &&
        teams.indexOf(i.team) === -1) {
      teams.push(i.team);
    }
  });
  return teams.sort(function (a, b) {
    return a.localeCompare(b, "pt-BR");
  });
}

/* Dentro do modelo Time (Felipe, 24/12): botões de Gola —
   Todas, Gola Polo e Gola Simples, os dois tipos sempre
   visíveis mesmo com a Gola Simples ainda sem lote (igual
   ao Body Splash) — e, dentro da gola, a seleção pelo time
   (Todos, Brasil e os que entrarem), sem filtro de Marcas.
   Trocar a gola remonta os times dela (soltando time e
   tamanho que ela não tiver); trocar o time remonta só o
   Tamanho. */
function buildTeamChips() {
  buildTeamCollarChips();
  buildTeamNameChips();
}
function buildTeamCollarChips() {
  buildChips("team-collar-filters",
    ["Todas", "Gola Polo", "Gola Simples"].map(function (c) {
      return { label: c, value: c };
    }),
    function () { return state.teamCollar; },
    function (v) {
      state.teamCollar = v;
      if (state.team !== "Todos" && teamsIn(v).indexOf(state.team) === -1) {
        state.team = "Todos";
      }
      if (state.size !== null && !modelBaseItems().some(function (i) {
        return availableSizes(i).indexOf(state.size) !== -1;
      })) {
        state.size = null;
      }
      buildTeamNameChips();
      buildSizeChips();
      syncFilterVisibility();
    });
}
function buildTeamNameChips() {
  buildChips("team-filters",
    [{ label: "Todos", value: "Todos" }].concat(
      teamsIn(state.teamCollar).map(function (t) {
        return { label: t, value: t };
      })),
    function () { return state.team; },
    function (v) {
      state.team = v;
      if (state.size !== null && !modelBaseItems().some(function (i) {
        return availableSizes(i).indexOf(state.size) !== -1;
      })) {
        state.size = null;
      }
      buildSizeChips();
      syncFilterVisibility();
    });
}

/* Chips de Modelo dos óculos que a categoria + busca
   trouxeram (Todos, Plantaris, Juliette). Escolher o
   modelo remonta Marca só com o que ele tem (e solta a
   marca que aquele modelo não tiver). */
function buildGlassesModelChips() {
  var models = glassesModelsIn(queryBaseItems());
  buildChips("glasses-model-filters",
    [{ label: "Todos", value: "Todos" }].concat(
      models.map(function (m) { return { label: m, value: m }; })),
    function () { return state.glassesModel; },
    function (v) {
      state.glassesModel = v;
      var base = modelBaseItems();
      if (state.brand !== "Todas" && !base.some(function (i) {
        return i.brand === state.brand;
      })) {
        state.brand = "Todas";
      }
      if (state.size !== null && !base.some(function (i) {
        return (state.brand === "Todas" || i.brand === state.brand) &&
          availableSizes(i).indexOf(state.size) !== -1;
      })) {
        state.size = null;
      }
      buildBrandChips();
      buildSizeChips();
    });
}

/* Chips de Modelo dos shorts que a categoria + busca
   trouxeram (Todos, Jeans, Tactel, Mauricinho). Escolher o modelo
   remonta Marca e Tamanho só com o que ele tem. */
function buildShortsModelChips() {
  var models = shortsModelsIn(queryBaseItems());
  buildChips("shorts-model-filters",
    [{ label: "Todos", value: "Todos" }].concat(
      models.map(function (m) { return { label: m, value: m }; })),
    function () { return state.shortsModel; },
    function (v) {
      state.shortsModel = v;
      var base = modelBaseItems();
      if (state.brand !== "Todas" && !base.some(function (i) {
        return i.brand === state.brand;
      })) {
        state.brand = "Todas";
      }
      if (state.size !== null && !base.some(function (i) {
        return (state.brand === "Todas" || i.brand === state.brand) &&
          availableSizes(i).indexOf(state.size) !== -1;
      })) {
        state.size = null;
      }
      buildBrandChips();
      buildSizeChips();
    });
}

/* Chips de Opções dos acessórios que a categoria + busca
   trouxeram (Todas, Bag, Pochetes, Cintos e tipos futuros).
   Escolher a opção recolhe a caixinha. Acessórios não tem
   filtro Marcas (Felipe, 24/12) — marca é pela busca global
   —, então aqui só solta marca/tamanho invisíveis que
   tenham vindo de outro contexto, por segurança. */
function buildAccessoryOptionChips() {
  document.getElementById("accessory-option-current").textContent = state.accessoryOption;
  var options = accessoryOptionsIn(queryBaseItems());
  buildChips("accessory-option-filters",
    [{ label: "Todas", value: "Todas" }].concat(
      options.map(function (o) { return { label: o, value: o }; })),
    function () { return state.accessoryOption; },
    function (v) {
      state.accessoryOption = v;
      document.getElementById("accessory-option-current").textContent = v;
      setAccessoryOptionPanel(false);
      var base = modelBaseItems();
      if (state.brand !== "Todas" && !base.some(function (i) {
        return i.brand === state.brand;
      })) {
        state.brand = "Todas";
      }
      if (state.size !== null && !base.some(function (i) {
        return (state.brand === "Todas" || i.brand === state.brand) &&
          availableSizes(i).indexOf(state.size) !== -1;
      })) {
        state.size = null;
      }
      buildBrandChips();
      buildSizeChips();
    });
}

/* Opções de Perfumes e Cremes, dentro da caixinha fechada
   "Opções: Todas" (Felipe, 24/12): clicar nela abre Todas,
   Perfumes, Cremes e Body Splash — os três tipos sempre
   aparecem, mesmo o Body Splash ainda vazio. Selecionar um
   tipo recolhe a caixinha ("Opções: Cremes") e aí sim
   aparecem Masculino/Feminino (quando o tipo tem os dois) e
   a caixinha Marcas, remontada só com as marcas daquele
   tipo+gênero; voltar pra Todas esconde gênero e marcas e
   mostra tudo de novo. Trocar de tipo mantém o gênero se o
   tipo novo tiver ele (Feminino de Perfumes continua
   Feminino em Cremes); se não tiver, cai pro gênero que
   existe. Marca/tamanho soltam a cada troca. */
function buildPerfumeTypeChips() {
  document.getElementById("perfume-option-current").textContent = state.perfumeType;
  buildChips("perfume-type-filters",
    [{ label: "Todas", value: "Todas" }].concat(
      PERFUME_TYPES.map(function (t) { return { label: t, value: t }; })),
    function () { return state.perfumeType; },
    function (v) {
      state.perfumeType = v;
      document.getElementById("perfume-option-current").textContent = v;
      setPerfumeOptionPanel(false);
      var genders = perfumeGendersIn(v);
      if (genders.length && genders.indexOf(state.perfumeGender) === -1) {
        state.perfumeGender = genders[0];
      }
      state.brand = "Todas";
      state.size = null;
      setBrandPanel(false);
      /* Tipo escolhido mostra um gênero só: o público
         acompanha, pra contagem e chips baterem com a grade.
         Voltar pra Todas mantém o público que estava. */
      if (v !== "Todas") {
        state.audience = state.perfumeGender === "Feminino"
          ? "feminina" : "masculina";
      }
      buildPerfumeGenderChips();
buildCalcaTypeChips();
  buildTenisAudienceChips();
      buildBrandChips();
      buildSizeChips();
      syncFilterVisibility();
    });
}

/* Masculino/Feminino dentro do tipo escolhido: só os
   gêneros que têm item viram chip, e a fileira inteira só
   aparece quando há os dois (syncFilterVisibility). Trocar
   de gênero solta marca/tamanho e remonta os chips. */
function buildPerfumeGenderChips() {
  buildChips("perfume-gender-filters",
    perfumeGendersIn(state.perfumeType).map(function (g) { return { label: g, value: g }; }),
    function () { return state.perfumeGender; },
    function (v) {
      state.perfumeGender = v;
      state.audience = v === "Feminino" ? "feminina" : "masculina";
      state.brand = "Todas";
      state.size = null;
      setBrandPanel(false);
      buildBrandChips();
      buildSizeChips();
      syncFilterVisibility();
    });
}

/* Buscar de dentro de Perfumes e Cremes um item de outro
   tipo/gênero (ex.: "marina" estando em Perfumes
   Masculino) leva o seletor junto, em vez de cair no
   vazio: se o tipo+gênero atuais não têm nada do termo
   buscado, assume o do primeiro item que a busca trouxe. */
function syncPerfumeSelectionToQuery() {
  if (state.category !== "Perfumes e Cremes" || !state.query.trim()) return;
  var base = queryBaseItems();
  if (!base.length) return;
  if (base.some(perfumeSelectionMatches)) return;
  state.perfumeType = base[0].perfumeType || "Perfumes";
  if (base[0].perfumeGender) state.perfumeGender = base[0].perfumeGender;
  state.brand = "Todas";
  state.size = null;
}

/* Botões de tipo dentro de Calças: Todas, Masculina corte
   padrão, Flare feminina e Infantil (tipo futuro entra em
   CALCA_TYPES). Trocar de tipo solta marca e tamanho,
   remonta os tamanhos daquele tipo e o público acompanha
   (flare = feminina, infantil = infantil...). */
function buildCalcaTypeChips() {
  buildChips("calca-type-filters",
    [{ label: "Todas", value: "Todas" }].concat(
      CALCA_TYPES.map(function (t) { return { label: t, value: t }; })),
    function () { return state.calcaType; },
    function (v) {
      state.calcaType = v;
      state.audience = v === "Flare feminina" ? "feminina"
        : v === "Infantil" ? "infantil"
        : v === "Masculina corte padrão" ? "masculina" : "tudo";
      state.brand = "Todas";
      state.size = null;
      setBrandPanel(false);
      buildBrandChips();
      buildSizeChips();
      syncFilterVisibility();
    });
}

/* Botões de público dentro de Tênis: Todos, Masculina,
   Feminina e Infantil. Unissex aparece em Masculina e
   Feminina; Mizuno só em Masculina; TEN-29 só em Infantil.
   Trocar solta marca/tamanho que aquele público não tiver. */
function buildTenisAudienceChips() {
  buildChips("tenis-audience-filters",
    [{ label: "Todos", value: "Todos" },
     { label: "Masculina", value: "masculina" },
     { label: "Feminina", value: "feminina" },
     { label: "Infantil", value: "infantil" }],
    function () { return state.tenisAudience; },
    function (v) {
      state.tenisAudience = v;
      state.audience = v === "Todos" ? "tudo" : v;
      var base = modelBaseItems();
      if (state.brand !== "Todas" && !base.some(function (i) {
        return i.brand === state.brand;
      })) {
        state.brand = "Todas";
      }
      if (state.size !== null && !base.some(function (i) {
        return (state.brand === "Todas" || i.brand === state.brand) &&
          availableSizes(i).indexOf(state.size) !== -1;
      })) {
        state.size = null;
      }
      buildBrandChips();
      buildSizeChips();
      syncFilterVisibility();
    });
}

/* Marcas do que a categoria + busca + modelo trouxeram.
   Escolher a marca remonta os tamanhos só com os daquela marca
   (e solta o tamanho escolhido se aquela marca não tiver ele,
   pra nunca cair em resultado vazio sem explicação). */
function buildBrandChips() {
  document.getElementById("brand-current").textContent = state.brand;
  var brands = ["Todas"];
  modelBaseItems().forEach(function (i) {
    if (i.brand && brands.indexOf(i.brand) === -1) brands.push(i.brand);
  });
  brands = ["Todas"].concat(brands.slice(1).sort(function (a, b) {
    return a.localeCompare(b, "pt-BR");
  }));
  buildChips("brand-filters",
    brands.map(function (b) { return { label: b, value: b }; }),
    function () { return state.brand; },
    function (v) {
      state.brand = v;
      document.getElementById("brand-current").textContent = v;
      setBrandPanel(false);
      if (state.size !== null && !modelBaseItems().some(function (i) {
        return (v === "Todas" || i.brand === v) &&
          availableSizes(i).indexOf(state.size) !== -1;
      })) {
        state.size = null;
      }
      buildSizeChips();
    });
}

/* Tamanhos do que a categoria + busca + modelo + marca
   trouxeram: buscar "Mizuno branco" oferece só os tamanhos dos
   Mizunos brancos; em Camisetas, só os tamanhos disponíveis
   do modelo escolhido. Resultado só de boné rotula
   Fechamento; misturado com tênis/chinelo, Tamanho/fechamento.
   Tamanho de roupa segue a ordem PP, P, M, G, GG... (não a
   alfabética). */
var LETTER_SIZE_ORDER = { pp: 0, p: 1, m: 2, g: 3, gg: 4, xg: 5, xgg: 6, xg1: 7, xg2: 8, xg3: 9 };
function buildSizeChips() {
  var base = modelBaseItems().filter(function (i) {
    return state.brand === "Todas" || i.brand === state.brand;
  });
  var hasBones = base.some(function (i) { return i.category === "Bonés"; });
  var onlyBones = base.length > 0 && base.every(function (i) {
    return i.category === "Bonés";
  });
  document.getElementById("size-filter-label").textContent =
    state.category === "Bonés" || onlyBones ? "Fechamento"
      : hasBones ? "Tamanho/fechamento" : "Tamanho";
  var sizes = [];
  base.forEach(function (i) {
    /* Perfume (frasco único de 50ml), óculos (tamanho único,
       filtra pelo Modelo) e acessório (tamanho único, filtra
       pelas Opções) não entram no filtro de tamanho; e filtro
       não oferece tamanho só esgotado. */
    if (i.category === "Perfumes e Cremes" || i.category === "Óculos" || i.category === "Acessórios" || i.category === "Meias") return;
    availableSizes(i).forEach(function (s) { if (sizes.indexOf(s) === -1) sizes.push(s); });
  });
  sizes.sort(function (a, b) {
    if (typeof a === "number" && typeof b === "number") return a - b;
    if (typeof a === "number") return -1;
    if (typeof b === "number") return 1;
    var la = LETTER_SIZE_ORDER[norm(String(a))];
    var lb = LETTER_SIZE_ORDER[norm(String(b))];
    if (la !== undefined && lb !== undefined) return la - lb;
    if (la !== undefined) return -1;
    if (lb !== undefined) return 1;
    return String(a).localeCompare(String(b), "pt-BR", { numeric: true });
  });
  if (state.size !== null && sizes.indexOf(state.size) === -1) state.size = null;
  buildChips("size-filters",
    [{ label: "Todos", value: null }].concat(
      sizes.map(function (s) { return { label: String(s), value: s }; })),
    function () { return state.size; },
    function (v) { state.size = v; });
}

function buildCategoryChips() {
  var categories = ["Todas"].concat(CATEGORY_ORDER.filter(function (cat) {
    return ITEMS.some(function (i) { return inCategory(i, cat); });
  }));
  buildChips("category-filters",
    categories.map(function (c) {
      return { label: c === "Todas" ? "Todos" : c, value: c };
    }),
    function () { return state.category; },
    function (v) {
      state.category = v;
      state.audience = "tudo";
      state.calcaType = "Todas";
      state.tenisAudience = "Todos";
      state.shirtModel = "Todos";
      state.teamCollar = "Todas";
      state.team = "Todos";
      state.glassesModel = "Todos";
      state.shortsModel = "Todos";
      state.accessoryOption = "Todas";
      state.perfumeType = "Todas";
      state.perfumeGender = "Masculino";
      state.brand = "Todas";
      state.size = null;
      syncPerfumeSelectionToQuery();
      setCategoryPanel(false);
      setPerfumeOptionPanel(false);
      setBrandPanel(false);
      buildShirtModelChips();
      buildTeamChips();
      buildGlassesModelChips();
      buildShortsModelChips();
      buildAccessoryOptionChips();
      buildPerfumeTypeChips();
      buildPerfumeGenderChips();
buildCalcaTypeChips();
  buildTenisAudienceChips();
      buildBrandChips();
      buildSizeChips();
      syncFilterVisibility();
    });
}

buildCategoryChips();
buildShirtModelChips();
buildTeamChips();
buildGlassesModelChips();
      buildShortsModelChips();
buildAccessoryOptionChips();
buildPerfumeTypeChips();
buildPerfumeGenderChips();
buildCalcaTypeChips();
  buildTenisAudienceChips();
buildBrandChips();
buildSizeChips();
syncFilterVisibility();

/* ---------- favoritos ---------- */
function syncFavCount() {
  if (!PS_LOJA) return;
  /* Sem os dados ainda, conta os ids guardados; com os
     dados, conta só os que ainda existem no catálogo. */
  var n = dataReady ? favoriteItems().length : favorites.length;
  document.getElementById("fav-count").textContent = n;
  document.getElementById("fav-open-btn").setAttribute("aria-label",
    "Abrir favoritos, " + n + (n === 1 ? " item" : " itens"));
}
function toggleFavorite(item) {
  if (!PS_LOJA) return;
  var i = favorites.indexOf(item.id);
  if (i === -1) favorites.push(item.id);
  else favorites.splice(i, 1);
  saveFavorites();
  Array.prototype.forEach.call(
    document.querySelectorAll('[data-fav-id="' + item.id + '"]'),
    function (btn) { syncFavButton(btn, item); }
  );
  if (current && current.id === item.id) syncSheetFav();
  syncFavCount();
  if (document.getElementById("fav-overlay").classList.contains("open")) {
    renderFavorites();
  }
}
/* Só renderiza ao abrir a janela; item excluído do catálogo
   some, esgotado aparece marcado no card. */
function renderFavorites() {
  var items = favoriteItems();
  var favGrid = document.getElementById("fav-grid");
  mountInBatches(favGrid, document.getElementById("fav-sentinel"), items);
  document.getElementById("fav-empty").hidden = items.length > 0;
  favGrid.hidden = items.length === 0;
}
var favLastFocus = null;
function openFavorites() {
  if (!PS_LOJA) return;
  favLastFocus = document.activeElement;
  renderFavorites();
  document.getElementById("fav-overlay").classList.add("open");
  document.body.style.overflow = "hidden";
  document.getElementById("fav-close-btn").focus();
}
function closeFavorites() {
  document.getElementById("fav-overlay").classList.remove("open");
  if (!overlay.classList.contains("open") &&
      !document.getElementById("cart-overlay").classList.contains("open")) {
    document.body.style.overflow = "";
  }
  if (favLastFocus && favLastFocus.focus) favLastFocus.focus();
}
document.getElementById("fav-open-btn").addEventListener("click", function () {
  ensureData(openFavorites);
});
document.getElementById("fav-close-btn").addEventListener("click", closeFavorites);
document.getElementById("fav-overlay").addEventListener("click", function (e) {
  if (e.target === this) closeFavorites();
});
syncFavCount();

/* ---------- página inicial x produtos ---------- */
/* Abrindo o link, a pessoa cai na capa (ensaios + todas as
   categorias direto na grade, Felipe 30/12). Escolher uma
   categoria — ou buscar algo — abre a grade de produtos com
   os filtros da categoria; o botão "Página inicial" na tela
   de produtos volta pra capa, com o filtro de público que
   estava escolhido. Link próprio de item (#tenis/<id>)
   continua abrindo direto no item, com a grade atrás.
   Busca e favoritos/sacolinha seguem globais. */
var view = "home";
/* Público escolhido nos botões da inicial (Tudo/Masculina/
   Feminina/Infantil). O arranque do index.html já aplica o
   filtro na grade sem baixar nada e guarda a escolha aqui;
   ao abrir uma categoria, ela já entra nesse público. */
var homeAudience = window.__psHomeFilter || "tudo";
Array.prototype.forEach.call(
  document.querySelectorAll("[data-home-filter]"),
  function (btn) {
    btn.addEventListener("click", function () {
      homeAudience = btn.getAttribute("data-home-filter");
    });
  }
);
var homeView = document.getElementById("home-view");
var productsView = document.getElementById("products-view");
var filterArea = document.getElementById("filter-area");
var siteFooter = document.getElementById("site-footer");
var deliveryBanner = document.getElementById("delivery-banner");

function showHome(scroll) {
  view = "home";
  homeView.hidden = false;
  productsView.hidden = true;
  filterArea.hidden = true;
  siteFooter.hidden = false;
  deliveryBanner.hidden = false;
  restartHeroTimer();
  restartRecentTimer();
  if (scroll) window.scrollTo(0, 0);
}
function showProducts(scroll) {
  if (!gridBuilt) render();
  view = "products";
  homeView.hidden = true;
  productsView.hidden = false;
  filterArea.hidden = false;
  siteFooter.hidden = true;
  deliveryBanner.hidden = true;
  stopHeroTimer();
  stopRecentTimer();
  if (scroll) {
    window.scrollTo(0, document.querySelector(".toolbar").offsetTop);
  }
}
document.getElementById("home-btn").addEventListener("click", function () {
  showHome(true);
});
/* Logo clicável (Felipe, 27/12): volta pra página inicial
   igual ao botão "Página inicial", de qualquer categoria. */
document.getElementById("logo-home-btn").addEventListener("click", function () {
  showHome(true);
});

/* Selo NOVIDADE da capa: vale 7 dias da adição do lote
   (data-new-until no card); passou da data, o selo some
   sozinho na abertura da página. */
Array.prototype.forEach.call(
  document.querySelectorAll(".category-card[data-new-until]"),
  function (card) {
    var end = new Date(card.getAttribute("data-new-until") + "T23:59:59");
    var badge = card.querySelector(".category-new");
    if (badge && !isNaN(end) && new Date() > end) badge.remove();
  }
);

Array.prototype.forEach.call(
  document.querySelectorAll(".category-card"),
  function (card) {
    card.addEventListener("click", function () {
      if (!dataReady) {
        /* Toque direto numa categoria com os dados ainda
           baixando: mostra a tela de produtos carregando e
           repete o toque quando chegarem. Só a categoria
           clicada renderiza — nada carrega tudo de uma vez. */
        showProducts(true);
        document.getElementById("result-count").innerHTML =
          "<strong>Carregando produtos…</strong> só um instante.";
        ensureData(function () { card.click(); });
        return;
      }
      state.category = card.getAttribute("data-category");
      /* Público do filtro da inicial já entra aplicado:
         Feminina abre Calças na flare, Tênis no feminino e
         Perfumes no gênero feminino; Infantil idem. */
      state.audience = homeAudience;
      state.calcaType = homeAudience === "feminina" ? "Flare feminina"
        : homeAudience === "infantil" ? "Infantil"
        : homeAudience === "masculina" ? "Masculina corte padrão"
        : "Todas";
      state.tenisAudience = homeAudience === "tudo"
        ? "Todos" : homeAudience;
      state.shirtModel = "Todos";
      state.teamCollar = "Todas";
      state.team = "Todos";
      state.glassesModel = "Todos";
      state.shortsModel = "Todos";
      state.accessoryOption = "Todas";
      state.perfumeType = "Todas";
      state.perfumeGender = homeAudience === "feminina"
        ? "Feminino" : "Masculino";
      state.brand = "Todas";
      state.size = null;
      state.query = "";
      document.getElementById("search").value = "";
      collapseSearch();
      setCategoryPanel(false);
      setPerfumeOptionPanel(false);
      setBrandPanel(false);
      buildCategoryChips();
      buildShirtModelChips();
      buildTeamChips();
      buildGlassesModelChips();
      buildShortsModelChips();
      buildAccessoryOptionChips();
      buildPerfumeTypeChips();
      buildPerfumeGenderChips();
      buildCalcaTypeChips();
      buildTenisAudienceChips();
      buildBrandChips();
      buildSizeChips();
      syncFilterVisibility();
      render();
      showProducts(true);
    });
  }
);

/* ---------- banner de ensaios ---------- */
/* As 7 imagens do banner passam sozinhas a cada ~3,5s, deslizando
   pro lado; arrastar, tocar na foto, setas e pontinhos também
   passam. Pausa com o dedo/mouse em cima, com foco dentro, fora
   da capa ou com a aba escondida; quem prefere menos movimento
   (prefers-reduced-motion) navega só no toque. */
var hero = document.getElementById("hero");
var heroTrack = document.getElementById("hero-track");
var heroSlides = heroTrack.children;
var heroDotsBox = document.getElementById("hero-dots");
var heroIndex = 0;
var heroTimer = null;
var heroPrefetchTimer = null;
function ensureHeroImg(img) {
  if (!img || !img.getAttribute("data-src")) return;
  /* Sem lazy: a foto mora num slide fora da tela (overflow
     hidden) e com loading=lazy o navegador pode adiar o
     download pra sempre — o banner avançava pra um slide
     vazio e "sumia" nas visitas seguintes/recarregando.
     Quem chama decide a hora (uma por vez, em tempo ocioso);
     aqui ela baixa de verdade, em prioridade baixa. */
  img.loading = "eager";
  img.sizes = "(min-width: 720px) 840px, calc(100vw - 40px)";
  img.srcset = img.getAttribute("data-srcset");
  img.src = img.getAttribute("data-src");
  img.removeAttribute("data-src");
  img.removeAttribute("data-srcset");
}
var heroPaused = false;
var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function goToSlide(i) {
  if (!PS_LOJA) return;
  var total = heroSlides.length;
  var next = ((i % total) + total) % total;
  var jump = Math.abs(next - heroIndex) > 1;
  heroIndex = next;
  if (jump) heroTrack.classList.add("no-anim");
  heroTrack.style.transform = "translateX(" + (-heroIndex * 100) + "%)";
  if (jump) {
    void heroTrack.offsetWidth;
    heroTrack.classList.remove("no-anim");
  }
  hero.classList.toggle("hero--contain",
    heroSlides[heroIndex].classList.contains("hero-slide--contain"));
  Array.prototype.forEach.call(heroSlides, function (slide, di) {
    slide.classList.toggle("active", di === heroIndex);
    slide.setAttribute("aria-hidden", di === heroIndex ? "false" : "true");
  });
  Array.prototype.forEach.call(heroDotsBox.children, function (dot, di) {
    dot.setAttribute("aria-current", di === heroIndex ? "true" : "false");
  });
  /* Fotos 2–8 nem têm src no HTML: a atual entra na hora e a
     próxima só adianta em tempo ocioso do aparelho, em
     prioridade baixa, pra troca não piscar sem competir com
     a abertura da página. No modo de economia de dados não
     adianta nada: cada foto baixa só quando aparece. */
  ensureHeroImg(heroSlides[heroIndex].querySelector("img"));
  if (heroPrefetchTimer) cancelIdle(heroPrefetchTimer);
  /* Próxima foto só depois da abertura completa da página
     (load), em tempo ocioso e uma por vez: só adianta se a
     foto atual já terminou de baixar. */
  if (!slowNet && document.readyState === "complete") {
    var curImg = heroSlides[heroIndex].querySelector("img");
    var nextImg = heroSlides[(heroIndex + 1) % total].querySelector("img");
    var scheduleNext = function () {
      heroPrefetchTimer = onIdle(function () { ensureHeroImg(nextImg); }, 4000);
    };
    if (curImg.complete) scheduleNext();
    else curImg.addEventListener("load", scheduleNext, { once: true });
  }
}
if (PS_LOJA) Array.prototype.forEach.call(heroSlides, function (slide, di) {
  var dot = document.createElement("button");
  dot.type = "button";
  dot.className = "hero-dot";
  dot.setAttribute("aria-label", "Ver foto " + (di + 1) + " de " + heroSlides.length + " do banner");
  dot.addEventListener("click", function (e) {
    e.stopPropagation();
    goToSlide(di);
    restartHeroTimer(true);
  });
  heroDotsBox.appendChild(dot);
});
function stopHeroTimer() {
  if (heroTimer) { clearInterval(heroTimer); heroTimer = null; }
}
/* O banner só começa a passar sozinho depois que a página
   terminou de abrir (load, ou 5s no máximo, ou a pessoa mexer
   nele): na abertura, a rede fica só pro banner principal e
   pros cards, sem foto de ensaio competindo. Em rede 2g/economia
   de dados ele não passa sozinho — só no toque/arrastar. */
var heroAutoplay = false;
function restartHeroTimer(force) {
  if (!PS_LOJA) return;
  if (force) heroAutoplay = true;
  stopHeroTimer();
  if (!heroAutoplay || slowNet || view !== "home" || heroPaused || reduceMotion.matches) return;
  heroTimer = setInterval(function () {
    if (document.hidden) return;
    var nextImg = heroSlides[(heroIndex + 1) % heroSlides.length]
      .querySelector("img");
    if (nextImg.getAttribute("data-src")) {
      /* Ainda não baixou: baixa esta (uma por vez) e mostra
         no próximo ciclo, sem piscar foto vazia. */
      ensureHeroImg(nextImg);
      return;
    }
    if (!nextImg.complete || !nextImg.naturalWidth) {
      /* Só avança pra foto que já carregou de verdade: se a
         próxima ainda está baixando (ou falhou), fica na
         atual — o banner principal nunca some da abertura.
         Foto que falhou tenta de novo com endereço novo. */
      if (nextImg.complete && !nextImg.naturalWidth) {
        var tries = parseInt(nextImg.getAttribute("data-retry"), 10) || 0;
        if (tries < 2) {
          nextImg.setAttribute("data-retry", String(tries + 1));
          var base = (nextImg.getAttribute("src") || "")
            .replace(/[?&]r=\d+$/, "");
          if (base) {
            nextImg.removeAttribute("srcset");
            nextImg.src = base + "?r=" + (tries + 1);
          }
        }
      }
      return;
    }
    goToSlide(heroIndex + 1);
  }, 3500);
}
document.getElementById("hero-prev").addEventListener("click", function (e) {
  e.stopPropagation();
  goToSlide(heroIndex - 1);
  restartHeroTimer(true);
});
document.getElementById("hero-next").addEventListener("click", function (e) {
  e.stopPropagation();
  goToSlide(heroIndex + 1);
  restartHeroTimer(true);
});
hero.addEventListener("mouseenter", function () { heroPaused = true; stopHeroTimer(); });
hero.addEventListener("mouseleave", function () { heroPaused = false; restartHeroTimer(); });
hero.addEventListener("focusin", function (e) {
  if (e.target.matches && e.target.matches(":focus-visible")) {
    heroPaused = true;
    stopHeroTimer();
  }
});
hero.addEventListener("focusout", function () { heroPaused = false; restartHeroTimer(); });
if (reduceMotion.addEventListener) {
  reduceMotion.addEventListener("change", restartHeroTimer);
}
/* Arrastar pro lado passa a foto; toque curto também passa. */
var heroStartX = null;
var heroSwipedAt = 0;
hero.addEventListener("pointerdown", function (e) {
  heroStartX = e.clientX;
});
hero.addEventListener("pointerup", function (e) {
  if (heroStartX === null) return;
  var dx = e.clientX - heroStartX;
  heroStartX = null;
  if (Math.abs(dx) < 40) return;
  heroSwipedAt = Date.now();
  goToSlide(heroIndex + (dx < 0 ? 1 : -1));
  restartHeroTimer();
});
hero.addEventListener("pointercancel", function () { heroStartX = null; });
hero.addEventListener("click", function () {
  if (Date.now() - heroSwipedAt < 350) return;
  goToSlide(heroIndex + 1);
  restartHeroTimer(true);
});
goToSlide(0);
/* Voltar pra página (bfcache) também abre no banner
   principal, não no slide onde a pessoa tinha parado. */
window.addEventListener("pageshow", function (e) {
  if (!PS_LOJA || !e.persisted) return;
  goToSlide(0);
  restartHeroTimer(true);
});
if (document.readyState === "complete") restartHeroTimer(true);
else {
  window.addEventListener("load", function () {
    restartHeroTimer(true);
    goToSlide(heroIndex);
  });
}

/* ---------- adicionados recentemente ---------- */
/* Últimos itens que entraram na loja, do mais novo pro mais
   antigo, em carrossel com a mesma transição e os botões
   laterais do banner: 2 por vez no celular, 4 no computador,
   passando sozinho e no arrastar. Item novo no catálogo
   entra no COMEÇO desta lista (pelo código) e o último sai,
   mantendo 12. Ordem atual (02/01/2027): lote de cuecas
   (CUE-16 a CUE-04, sem a CUE-10 que era só modelo),
   novidade primeiro. */
var RECENT_CODES = [
  "CUE-16", "CUE-15", "CUE-14", "CUE-13",
  "CUE-12", "CUE-11", "CUE-09", "CUE-08",
  "CUE-07", "CUE-06", "CUE-05", "CUE-04"
];
var recentItems = [];
function computeRecentItems() {
  recentItems = RECENT_CODES.map(function (code) {
    return ITEMS.filter(function (item) { return item.code === code; })[0];
  }).filter(Boolean);
}
var recentCarousel = document.getElementById("recent-carousel");
var recentViewport = document.getElementById("recent-viewport");
var recentTrack = document.getElementById("recent-track");
var recentDotsBox = document.getElementById("recent-dots");
var recentDesktop = window.matchMedia("(min-width: 720px)");
var recentPerPage = recentDesktop.matches ? 4 : 2;
var recentIndex = 0;
var recentTimer = null;
var recentPaused = false;
var recentBuilt = false;

function recentPageCount() {
  return Math.max(1, Math.ceil(recentItems.length / recentPerPage));
}
function goToRecent(i) {
  var total = recentPageCount();
  var next = ((i % total) + total) % total;
  var jump = Math.abs(next - recentIndex) > 1;
  recentIndex = next;
  if (jump) recentTrack.classList.add("no-anim");
  recentTrack.style.transform = "translateX(" + (-recentIndex * 100) + "%)";
  if (jump) {
    void recentTrack.offsetWidth;
    recentTrack.classList.remove("no-anim");
  }
  Array.prototype.forEach.call(recentTrack.children, function (page, di) {
    var current = di === recentIndex;
    page.setAttribute("aria-hidden", current ? "false" : "true");
    if ("inert" in page) page.inert = !current;
  });
  Array.prototype.forEach.call(recentDotsBox.children, function (dot, di) {
    dot.setAttribute("aria-current", di === recentIndex ? "true" : "false");
  });
}
/* Monta as páginas de cards (mesmo card da grade, com selo
   "Novo"). Ao cruzar o tamanho de computador/celular, remonta
   com a nova quantidade por página sem perder o lugar. */
function buildRecentPages(firstItem) {
  recentBuilt = true;
  recentTrack.innerHTML = "";
  recentDotsBox.innerHTML = "";
  for (var start = 0; start < recentItems.length; start += recentPerPage) {
    var page = document.createElement("div");
    page.className = "recent-page";
    recentItems.slice(start, start + recentPerPage).forEach(function (item) {
      var card = buildCard(item);
      var badge = document.createElement("span");
      badge.className = "recent-badge";
      badge.textContent = "Novo";
      badge.setAttribute("aria-hidden", "true");
      card.appendChild(badge);
      page.appendChild(card);
    });
    recentTrack.appendChild(page);
  }
  var total = recentPageCount();
  for (var di = 0; di < total; di++) {
    (function (pageIndex) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "recent-dot";
      dot.setAttribute("aria-label",
        "Ver página " + (pageIndex + 1) + " de " + total + " dos itens recentes");
      dot.addEventListener("click", function () {
        goToRecent(pageIndex);
        restartRecentTimer();
      });
      recentDotsBox.appendChild(dot);
    })(di);
  }
  recentIndex = Math.min(
    Math.floor((firstItem || 0) / recentPerPage), total - 1);
  recentTrack.classList.add("no-anim");
  goToRecent(recentIndex);
  void recentTrack.offsetWidth;
  recentTrack.classList.remove("no-anim");
}
function stopRecentTimer() {
  if (recentTimer) { clearInterval(recentTimer); recentTimer = null; }
}
function restartRecentTimer() {
  if (!PS_LOJA) return;
  stopRecentTimer();
  if (!recentBuilt || view !== "home" || recentPaused || reduceMotion.matches) return;
  if (recentPageCount() < 2) return;
  recentTimer = setInterval(function () {
    if (!document.hidden) goToRecent(recentIndex + 1);
  }, 4500);
}
document.getElementById("recent-prev").addEventListener("click", function () {
  goToRecent(recentIndex - 1);
  restartRecentTimer();
});
document.getElementById("recent-next").addEventListener("click", function () {
  goToRecent(recentIndex + 1);
  restartRecentTimer();
});
recentCarousel.addEventListener("mouseenter", function () {
  recentPaused = true; stopRecentTimer();
});
recentCarousel.addEventListener("mouseleave", function () {
  recentPaused = false; restartRecentTimer();
});
recentCarousel.addEventListener("focusin", function (e) {
  if (e.target.matches && e.target.matches(":focus-visible")) {
    recentPaused = true;
    stopRecentTimer();
  }
});
recentCarousel.addEventListener("focusout", function () {
  recentPaused = false; restartRecentTimer();
});
if (reduceMotion.addEventListener) {
  reduceMotion.addEventListener("change", restartRecentTimer);
}
/* Arrastar pro lado passa a página; o toque que arrastou não
   abre o item sem querer. */
var recentStartX = null;
var recentSwipedAt = 0;
recentViewport.addEventListener("pointerdown", function (e) {
  recentStartX = e.clientX;
});
recentViewport.addEventListener("pointerup", function (e) {
  if (recentStartX === null) return;
  var dx = e.clientX - recentStartX;
  recentStartX = null;
  if (Math.abs(dx) < 40) return;
  recentSwipedAt = Date.now();
  goToRecent(recentIndex + (dx < 0 ? 1 : -1));
  restartRecentTimer();
});
recentViewport.addEventListener("pointercancel", function () {
  recentStartX = null;
});
recentViewport.addEventListener("click", function (e) {
  if (Date.now() - recentSwipedAt < 350) {
    e.preventDefault();
    e.stopPropagation();
  }
}, true);
function onRecentBreakpoint() {
  var firstItem = recentIndex * recentPerPage;
  recentPerPage = recentDesktop.matches ? 4 : 2;
  if (!recentBuilt) return;
  buildRecentPages(firstItem);
  restartRecentTimer();
}
if (recentDesktop.addEventListener) {
  recentDesktop.addEventListener("change", onRecentBreakpoint);
}
/* O carrossel fica bem abaixo da dobra: só monta (e baixa
   as folhas das miniaturas) quando a pessoa rola até perto
   dele, pra abertura da página não pagar por ele. Sem
   IntersectionObserver, monta na hora como antes. */
if (!PS_LOJA) {
  /* Vendedoras: sem carrossel de recentes — nada monta nem
     baixa dados/folhas por causa dele. */
} else if (window.IntersectionObserver) {
  var recentObserver = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    recentObserver.disconnect();
    /* Rolou até perto dos recentes: só agora os dados (se
       ainda não vieram) e as folhas de miniatura baixam. */
    ensureData(function () {
      if (!recentBuilt) buildRecentPages(0);
      restartRecentTimer();
    });
  }, { rootMargin: "200px 0px" });
  recentObserver.observe(document.getElementById("home-recent"));
} else {
  ensureData(function () {
    buildRecentPages(0);
    restartRecentTimer();
  });
}

/* Busca recolhida na lupa: tocar expande o campo e já foca pra
   digitar; o ✕ (ou Esc) limpa o texto e recolhe de volta pra
   só o ícone. Com texto digitado o campo fica aberto, pra
   pessoa ver o que está filtrando. */
var searchBox = document.getElementById("search-box");
var searchToggle = document.getElementById("search-toggle");
var searchInput = document.getElementById("search");
var searchClose = document.getElementById("search-close");

function openSearch() {
  searchBox.classList.add("open");
  searchInput.hidden = false;
  searchClose.hidden = false;
  searchToggle.setAttribute("aria-expanded", "true");
  searchInput.focus();
}
function collapseSearch() {
  searchBox.classList.remove("open");
  searchInput.hidden = true;
  searchClose.hidden = true;
  searchToggle.setAttribute("aria-expanded", "false");
}
searchToggle.addEventListener("click", function () {
  ensureData();
  if (searchBox.classList.contains("open")) {
    searchInput.focus();
  } else {
    openSearch();
  }
});
searchClose.addEventListener("click", function () {
  if (searchInput.value) {
    searchInput.value = "";
    state.query = "";
    /* Refinamento feito só pra aquela busca (em Todos) sai
       junto com o termo; dentro de uma categoria, modelo,
       marca e tamanho escolhidos continuam valendo. */
    if (state.category === "Todas") {
      state.shirtModel = "Todos";
      state.teamCollar = "Todas";
      state.team = "Todos";
      state.glassesModel = "Todos";
      state.shortsModel = "Todos";
      state.accessoryOption = "Todas";
      state.perfumeType = "Todas";
      state.perfumeGender = "Masculino";
      state.audience = "tudo";
      state.calcaType = "Todas";
      state.tenisAudience = "Todos";
      state.brand = "Todas";
      state.size = null;
    }
    buildShirtModelChips();
    buildTeamChips();
    buildGlassesModelChips();
      buildShortsModelChips();
    buildAccessoryOptionChips();
    buildPerfumeTypeChips();
    buildPerfumeGenderChips();
buildCalcaTypeChips();
  buildTenisAudienceChips();
    buildBrandChips();
    buildSizeChips();
    syncFilterVisibility();
    render();
  }
  collapseSearch();
  searchToggle.focus();
});
searchInput.addEventListener("keydown", function (e) {
  if (e.key === "Escape") searchClose.click();
});

/* A busca digitada cita uma marca do catálogo? Palavra de 3+
   letras que é começo de alguma palavra de marca ("nik" já
   conta como Nike, igual a busca filtra por começo de
   palavra; "louis"/"vuitton" contam como Louis Vuitton).
   Marca nova cadastrada entra sozinha, sai dos itens. */
function queryMentionsBrand(query) {
  var tokens = searchTokens(query).filter(function (t) {
    return t.length >= 3;
  });
  if (!tokens.length) return false;
  return ITEMS.some(function (item) {
    return norm(item.brand).split(/[^a-z0-9]+/).filter(Boolean)
      .some(function (word) {
        return tokens.some(function (token) {
          /* Começo da marca ("nik") ou marca com sobra no
             fim ("nikes") contam como citar a marca. */
          return word.indexOf(token) === 0 ||
            token.indexOf(word) === 0;
        });
      });
  });
}

/* Digitar já filtra combinando as palavras e, vindo da página
   inicial, abre a tela de resultados com os filtros visíveis
   (opções tiradas do resultado da busca) mantendo o
   termo no campo. Marca/tamanho já escolhidos continuam se
   ainda existirem no novo resultado; se não existirem, soltam
   sozinhos em vez de travar em zero itens.
   Exceção Acessórios (Felipe, 24/12): lá não tem botão
   Marcas, então buscar uma marca de dentro de Acessórios
   direciona pra busca GLOBAL — escrever "Nike" na aba de
   acessórios mostra tudo da Nike (tênis, camiseta, pochete,
   bag), com a categoria voltando pra Todos. Buscar outra
   coisa ("pochete", "cinto", "preto") continua dentro de
   Acessórios, só com o filtro Opções. */
searchInput.addEventListener("input", function (e) {
  if (!dataReady) {
    ensureData(function () {
      searchInput.dispatchEvent(new Event("input", { bubbles: true }));
    });
    return;
  }
  state.query = e.target.value;
  if (state.query.trim() && view !== "products") {
    /* Busca vinda da inicial é global: nem o filtro de
       público da grade nem a categoria visitada antes
       (voltar pra inicial não limpa a categoria) escondem
       resultado nenhum — sem isso, buscar "FLA-05" da
       inicial depois de abrir Tênis caía em 0 itens. */
    state.category = "Todas";
    state.audience = "tudo";
    state.calcaType = "Todas";
    state.tenisAudience = "Todos";
    state.shirtModel = "Todos";
    state.teamCollar = "Todas";
    state.team = "Todos";
    state.glassesModel = "Todos";
    state.shortsModel = "Todos";
    state.accessoryOption = "Todas";
    state.perfumeType = "Todas";
    state.brand = "Todas";
    state.size = null;
    setCategoryPanel(false);
    setPerfumeOptionPanel(false);
    setBrandPanel(false);
    buildCategoryChips();
    showProducts(false);
  }
  if (state.category === "Acessórios" && queryMentionsBrand(state.query)) {
    state.category = "Todas";
    state.shirtModel = "Todos";
    state.teamCollar = "Todas";
    state.team = "Todos";
    state.glassesModel = "Todos";
      state.shortsModel = "Todos";
    state.accessoryOption = "Todas";
    state.brand = "Todas";
    state.size = null;
    setCategoryPanel(false);
    setPerfumeOptionPanel(false);
    setBrandPanel(false);
    buildCategoryChips();
  }
  syncPerfumeSelectionToQuery();
  var base = queryBaseItems();
  if (state.calcaType !== "Todas" && !base.some(function (i) {
    return calcaTypeOf(i) === state.calcaType;
  })) {
    state.calcaType = "Todas";
    if (state.category === "Calças") state.audience = "tudo";
  }
  if (state.tenisAudience !== "Todos" && !base.some(function (i) {
    return itemInAudience(i, state.tenisAudience);
  })) {
    state.tenisAudience = "Todos";
    if (state.category === "Tênis") state.audience = "tudo";
  }
  if (state.audience !== "tudo" && base.length && !base.some(function (i) {
    return itemInAudience(i, state.audience);
  })) {
    state.audience = "tudo";
  }
  if (state.shirtModel !== "Todos" && !base.some(function (i) {
    return i.shirtModel === state.shirtModel;
  })) {
    state.shirtModel = "Todos";
    state.teamCollar = "Todas";
    state.team = "Todos";
  }
  if (state.glassesModel !== "Todos" && !base.some(function (i) {
    return i.glassesModel === state.glassesModel;
  })) {
    state.glassesModel = "Todos";
  }
  if (state.shortsModel !== "Todos" && !base.some(function (i) {
    return i.shortsModel === state.shortsModel;
  })) {
    state.shortsModel = "Todos";
  }
  if (state.accessoryOption !== "Todas" && !base.some(function (i) {
    return i.accessoryOption === state.accessoryOption;
  })) {
    state.accessoryOption = "Todas";
  }
  if (state.shirtModel === "Time" && state.team !== "Todos" &&
      teamsIn(state.teamCollar).indexOf(state.team) === -1) {
    state.team = "Todos";
  }
  var modelBase = modelBaseItems();
  /* Marca escolhida continua valendo na busca (inclusive em
     camiseta) se ainda existir no resultado; senão solta. */
  if (state.brand !== "Todas" && !modelBase.some(function (i) {
    return i.brand === state.brand;
  })) {
    state.brand = "Todas";
  }
  if (state.size !== null && !modelBase.some(function (i) {
    return (state.brand === "Todas" || i.brand === state.brand) &&
      availableSizes(i).indexOf(state.size) !== -1;
  })) {
    state.size = null;
  }
  buildShirtModelChips();
  buildTeamChips();
  buildGlassesModelChips();
      buildShortsModelChips();
  buildAccessoryOptionChips();
  buildPerfumeTypeChips();
  buildPerfumeGenderChips();
buildCalcaTypeChips();
  buildTenisAudienceChips();
  buildBrandChips();
  buildSizeChips();
  syncFilterVisibility();
  render();
});

clearBtn.addEventListener("click", function () {
  state = { query: "", category: "Todas", audience: "tudo", calcaType: "Todas", tenisAudience: "Todos", shirtModel: "Todos", teamCollar: "Todas", team: "Todos", glassesModel: "Todos", shortsModel: "Todos", accessoryOption: "Todas", perfumeType: "Todas", perfumeGender: "Masculino", brand: "Todas", size: null };
  document.getElementById("search").value = "";
  collapseSearch();
  setCategoryPanel(false);
  setPerfumeOptionPanel(false);
  setBrandPanel(false);
  buildCategoryChips();
  buildShirtModelChips();
  buildTeamChips();
  buildGlassesModelChips();
      buildShortsModelChips();
  buildAccessoryOptionChips();
  buildPerfumeTypeChips();
  buildPerfumeGenderChips();
buildCalcaTypeChips();
  buildTenisAudienceChips();
  buildBrandChips();
  buildSizeChips();
  syncFilterVisibility();
  render();
});

/* detalhe */
var overlay = document.getElementById("overlay");
var current = null;
var chosenSize = null;
var lastFocus = null;

/* Sacolinha salva no aparelho da pessoa: guarda item + tamanho +
   quantidade enquanto ela escolhe vários itens e continua lá
   quando ela fechar e voltar pra página depois (ver
   saveCart/restoreCart abaixo). Mesmo item no mesmo tamanho soma
   na quantidade; tamanhos diferentes viram linhas separadas. */
var cart = [];

/* Trava de estoque na sacola: a quantidade de um item+tamanho
   nunca passa do estoque daquele tamanho (regra 1 unidade;
   exceção declarada em item.stock, ex.: TEN-13 tamanho 39 = 2).
   Tamanhos diferentes do mesmo modelo são linhas separadas e
   podem ir juntos (Mizuno 40 e 41); o bloqueio é só passar do
   estoque daquele item+tamanho específico. */
function cartQtyOf(item, size) {
  var qty = 0;
  cart.forEach(function (entry) {
    if (entry.id === item.id && entry.size === size) qty += entry.qty;
  });
  return qty;
}
function remainingOf(item, size) {
  /* Tamanho vendido/esgotado não tem unidade pra sacola. */
  if (isSoldOut(item, size)) return 0;
  return Math.max(0, stockOf(item, size) - cartQtyOf(item, size));
}
function exhaustedText(item, size) {
  var stock = stockOf(item, size);
  var where = item.category === "Bonés" || item.category === "Acessórios" ||
      item.category === "Óculos" || item.category === "Perfumes e Cremes"
    ? "desse modelo" : "nesse tamanho";
  if (stock === 1) {
    return "Essa unidade já está na sua sacola · só temos 1 " + where + ".";
  }
  return "Essas " + stock + " unidades já estão na sua sacola · só temos " +
    stock + " " + where + ".";
}

function findItem(id) {
  for (var i = 0; i < ITEMS.length; i++) {
    if (ITEMS[i].id === id) return ITEMS[i];
  }
  return null;
}

function cartCount() {
  return cart.reduce(function (sum, entry) { return sum + entry.qty; }, 0);
}

function cartSubtotalValue() {
  return cart.reduce(function (sum, entry) {
    var item = findItem(entry.id);
    return sum + (item ? item.price * entry.qty : 0);
  }, 0);
}
/* Economia das ofertas já embutida nos preços da sacola. */
function cartOfferSavings() {
  return cart.reduce(function (sum, entry) {
    var item = findItem(entry.id);
    return sum + (item && hasOffer(item) ? (item.oldPrice - item.price) * entry.qty : 0);
  }, 0);
}

/* Cupom aplicado (um por pedido), depois das ofertas. */
var appliedPromo = null;
function promoByCode(code) {
  var wanted = String(code || "").trim().toUpperCase();
  for (var i = 0; i < PROMOS.length; i++) {
    if (String(PROMOS[i].code).toUpperCase() === wanted) return PROMOS[i];
  }
  return null;
}
/* Rótulo do cupom com a porcentagem, ex.: "Cupom BDC −10%". */
function promoLabel(promo) {
  return "Cupom " + String(promo.code).toUpperCase() +
    (promo.percent ? " −" + promo.percent + "%" : "");
}
/* Sacolinha persistente: toda mudança (adicionar, quantidade,
   remover, esvaziar, cupom) salva no aparelho via syncCart, e
   ao abrir a página ela volta com itens/tamanhos/quantidades e
   o contador do topo atualizado. Ao restaurar, valida contra o
   catálogo atual: item excluído sai, tamanho que não existe
   mais ou que esgotou (soldOut) sai, quantidade nunca passa do
   estoque daquele tamanho e linhas repetidas do mesmo
   item+tamanho somam. O cupom volta junto só se ainda existir
   na lista PROMOS (e o renderCart confere de novo se ele ainda
   vale pra essa sacola). */
var CART_KEY = "pure-style-sacolinha";
function saveCart() {
  storageSet(CART_KEY, JSON.stringify({
    items: cart.map(function (entry) {
      return { id: entry.id, size: entry.size, qty: entry.qty };
    }),
    promo: appliedPromo ? String(appliedPromo.code) : null
  }));
}
function restoreCart() {
  var saved = null;
  try { saved = JSON.parse(storageGet(CART_KEY) || "null"); } catch (e) { saved = null; }
  if (!saved) return;
  var entries = Array.isArray(saved) ? saved : saved.items;
  if (!Array.isArray(entries)) return;
  var restored = [];
  entries.forEach(function (entry) {
    if (!entry || typeof entry.id !== "string") return;
    var item = findItem(entry.id);
    if (!item) return;
    if (item.sizes.indexOf(entry.size) === -1) return;
    if (isSoldOut(item, entry.size)) return;
    var qty = Math.floor(Number(entry.qty));
    if (!isFinite(qty) || qty < 1) return;
    var existing = null;
    restored.forEach(function (line) {
      if (line.id === entry.id && line.size === entry.size) existing = line;
    });
    if (existing) existing.qty += qty;
    else restored.push({ id: entry.id, size: entry.size, qty: qty });
  });
  restored.forEach(function (line) {
    var item = findItem(line.id);
    line.qty = Math.min(line.qty, stockOf(item, line.size));
  });
  cart = restored;
  if (cart.length && !Array.isArray(saved) && saved.promo) {
    appliedPromo = promoByCode(saved.promo);
  }
}
/* restoreCart() só roda no initData, com os dados na mão:
   sem eles, a sacola salva seria apagada por engano. */

/* Cupom nunca incide sobre item em promoção (hasOffer):
   elegível = só itens sem oferta (e da categoria do cupom,
   se ele tiver uma). O item promocional segue no total pelo
   preço de oferta, sem desconto extra. */
function promoEligibleValue(promo) {
  return cart.reduce(function (sum, entry) {
    var item = findItem(entry.id);
    if (!item || hasOffer(item)) return sum;
    if (promo.category && effectiveCategory(item) !== promo.category) return sum;
    return sum + item.price * entry.qty;
  }, 0);
}
/* Valor dos itens em promoção que o cupom deixou de fora
   (respeitando a categoria do cupom, se houver). */
function promoExcludedOfferValue(promo) {
  return cart.reduce(function (sum, entry) {
    var item = findItem(entry.id);
    if (!item || !hasOffer(item)) return sum;
    if (promo && promo.category && effectiveCategory(item) !== promo.category) return sum;
    return sum + item.price * entry.qty;
  }, 0);
}
function cartHasOfferItems() {
  return cart.some(function (entry) {
    var item = findItem(entry.id);
    return !!item && hasOffer(item);
  });
}
/* Devolve { ok, discount } ou { ok:false, reason } amigável. */
function checkPromo(promo) {
  if (promo.validUntil) {
    var end = new Date(promo.validUntil + "T23:59:59");
    if (!isNaN(end) && new Date() > end) {
      return { ok: false, reason: "Esse código já venceu. Confere se tem outro código válido." };
    }
  }
  var eligible = promoEligibleValue(promo);
  var excludedOffer = promoExcludedOfferValue(promo);
  if (eligible <= 0 && excludedOffer > 0) {
    return { ok: false, eligible: eligible, excludedOfferValue: excludedOffer,
      reason: "Esse cupom não se aplica a itens que já estão em promoção — eles já estão com o preço de oferta. Adiciona um item sem promoção pra usar o cupom; seu pedido segue normal sem ele." };
  }
  if (promo.category && eligible <= 0) {
    return { ok: false, reason: "Esse código vale só pra itens de " + promo.category + ". Adiciona um item dessa categoria pra usar." };
  }
  if (promo.min && eligible < promo.min) {
    return { ok: false, eligible: eligible, excludedOfferValue: excludedOffer,
      reason: "Esse código vale em pedidos a partir de " + money(promo.min) +
      (promo.category ? " em " + promo.category : "") +
      " nos itens sem promoção. Faltam " + money(promo.min - eligible) + "." };
  }
  var discount = promo.percent
    ? eligible * promo.percent / 100
    : (promo.amount || 0);
  discount = Math.min(discount, eligible);
  discount = Math.round(discount * 100) / 100;
  if (discount <= 0) {
    return { ok: false, eligible: eligible, excludedOfferValue: excludedOffer,
      reason: "Esse código não gerou desconto nesse pedido." };
  }
  return { ok: true, discount: discount, eligible: eligible, excludedOfferValue: excludedOffer };
}
function cartCouponDiscount() {
  if (!appliedPromo) return 0;
  var check = checkPromo(appliedPromo);
  return check.ok ? check.discount : 0;
}
function cartTotalValue() {
  return Math.max(0, cartSubtotalValue() - cartCouponDiscount());
}

/* Nome OPCIONAL do cliente, na sacolinha: se preencher,
   entra na mensagem copiada do pedido; vazio, a mensagem
   sai como sempre, sem travar nada. Sem campo de telefone:
   o contato já aparece no WhatsApp quando a pessoa envia.
   Fica salvo no aparelho dela (mesmo storageGet/storageSet
   dos favoritos e da sacolinha, com try/catch) pra já vir
   preenchido na próxima vez, editável e apagável. */
var CONTACT_KEY = "pure-style-cliente";
var customerNameInput = document.getElementById("customer-name");
try {
  var savedContact = PS_LOJA ? JSON.parse(storageGet(CONTACT_KEY) || "null") : null;
  if (savedContact && typeof savedContact === "object") {
    if (typeof savedContact.name === "string") customerNameInput.value = savedContact.name;
    /* Versões antigas salvavam também o telefone: regrava só
       o nome pra ele sair do aparelho e nunca ir na mensagem. */
    if (typeof savedContact.phone === "string") {
      storageSet(CONTACT_KEY, JSON.stringify({ name: customerNameInput.value }));
    }
  }
} catch (e) { /* sem nome salvo, campo começa vazio */ }
function customerName() {
  return customerNameInput.value.replace(/\s+/g, " ").trim();
}
function onContactInput() {
  storageSet(CONTACT_KEY, JSON.stringify({
    name: customerNameInput.value
  }));
  /* Atualiza só a prévia da mensagem, sem remontar a sacola
     (senão o foco sai do campo enquanto a pessoa digita). */
  if (cart.length) {
    document.getElementById("cart-msg-text").textContent = cartMessage();
  }
}
customerNameInput.addEventListener("input", onContactInput);

/* Mensagem curta do pedido (aprovada pelo Felipe em
   30/12/2026): uma linha por item, quantidade/subtotal só
   quando é mais de 1, cupom e nome curtos quando houver. */
function cartMessage() {
  var lines = ["Olá! Quero comprar:"];
  cart.forEach(function (entry) {
    var item = findItem(entry.id);
    if (!item) return;
    var line = "[" + item.code + "] " + fullName(item) +
      (isPerfume(item) ? "" : " " + item.color) +
      " · " + entry.size + " · ";
    line += entry.qty > 1
      ? entry.qty + "× " + moneyShort(item.price) +
        " = " + moneyShort(item.price * entry.qty)
      : moneyShort(item.price);
    lines.push(line);
  });
  var coupon = cartCouponDiscount();
  if (coupon > 0 && appliedPromo) {
    lines.push(promoLabel(appliedPromo) + ": −" + moneyShort(coupon));
  }
  if (customerName()) lines.push("Nome: " + customerName());
  lines.push("Total: " + moneyShort(cartTotalValue()) + ". " +
    (cartCount() === 1 ? "Ainda está disponível?" : "Ainda estão disponíveis?"));
  return lines.join("\n");
}

/* Copia um texto pra área de transferência. A ordem importa: o
   método antigo (execCommand) roda primeiro, ainda dentro do
   toque no botão, porque a API moderna (navigator.clipboard) é
   bloqueada dentro da moldura do app e, quando ela falha, o
   toque já "venceu" e o método antigo também é recusado — era
   isso que fazia o botão não copiar. Se os dois métodos
   síncronos falharem, tenta a API moderna e, em último caso,
   deixa a mensagem visível já selecionada pra pessoa copiar
   segurando o dedo nela. Chama done(true/false) no fim. */
function copyText(text, done) {
  var finished = false;
  function finish(ok) {
    if (!finished) { finished = true; done(ok); }
  }
  /* Método antigo com campo temporário. No iPhone o campo não
     pode ser readonly nem display:none, senão a seleção não
     pega; fonte de 16px evita o zoom automático e
     inputmode="none" evita abrir o teclado. */
  function legacyCopy() {
    var ta = document.createElement("textarea");
    try {
      ta.value = text;
      ta.contentEditable = "true";
      ta.readOnly = false;
      ta.setAttribute("inputmode", "none");
      ta.setAttribute("aria-hidden", "true");
      ta.style.position = "fixed";
      ta.style.top = "0";
      ta.style.left = "0";
      ta.style.width = "2em";
      ta.style.height = "2em";
      ta.style.padding = "0";
      ta.style.border = "none";
      ta.style.outline = "none";
      ta.style.boxShadow = "none";
      ta.style.background = "transparent";
      ta.style.fontSize = "16px";
      ta.style.opacity = "0";
      ta.style.pointerEvents = "none";
      document.body.appendChild(ta);
      try { ta.focus({ preventScroll: true }); } catch (e) { ta.focus(); }
      ta.select();
      ta.setSelectionRange(0, text.length);
      return document.execCommand("copy");
    } catch (e) {
      return false;
    } finally {
      if (ta.parentNode) ta.parentNode.removeChild(ta);
    }
  }
  /* Seleciona a mensagem visível na sacolinha e tenta copiar
     dela; se não der, a seleção fica na tela pra cópia manual
     com toque e segure. */
  function previewCopy() {
    try {
      var node = document.getElementById("cart-msg-text");
      if (!node || !node.textContent) return false;
      /* A prévia vive escondida na aba enxuta: mostra antes de
         selecionar, senão a seleção não pega. Copiou, esconde
         de novo; não copiou, fica visível já selecionada. */
      var preview = document.getElementById("cart-msg-preview");
      if (preview) preview.classList.add("show");
      var range = document.createRange();
      range.selectNodeContents(node);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      if (document.execCommand("copy")) {
        sel.removeAllRanges();
        if (preview) preview.classList.remove("show");
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  }
  if (legacyCopy()) { finish(true); return; }
  if (previewCopy()) { finish(true); return; }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(
      function () { finish(true); },
      function () { previewCopy(); finish(false); }
    );
  } else {
    previewCopy();
    finish(false);
  }
}

/* Galeria do produto: item com mais de uma foto (frente/costas
   dos bonés, 4 ângulos do Dunk) — deslizar, setas ou
   indicadores trocam entre as fotos do mesmo item; tocar na
   foto (ou na lupa) abre ela toda em tela cheia, com zoom. */
var currentPhoto = 0;
var lastSwipeAt = 0;
function setPhoto(i) {
  if (!current) return;
  var total = current.imgs.length;
  currentPhoto = ((i % total) + total) % total;
  var photo = current.imgs[currentPhoto];
  document.getElementById("sheet-photo").classList.toggle("contain", !!photo.contain);
  var img = document.getElementById("sheet-img");
  /* Nunca mostrar a foto do produto anterior: ao abrir/trocar
     de produto (ou de foto da galeria), a foto grande fica
     escondida sobre o fundo neutro da caixa até a foto atual
     carregar — o navegador segura a imagem antiga na tela
     enquanto a nova baixa, e era esse o clarão errado. Só
     volta a aparecer no load, e só se ainda for esta foto
     (troca rápida não revela foto de outro item). */
  img.classList.add("photo-loading");
  img.onload = function () {
    if (current && current.imgs[currentPhoto] === photo) {
      img.classList.remove("photo-loading");
    }
  };
  /* Foto grande que falha (ex.: TEN-30 no site publicado,
     miniatura ok e detalhe quebrado) tenta de novo sozinha
     com endereço novo, até 2x, só se ainda for esta foto.
     Escondida durante as tentativas: fundo neutro, nunca a
     foto anterior nem ícone quebrado. */
  img.setAttribute("data-retry", "0");
  img.onerror = function () {
    var n = parseInt(img.getAttribute("data-retry"), 10) || 0;
    if (n >= 2) return;
    img.setAttribute("data-retry", String(n + 1));
    setTimeout(function () {
      if (current && current.imgs[currentPhoto] === photo) {
        img.src = photo.src + "?r=" + (n + 1);
      }
    }, 700);
  };
  img.src = photo.src;
  /* Já estava no cache (reabrir o mesmo item): mostra na hora,
     sem esperar um load que pode nem disparar. */
  if (img.complete && img.naturalWidth > 0) {
    img.classList.remove("photo-loading");
  }
  img.style.transform = current.zoom ? "scale(" + current.zoom + ")" : "";
  img.alt = fullName(current) + " " + itemDescriptor(current) +
    (photo.label ? " — " + photo.label.toLowerCase() : "");
  var multi = total > 1;
  var label = document.getElementById("gallery-label");
  label.hidden = !multi;
  label.textContent = photo.label;
  document.getElementById("gallery-prev").hidden = !multi;
  document.getElementById("gallery-next").hidden = !multi;
  var dots = document.getElementById("gallery-dots");
  dots.hidden = !multi;
  dots.innerHTML = "";
  if (multi) {
    current.imgs.forEach(function (p, di) {
      var d = document.createElement("button");
      d.type = "button";
      d.className = "gallery-dot";
      d.setAttribute("aria-label", "Ver foto: " + p.label);
      d.setAttribute("aria-current", di === currentPhoto ? "true" : "false");
      d.addEventListener("click", function () { setPhoto(di); });
      dots.appendChild(d);
    });
    /* A pessoa já abriu o item: adiantar só a próxima foto da
       galeria, em tempo ocioso, faz o deslize não esperar a
       rede — sem baixar o resto das fotos à toa. */
    var nextSrc = current.imgs[(currentPhoto + 1) % total].src;
    onIdle(function () { prefetchImage(nextSrc); }, 1200);
  }
}
document.getElementById("gallery-prev").addEventListener("click", function () {
  setPhoto(currentPhoto - 1);
});
document.getElementById("gallery-next").addEventListener("click", function () {
  setPhoto(currentPhoto + 1);
});
/* Tocar na foto abre ela toda em tela cheia (zoom), igual à
   lupa; o deslize pra trocar de foto não abre o zoom. */
document.getElementById("sheet-img").addEventListener("click", function () {
  if (current && Date.now() - lastSwipeAt > 350) openZoom();
});
document.getElementById("zoom-open-btn").addEventListener("click", function () {
  openZoom();
});
(function () {
  var startX = null;
  var photoBox = document.getElementById("sheet-photo");
  photoBox.addEventListener("touchstart", function (e) {
    startX = e.changedTouches[0].clientX;
  }, { passive: true });
  photoBox.addEventListener("touchend", function (e) {
    if (startX === null || !current || current.imgs.length < 2) return;
    var dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) < 40) return;
    lastSwipeAt = Date.now();
    setPhoto(currentPhoto + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();

/* Foto em tela cheia com zoom (lupa): abre a foto atual da
   galeria usando a foto grande (photo.src, nunca a miniatura
   dos cards), e o src só é colocado ao abrir — nada baixa
   antes, pra abertura do catálogo seguir rápida. Pinça com
   dois dedos ou toque duplo amplia, arrastar move quando
   ampliada, deslizar sem zoom (ou as setas) troca de foto da
   galeria, e o X volta pro detalhe na mesma foto. */
var zoomViewer = document.getElementById("zoom-viewer");
var zoomStage = document.getElementById("zoom-stage");
var zoomImg = document.getElementById("zoom-img");
var zoomOpen = false;
var zoomScale = 1, zoomX = 0, zoomY = 0;
var ZOOM_MAX = 4, ZOOM_TAP = 2.5;
/* zoomReturnFocus é pra onde o foco volta ao fechar. */
var zoomReturnFocus = null;
function zoomTotal() {
  return current ? current.imgs.length : 0;
}
function zoomIndex() {
  return currentPhoto;
}
function zoomStep(dir) { setZoomPhoto(zoomIndex() + dir); }

function applyZoom(animate) {
  zoomImg.classList.toggle("anim", !!animate);
  zoomImg.style.transform =
    "translate(-50%, -50%) translate(" + zoomX + "px, " + zoomY + "px) scale(" + zoomScale + ")";
  zoomStage.classList.toggle("zoomed", zoomScale > 1.01);
}
function clampZoomPan() {
  var maxX = Math.max(0, (zoomImg.clientWidth * zoomScale - zoomStage.clientWidth) / 2);
  var maxY = Math.max(0, (zoomImg.clientHeight * zoomScale - zoomStage.clientHeight) / 2);
  zoomX = Math.max(-maxX, Math.min(maxX, zoomX));
  zoomY = Math.max(-maxY, Math.min(maxY, zoomY));
}
function resetZoom(animate) {
  zoomScale = 1; zoomX = 0; zoomY = 0;
  applyZoom(animate);
}
/* Amplia mantendo o ponto tocado (relativo ao centro da tela)
   parado embaixo do dedo. */
function zoomAt(px, py, nextScale, animate) {
  nextScale = Math.max(1, Math.min(ZOOM_MAX, nextScale));
  if (nextScale <= 1.01) { resetZoom(animate); return; }
  zoomX = px - (px - zoomX) * (nextScale / zoomScale);
  zoomY = py - (py - zoomY) * (nextScale / zoomScale);
  zoomScale = nextScale;
  clampZoomPan();
  applyZoom(animate);
}
function setZoomPhoto(i) {
  if (!current) return;
  setPhoto(i); /* mantém o detalhe sincronizado na mesma foto */
  var photo = current.imgs[currentPhoto];
  /* Mesma regra do detalhe: escondida sobre o fundo escuro
     até a foto atual carregar, nunca a foto anterior. */
  zoomImg.classList.add("photo-loading");
  zoomImg.onload = function () {
    if (current && current.imgs[currentPhoto] === photo) {
      zoomImg.classList.remove("photo-loading");
    }
  };
  zoomImg.src = photo.src;
  if (zoomImg.complete && zoomImg.naturalWidth > 0) {
    zoomImg.classList.remove("photo-loading");
  }
  zoomImg.alt = document.getElementById("sheet-img").alt;
  zoomViewer.setAttribute("aria-label", "Foto ampliada: " + zoomImg.alt);
  var multi = current.imgs.length > 1;
  var label = document.getElementById("zoom-label");
  label.hidden = !(multi || photo.label);
  label.textContent = (photo.label || "") +
    (multi ? (photo.label ? " · " : "") + (currentPhoto + 1) + "/" + current.imgs.length : "");
  document.getElementById("zoom-prev").hidden = !multi;
  document.getElementById("zoom-next").hidden = !multi;
  resetZoom(false);
}
function openZoom() {
  if (!current) return;
  zoomReturnFocus = document.getElementById("zoom-open-btn");
  zoomOpen = true;
  zoomViewer.hidden = false;
  document.body.style.overflow = "hidden";
  setZoomPhoto(currentPhoto);
  document.getElementById("zoom-close").focus();
}
function closeZoom() {
  if (!zoomOpen) return;
  zoomOpen = false;
  zoomViewer.hidden = true;
  /* Limpa a foto ao fechar: reabrir em outro produto nunca
     parte da foto anterior (o setZoomPhoto também esconde
     até carregar). */
  zoomImg.classList.add("photo-loading");
  zoomImg.removeAttribute("src");
  resetZoom(false);
  /* Volta pro detalhe (que segue aberto atrás, com a rolagem
     ainda travada), na mesma foto. */
  if (zoomReturnFocus) zoomReturnFocus.focus();
}
document.getElementById("zoom-close").addEventListener("click", closeZoom);
document.getElementById("zoom-prev").addEventListener("click", function () {
  zoomStep(-1);
});
document.getElementById("zoom-next").addEventListener("click", function () {
  zoomStep(1);
});
/* Prints de feedback não ampliam: só deslizam no carrossel.
   As setas (computador) rolam a fileira. */
(function () {
  if (!PS_LOJA) return;
  var track = document.getElementById("feedback-track");
  if (!track) return;
  function scrollFeedbacks(dir) {
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({
      left: dir * Math.max(280, track.clientWidth * 0.8),
      behavior: reduced ? "auto" : "smooth"
    });
  }
  document.getElementById("feedback-prev").addEventListener("click", function () {
    scrollFeedbacks(-1);
  });
  document.getElementById("feedback-next").addEventListener("click", function () {
    scrollFeedbacks(1);
  });
})();
zoomImg.addEventListener("load", function () {
  if (zoomOpen) { clampZoomPan(); applyZoom(false); }
});
window.addEventListener("resize", function () {
  if (zoomOpen) { clampZoomPan(); applyZoom(false); }
});
/* Zoom da página bloqueado (Felipe, 27/12): pinça, toque
   duplo e Ctrl+rodinha só ampliam dentro da foto do produto
   (lupa). iOS: gesturestart é o gesto de pinça da página —
   sempre cancelado; a pinça da lupa é tratada por pointer
   events no .zoom-stage, sem depender dele. */
document.addEventListener("gesturestart", function (e) {
  e.preventDefault();
});
document.addEventListener("gesturechange", function (e) {
  e.preventDefault();
});
/* Android/webview: dois dedos fora da foto não viram zoom. */
document.addEventListener("touchmove", function (e) {
  if (e.touches.length > 1 && !zoomOpen) e.preventDefault();
}, { passive: false });
/* Computador: Ctrl+rodinha (pinça do trackpad) fora da foto
   não amplia a página; dentro da lupa a rodinha é nossa. */
document.addEventListener("wheel", function (e) {
  if (e.ctrlKey && !zoomOpen) e.preventDefault();
}, { passive: false });

/* Gestos: pinça (2 dedos), arrastar ampliado, deslize pra
   trocar de foto sem zoom e toque duplo pra ampliar/voltar. */
(function () {
  var pointers = {};
  var pointerCount = 0;
  var pinch = null;   /* {dist, scale, midX, midY, x, y} */
  var drag = null;    /* {id, startX, startY, x, y, at, moved} */
  var pinched = false;
  var lastTap = null; /* {at, x, y} */

  function stagePoint(clientX, clientY) {
    var r = zoomStage.getBoundingClientRect();
    return { x: clientX - r.left - r.width / 2, y: clientY - r.top - r.height / 2 };
  }
  function allPoints() {
    var pts = [];
    for (var id in pointers) pts.push(pointers[id]);
    return pts;
  }
  zoomStage.addEventListener("pointerdown", function (e) {
    zoomImg.classList.remove("anim");
    try { zoomStage.setPointerCapture(e.pointerId); } catch (err) { /* sem captura, segue */ }
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    pointerCount++;
    if (pointerCount === 2) {
      var pts = allPoints();
      var mid = stagePoint((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
      pinch = {
        dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1,
        scale: zoomScale, midX: mid.x, midY: mid.y, x: zoomX, y: zoomY
      };
      pinched = true;
      drag = null;
      lastTap = null;
    } else if (pointerCount === 1) {
      drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY,
               x: zoomX, y: zoomY, at: Date.now(), moved: false };
      pinched = false;
    }
  });
  zoomStage.addEventListener("pointermove", function (e) {
    if (!pointers[e.pointerId]) return;
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (pinch && pointerCount >= 2) {
      var pts = allPoints();
      var dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
      var mid = stagePoint((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
      var next = Math.max(1, Math.min(ZOOM_MAX, pinch.scale * dist / pinch.dist));
      zoomX = mid.x - (pinch.midX - pinch.x) * (next / pinch.scale);
      zoomY = mid.y - (pinch.midY - pinch.y) * (next / pinch.scale);
      zoomScale = next;
      if (zoomScale <= 1.01) { zoomX = 0; zoomY = 0; }
      clampZoomPan();
      applyZoom(false);
    } else if (drag && e.pointerId === drag.id) {
      var dx = e.clientX - drag.startX;
      var dy = e.clientY - drag.startY;
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) drag.moved = true;
      if (zoomScale > 1.01) {
        zoomX = drag.x + dx;
        zoomY = drag.y + dy;
        clampZoomPan();
        applyZoom(false);
        zoomStage.classList.add("dragging");
      }
    }
  });
  function endPointer(e) {
    if (!pointers[e.pointerId]) return;
    delete pointers[e.pointerId];
    pointerCount = Math.max(0, pointerCount - 1);
    zoomStage.classList.remove("dragging");
    if (pinch && pointerCount < 2) {
      pinch = null;
      /* Sobrou um dedo: ele vira arrasto a partir daqui, sem pulo. */
      var pts = allPoints();
      if (pts.length === 1) {
        for (var id in pointers) {
          drag = { id: Number(id), startX: pts[0].x, startY: pts[0].y,
                   x: zoomX, y: zoomY, at: Date.now(), moved: true };
        }
      }
      if (zoomScale < 1.05) resetZoom(true);
      return;
    }
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.startX;
    var dy = e.clientY - drag.startY;
    var quick = Date.now() - drag.at < 350;
    var moved = drag.moved;
    drag = null;
    if (pinched) return;
    /* Sem zoom, deslize lateral troca de foto/print. */
    if (zoomScale <= 1.01 && zoomTotal() > 1 &&
        Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      lastTap = null;
      zoomStep(dx < 0 ? 1 : -1);
      return;
    }
    /* Toque duplo: amplia no ponto tocado ou volta ao normal. */
    if (quick && !moved) {
      var now = Date.now();
      if (lastTap && now - lastTap.at < 340 &&
          Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 48) {
        lastTap = null;
        if (zoomScale > 1.01) resetZoom(true);
        else {
          var p = stagePoint(e.clientX, e.clientY);
          zoomAt(p.x, p.y, ZOOM_TAP, true);
        }
      } else {
        lastTap = { at: now, x: e.clientX, y: e.clientY };
      }
    }
  }
  zoomStage.addEventListener("pointerup", endPointer);
  zoomStage.addEventListener("pointercancel", endPointer);
  /* Rodinha do mouse amplia no ponto do cursor (computador). */
  zoomStage.addEventListener("wheel", function (e) {
    e.preventDefault();
    zoomImg.classList.remove("anim");
    var p = stagePoint(e.clientX, e.clientY);
    zoomAt(p.x, p.y, zoomScale * Math.exp(-e.deltaY * 0.0016), false);
  }, { passive: false });
})();

function openItem(idx, opts) {
  current = ITEMS[idx];
  chosenSize = null;
  if (!opts || !opts.keepFocus) lastFocus = document.activeElement;
  /* Abrir um item a partir dos favoritos fecha a janela deles. */
  document.getElementById("fav-overlay").classList.remove("open");
  var soldOutAll = isItemSoldOut(current);
  document.getElementById("sheet-photo").className =
    "sheet-photo" + (current.studio ? " studio" : "") + (current.square ? " square" : "") +
    (soldOutAll ? " sold-out" : "");
  document.getElementById("sheet-soldout").hidden = !soldOutAll;
  var offerBadge = document.getElementById("sheet-offer-badge");
  offerBadge.hidden = !isOfferLive(current);
  offerBadge.textContent = isOfferLive(current) ? "Oferta −" + offerPct(current) + "%" : "";
  setPhoto(0);
  document.getElementById("sheet-brand").textContent = (current.brand ? current.brand + " · " : "") + (current.perfumeType || effectiveCategory(current)) +
    (current.shirtModel && current.shirtModel !== current.brand ? " · " + current.shirtModel : "") +
    (current.perfumeGender ? " · " + current.perfumeGender : "");
  document.getElementById("sheet-code").textContent = current.code;
  document.getElementById("sheet-name").textContent = cardName(current);
  /* Perfume não tem descrição de cor: no lugar dela, só a
     informação do frasco de 50ml. */
  document.getElementById("sheet-color").innerHTML = isPerfume(current)
    ? "<span>" + bottleLabel(current) + "</span>"
    : swatches(current.color) + "<span>" + current.color + "</span>";
  document.getElementById("sheet-price").innerHTML = priceHtml(current);
  /* Street é oversized: linha fixa no detalhe, logo abaixo
     da qualidade premium; os demais modelos não mostram. */
  document.getElementById("sheet-fit").hidden =
    !(current.category === "Camisetas" && current.shirtModel === "Street");
  syncSheetFav();
  renderSuggested(current);
  /* Perfume: sem opções de selecionar, só tem 50ml (já
     mostrado como informação acima). O frasco entra direto
     como escolhido; a quantidade se ajusta na sacolinha,
     travando no estoque. */
  var perfume = isPerfume(current);
  document.getElementById("size-label").hidden = perfume;
  document.getElementById("size-row").hidden = perfume;
  if (perfume && !soldOutAll) chosenSize = current.sizes[0];
  document.getElementById("size-label").textContent = soldOutAll
    ? (current.category === "Bonés" ? "Fechamento" : "Tamanhos") + " · Esgotado"
    : !PS_LOJA
      ? (current.category === "Bonés" ? "Fechamentos disponíveis" : "Tamanhos disponíveis")
      : current.category === "Bonés" ? "Escolha o fechamento" : "Escolha o tamanho";

  var row = document.getElementById("size-row");
  row.innerHTML = "";
  (perfume ? [] : current.sizes).forEach(function (s) {
    var soldOut = isSoldOut(current, s);
    var qty = stockOf(current, s);
    var inCart = PS_LOJA ? cartQtyOf(current, s) : 0;
    var remaining = qty - inCart;
    var b = document.createElement("button");
    b.type = "button";
    /* Botão mostra só o tamanho: quantas unidades tem naquele
       tamanho só aparece depois do clique, na confirmação
       abaixo dos botões (ver updateCta). Tamanho vendido/
       esgotado (soldOut): número/letra + " X" em texto do
       lado (ex.: "43 X", sem depender de símbolo/emoji que
       some em algum celular), desabilitado — não clica e não entra na
       sacola. Tamanho já esgotado na sacola continua tocável
       pra mostrar o aviso, com o adicionar bloqueado. */
    b.className = "size-btn" + (soldOut ? " sold-out" : remaining <= 0 ? " in-cart" : "");
    b.disabled = soldOut;
    b.innerHTML = '<span class="size-label">' + s + "</span>" +
      (soldOut ? ' <span class="soldout-x" aria-hidden="true">X</span>' : "");
    b.setAttribute("aria-pressed", "false");
    b.setAttribute("aria-label",
      (current.category === "Bonés" ? "Fechamento " : "Tamanho ") + s +
      (soldOut
        ? ", esgotado. Não dá para escolher."
        : remaining <= 0
          ? ", já na sacola. Toque para ver o aviso."
          : inCart > 0
            ? ", com unidade já na sacola."
            : "."));
    if (!soldOut) {
      b.addEventListener("click", function () { pickSize(s, b); });
    }
    row.appendChild(b);
  });

  updateCta();
  overlay.classList.add("open");
  document.body.style.overflow = "hidden";
  /* Trocar de item pelos sugeridos volta ao topo da janela. */
  overlay.querySelector(".sheet").scrollTop = 0;
  /* Reflete o item aberto no endereço (#<categoria>/<id>),
     que é o link próprio dele. */
  try {
    history.replaceState(null, "", itemHash(current));
  } catch (e) { /* moldura pode bloquear */ }
  document.getElementById("close-btn").focus();
}

function syncSheetFav() {
  if (!PS_LOJA || !current) return;
  var btn = document.getElementById("sheet-fav-btn");
  var on = isFavorite(current);
  btn.setAttribute("aria-pressed", on ? "true" : "false");
  btn.setAttribute("aria-label",
    (on ? "Tirar dos favoritos: " : "Favoritar: ") + current.code + " " + fullName(current));
  document.getElementById("sheet-fav-label").textContent = on ? "Favoritado" : "Favoritar";
}
document.getElementById("sheet-fav-btn").addEventListener("click", function () {
  if (current) toggleFavorite(current);
});

/* Sugeridos pra kit ("Combina no kit", reforço pedido pelo
   Felipe em 23/12): calculados na hora, sem pesar a página.
   Pontua, nesta ordem de peso: categoria diferente (tênis
   sugere boné/chinelo e vice-versa; camiseta entra sozinha
   quando existir), mesma marca, mesma cor, cores que
   combinam (complementares e famílias próximas) e neutro
   preto/branco/cinza, que vai com tudo. Nenhum critério
   sozinho manda: como hoje nenhuma marca cruza de categoria,
   a categoria diferente não pode esconder a mesma marca —
   o kit mistura os dois. Fora: o próprio item e os
   todos-esgotados. Cada sugestão leva um selinho curto com
   o motivo ("Mesma marca", "Combina na cor"...) — menos o
   perfume (regra do Felipe, 23/12): perfume não entra por
   cor, entra pela mesma marca e, sem marca igual no
   catálogo, um aleatório dos disponíveis; e sem selinho
   de motivo no card dele.
   Variação (também 23/12): o melhor match fica sempre no
   conjunto; as outras vagas rotacionam a cada abertura do
   detalhe entre os itens de pontuação parecida, pra não
   parecer sempre o mesmo kit, e no
   máximo 2 itens da mesma categoria entram quando há
   alternativa — nada de 4 bonés pretos seguidos. */
var NEUTRAL_COLORS = ["preto", "branco", "cinza"];
/* Cor base de cada palavra da cor cadastrada: "rosa claro"
   vira rosa, "verde-água"/"verde menta" viram verde,
   "marinho petrol" vira marinho, "bordô cereja" vira bordô
   + vermelho. Palavra fora da lista (claro, neon...) some. */
var BASE_COLORS = {
  preto: "preto", branco: "branco", cinza: "cinza",
  bege: "bege", caramelo: "caramelo", marrom: "marrom",
  prata: "prata", dourado: "dourado", vermelho: "vermelho",
  cereja: "vermelho", bordo: "bordo", rosa: "rosa",
  roxo: "roxo", azul: "azul", marinho: "marinho",
  verde: "verde", amarelo: "amarelo", laranja: "laranja",
  lilas: "roxo"
};
/* Pares que combinam sem ser a mesma cor: complementares
   (azul/laranja, vermelho/verde, roxo/amarelo, rosa/verde)
   e famílias próximas (azul/marinho, vermelho/bordô/rosa,
   bege/caramelo/marrom/dourado, terroso com marinho/verde). */
var COLOR_PAIRS = [
  ["azul", "laranja"], ["marinho", "laranja"],
  ["azul", "caramelo"], ["marinho", "caramelo"],
  ["azul", "bege"], ["marinho", "bege"], ["marinho", "marrom"],
  ["azul", "marinho"],
  ["vermelho", "verde"], ["bordo", "verde"],
  ["vermelho", "bege"], ["bordo", "bege"], ["bordo", "dourado"],
  ["vermelho", "bordo"], ["vermelho", "rosa"], ["bordo", "rosa"],
  ["rosa", "verde"], ["rosa", "marrom"], ["rosa", "bege"],
  ["roxo", "amarelo"], ["roxo", "dourado"], ["roxo", "rosa"],
  ["verde", "bege"], ["verde", "caramelo"], ["verde", "dourado"],
  ["amarelo", "azul"], ["amarelo", "marinho"],
  ["bege", "caramelo"], ["bege", "marrom"], ["caramelo", "marrom"],
  ["bege", "dourado"], ["caramelo", "dourado"], ["marrom", "dourado"]
];
function baseColors(item) {
  var found = [];
  norm(item.color).split(/[^a-z]+/).forEach(function (word) {
    var base = BASE_COLORS[word];
    if (base && found.indexOf(base) === -1) found.push(base);
  });
  return found;
}
function colorsPair(a, b) {
  return COLOR_PAIRS.some(function (pair) {
    return (pair[0] === a && pair[1] === b) ||
      (pair[0] === b && pair[1] === a);
  });
}
function suggestedFor(item) {
  var mine = baseColors(item);
  var mineAllNeutral = mine.length > 0 && mine.every(function (c) {
    return NEUTRAL_COLORS.indexOf(c) !== -1;
  });
  var itemIsPerfume = item.category === "Perfumes e Cremes";
  var scored = [];
  var perfumes = [];
  ITEMS.forEach(function (other, i) {
    if (other.id === item.id || isItemSoldOut(other)) return;
    /* Perfume fica fora da pontuação por cor: ele entra
       no kit pela marca ou aleatório, escolhido abaixo. */
    if (other.category === "Perfumes e Cremes") {
      perfumes.push({ item: other, idx: i, score: 0, reason: "" });
      return;
    }
    var theirs = baseColors(other);
    var shared = theirs.filter(function (c) {
      return mine.indexOf(c) !== -1;
    });
    var sharedColorful = shared.some(function (c) {
      return NEUTRAL_COLORS.indexOf(c) === -1;
    });
    var paired = theirs.some(function (c) {
      return mine.some(function (m) { return colorsPair(m, c); });
    });
    var theirsAllNeutral = theirs.length > 0 && theirs.every(function (c) {
      return NEUTRAL_COLORS.indexOf(c) !== -1;
    });
    var theirsHasNeutral = theirs.some(function (c) {
      return NEUTRAL_COLORS.indexOf(c) !== -1;
    });
    /* Meia não tem marca (brand vazio): duas meias não são
       "mesma marca", sugerem por cor/kit. */
    var sameBrand = !!item.brand && other.brand === item.brand;
    var diffCategory = effectiveCategory(other) !== effectiveCategory(item);
    /* Vendo um perfume, as peças sugeridas também não
       pontuam por cor (a cor da caixa não combina com
       roupa): só mesma marca manda, o resto rotaciona. */
    var colorScore = itemIsPerfume ? 0 :
      Math.min(shared.length, 2) * 25 +
      (paired && !sharedColorful ? 18 : paired ? 6 : 0) +
      (theirsAllNeutral && !shared.length ? 14
        : theirsHasNeutral && !shared.length ? 6 : 0) +
      (mineAllNeutral && !theirsAllNeutral && !shared.length ? 8 : 0);
    var score = (diffCategory ? 40 : 0) +
      (sameBrand ? 35 : 0) +
      colorScore +
      (isOfferLive(other) ? 4 : 0);
    var reason = itemIsPerfume
      ? (sameBrand ? "Mesma marca" : "Pra fechar o kit")
      : sameBrand && shared.length ? "Mesma marca e cor"
      : sameBrand ? "Mesma marca"
      : sharedColorful ? "Mesma cor"
      : shared.length ? "Combina na cor"
      : paired ? "Cores que combinam"
      : theirsAllNeutral ? "Neutro, vai com tudo"
      : diffCategory ? "Pra fechar o kit"
      : "Combina no kit";
    scored.push({ item: other, idx: i, score: score, reason: reason });
  });
  function shuffled(list) {
    var copy = list.slice();
    for (var s = copy.length - 1; s > 0; s--) {
      var r = Math.floor(Math.random() * (s + 1));
      var tmp = copy[s]; copy[s] = copy[r]; copy[r] = tmp;
    }
    return copy;
  }
  /* Uma vaga do kit é do perfume: mesma marca do item
     aberto quando existe (ex.: boné Lacoste puxa o perfume
     Lacoste; perfume Paco Rabanne puxa outro da marca),
     senão um aleatório entre os perfumes disponíveis —
     nunca pela cor, e sem selinho de motivo. As outras
     3 vagas seguem a pontuação de marca/cor de sempre. */
  var sameBrandPerfumes = perfumes.filter(function (entry) {
    return entry.item.brand === item.brand;
  });
  var perfumePool = sameBrandPerfumes.length ? sameBrandPerfumes : perfumes;
  var perfumePick = perfumePool.length ? shuffled(perfumePool)[0] : null;
  var target = perfumePick ? 3 : 4;
  scored.sort(function (a, b) {
    return b.score - a.score || codeNumber(b.item) - codeNumber(a.item) || b.idx - a.idx;
  });
  if (scored.length <= target) {
    var only = scored.slice();
    if (perfumePick) only.push(perfumePick);
    var restPerfumes = shuffled(perfumes.filter(function (entry) {
      return entry !== perfumePick;
    }));
    while (only.length < 4 && restPerfumes.length) {
      only.push(restPerfumes.shift());
    }
    return only;
  }
  /* O melhor match fica sempre; a segunda vaga rotaciona
     entre quem está colado nele (até 5 pontos do 2º
     colocado — empate de boné preto, por exemplo, não
     mostra sempre os mesmos dois), e as outras vagas
     rotacionam entre quem está perto do corte (até 12
     pontos abaixo do corte), respeitando no máximo
     2 por categoria quando há alternativa. */
  var picked = [scored[0]];
  var anchors = shuffled(scored.slice(1).filter(function (entry) {
    return entry.score >= scored[1].score - 5;
  }));
  picked.push(anchors[0]);
  var cutoff = scored[target - 1].score - 12;
  var pool = shuffled(scored.filter(function (entry) {
    return picked.indexOf(entry) === -1 && entry.score >= cutoff;
  }));
  function categoryCount(cat) {
    return picked.filter(function (entry) {
      return effectiveCategory(entry.item) === cat;
    }).length;
  }
  pool.forEach(function (entry) {
    if (picked.length < target && categoryCount(effectiveCategory(entry.item)) < 2) {
      picked.push(entry);
    }
  });
  /* Sem alternativa fora do teto de categoria, completa com
     o próprio grupo rotacionado; só se ele acabar é que
     entram os melhores que sobraram, na ordem da pontuação. */
  pool.forEach(function (entry) {
    if (picked.length < target && picked.indexOf(entry) === -1) {
      picked.push(entry);
    }
  });
  scored.forEach(function (entry) {
    if (picked.length < target && picked.indexOf(entry) === -1) {
      picked.push(entry);
    }
  });
  /* Perfume fecha o kit, na última vaga. */
  if (perfumePick) picked.push(perfumePick);
  return picked;
}
function renderSuggested(item) {
  var box = document.getElementById("suggest-grid");
  box.innerHTML = "";
  suggestedFor(item).forEach(function (entry) {
    var other = entry.item;
    var card = document.createElement("button");
    card.type = "button";
    card.className = "suggest-card";
    card.setAttribute("aria-label", other.code + ", " + fullName(other) + ", " +
      itemDescriptor(other) + ", " + priceText(other) +
      (entry.reason ? ". " + entry.reason : "") +
      ". Toque para ver esse item.");
    card.innerHTML =
      '<span class="suggest-photo' + (other.studio ? " studio" : "") + (other.square ? " square" : "") + '">' +
        thumbImgHtml(other, other.square ? 0.5 : other.studio ? 0.68 : 0.5) +
        (isOfferLive(other) ? '<span class="offer-badge">Oferta −' + offerPct(other) + '%</span>' : "") +
      "</span>" +
      '<span class="suggest-body">' +
        '<span class="card-top"><span class="card-brand">' + (other.brand ? other.brand + " · " : "") + (other.perfumeType || other.category) + "</span>" +
        '<span class="item-code">' + other.code + "</span></span>" +
        '<span class="suggest-name">' + cardName(other) + "</span>" +
        '<span class="suggest-color">' + (isPerfume(other) ? bottleLabel(other) : other.color) + "</span>" +
        (entry.reason
          ? '<span class="suggest-reason">' + entry.reason + "</span>" : "") +
        '<span class="suggest-price">' + priceHtml(other) + "</span>" +
      "</span>";
    card.addEventListener("click", function () {
      openItem(entry.idx, { keepFocus: true });
    });
    box.appendChild(card);
  });
  document.getElementById("suggest").hidden = box.children.length === 0;
}

function pickSize(size, btn) {
  if (current && isSoldOut(current, size)) return;
  chosenSize = size;
  Array.prototype.forEach.call(
    document.querySelectorAll("#size-row .size-btn"),
    function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); }
  );
  updateCta();
}

/* Só duas opções no detalhe, igual ao site dos pods
   (Felipe, 02/01/2027), e as duas já colocam o item na
   sacolinha: "Adicionar à sacolinha" (em cima) já abre a
   revisão — cupom visível, conferência dos itens, "Pedir
   pelo WhatsApp" e "Continuar comprando" — e "Adicionar e
   continuar comprando" (embaixo) volta pra grade.
   Sem tamanho escolhido, as duas ficam desabilitadas.
   Trava de estoque: se o tamanho escolhido já esgotou na
   sacola (ex.: Mizuno 40 com 1 unidade já colocada), as duas
   desabilitam com aviso claro e só restam os caminhos de
   fechar pra ver outros itens ou ir à sacolinha — adicionar
   de novo aquele item+tamanho não tem como. Outro tamanho
   do mesmo modelo segue liberado. */
function updateCta() {
  var hint = document.getElementById("hint");
  var blockedActions = document.getElementById("blocked-actions");
  var ready = chosenSize !== null;
  /* Vendedoras: sem adicionar nem ir pro carrinho — o
     tamanho só mostra o estoque e o botão único volta pra
     grade ("Ver outros itens"), sempre liberado. */
  if (!PS_LOJA) {
    document.getElementById("continue-btn").disabled = false;
    document.getElementById("view-cart-btn").disabled = true;
    blockedActions.hidden = true;
    if (current && isItemSoldOut(current)) {
      hint.textContent = "Esse item está esgotado no momento.";
      hint.className = "hint warn";
    } else if (ready) {
      var qtyEstoque = stockOf(current, chosenSize);
      hint.textContent = (isPerfume(current)
        ? bottleLabel(current) + " — "
        : (typeof chosenSize === "number"
            ? "Tamanho " + chosenSize
            : chosenSize) + " selecionado ✓ — ") +
        qtyEstoque + " " + unitWord(qtyEstoque) + " em estoque";
      hint.className = "hint ok";
    } else {
      hint.textContent = current && current.category === "Bonés"
        ? "Toca num fechamento pra ver o estoque."
        : "Toca num tamanho pra ver o estoque.";
      hint.className = "hint";
    }
    return;
  }
  var blocked = ready && current && remainingOf(current, chosenSize) <= 0;
  document.getElementById("continue-btn").disabled = !ready || blocked;
  document.getElementById("view-cart-btn").disabled = !ready || blocked;
  blockedActions.hidden = !blocked;
  if (!ready) {
    var avail = current ? availableSizes(current) : [];
    var allGone = avail.length > 0 && avail.every(function (s) {
      return remainingOf(current, s) <= 0;
    });
    if (current && isItemSoldOut(current)) {
      hint.textContent = "Esse item está esgotado no momento." +
        " Feche para continuar comprando outros itens.";
      hint.className = "hint warn";
      blockedActions.hidden = false;
    } else if (allGone) {
      hint.textContent = avail.length === 1 && current.sizes.length === 1
        ? exhaustedText(current, avail[0]) +
          " Feche para continuar comprando outros itens ou veja a sacolinha."
        : "Todas as unidades disponíveis desse modelo já estão na sua sacola." +
          " Feche para continuar comprando outros itens ou veja a sacolinha.";
      hint.className = "hint warn";
      blockedActions.hidden = false;
    } else {
      hint.textContent = current && current.category === "Bonés"
        ? "Escolha o fechamento para continuar."
        : "Escolha um tamanho para continuar.";
      hint.className = "hint";
    }
  } else if (blocked) {
    var hasOtherSize = current.sizes.some(function (s) {
      return s !== chosenSize && remainingOf(current, s) > 0;
    });
    hint.textContent = exhaustedText(current, chosenSize) +
      (hasOtherSize
        ? " Escolha outro tamanho ou feche para continuar comprando."
        : " Feche para continuar comprando outros itens ou veja a sacolinha.");
    hint.className = "hint warn";
  } else {
    var qty = stockOf(current, chosenSize);
    var inCart = cartQtyOf(current, chosenSize);
    hint.textContent = (isPerfume(current)
      ? bottleLabel(current) + " — "
      : (typeof chosenSize === "number"
          ? "Tamanho " + chosenSize
          : chosenSize) + " selecionado ✓ — ") +
      (inCart > 0
        ? inCart + " já na sacola, resta " + (qty - inCart) + " de " + qty + " em estoque"
        : qty + " " + unitWord(qty) + " em estoque") +
      (isPerfume(current) ? ". A quantidade você ajusta na sacolinha." : "");
    hint.className = "hint ok";
  }
}

function addCurrentToCart() {
  if (!PS_LOJA || !current || chosenSize === null) return false;
  /* Segunda trava, além dos botões desabilitados: mesmo que
     algo chame daqui, tamanho vendido/esgotado (soldOut) nem
     item+tamanho esgotado na sacola entra de novo ou soma. */
  if (isSoldOut(current, chosenSize)) return false;
  if (remainingOf(current, chosenSize) <= 0) return false;
  var existing = null;
  cart.forEach(function (entry) {
    if (entry.id === current.id && entry.size === chosenSize) existing = entry;
  });
  if (existing) {
    existing.qty = Math.min(existing.qty + 1, stockOf(current, chosenSize));
  } else {
    cart.push({ id: current.id, size: chosenSize, qty: 1 });
  }
  syncCart();
  return true;
}

function closeItem() {
  if (zoomOpen) closeZoom();
  overlay.classList.remove("open");
  /* Limpa a foto grande ao fechar: o próximo detalhe nunca
     parte da foto deste produto (o setPhoto também esconde
     até a foto nova carregar). */
  var sheetImg = document.getElementById("sheet-img");
  sheetImg.classList.add("photo-loading");
  sheetImg.removeAttribute("src");
  if (!document.getElementById("cart-overlay").classList.contains("open")) {
    document.body.style.overflow = "";
  }
  current = null;
  chosenSize = null;
  try {
    history.replaceState(null, "", "#");
  } catch (e) { /* sem problema se a moldura bloquear */ }
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}

document.getElementById("close-btn").addEventListener("click", closeItem);
overlay.addEventListener("click", function (e) {
  if (e.target === overlay) closeItem();
});

/* Na loja o botão de baixo do detalhe diz o que ele faz,
   igual aos pods (02/01/2027): coloca o item e volta pra
   grade. Nas vendedoras ele segue "Ver outros itens" no
   HTML (a exportação da loja troca esse texto, e aqui ele
   ganha o nome completo ao abrir o aplicativo). */
if (PS_LOJA) {
  document.getElementById("continue-btn").textContent =
    "Adicionar e continuar comprando";
}
document.getElementById("continue-btn").addEventListener("click", function () {
  /* Vendedoras: "Ver outros itens" só fecha o detalhe. */
  if (!PS_LOJA) { closeItem(); return; }
  if (addCurrentToCart()) closeItem();
});
document.getElementById("view-cart-btn").addEventListener("click", function () {
  if (!addCurrentToCart()) return;
  var focusTarget = lastFocus;
  closeItem();
  openCart(focusTarget);
});

/* Caminhos que seguem abertos com o adicionar bloqueado:
   fechar pra continuar comprando outros itens, ou ver a
   sacolinha — nenhum dos dois coloca a unidade de novo. */
document.getElementById("blocked-continue-btn").addEventListener("click", function () {
  closeItem();
});
document.getElementById("blocked-cart-btn").addEventListener("click", function () {
  var focusTarget = lastFocus;
  closeItem();
  openCart(focusTarget);
});

/* ---------- sacolinha ---------- */
var cartOverlay = document.getElementById("cart-overlay");
var cartOpenBtn = document.getElementById("cart-open-btn");
var cartBar = document.getElementById("cart-bar");
var cartLastFocus = null;

function itemWord(count) {
  return count === 1 ? "item" : "itens";
}

function updateCartUI() {
  var count = cartCount();
  document.getElementById("cart-count").textContent = count;
  cartOpenBtn.setAttribute(
    "aria-label",
    "Abrir sacolinha, " + count + " " + itemWord(count)
  );
  cartBar.hidden = count === 0;
  document.body.classList.toggle("has-cart-bar", count > 0);
  document.getElementById("cart-bar-count").textContent =
    count + " " + itemWord(count) + " na sacolinha";
  document.getElementById("cart-bar-total").textContent =
    "Total " + money(cartTotalValue());
  cartBar.setAttribute(
    "aria-label",
    "Ver sacolinha, " + count + " " + itemWord(count) +
      ", total " + money(cartTotalValue())
  );
}

function makeButton(className, text, ariaLabel, onClick) {
  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = className;
  btn.textContent = text;
  if (ariaLabel) btn.setAttribute("aria-label", ariaLabel);
  btn.addEventListener("click", onClick);
  return btn;
}

function renderCart() {
  var emptyBox = document.getElementById("cart-empty");
  var content = document.getElementById("cart-content");
  var list = document.getElementById("cart-list");
  var copyBtn = document.getElementById("copy-order-btn");
  var feedback = document.getElementById("copy-feedback");

  copyBtn.textContent = "Copiar mensagem";
  feedback.textContent = "";
  feedback.className = "copy-feedback";
  list.innerHTML = "";
  emptyBox.hidden = cart.length > 0;
  content.hidden = cart.length === 0;
  document.getElementById("cart-footer").hidden = cart.length === 0;
  document.getElementById("cart-msg-preview").classList.remove("show");

  /* Cupom que deixou de valer (tirou item, caiu do mínimo)
     sai sozinho com aviso, sem travar a sacola. */
  var promoNote = "";
  if (appliedPromo && cart.length) {
    var recheck = checkPromo(appliedPromo);
    if (!recheck.ok) {
      promoNote = "O cupom " + String(appliedPromo.code).toUpperCase() +
        " saiu do pedido: " + recheck.reason;
      appliedPromo = null;
      promoOpen = true; /* abre a área do cupom pra pessoa ver o aviso */
    }
  }
  if (!cart.length) { appliedPromo = null; promoOpen = false; }
  var coupon = cartCouponDiscount();
  syncPromoUI();
  document.getElementById("promo-row").hidden = !!appliedPromo;
  document.getElementById("promo-note").hidden = !!appliedPromo;
  document.getElementById("promo-applied").hidden = !appliedPromo;
  if (appliedPromo) {
    document.getElementById("promo-applied-text").textContent =
      promoLabel(appliedPromo) + " aplicado · −" + moneyShort(coupon);
  }
  var promoFeedback = document.getElementById("promo-feedback");
  if (promoNote) {
    promoFeedback.textContent = promoNote;
    promoFeedback.className = "promo-feedback";
  }
  /* Revisão igual à dos pods (02/01/2027): o subtotal
     aparece sempre, pra pessoa conferir os valores junto
     dos itens e do cupom; a linha do desconto só entra
     quando há cupom valendo. */
  document.getElementById("cart-subtotal-row").hidden = false;
  document.getElementById("cart-subtotal").textContent = money(cartSubtotalValue());
  document.getElementById("cart-coupon-row").hidden = coupon <= 0;
  if (appliedPromo) {
    document.getElementById("cart-coupon-label").textContent =
      promoLabel(appliedPromo) + ":";
  }
  document.getElementById("cart-coupon-value").textContent = "−" + moneyShort(coupon);
  document.getElementById("wa-order-btn").textContent =
    "Pedir pelo WhatsApp · " + moneyShort(cartTotalValue());
  document.getElementById("cart-msg-text").textContent =
    cart.length ? cartMessage() : "";

  cart.forEach(function (entry, idx) {
    var item = findItem(entry.id);
    if (!item) return;

    var row = document.createElement("div");
    row.className = "cart-item";

    var thumbWrap = document.createElement("span");
    thumbWrap.className = "cart-thumb" + (item.square ? " square" : "");
    var img = document.createElement("img");
    img.loading = "eager";
    img.decoding = "async";
    var sprite = thumbSprite(item, item.square ? 0.5 : 0.68);
    if (sprite) {
      img.className = "sprite";
      img.setAttribute("style", sprite.style);
      img.onerror = function () {
        img.onerror = null;
        img.removeAttribute("style");
        img.className = "plain";
        img.src = item.img;
      };
      img.src = sprite.src;
    } else {
      img.className = "plain";
      img.src = item.img;
    }
    img.alt = fullName(item) + " " + itemDescriptor(item);
    thumbWrap.appendChild(img);
    row.appendChild(thumbWrap);

    var info = document.createElement("div");
    info.className = "cart-item-info";

    var name = document.createElement("span");
    name.className = "cart-item-name";
    name.textContent = cardName(item);
    info.appendChild(name);

    var meta = document.createElement("span");
    meta.className = "cart-item-meta";
    meta.textContent = isPerfume(item)
      ? "frasco de " + entry.size
      : item.color + " · " + sizeNoun(item) + " " + entry.size;
    info.appendChild(meta);

    var controls = document.createElement("div");
    controls.className = "cart-item-controls";

    var qtyControl = document.createElement("span");
    qtyControl.className = "qty-control";
    var minus = makeButton(
      "qty-btn",
      "−",
      "Diminuir quantidade do " + sizeNoun(item) + " " + entry.size,
      function () {
        if (entry.qty > 1) {
          entry.qty -= 1;
          syncCart();
        }
      }
    );
    minus.disabled = entry.qty <= 1;
    var qtyValue = document.createElement("span");
    qtyValue.className = "qty-value";
    qtyValue.textContent = entry.qty;
    qtyValue.setAttribute("aria-label", "Quantidade " + entry.qty);
    var stock = stockOf(item, entry.size);
    var atLimit = entry.qty >= stock;
    var plus = makeButton(
      "qty-btn",
      "+",
      atLimit
        ? "Limite do estoque atingido: só temos " + stock + " " +
          unitWord(stock) + " do " + sizeNoun(item) + " " + entry.size
        : "Aumentar quantidade do " + sizeNoun(item) + " " + entry.size,
      function () {
        entry.qty = Math.min(entry.qty + 1, stockOf(item, entry.size));
        syncCart();
      }
    );
    /* O + nunca passa do estoque daquele item+tamanho. */
    plus.disabled = atLimit;
    if (atLimit) plus.title = "Limite do estoque atingido";
    qtyControl.appendChild(minus);
    qtyControl.appendChild(qtyValue);
    qtyControl.appendChild(plus);
    controls.appendChild(qtyControl);

    controls.appendChild(makeButton(
      "remove-btn",
      "Remover",
      "Remover " + fullName(item) + " " + sizeNoun(item) + " " + entry.size + " da sacolinha",
      function () {
        cart.splice(idx, 1);
        syncCart();
      }
    ));
    info.appendChild(controls);
    row.appendChild(info);

    var lineTotal = document.createElement("span");
    lineTotal.className = "cart-line-total";
    lineTotal.textContent = money(item.price * entry.qty);
    row.appendChild(lineTotal);

    list.appendChild(row);
  });
}

function syncCart() {
  if (!PS_LOJA) return;
  updateCartUI();
  renderCart();
  /* Salva depois de renderizar: se o renderCart tirou um cupom
     que deixou de valer, o salvo já vai sem ele. */
  saveCart();
}

function openCart(focusTarget) {
  if (!PS_LOJA) return;
  cartLastFocus = focusTarget || document.activeElement;
  resetClearConfirm();
  renderCart();
  cartOverlay.classList.add("open");
  document.body.style.overflow = "hidden";
  document.getElementById("cart-close-btn").focus();
}

function closeCart() {
  cartOverlay.classList.remove("open");
  if (!overlay.classList.contains("open")) {
    document.body.style.overflow = "";
  }
  var target = cartLastFocus;
  if (!target || target.hidden || !target.focus) target = cartOpenBtn;
  target.focus();
}

cartOpenBtn.addEventListener("click", function () { ensureData(function () { openCart(); }); });
cartBar.addEventListener("click", function () { ensureData(function () { openCart(); }); });
document.getElementById("cart-close-btn").addEventListener("click", closeCart);
document.getElementById("cart-empty-continue").addEventListener("click", function () {
  closeCart();
  if (view === "home") {
    document.getElementById("home-categories").scrollIntoView({ behavior: "smooth" });
  }
});
/* "Continuar comprando" da revisão (02/01/2027, igual aos
   pods): fecha a sacolinha sem perder nada dela e volta pra
   grade — ou pras categorias, se a pessoa abriu pela inicial. */
document.getElementById("cart-continue-btn").addEventListener("click", function () {
  closeCart();
  if (view === "home") {
    document.getElementById("home-categories").scrollIntoView({ behavior: "smooth" });
  }
});
cartOverlay.addEventListener("click", function (e) {
  if (e.target === cartOverlay) closeCart();
});

/* Cupom já aberto na revisão da sacolinha, igual aos pods
   (Felipe, 02/01/2027): quem adiciona cai direto na página
   de conferir os itens e já vê o campo pra colocar o código,
   sem tocar em "Tenho cupom" antes (o botãozinho fica
   escondido na loja, só pra exportação conferir o id). */
var promoOpen = true;
function syncPromoUI() {
  var toggle = document.getElementById("promo-toggle");
  toggle.hidden = PS_LOJA || !!appliedPromo;
  toggle.setAttribute("aria-expanded", "true");
  document.getElementById("promo-form").hidden =
    !(PS_LOJA || promoOpen || appliedPromo);
}
document.getElementById("promo-toggle").addEventListener("click", function () {
  promoOpen = !promoOpen;
  syncPromoUI();
  if (promoOpen) document.getElementById("promo-input").focus();
});

document.getElementById("promo-form").addEventListener("submit", function (e) {
  e.preventDefault();
  var input = document.getElementById("promo-input");
  var feedback = document.getElementById("promo-feedback");
  var code = input.value.trim().toUpperCase();
  if (!code) {
    feedback.textContent = "Digita o código promocional pra aplicar.";
    feedback.className = "promo-feedback";
    input.focus();
    return;
  }
  var promo = promoByCode(code);
  if (!promo) {
    feedback.textContent = "Esse código não foi encontrado. Confere a escrita e tenta de novo — seu pedido segue normal sem ele.";
    feedback.className = "promo-feedback";
    return;
  }
  var check = checkPromo(promo);
  if (!check.ok) {
    feedback.textContent = check.reason;
    feedback.className = "promo-feedback";
    return;
  }
  appliedPromo = promo;
  input.value = "";
  syncCart();
  /* A linha "Cupom ... aplicado" já confirma; sem texto
     duplicado na aba enxuta. */
  feedback.textContent = check.excludedOfferValue > 0
    ? "Item em oferta ficou pelo preço promocional, sem desconto extra."
    : "";
  feedback.className = "promo-feedback ok";
});
document.getElementById("promo-remove-btn").addEventListener("click", function () {
  appliedPromo = null;
  promoOpen = true;
  syncCart();
  var feedback = document.getElementById("promo-feedback");
  feedback.textContent = "Código removido.";
  feedback.className = "promo-feedback";
  document.getElementById("promo-input").focus();
});

/* Esvaziar sacolinha (botão na parte inferior): pede confirmação na
   própria janela antes de apagar tudo. */
var clearCartBtn = document.getElementById("clear-cart-btn");
var clearConfirm = document.getElementById("clear-confirm");
function resetClearConfirm() {
  clearConfirm.hidden = true;
  clearCartBtn.hidden = false;
  clearCartBtn.setAttribute("aria-expanded", "false");
}
clearCartBtn.addEventListener("click", function () {
  clearCartBtn.hidden = true;
  clearCartBtn.setAttribute("aria-expanded", "true");
  clearConfirm.hidden = false;
  document.getElementById("clear-cancel-btn").focus();
});
document.getElementById("clear-cancel-btn").addEventListener("click", function () {
  resetClearConfirm();
  clearCartBtn.focus();
});
document.getElementById("clear-confirm-btn").addEventListener("click", function () {
  cart = [];
  appliedPromo = null;
  resetClearConfirm();
  syncCart();
});

document.getElementById("copy-order-btn").addEventListener("click", function () {
  if (!cart.length) return;
  var btn = this;
  var feedback = document.getElementById("copy-feedback");
  copyText(cartMessage(), function (ok) {
    btn.textContent = ok ? "Mensagem copiada ✓" : "Não consegui copiar";
    feedback.textContent = ok
      ? "Mensagem copiada ✓ Cole no WhatsApp e envie."
      : "Não consegui copiar. Toque e segure na mensagem abaixo e escolha Copiar.";
    feedback.className = ok ? "copy-feedback ok" : "copy-feedback";
  });
});

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    if (zoomOpen) closeZoom();
    else if (cartOverlay.classList.contains("open")) closeCart();
    else if (document.getElementById("fav-overlay").classList.contains("open")) closeFavorites();
    else if (overlay.classList.contains("open")) closeItem();
    return;
  }
  if (zoomOpen) {
    if (e.key === "ArrowRight" && zoomTotal() > 1) zoomStep(1);
    else if (e.key === "ArrowLeft" && zoomTotal() > 1) zoomStep(-1);
    else if (e.key === "+" || e.key === "=") zoomAt(0, 0, zoomScale * 1.4, true);
    else if (e.key === "-") zoomAt(0, 0, zoomScale / 1.4, true);
    else if (e.key === "0") resetZoom(true);
    else if (e.key === "Tab") {
      /* O foco fica dentro do zoom enquanto ele está aberto. */
      var btns = ["zoom-close", "zoom-prev", "zoom-next"]
        .map(function (id) { return document.getElementById(id); })
        .filter(function (b) { return !b.hidden; });
      if (!btns.length) return;
      var idx = btns.indexOf(document.activeElement);
      e.preventDefault();
      var next = e.shiftKey
        ? btns[(idx <= 0 ? btns.length : idx) - 1]
        : btns[(idx + 1) % btns.length];
      next.focus();
    }
    return;
  }
  if (overlay.classList.contains("open") && current && current.imgs.length > 1) {
    if (e.key === "ArrowRight") setPhoto(currentPhoto + 1);
    else if (e.key === "ArrowLeft") setPhoto(currentPhoto - 1);
  }
});

/* Sem render() aqui: a grade só monta ao entrar nos produtos
   (showProducts/categoria/busca), pra abertura baixar só a capa.
   syncCart também espera os dados (initData): sem eles, ele
   salvaria uma sacola vazia por cima da salva. Os contadores
   do topo já foram pintados pelo arranque do index.html. */

/* Link próprio do item: abrir o catálogo com
   #<categoria>/<id> (ex.: #tenis/<id>, #bones/<id> e qualquer
   categoria futura) já abre direto naquele item. */
function openFromHash() {
  var m = /^#([^/]+)\/(.+)$/.exec(location.hash || "");
  if (!m) return;
  if (!dataReady) { ensureData(openFromHash); return; }
  var id = decodeURIComponent(m[2]);
  for (var i = 0; i < ITEMS.length; i++) {
    if (ITEMS[i].id === id) {
      if (view !== "products") showProducts(false);
      if (!current || current.id !== id) openItem(i);
      return;
    }
  }
}
window.addEventListener("hashchange", openFromHash);
openFromHash();

/* Página pronta: tira o aviso de carregando (se apareceu) e
   repete o toque que a pessoa deu enquanto o script baixava
   (ex.: tocou em Tênis com a página ainda abrindo) —
   o toque não se perde no celular lento. */
window.__psReady = true;
if (window.__psHintTimer) clearTimeout(window.__psHintTimer);
var loadingHint = document.getElementById("loading-hint");
if (loadingHint) loadingHint.remove();
(window.__psQueue || []).forEach(function (el) {
  el.style.opacity = "";
  el.click();
});
window.__psQueue = [];
