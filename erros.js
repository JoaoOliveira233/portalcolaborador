/* Portal do Colaborador EIP Angola — mensagens de erro em português (comum a todas as páginas).
   msgErro(erro) recebe um erro do Supabase (base de dados, login ou ficheiros) ou do browser
   e devolve uma frase simples para o utilizador. O erro técnico original fica na consola (F12),
   para diagnóstico. Carregar no <head>, antes do código da página. */
(function () {
  const REGRAS = [
    // Ligação
    [/Failed to fetch|NetworkError|Load failed|network request failed|fetch failed/i, 'Não foi possível contactar o servidor. Verifique a ligação à internet e tente de novo.'],
    // Login e contas
    [/Invalid login credentials/i, 'Email ou password incorretos.'],
    [/Email not confirmed/i, 'O email ainda não foi confirmado. Abra o email de confirmação que recebeu.'],
    [/User already registered|already been registered|email_exists|user_already_exists/i, 'Já existe uma conta com este email.'],
    [/Password should be at least|weak_password/i, 'A password deve ter pelo menos 6 caracteres.'],
    [/New password should be different|same_password/i, 'A nova password tem de ser diferente da atual.'],
    [/invalid format|Unable to validate email|email_address_invalid/i, 'O email não é válido.'],
    [/rate limit|too many requests|For security purposes, you can only request/i, 'Demasiadas tentativas seguidas. Aguarde um minuto e tente de novo.'],
    [/JWT expired|Auth session missing|session_not_found|refresh_token_not_found|Invalid Refresh Token|invalid JWT/i, 'A sessão terminou. Saia e volte a entrar.'],
    [/Signups not allowed|signup_disabled/i, 'O registo de novas contas está desligado. Fale com o administrador.'],
    [/Token has expired or is invalid|otp_expired/i, 'O link já expirou ou já foi usado. Peça um novo.'],
    // Ficheiros
    [/exceeded the maximum allowed size|Payload too large|entity too large|file_size_limit/i, 'O ficheiro é demasiado grande.'],
    [/mime type|invalid_mime_type|not supported.*type/i, 'Este tipo de ficheiro não é permitido.'],
    // Permissões
    [/row-level security|permission denied|not authorized|insufficient_privilege/i, 'Não tem permissão para esta ação.'],
    // Dados
    [/duplicate key|already exists/i, 'Já existe um registo com estes dados.'],
    [/violates foreign key/i, 'Não é possível: este registo está a ser usado noutros registos.'],
    [/violates not-null|null value in column/i, 'Falta preencher um campo obrigatório.'],
    [/violates check constraint/i, 'Um dos valores introduzidos não é permitido.'],
    [/invalid input syntax|invalid input value|out of range|value too long/i, 'Um dos valores introduzidos não é válido.'],
    [/Could not find the function|schema cache/i, 'Esta função ainda não está disponível no servidor. Avise o administrador.'],
  ];
  const POR_CODIGO = {
    '42501': 'Não tem permissão para esta ação.',
    '23505': 'Já existe um registo com estes dados.',
    '23503': 'Não é possível: este registo está a ser usado noutros registos.',
    '23502': 'Falta preencher um campo obrigatório.',
    '23514': 'Um dos valores introduzidos não é permitido.',
    '22P02': 'Um dos valores introduzidos não é válido.',
    '22001': 'Um dos textos é demasiado comprido.',
    '22003': 'Um dos números é demasiado grande.',
    'PGRST116': 'O registo não foi encontrado (pode ter sido apagado).',
    'PGRST202': 'Esta função ainda não está disponível no servidor. Avise o administrador.',
    'PGRST301': 'A sessão terminou. Saia e volte a entrar.',
  };
  const GENERICA = 'Ocorreu um erro inesperado. Tente de novo; se continuar, avise o administrador.';

  function msgErro(e) {
    if (!e) return GENERICA;
    if (typeof e === 'string') e = { message: e };
    const m = String(e.message || e.error_description || e.msg || '');
    try { console.error('[Portal EIP] erro técnico:', e); } catch (_) {}
    // Mensagens escritas por nós nas funções do servidor (RAISE EXCEPTION) já estão em português
    if (e.code === 'P0001' && m) return m;
    // Erros criados pelo próprio portal (throw new Error('...')) já estão em português
    if (e instanceof Error && e.constructor === Error && !e.code && !e.status && m && !REGRAS.some(([re]) => re.test(m))) return m;
    for (const [re, txt] of REGRAS) if (re.test(m) || re.test(String(e.code || '')) || re.test(String(e.error || ''))) return txt;
    if (e.code && POR_CODIGO[e.code]) return POR_CODIGO[e.code];
    if (e.status === 401 || e.status === 403) return 'Não tem permissão para esta ação.';
    if (e.status === 413) return 'O ficheiro é demasiado grande.';
    if (e.status === 429) return 'Demasiadas tentativas seguidas. Aguarde um minuto e tente de novo.';
    return GENERICA;
  }
  window.msgErro = msgErro;
})();
