import { useState } from 'react';
import Catalogo from './Catalogo.jsx';
import PortalLeitor from './PortalLeitor';

const TOKEN_STORAGE_KEY = 'acervo:token';

function tokenExpirado(token) {
  try {
    const jwt = token.replace(/^Bearer\s+/i, '').trim();
    const partePayload = jwt.split('.')[1];
    if (!partePayload) return true;

    const base64 = partePayload.replace(/-/g, '+').replace(/_/g, '/');
    const preenchido = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const bytes = Uint8Array.from(atob(preenchido), (caractere) =>
      caractere.charCodeAt(0),
    );
    const payload = JSON.parse(new TextDecoder().decode(bytes));
    return !Number.isFinite(payload.exp) || payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

function restaurarSessao() {
  let sessaoExpirada = false;

  for (const armazenamento of [window.sessionStorage, window.localStorage]) {
    const token = armazenamento.getItem(TOKEN_STORAGE_KEY);
    if (!token) continue;

    if (tokenExpirado(token)) {
      armazenamento.removeItem(TOKEN_STORAGE_KEY);
      sessaoExpirada = true;
      continue;
    }

    return { token, erro: '' };
  }

  return {
    token: '',
    erro: sessaoExpirada
      ? 'Sua sessão expirou. Entre novamente para continuar.'
      : '',
  };
}

function PaginaPrincipal() {
  const [sessao, setSessao] = useState(() => {
    try {
      return restaurarSessao();
    } catch {
      return {
        token: '',
        erro: 'Não foi possível restaurar sua sessão neste navegador.',
      };
    }
  });

  const entrar = (token, lembrar) => {
    try {
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
      const armazenamento = lembrar
        ? window.localStorage
        : window.sessionStorage;
      armazenamento.setItem(TOKEN_STORAGE_KEY, token);
      setSessao({ token, erro: '' });
    } catch {
      setSessao({
        token,
        erro: 'Login realizado, mas não foi possível salvar sua sessão.',
      });
    }
  };

  const sair = () => {
    let erro = '';
    try {
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      erro = 'Não foi possível limpar completamente a sessão salva.';
    }
    setSessao({ token: '', erro });
  };

  if (sessao.token) {
    return (
      <Catalogo
        token={sessao.token}
        onSair={sair}
        avisoSessao={sessao.erro}
      />
    );
  }

  return (
    <>
      <main className="grid grid-cols-5 min-h-screen">
        <section className="col-span-2 bg-[#163528] bg-textura p-10 flex flex-col">
          <header className="relative z-10 flex items-center justify-between">
            <a
              href="#"
              className="inline-flex items-center gap-3 group focus:outline-none"
            >
              <div className="w-11 h-11 rounded-xl bg-paper/10 border border-paper/20 flex items-center justify-center text-amber-300 group-hover:bg-paper/15 transition-colors">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
                  ></path>
                </svg>
              </div>
              <div>
                <span className="font-serif text-2xl font-semibold tracking-tight text-white block leading-none">
                  Acervo Digital
                </span>
                <span className="text-xs uppercase tracking-[0.18em] textura-papel font-medium mt-1 block">
                  Acervo &amp; Pesquisa
                </span>
              </div>
            </a>
          </header>
          <div className="relative z-10 my-10 flex-1 flex flex-col justify-center">
            <div className="inline-flex w-fit items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-amber-200 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
              <span>Passaporte Único de Leitura</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl xl:text-[2.65rem] font-normal leading-[1.18] text-white mb-5">
              Todo o conhecimento do mundo,{' '}
              <span className="italic text-amber-200/95">
                aberto na sua tela.
              </span>
            </h1>

            <p className="textura-papel text-sm sm:text-base leading-relaxed max-w-md mb-8">
              Acesse obras clássicas, periódicos científicos e coleções raras
              com sincronização contínua entre todos os seus dispositivos.
            </p>
          </div>
        </section>
        <PortalLeitor
          onLoginSuccess={entrar}
          erroSessao={sessao.erro}
        ></PortalLeitor>
      </main>
    </>
  );
}

export default PaginaPrincipal;
