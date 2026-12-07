import { useState } from 'react';
import { Close, SaveOutlined } from '@mui/icons-material';
import useLivroOpcoes from './useLivroOpcoes';

function extrairMensagem(texto, alternativa) {
  if (!texto) return alternativa;
  try {
    const dados = JSON.parse(texto);
    return dados.message || dados.mensagem || alternativa;
  } catch {
    return texto;
  }
}

const camposIniciais = {
  titulo: '',
  isbn: '',
  descricao: '',
  editora: '',
  anoPublicacao: '',
  quantidadeTotal: '',
  categoriasIds: [],
  autoresIds: [],
};

export default function CadastrarLivroModal({ token, onFechar, onSalvo }) {
  const [form, setForm] = useState(camposIniciais);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const {
    autores,
    categorias,
    carregandoOpcoes,
    erroOpcoes,
    recarregarOpcoes,
  } = useLivroOpcoes(token);

  const alterar = (campo, valor) =>
    setForm((atual) => ({ ...atual, [campo]: valor }));

  const salvar = async (evento) => {
    evento.preventDefault();
    setSalvando(true);
    setErro('');

    try {
      const resposta = await fetch('http://localhost:8081/livros', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: token,
        },
        body: JSON.stringify({
          titulo: form.titulo.trim(),
          isbn: form.isbn.trim(),
          descricao: form.descricao.trim(),
          editora: form.editora.trim(),
          anoPublicacao: Number(form.anoPublicacao),
          quantidadeTotal: Number(form.quantidadeTotal),
          categoriasIds: form.categoriasIds.map(Number),
          autoresIds: form.autoresIds.map(Number),
        }),
      });

      if (!resposta.ok) {
        const texto = await resposta.text();
        throw new Error(
          extrairMensagem(
            texto,
            `Não foi possível cadastrar o livro (HTTP ${resposta.status}).`,
          ),
        );
      }

      onSalvo();
    } catch (erroCadastro) {
      setErro(
        erroCadastro instanceof TypeError
          ? 'Não foi possível conectar à API de livros em localhost:8081.'
          : erroCadastro.message,
      );
    } finally {
      setSalvando(false);
    }
  };

  const opcoesProntas = !carregandoOpcoes && !erroOpcoes;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="presentation"
    >
      <form
        onSubmit={salvar}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cadastro-livro-titulo"
        className="max-h-[92vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="cadastro-livro-titulo"
              className="font-serif text-xl font-semibold"
            >
              Cadastrar livro
            </h2>
            <p className="mt-1 text-xs text-[#6B7280]">
              Preencha os dados para adicionar uma obra ao acervo.
            </p>
          </div>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar cadastro"
            className="rounded-lg p-1.5 text-[#6B7280] hover:bg-[#F3EFEA]"
          >
            <Close sx={{ fontSize: 20 }} />
          </button>
        </div>

        {carregandoOpcoes ? (
          <p role="status" className="rounded-lg bg-[#FAF8F5] p-3 text-sm text-[#6B7280]">
            Carregando autores e categorias...
          </p>
        ) : erroOpcoes ? (
          <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            <p>{erroOpcoes}</p>
            <button
              type="button"
              onClick={recarregarOpcoes}
              className="mt-2 font-semibold underline"
            >
              Tentar carregar novamente
            </button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-[#4B5563] sm:col-span-2">
              Título
              <input
                value={form.titulo}
                onChange={(evento) => alterar('titulo', evento.target.value)}
                maxLength={255}
                required
                className="mt-1.5 w-full rounded-lg border border-[#E5E0D8] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#1B4332]"
              />
            </label>

            <label className="text-xs font-semibold text-[#4B5563]">
              ISBN
              <input
                value={form.isbn}
                onChange={(evento) => alterar('isbn', evento.target.value)}
                maxLength={13}
                required
                className="mt-1.5 w-full rounded-lg border border-[#E5E0D8] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#1B4332]"
              />
            </label>

            <label className="text-xs font-semibold text-[#4B5563]">
              Editora
              <input
                value={form.editora}
                onChange={(evento) => alterar('editora', evento.target.value)}
                maxLength={25}
                required
                className="mt-1.5 w-full rounded-lg border border-[#E5E0D8] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#1B4332]"
              />
            </label>

            <label className="text-xs font-semibold text-[#4B5563]">
              Ano de publicação
              <input
                type="number"
                min="0"
                value={form.anoPublicacao}
                onChange={(evento) =>
                  alterar('anoPublicacao', evento.target.value)
                }
                required
                className="mt-1.5 w-full rounded-lg border border-[#E5E0D8] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#1B4332]"
              />
            </label>

            <label className="text-xs font-semibold text-[#4B5563]">
              Quantidade total
              <input
                type="number"
                min="0"
                value={form.quantidadeTotal}
                onChange={(evento) =>
                  alterar('quantidadeTotal', evento.target.value)
                }
                required
                className="mt-1.5 w-full rounded-lg border border-[#E5E0D8] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#1B4332]"
              />
            </label>

            <label className="text-xs font-semibold text-[#4B5563]">
              Categorias
              <select
                multiple
                value={form.categoriasIds}
                onChange={(evento) =>
                  alterar(
                    'categoriasIds',
                    Array.from(
                      evento.target.selectedOptions,
                      (option) => option.value,
                    ),
                  )
                }
                className="mt-1.5 min-h-24 w-full rounded-lg border border-[#E5E0D8] bg-white px-2 py-2 text-sm font-normal outline-none focus:border-[#1B4332]"
              >
                {categorias.map((categoria) => (
                  <option key={categoria.id} value={String(categoria.id)}>
                    {categoria.nome}
                  </option>
                ))}
              </select>
              <span className="mt-1 block font-normal text-[#6B7280]">
                Use Ctrl ou Command para selecionar várias.
              </span>
            </label>

            <label className="text-xs font-semibold text-[#4B5563]">
              Autores
              <select
                multiple
                value={form.autoresIds}
                onChange={(evento) =>
                  alterar(
                    'autoresIds',
                    Array.from(
                      evento.target.selectedOptions,
                      (option) => option.value,
                    ),
                  )
                }
                className="mt-1.5 min-h-24 w-full rounded-lg border border-[#E5E0D8] bg-white px-2 py-2 text-sm font-normal outline-none focus:border-[#1B4332]"
              >
                {autores.map((autor) => (
                  <option key={autor.id} value={String(autor.id)}>
                    {autor.nome}
                  </option>
                ))}
              </select>
              <span className="mt-1 block font-normal text-[#6B7280]">
                Use Ctrl ou Command para selecionar vários.
              </span>
            </label>

            <label className="text-xs font-semibold text-[#4B5563] sm:col-span-2">
              Descrição
              <textarea
                rows="3"
                value={form.descricao}
                onChange={(evento) => alterar('descricao', evento.target.value)}
                className="mt-1.5 w-full resize-y rounded-lg border border-[#E5E0D8] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#1B4332]"
              />
            </label>
          </div>
        )}

        {erro && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            {erro}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onFechar}
            className="rounded-lg border border-[#E5E0D8] px-4 py-2 text-sm text-[#4B5563] hover:bg-[#FAF8F5]"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={salvando || !opcoesProntas}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1B4332] px-4 py-2 text-sm font-semibold text-white hover:bg-[#163528] disabled:opacity-60"
          >
            <SaveOutlined sx={{ fontSize: 17 }} />
            {salvando ? 'Cadastrando...' : 'Cadastrar livro'}
          </button>
        </div>
      </form>
    </div>
  );
}
