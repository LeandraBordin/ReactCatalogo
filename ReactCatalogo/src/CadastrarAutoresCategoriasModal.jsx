import { useState } from 'react';
import { Close, SaveOutlined } from '@mui/icons-material';

function extrairMensagem(texto, alternativa) {
  if (!texto) return alternativa;
  try {
    const dados = JSON.parse(texto);
    return dados.message || dados.mensagem || alternativa;
  } catch {
    return texto;
  }
}

export default function CadastrarAutoresCategoriasModal({ token, onFechar }) {
  const [nomeAutor, setNomeAutor] = useState('');
  const [nacionalidade, setNacionalidade] = useState('');
  const [nomeCategoria, setNomeCategoria] = useState('');
  const [salvandoAutor, setSalvandoAutor] = useState(false);
  const [salvandoCategoria, setSalvandoCategoria] = useState(false);
  const [erroAutor, setErroAutor] = useState('');
  const [erroCategoria, setErroCategoria] = useState('');
  const [mensagemAutor, setMensagemAutor] = useState('');
  const [mensagemCategoria, setMensagemCategoria] = useState('');

  const salvarAutor = async (evento) => {
    evento.preventDefault();
    if (!nomeAutor.trim()) {
      setErroAutor('Informe o nome do autor.');
      return;
    }
    setSalvandoAutor(true);
    setErroAutor('');
    setMensagemAutor('');

    try {
      const resposta = await fetch('http://localhost:8081/autores', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: token,
        },
        body: JSON.stringify({
          nome: nomeAutor.trim(),
          nacionalidade: nacionalidade.trim(),
        }),
      });

      if (!resposta.ok) {
        const texto = await resposta.text();
        throw new Error(
          extrairMensagem(
            texto,
            `Não foi possível cadastrar o autor (HTTP ${resposta.status}).`,
          ),
        );
      }

      setNomeAutor('');
      setNacionalidade('');
      setMensagemAutor('Autor cadastrado com sucesso.');
    } catch (erroCadastro) {
      setErroAutor(
        erroCadastro instanceof TypeError
          ? 'Não foi possível conectar à API de livros em localhost:8081.'
          : erroCadastro.message,
      );
    } finally {
      setSalvandoAutor(false);
    }
  };

  const salvarCategoria = async (evento) => {
    evento.preventDefault();
    if (!nomeCategoria.trim()) {
      setErroCategoria('Informe o nome da categoria.');
      return;
    }
    setSalvandoCategoria(true);
    setErroCategoria('');
    setMensagemCategoria('');

    try {
      const resposta = await fetch('http://localhost:8081/categorias', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: token,
        },
        body: JSON.stringify({ nome: nomeCategoria.trim() }),
      });

      if (!resposta.ok) {
        const texto = await resposta.text();
        throw new Error(
          extrairMensagem(
            texto,
            `Não foi possível cadastrar a categoria (HTTP ${resposta.status}).`,
          ),
        );
      }

      setNomeCategoria('');
      setMensagemCategoria('Categoria cadastrada com sucesso.');
    } catch (erroCadastro) {
      setErroCategoria(
        erroCadastro instanceof TypeError
          ? 'Não foi possível conectar à API de livros em localhost:8081.'
          : erroCadastro.message,
      );
    } finally {
      setSalvandoCategoria(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="cadastro-auxiliar-titulo"
        className="max-h-[92vh] w-full max-w-3xl space-y-5 overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="cadastro-auxiliar-titulo"
              className="font-serif text-xl font-semibold"
            >
              Cadastrar autores e categorias
            </h2>
            <p className="mt-1 text-xs text-[#6B7280]">
              Cadastros disponíveis para associar a livros do acervo.
            </p>
          </div>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar cadastro de autores e categorias"
            className="rounded-lg p-1.5 text-[#6B7280] hover:bg-[#F3EFEA]"
          >
            <Close sx={{ fontSize: 20 }} />
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <form
            onSubmit={salvarAutor}
            className="space-y-3 rounded-xl border border-[#EAE5DE] p-4"
          >
            <h3 className="font-serif text-base font-semibold">Novo autor</h3>
            <label className="block text-xs font-semibold text-[#4B5563]">
              Nome
              <input
                value={nomeAutor}
                onChange={(evento) => setNomeAutor(evento.target.value)}
                required
                className="mt-1.5 w-full rounded-lg border border-[#E5E0D8] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#1B4332]"
              />
            </label>
            <label className="block text-xs font-semibold text-[#4B5563]">
              Nacionalidade
              <input
                value={nacionalidade}
                onChange={(evento) => setNacionalidade(evento.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#E5E0D8] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#1B4332]"
              />
            </label>
            {erroAutor && (
              <p role="alert" className="text-sm text-red-800">
                {erroAutor}
              </p>
            )}
            {mensagemAutor && (
              <p role="status" className="text-sm text-emerald-800">
                {mensagemAutor}
              </p>
            )}
            <button
              type="submit"
              disabled={salvandoAutor}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1B4332] px-3 py-2 text-xs font-semibold text-white hover:bg-[#163528] disabled:opacity-60"
            >
              <SaveOutlined sx={{ fontSize: 16 }} />
              {salvandoAutor ? 'Salvando...' : 'Cadastrar autor'}
            </button>
          </form>

          <form
            onSubmit={salvarCategoria}
            className="space-y-3 rounded-xl border border-[#EAE5DE] p-4"
          >
            <h3 className="font-serif text-base font-semibold">
              Nova categoria
            </h3>
            <label className="block text-xs font-semibold text-[#4B5563]">
              Nome
              <input
                value={nomeCategoria}
                onChange={(evento) => setNomeCategoria(evento.target.value)}
                required
                className="mt-1.5 w-full rounded-lg border border-[#E5E0D8] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#1B4332]"
              />
            </label>
            {erroCategoria && (
              <p role="alert" className="text-sm text-red-800">
                {erroCategoria}
              </p>
            )}
            {mensagemCategoria && (
              <p role="status" className="text-sm text-emerald-800">
                {mensagemCategoria}
              </p>
            )}
            <button
              type="submit"
              disabled={salvandoCategoria}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1B4332] px-3 py-2 text-xs font-semibold text-white hover:bg-[#163528] disabled:opacity-60"
            >
              <SaveOutlined sx={{ fontSize: 16 }} />
              {salvandoCategoria ? 'Salvando...' : 'Cadastrar categoria'}
            </button>
          </form>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onFechar}
            className="rounded-lg border border-[#E5E0D8] px-4 py-2 text-sm text-[#4B5563] hover:bg-[#FAF8F5]"
          >
            Fechar
          </button>
        </div>
      </section>
    </div>
  );
}
