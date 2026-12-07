import { useState, useEffect } from 'react';
import { TextField, IconButton, Button, CircularProgress } from '@mui/material';
import {
  PersonOutlined,
  MailOutlined,
  LockOutlined,
  VerifiedUserOutlined,
  VisibilityOutlined,
  VisibilityOffOutlined,
  BookmarkBorderOutlined,
  Check,
  ErrorOutlined,
} from '@mui/icons-material';
import {
  cores,
  campo,
  iconeCampo,
  comIcone,

  Rotulo,
} from './estilos';

const formInicial = { nome: '', email: '', senha: '', confirmar: '' };


function avaliarSenha(senha) {
  const criterios = [
    { id: 'tamanho', rotulo: '8+ caracteres', ok: senha.length >= 8 },
    { id: 'maiuscula', rotulo: 'Maiúscula', ok: /[A-Z]/.test(senha) },
    { id: 'numero', rotulo: 'Número', ok: /[0-9]/.test(senha) },
    { id: 'simbolo', rotulo: 'Símbolo', ok: /[^A-Za-z0-9]/.test(senha) },
  ];
  const pontos = criterios.filter((c) => c.ok).length;
  const niveis = {
    1: { texto: 'Fraca', textoCor: 'text-red-600', barra: 'bg-red-500' },
    2: { texto: 'Razoável', textoCor: 'text-amber-600', barra: 'bg-amber-500' },
    3: { texto: 'Boa', textoCor: 'text-emerald-600', barra: 'bg-emerald-500' },
    4: { texto: 'Forte', textoCor: 'text-[#1B4332]', barra: 'bg-[#1B4332]' },
  };
  if (!senha)
    return {
      criterios,
      ativos: 0,
      texto: 'Aguardando senha',
      textoCor: 'text-[#6B7280]',
      barra: '',
    };
  const ativos = Math.max(1, pontos);
  return { criterios, ativos, ...niveis[ativos] };
}

export default function CadastroLeitor({ onIrParaLogin, onCadastrado }) {
  const API_URL = import.meta.env.VITE_API_URL;
  const [sucesso, setSucesso] = useState(false);

  useEffect(() => {
    if (!sucesso) return;
    const timer = setTimeout(() => setSucesso(false), 4000);
    return () => clearTimeout(timer);
  }, [sucesso]);
  const [form, setForm] = useState(formInicial);
  const [ver, setVer] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  const alterar = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (erro) setErro('');
  };

  const enviar = async (e) => {
    e.preventDefault();
    if (form.nome.trim().length < 3)
      return setErro('Digite seu nome completo.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      return setErro('Informe um e-mail válido.');
    if (form.senha.length < 8)
      return setErro('A senha deve ter pelo menos 8 caracteres.');
    if (form.senha !== form.confirmar)
      return setErro('As senhas não coincidem.');

    setCarregando(true);
    try {
      if (!API_URL) {
        throw new Error('A URL da API não está configurada.');
      }

      const resposta = await fetch(`${API_URL}/usuario`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: form.nome,
          email: form.email,
          senha: form.senha,
          cargo: 'PUBLICO',
        }),
      });

      const dados = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        throw new Error(
          dados.message || 'Não foi possível concluir o cadastro.',
        );
      }

      const { email, nome } = form;
      setSucesso(true);
      setForm(formInicial);
      setVer(false);
      onCadastrado?.(email, nome);
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  };

  const forca = avaliarSenha(form.senha);
  const confirmou = form.confirmar.length > 0;
  const coincide = confirmou && form.senha === form.confirmar;

  return (
    <section className="col-span-3 flex items-center justify-center bg-[#FAF8F5] p-6">
      <div className="w-full max-w-2xl rounded-2xl border border-[#E5E0D8] bg-white p-6 shadow-[0_12px_36px_-8px_rgba(27,67,50,0.08),0_4px_12px_-2px_rgba(31,41,55,0.04)] sm:p-7">
        <div className="mb-5 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#F3EFEA] px-2.5 py-1 text-xs font-semibold text-[#6B7280]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#6B7280]" />
            Novo Leitor
          </span>
          <span className="font-mono text-xs tracking-wider text-[#6B7280]">
            CARTÃO Nº 2026
          </span>
        </div>

        <h2 className="font-['Newsreader',Georgia,serif] text-xl font-semibold text-[#1F2937] sm:text-2xl">
          Emitir Cartão de Leitor
        </h2>
        <p className="mb-6 mt-1 text-xs text-[#6B7280] sm:text-sm">
          Crie sua conta gratuita para reservar livros, criar listas e ler
          offline.
        </p>

        <form onSubmit={enviar} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Rotulo htmlFor="nome">Nome Completo</Rotulo>
              <TextField
                id="nome"
                name="nome"
                autoComplete="name"
                value={form.nome}
                onChange={alterar}
                required
                fullWidth
                placeholder="Clarice Lispector"
                sx={campo}
                slotProps={comIcone(PersonOutlined)}
              />
            </div>

            <div>
              <Rotulo htmlFor="email">E-mail Acadêmico ou Pessoal</Rotulo>
              <TextField
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={alterar}
                required
                fullWidth
                placeholder="clarice@literatura.br"
                sx={campo}
                slotProps={comIcone(MailOutlined)}
              />
            </div>
          </div>

          {/* Senha + Confirmar */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Rotulo htmlFor="senha">Criar Senha</Rotulo>
              <TextField
                id="senha"
                name="senha"
                type={ver ? 'text' : 'password'}
                autoComplete="new-password"
                value={form.senha}
                onChange={alterar}
                required
                fullWidth
                placeholder="Mín. 8 caracteres"
                sx={campo}
                slotProps={comIcone(
                  LockOutlined,
                  <IconButton
                    onClick={() => setVer((v) => !v)}
                    aria-label="Mostrar ou ocultar senha"
                    edge="end"
                    size="small"
                    sx={{
                      color: cores.muted,
                      '&:hover': {
                        color: cores.ink,
                        bgcolor: 'transparent',
                      },
                    }}
                  >
                    {ver ? (
                      <VisibilityOffOutlined sx={iconeCampo} />
                    ) : (
                      <VisibilityOutlined sx={iconeCampo} />
                    )}
                  </IconButton>,
                )}
              />
            </div>

            <div>
              <Rotulo htmlFor="confirmar">Confirmar Senha</Rotulo>
              <TextField
                id="confirmar"
                name="confirmar"
                type="password"
                autoComplete="new-password"
                value={form.confirmar}
                onChange={alterar}
                required
                fullWidth
                placeholder="Repita a senha"
                error={confirmou && !coincide}
                helperText={
                  confirmou && !coincide ? 'As senhas não coincidem.' : ''
                }
                sx={campo}
                slotProps={comIcone(
                  VerifiedUserOutlined,
                  confirmou &&
                    (coincide ? (
                      <Check sx={{ fontSize: 17, color: '#059669' }} />
                    ) : (
                      <ErrorOutlined sx={{ fontSize: 17, color: '#EF4444' }} />
                    )),
                )}
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#E5E0D8]/80 bg-[#FAF8F5] p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-[#6B7280]">
                Força da senha
              </span>
              <span className={`text-xs font-semibold ${forca.texto_cor}`}>
                {forca.texto}
              </span>
            </div>
            <div className="mb-2.5 grid grid-cols-4 gap-1.5" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={`h-1.5 rounded-full transition-colors duration-300 ${
                    i < forca.ativos ? forca.barra : 'bg-[#E5E0D8]'
                  }`}
                />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[11px] sm:grid-cols-4">
              {forca.criterios.map((c) => (
                <span
                  key={c.id}
                  className={`flex items-center gap-1 transition-colors ${
                    c.ok ? 'font-semibold text-[#1B4332]' : 'text-[#6B7280]'
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />{' '}
                  {c.rotulo}
                </span>
              ))}
            </div>
          </div>

          {erro && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">
              <ErrorOutlined
                sx={{ fontSize: 18, color: '#DC2626', mt: '1px' }}
              />
              <span>{erro}</span>
            </div>
          )}
          {sucesso && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
              <Check sx={{ fontSize: 18, color: '#059669', mt: '1px' }} />
              <span>Cartão de Leitor emitido com sucesso!</span>
            </div>
          )}

          <Button
            type="submit"
            disabled={carregando}
            fullWidth
            variant="contained"
            disableElevation
            startIcon={
              carregando ? (
                <CircularProgress size={16} sx={{ color: '#fff' }} />
              ) : (
                <BookmarkBorderOutlined />
              )
            }
            sx={{
              py: '12px',
              borderRadius: '12px',
              bgcolor: cores.bookmark,
              color: '#fff',
              fontFamily: 'inherit',
              fontSize: '0.875rem',
              fontWeight: 600,
              textTransform: 'none',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              transition: 'all .2s',
              '&:hover': {
                bgcolor: cores.bookmarkHover,
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              },
              '&:active': { transform: 'scale(0.99)' },
              '&.Mui-disabled': {
                bgcolor: cores.bookmark,
                color: '#fff',
                opacity: 0.8,
              },
              '& .MuiButton-startIcon svg': { fontSize: 17 },
            }}
          >
            {carregando ? 'Emitindo cartão...' : 'Emitir Cartão de Leitor'}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-[#6B7280]">
          Já tem uma conta?{' '}
          <button
            type="button"
            onClick={onIrParaLogin}
            className="font-semibold text-[#1B4332] hover:underline"
          >
            Fazer login
          </button>
        </p>
      </div>
    </section>
  );
}
