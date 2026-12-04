/* =====================================================================
   Portal do Colaborador EIP Angola — menu ☰ para telemóvel e tablet
   Ficheiro partilhado (ver responsivo.css). Cria o botão ☰ no topo e
   transforma a barra lateral (.sidebar) numa gaveta que abre e fecha.
   ===================================================================== */
(function () {
  function iniciar() {
    var sb = document.querySelector('.sidebar');
    var tb = document.querySelector('.topbar');
    if (!sb || !tb || tb.querySelector('.rsp-burger')) return;

    document.body.classList.add('rsp-ativo');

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
      sb.classList.remove('rsp-aberta');
      veu.classList.remove('rsp-aberta');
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
