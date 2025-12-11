(function () {
  var data = window.catalogData || { categorias: [], produtos: [] };
  var whatsappNumber = '5594992993138';

  function formatCurrency(value) {
    return (typeof value === 'number' ? value : Number(value || 0))
      .toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function getQueryParam(key) {
    var params = new URLSearchParams(window.location.search);
    return params.get(key);
  }

  function buildWhatsAppLink(productName) {
    var message = 'Ola! Quero o produto ' + productName + '.';
    return 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(message);
  }

  function renderYear() {
    var nodes = document.querySelectorAll('#year');
    nodes.forEach(function (node) {
      node.textContent = new Date().getFullYear();
    });
  }

  function renderCategoriesHome() {
    var container = document.querySelector('[data-categorias]');
    if (!container) return;
    container.innerHTML = data.categorias.map(function (cat) {
      return (
        '<article class="category-card">' +
          '<div class="category-media">' +
            '<img src="' + cat.imagem + '" alt="' + cat.nome + '">' +
          '</div>' +
          '<div>' +
            '<p class="eyebrow">' + (cat.tagline || 'Colecao exclusiva') + '</p>' +
            '<h3>' + cat.nome + '</h3>' +
            '<p>' + cat.descricao + '</p>' +
          '</div>' +
          '<div class="hero-actions">' +
            '<a class="button primary" href="produtos.html?categoria=' + cat.id + '">Ver produtos</a>' +
            '<a class="button ghost" href="' + buildWhatsAppLink(cat.nome) + '" target="_blank" rel="noopener">Atendimento</a>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  function createProductCard(produto) {
    return (
      '<article class="product-card">' +
        '<div class="product-media">' +
          '<img src="' + produto.imagem + '" alt="' + produto.nome + '">' +
        '</div>' +
        '<div class="tags">' +
          '<span class="tag">' + produto.categoriaNome + '</span>' +
          (produto.destaque ? '<span class="tag">Destaque</span>' : '') +
        '</div>' +
        '<h3>' + produto.nome + '</h3>' +
        '<p>' + produto.descricao + '</p>' +
        '<div class="price">' + formatCurrency(produto.preco) + '</div>' +
        '<div class="hero-actions">' +
          '<a class="button primary" href="produto.html?id=' + produto.id + '">Detalhes</a>' +
          '<a class="button ghost" href="' + buildWhatsAppLink(produto.nome) + '" target="_blank" rel="noopener">WhatsApp</a>' +
        '</div>' +
      '</article>'
    );
  }

  function mapCategoriaNome(produto) {
    var categoria = data.categorias.find(function (cat) { return cat.id === produto.categoria; });
    produto.categoriaNome = categoria ? categoria.nome : 'Zadoni Variedades';
    return produto;
  }

  function renderHighlights() {
    var container = document.querySelector('[data-destaques]');
    if (!container) return;
    var destaques = data.produtos.filter(function (produto) { return produto.destaque; }).slice(0, 3);
    container.innerHTML = destaques.map(mapCategoriaNome).map(createProductCard).join('');
  }


  function renderProductsPage() {
    var grid = document.querySelector('[data-produtos]');
    if (!grid) return;
    var filtros = document.querySelector('[data-filtros]');
    var titulo = document.querySelector('[data-categoria-titulo]');
    var descricao = document.querySelector('[data-categoria-descricao]');
    var categoriaAtual = getQueryParam('categoria') || (data.categorias[0] && data.categorias[0].id);

    function desenharFiltros(ativo) {
      if (!filtros) return;
      filtros.innerHTML = data.categorias.map(function (cat) {
        var ativa = cat.id === ativo ? ' active' : '';
        return '<button class="chip' + ativa + '" data-filter="' + cat.id + '">' + cat.nome + '</button>';
      }).join('');
    }

    function desenharProdutos(ativo) {
      var categoria = data.categorias.find(function (cat) { return cat.id === ativo; }) || data.categorias[0];
      if (categoria && titulo) titulo.textContent = categoria.nome;
      if (categoria && descricao) descricao.textContent = categoria.descricao;
      var produtosFiltrados = data.produtos.filter(function (produto) {
        return produto.categoria === (categoria ? categoria.id : '');
      });
      if (!produtosFiltrados.length) {
        grid.innerHTML = '<p class="muted">Nenhum produto cadastrado para esta categoria.</p>';
        return;
      }
      grid.innerHTML = produtosFiltrados.map(mapCategoriaNome).map(createProductCard).join('');
    }

    desenharFiltros(categoriaAtual);
    desenharProdutos(categoriaAtual);

    if (filtros) {
      filtros.addEventListener('click', function (event) {
        var target = event.target.closest('[data-filter]');
        if (!target) return;
        categoriaAtual = target.getAttribute('data-filter');
        desenharFiltros(categoriaAtual);
        desenharProdutos(categoriaAtual);
        var url = new URL(window.location.href);
        url.searchParams.set('categoria', categoriaAtual);
        window.history.replaceState(null, '', url);
      });
    }
  }

  function renderProductDetail() {
    var container = document.querySelector('[data-produto-detalhe]');
    if (!container) return;
    var productId = getQueryParam('id');
    var produto = data.produtos.find(function (item) { return item.id === productId; });
    if (!produto) {
      container.innerHTML = '<p class="muted">Produto nao encontrado. <a href="produtos.html" class="link">Voltar ao catalogo</a></p>';
      return;
    }

    var categoria = data.categorias.find(function (cat) { return cat.id === produto.categoria; });
    var whatsappLink = buildWhatsAppLink(produto.nome);

    container.innerHTML =
      '<div class="product-photo">' +
        '<img src="' + produto.imagem + '" alt="' + produto.nome + '">' +
      '</div>' +
      '<div class="product-data">' +
        '<p class="eyebrow">' + (categoria ? categoria.nome : 'Colecao Zadoni') + '</p>' +
        '<h1>' + produto.nome + '</h1>' +
        '<div class="price">' + formatCurrency(produto.preco) + '</div>' +
        '<p>' + produto.descricao + '</p>' +
        '<div class="product-actions">' +
          '<a class="button primary" href="' + whatsappLink + '" target="_blank" rel="noopener">Comprar pelo WhatsApp</a>' +
          '<a class="button ghost" href="produtos.html?categoria=' + produto.categoria + '">Voltar para a categoria</a>' +
        '</div>' +
      '</div>';

    renderRelated(productId, produto.categoria);
  }

  function renderRelated(currentId, categoriaId) {
    var container = document.querySelector('[data-relacionados]');
    if (!container) return;
    var relacionados = data.produtos.filter(function (produto) {
      return produto.categoria === categoriaId && produto.id !== currentId;
    }).slice(0, 3);
    if (!relacionados.length) {
      container.innerHTML = '<p class="muted">Escolha o produto perfeito explorando nosso catalogo.</p>';
      return;
    }
    container.innerHTML = relacionados.map(mapCategoriaNome).map(createProductCard).join('');
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderCategoriesHome();
    renderHighlights();
    renderProductsPage();
    renderProductDetail();
    renderYear();
  });
})();
