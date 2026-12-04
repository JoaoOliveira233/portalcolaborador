/* =====================================================================
   Portal do Colaborador EIP Angola — menu ☰ para telemóvel e tablet
   Ficheiro partilhado (ver responsivo.css). Cria o botão ☰ no topo e
   transforma a barra lateral (.sidebar) numa gaveta que abre e fecha.
   ===================================================================== */
(function () {
  // Enquanto houver uma janela (pop-up) aberta, a página de trás não faz scroll
  function vigiarJanelas(sb) {
    var html = document.documentElement;
    function verJanelas() {
      var aberta = !!document.querySelector('.modal-overlay.open');
      var bloquear = aberta && window.innerWidth <= 1024;
      // Só mexe nas classes quando há mudança (evita ciclos com o observador)
      if (html.classList.contains('rsp-bloqueado') !== bloquear) html.classList.toggle('rsp-bloqueado', bloquear);
      if (aberta && sb && sb.classList.contains('rsp-aberta')) {
        sb.classList.remove('rsp-aberta');
        var veu = document.querySelector('.rsp-veu');
        if (veu && veu.classList.contains('rsp-aberta')) veu.classList.remove('rsp-aberta');
      }
    }
    new MutationObserver(verJanelas).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', verJanelas);
  }

  // No telemóvel, o nome no topo fica só com o primeiro nome (ex.: "João")
  function nomeCurto() {
    var els = document.querySelectorAll('.topbar #topbar-user-name, .topbar .topbar-user');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], atual = el.textContent.trim();
      var completo = el.getAttribute('data-rsp-nome');
      var primeiro = function (n) { return (n || '').split(/\s+/)[0]; };
      // Se a página escreveu um nome novo, guarda-o como nome completo
      if (completo === null || (atual !== completo && atual !== primeiro(completo))) {
        completo = atual; el.setAttribute('data-rsp-nome', completo);
      }
      var desejado = window.innerWidth <= 767 ? primeiro(completo) : completo;
      if (atual !== desejado) el.textContent = desejado; // só mexe quando muda (evita ciclos)
    }
  }
  function vigiarNome(tb) {
    nomeCurto();
    new MutationObserver(nomeCurto).observe(tb, { subtree: true, childList: true, characterData: true });
    window.addEventListener('resize', nomeCurto);
  }

  function iniciar() {
    var sb = document.querySelector('.sidebar');
    var tb = document.querySelector('.topbar');
    if (!tb || document.body.classList.contains('rsp-ativo')) return;

    document.body.classList.add('rsp-ativo');
    vigiarJanelas(sb);
    vigiarNome(tb);
    if (!sb) return; // páginas sem barra lateral (ex.: início, QSA): sem menu ☰

    var botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'rsp-burger';
    botao.setAttribute('aria-label', 'Menu');
    botao.textContent = '☰';
    tb.insertBefore(botao, tb.firstChild);

    var veu = document.createElement('div');
    veu.className = 'rsp-veu';
    document.body.appendChild(veu);

    // Posição do menu = fundo da barra de topo (mesmo que a página tenha descido)
    function acertarTopo() {
      var fundo = Math.max(0, Math.round(tb.getBoundingClientRect().bottom));
      document.documentElement.style.setProperty('--rsp-topo', fundo + 'px');
    }
    function fechar() {
      if (sb.classList.contains('rsp-aberta')) sb.classList.remove('rsp-aberta');
      if (veu.classList.contains('rsp-aberta')) veu.classList.remove('rsp-aberta');
    }
    function alternar() {
      acertarTopo();
      var abrir = !sb.classList.contains('rsp-aberta');
      sb.classList.toggle('rsp-aberta', abrir);
      veu.classList.toggle('rsp-aberta', abrir);
    }

    botao.addEventListener('click', alternar);
    veu.addEventListener('click', fechar);
    // Ao escolher uma opção do menu, fecha a gaveta
    sb.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.nav-item, a')) fechar();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fechar(); });
    window.addEventListener('resize', function () {
      acertarTopo();
      if (window.innerWidth > 1024) fechar();
    });
    acertarTopo();

  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
