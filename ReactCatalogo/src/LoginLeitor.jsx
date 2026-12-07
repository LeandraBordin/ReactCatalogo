import { useState, useEffect } from 'react';
import {
  TextField,
  IconButton,
  Checkbox,
  Button,
  CircularProgress,
} from '@mui/material';
import {
  MailOutlined,
  LockOutlined,
  VisibilityOutlined,
  VisibilityOffOutlined,
  ArrowForward,
  Check,
  ErrorOutlined,
} from '@mui/icons-material';
import {
  cores,
  campo,
  iconeCampo,
  comIcone,
  botaoPrincipal,
  classeCartao,
  Rotulo,
} from './estilos';

const API_URL = import.meta.env.VITE_API_URL;

export default function LoginLeitor({
  onIrParaCadastro,
  onLoginSuccess,
  emailInicial = '',
  aviso = '',
  erroSessaoInicial = '',
}) {
  const [form, setForm] = useState({
    identificador: emailInicial,
    senha: '',
    lembrar: false,
  });
  const [ver, setVer] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(erroSessaoInicial);
  const [mensagem, setMensagem] = useState(aviso);

  useEffect(() => {
    if (!mensagem) return;
    const timer = setTimeout(() => setMensagem(''), 5000);
    return () => clearTimeout(timer);
  }, [mensagem]);

  const alterar = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
    if (erro) setErro('');
  };

  const entrar = async (e) => {
    e.preventDefault();
    if (!form.identificador.trim() || !form.senha) {
      setErro('Informe seu e-mail e senha.');
      return;
    }
    setCarregando(true);
    try {
      const resposta = await fetch(`${API_URL}/usuario/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.identificador.trim(),
          senha: form.senha,
        }),
      });

      const token = (await resposta.text()).trim();

      if (!resposta.ok) {
        throw new Error(token || 'E-mail ou senha incorretos.');
      }

      if (!token) {
        throw new Error('A API não retornou o token JWT esperado.');
      }

      if (import.meta.env.DEV) {
        console.log('JWT recebido:', token);
      }

      setErro('');
      setMensagem('Login realizado com sucesso.');
      onLoginSuccess?.(token, form.lembrar);
    } catch (err) {
      setErro(
        err instanceof TypeError
          ? 'Não foi possível conectar à API em localhost:8080.'
          : err.message,
      );
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div
      className={`${classeCartao} mx-auto max-w-md border-2 border-[#1B4332]`}
    >
      <div className="mb-5 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-[#E8F0EC] px-2.5 py-1 text-xs font-semibold text-[#1B4332]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#1B4332]" />
          Acesso Ativo
        </span>
        <span className="text-xs font-medium text-[#6B7280]">
          Leitor Registrado
        </span>
      </div>

      <h2 className="font-['Newsreader',Georgia,serif] text-xl font-semibold text-[#1F2937] sm:text-2xl">
        Entrar no Acervo
      </h2>
      <p className="mb-6 mt-1 text-xs text-[#6B7280] sm:text-sm">
        Continue sua leitura de onde parou.
      </p>

      <form onSubmit={entrar} noValidate className="space-y-4">
        <div>
          <div className="mb-1.5">
            <Rotulo htmlFor="login-identificador">E-mail</Rotulo>
          </div>
          <TextField
            id="login-identificador"
            name="identificador"
            autoComplete="username"
            value={form.identificador}
            onChange={alterar}
            fullWidth
            placeholder="leitor@exemplo.com"
            sx={campo}
            slotProps={comIcone(MailOutlined)}
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <Rotulo htmlFor="login-senha">Senha</Rotulo>
            <button
              type="button"
              className="text-xs font-semibold text-[#B45309] hover:text-[#D97706] hover:underline"
            >
              Esqueceu a senha?
            </button>
          </div>
          <TextField
            id="login-senha"
            name="senha"
            type={ver ? 'text' : 'password'}
            autoComplete="current-password"
            value={form.senha}
            onChange={alterar}
            fullWidth
            placeholder="••••••••"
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
                  '&:hover': { color: cores.ink, bgcolor: 'transparent' },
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

        <label className="group inline-flex cursor-pointer select-none items-center gap-2.5 pt-0.5">
          <Checkbox
            size="small"
            name="lembrar"
            checked={form.lembrar}
            onChange={alterar}
            disableRipple
            sx={{
              p: 0,
              color: cores.borderWarm,
              '&.Mui-checked': { color: cores.library },
              '& .MuiSvgIcon-root': { fontSize: 18 },
            }}
          />
          <span className="text-xs text-[#1F2937]/80 group-hover:text-[#1F2937] sm:text-sm">
            Lembrar-me neste dispositivo
          </span>
        </label>

        {mensagem && (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
            <Check sx={{ fontSize: 18, color: '#059669', mt: '1px' }} />
            <span>{mensagem}</span>
          </div>
        )}

        {erro && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">
            <ErrorOutlined sx={{ fontSize: 18, color: '#DC2626', mt: '1px' }} />
            <span>{erro}</span>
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
            ) : null
          }
          endIcon={carregando ? null : <ArrowForward />}
          sx={botaoPrincipal(cores.library, cores.libraryHover)}
        >
          {carregando ? 'Verificando credencial...' : 'Entrar na Biblioteca'}
        </Button>
      </form>

      <p className="mt-6 border-t border-[#E5E0D8] pt-4 text-center text-xs text-[#6B7280] sm:text-sm">
        Ainda não tem cartão de leitor?
        <button
          type="button"
          onClick={onIrParaCadastro}
          className="ml-1 cursor-pointer font-semibold text-[#1B4332] hover:underline"
        >
          Cadastre-se gratuitamente
        </button>
      </p>
    </div>
  );
}
