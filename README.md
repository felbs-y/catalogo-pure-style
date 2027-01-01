# Catálogo Pure Style — GitHub Pages (versão da loja)

Versão de COMPRA do catálogo (sacolinha, cupom, nome opcional
e botão de enviar pedido no WhatsApp), gerada da mesma base
do catálogo oficial das vendedoras (aqui no Muse, sem
compra): mesmos itens, fotos, tamanhos e preços, com
`window.PS_LOJA = true` ligando a camada de compra.

Cópia do catálogo feita só com arquivos de texto (a publicação no
GitHub recusa foto binária): as fotos e fontes vão codificadas em
base64 em `fotos/parte-*.txt` e o `sw.js` decodifica sob demanda —
a página inicial baixa uma parte só; cada categoria e cada detalhe
baixam as suas partes ao abrir. Nada baixa tudo na abertura.
Navegador antigo/sem service worker (celular fraco, WebView):
a própria página decodifica as fotos das partes (fallback no
index.html) e, se nem isso der, mostra aviso com WhatsApp em
vez de página em branco.

- Arquivos: 38 · total 25.2 MiB de texto
- Abertura (index + sw.js + manifesto + parte inicial):
  542 KB
  (307 KB com gzip do Pages)
- Versão das fotos: 21ff8a6543c5

Não editar à mão: gerar de novo com `gerar-github-pages-export.py`
a partir do catálogo oficial, subir todos os arquivos e apagar do
repositório as `fotos/parte-*.txt` que não existirem mais.
