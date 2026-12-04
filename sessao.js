/* Portal do Colaborador EIP Angola — fim de sessão por inatividade (comum a todas as páginas).
   A sessão termina depois de 15 minutos sem utilização (sem cliques, teclas, toques ou scroll).
   A atividade é partilhada entre todos os separadores e módulos abertos no mesmo browser.
   Carregar no <head>, depois do supabase-js e antes do código da página. */
(function () {
  const LIMITE_MS = 15 * 60 * 1000;
  const CHAVE = 'eip_ultima_atividade';
  const AVISO = 'eip_sessao_expirou';

  function chavesSessao() {
    const k = [];
    try { for (let i = 0; i < localStorage.length; i++) { const n = localStorage.key(i); if (/^sb-.*-auth-token/.test(n)) k.push(n); } } catch (e) {}
    return k;
  }
  function temSessao() { return chavesSessao().length > 0; }
  function ultima() { try { return parseInt(localStorage.getItem(CHAVE) || '0', 10) || 0; } catch (e) { return 0; } }
  let ultimaGravada = 0;
  function marcar(forcar) {
    const agora = Date.now();
    if (!forcar && agora - ultimaGravada < 15000) return;
    ultimaGravada = agora;
    try { localStorage.setItem(CHAVE, String(agora)); } catch (e) {}
  }
  function expirou() { const u = ultima(); return u > 0 && Date.now() - u > LIMITE_MS; }
  function apagarSessaoLocal() {
    chavesSessao().forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
    try { localStorage.removeItem('eip_login_time'); } catch (e) {}
  }

  // 1. Ao abrir qualquer página: sessão parada há mais de 15 min → apagada antes de a página a usar
  if (temSessao()) {
    if (expirou()) { apagarSessaoLocal(); try { sessionStorage.setItem(AVISO, '1'); } catch (e) {} }
    else if (!ultima()) marcar(true);
  }

  // 2. Com a página aberta: verificar a cada 20 segundos
  let aTerminar = false;
  async function terminar() {
    if (aTerminar) return; aTerminar = true;
    try {
      if (typeof sb !== 'undefined' && sb && sb.auth) {
        await Promise.race([sb.auth.signOut({ scope: 'local' }), new Promise(r => setTimeout(r, 3000))]);
      }
    } catch (e) {}
    apagarSessaoLocal();
    try { sessionStorage.setItem(AVISO, '1'); } catch (e) {}
    location.reload();
  }
  setInterval(() => { if (temSessao() && expirou()) terminar(); }, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && temSessao() && expirou()) terminar(); });

  // 3. Atividade do utilizador
  ['click', 'keydown', 'touchstart', 'scroll', 'mousemove', 'wheel'].forEach(ev =>
    window.addEventListener(ev, () => { if (!aTerminar && !(temSessao() && expirou())) marcar(false); }, { passive: true, capture: true }));

  // 4. Registar no servidor a última vez que a pessoa usou o portal (para o Admin ver em Utilizadores).
  //    No máximo uma vez a cada 2 minutos, partilhado entre separadores, e só se houve atividade.
  const PING = 'eip_ultimo_registo_atividade';
  async function registarAtividade() {
    try {
      if (aTerminar || !temSessao() || expirou()) return;
      if (typeof sb === 'undefined' || !sb || typeof sb.rpc !== 'function') return;
      const ultimoPing = parseInt(localStorage.getItem(PING) || '0', 10) || 0;
      if (Date.now() - ultimoPing < 120000) return;
      if (ultimoPing && ultima() <= ultimoPing) return; // sem atividade desde o último registo
      localStorage.setItem(PING, String(Date.now()));
      await sb.rpc('eip_registar_atividade'); // se ainda não existir no servidor, não faz mal
    } catch (e) {}
  }
  setTimeout(registarAtividade, 4000);
  setInterval(registarAtividade, 60000);

  // 5. Aviso depois de a sessão ter terminado
  function mostrarAviso() {
    let flag = null; try { flag = sessionStorage.getItem(AVISO); } catch (e) {}
    if (!flag) return;
    try { sessionStorage.removeItem(AVISO); } catch (e) {}
    const d = document.createElement('div');
    d.id = 'aviso-sessao';
    d.setAttribute('role', 'alert');
    d.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:99999;background:#c8102e;color:#fff;padding:10px 16px;border-radius:8px;font:600 14px Barlow,Arial,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.25);display:flex;gap:12px;align-items:center;max-width:92vw;';
    d.innerHTML = '<span>🔒 A sessão terminou após 15 minutos sem utilização. Entre novamente.</span><button type="button" style="background:rgba(255,255,255,.2);border:0;color:#fff;border-radius:4px;padding:2px 8px;cursor:pointer;font-size:16px;" aria-label="Fechar">×</button>';
    d.querySelector('button').onclick = () => d.remove();
    document.body.appendChild(d);
    const t = setInterval(() => { if (temSessao()) { d.remove(); clearInterval(t); } }, 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mostrarAviso); else mostrarAviso();
})();
