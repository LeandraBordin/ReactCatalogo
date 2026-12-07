import { useEffect, useState } from 'react';
import {
  ArrowBackOutlined,
  EditOutlined,
  SaveOutlined,
} from '@mui/icons-material';

const API_URL = import.meta.env.VITE_API_URL;

function extrairMensagem(texto, alternativa) {
  if (!texto) return alternativa;
  try {
    const dados = JSON.parse(texto);
    return dados.message || dados.mensagem || alternativa;
  } catch {
    return texto;
  }
}

export default function AdministracaoUsuarios({ token, onVoltar }) {
  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [form, setForm] = useState({
    nome: '',
    email: '',
    senha: '',
    cargo: 'PUBLICO',
  });
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    const carregarUsuarios = async () => {
      setCarregando(true);
      setErro('');

      try {
        const resposta = await fetch(`${API_URL}/usuario/listar`, {
          headers: {
            Accept: 'application/json',
            Authorization: token,
          },
          signal: controller.signal,
        });

        if (!resposta.ok) {
          const texto = await resposta.text();
          throw new Error(
            extrairMensagem(
              texto,
              `Não foi possível carregar os usuários (HTTP ${resposta.status}).`,
            ),
          );
        }

        const dados = await resposta.json();
        const lista = Array.isArray(dados)
          ? dados
          : dados && Array.isArray(dados.usuarios)
            ? dados.usuarios
            : null;
        if (!lista) {
          throw new Error('A API de usuários retornou um formato inesperado.');
        }
        setUsuarios(lista);
      } catch (erroCarregamento) {
        if (erroCarregamento.name !== 'AbortError') {
          setErro(
            erroCarregamento instanceof TypeError
              ? 'Não foi possível conectar à API de usuários em localhost:8080.'
              : erroCarregamento.message,
          );
        }
      } finally {
        if (!controller.signal.aborted) setCarregando(false);
      }
    };

    carregarUsuarios();
    return () => controller.abort();
  }, [token]);

  const editar = (usuario) => {
    setUsuarioEditando(usuario);
    setForm({
      nome: usuario.nome || '',
      email: usuario.email || '',
      senha: '',
      cargo: usuario.cargo || 'PUBLICO',
    });
    setErro('');
    setMensagem('');
  };

  const salvar = async (evento) => {
    evento.preventDefault();
    if (usuarioEditando?.id == null) {
      setErro('Não foi possível identificar o usuário selecionado.');
      return;
    }
    if (!form.nome.trim() || !form.email.trim()) {
      setErro('Preencha nome e e-mail para salvar as alterações.');
      return;
    }

    setSalvando(true);
    setErro('');

    try {
      const dadosAtualizacao = {
        id: usuarioEditando.id,
        nome: form.nome.trim(),
        email: form.email.trim(),
        cargo: form.cargo,
        ...(form.senha ? { senha: form.senha } : {}),
      };
      const resposta = await fetch(`${API_URL}/usuario`, {
        method: 'PUT',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: token,
        },
        body: JSON.stringify(dadosAtualizacao),
      });

      if (!resposta.ok) {
        const texto = await resposta.text();
        throw new Error(
          extrairMensagem(
            texto,
            `Não foi possível atualizar o usuário (HTTP ${resposta.status}).`,
          ),
        );
      }

      setUsuarios((atuais) =>
        atuais.map((usuario) =>
          usuario.id === usuarioEditando.id
            ? {
                ...usuario,
                nome: form.nome.trim(),
                cargo: form.cargo,
              }
            : usuario,
        ),
      );
      setUsuarioEditando(null);
      setMensagem(`Cadastro de ${form.nome.trim()} atualizado com sucesso.`);
    } catch (erroAtualizacao) {
      setErro(
        erroAtualizacao instanceof TypeError
          ? 'Não foi possível conectar à API de usuários em localhost:8080.'
          : erroAtualizacao.message,
      );
    } finally {
      setSalvando(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5] px-4 py-8 text-[#1F2937] sm:px-6">
      <div className="mx-auto max-w-5xl">
        <button
          type="button"
          onClick={onVoltar}
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#1B4332] hover:underline"
        >
          <ArrowBackOutlined sx={{ fontSize: 18 }} />
          Voltar ao catálogo
        </button>

        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
            Área administrativa
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold">
            Gerenciar usuários
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Consulte os cadastros e atualize nome, senha ou cargo.
          </p>
        </div>

        {mensagem && (
          <p
            role="status"
            className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900"
          >
            {mensagem}
          </p>
        )}
        {erro && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900"
          >
            {erro}
          </p>
        )}

        <section className="overflow-hidden rounded-xl border border-[#EAE5DE] bg-white">
          {carregando ? (
            <p role="status" className="p-6 text-sm text-[#6B7280]">
              Carregando usuários...
            </p>
          ) : usuarios.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="bg-[#F3EFEA] text-xs uppercase tracking-wide text-[#6B7280]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Nome</th>
                    <th className="px-4 py-3 font-semibold">E-mail</th>
                    <th className="px-4 py-3 font-semibold">Cargo</th>
                    <th className="px-4 py-3 text-right font-semibold">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEE9E2]">
                  {usuarios.map((usuario, indice) => (
                    <tr key={usuario.id ?? usuario.email ?? indice}>
                      <td className="px-4 py-3 font-medium">
                        {usuario.nome || '—'}
                      </td>
                      <td className="px-4 py-3 text-[#6B7280]">
                        {usuario.email || '—'}
                      </td>
                      <td className="px-4 py-3">{usuario.cargo || '—'}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => editar(usuario)}
                          aria-label={`Editar ${usuario.nome || usuario.email}`}
                          className="rounded-lg border border-[#E5E0D8] p-2 text-[#1B4332] hover:bg-[#F3EFEA]"
                        >
                          <EditOutlined sx={{ fontSize: 17 }} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="p-6 text-sm text-[#6B7280]">
              Nenhum usuário foi encontrado.
            </p>
          )}
        </section>
      </div>

      {usuarioEditando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={salvar}
            className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div>
              <h2 className="font-serif text-xl font-semibold">
                Editar cadastro
              </h2>
              <p className="mt-1 text-xs text-[#6B7280]">
                Deixe a senha em branco para mantê-la. O e-mail é mantido como
                identificador do usuário.
              </p>
            </div>

            <label className="block text-xs font-semibold text-[#4B5563]">
              Nome
              <input
                value={form.nome}
                onChange={(evento) =>
                  setForm((atual) => ({ ...atual, nome: evento.target.value }))
                }
                required
                className="mt-1.5 w-full rounded-lg border border-[#E5E0D8] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#1B4332]"
              />
            </label>

            <label className="block text-xs font-semibold text-[#4B5563]">
              E-mail
              <input
                type="email"
                value={form.email}
                readOnly
                className="mt-1.5 w-full rounded-lg border border-[#E5E0D8] bg-[#F3EFEA] px-3 py-2.5 text-sm font-normal text-[#6B7280]"
              />
            </label>

            <label className="block text-xs font-semibold text-[#4B5563]">
              Nova senha (opcional)
              <input
                type="password"
                autoComplete="new-password"
                value={form.senha}
                onChange={(evento) =>
                  setForm((atual) => ({ ...atual, senha: evento.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-[#E5E0D8] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#1B4332]"
              />
            </label>

            <label className="block text-xs font-semibold text-[#4B5563]">
              Cargo
              <select
                value={form.cargo}
                onChange={(evento) =>
                  setForm((atual) => ({ ...atual, cargo: evento.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-[#E5E0D8] bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-[#1B4332]"
              >
                <option value="PUBLICO">PUBLICO</option>
                <option value="BIBLIOTECARIO">BIBLIOTECARIO</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </label>

            {erro && (
              <p role="alert" className="text-sm text-red-700">
                {erro}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setUsuarioEditando(null)}
                className="rounded-lg border border-[#E5E0D8] px-4 py-2 text-sm text-[#4B5563] hover:bg-[#FAF8F5]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={salvando}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1B4332] px-4 py-2 text-sm font-semibold text-white hover:bg-[#163528] disabled:opacity-60"
              >
                <SaveOutlined sx={{ fontSize: 17 }} />
                {salvando ? 'Salvando...' : 'Salvar alterações'}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
