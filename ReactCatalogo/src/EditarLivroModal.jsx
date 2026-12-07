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

export default function EditarLivroModal({
  obra,
  token,
  onFechar,
  onSalvo,
}) {
  const [form, setForm] = useState({
    titulo: obra.titulo,
    isbn: obra.raw.isbn || '',
    descricao: obra.descricao,
    editora: obra.raw.editora || '',
    anoPublicacao: obra.ano || '',
    categoriasIds: (obra.raw.categorias || []).map((categoria) =>
      String(categoria.id),
    ),
    quantidadeTotal: obra.raw.quantidadeTotal ?? '',
    autoresIds: (obra.raw.autores || []).map((autor) => String(autor.id)),
  });
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const {
    autores,
    categorias,
    carregandoOpcoes,
    erroOpcoes,
    recarregarOpcoes,
  } = useLivroOpcoes(token);
  const opcoesProntas = !carregandoOpcoes && !erroOpcoes;

  const alterar = (campo, valor) =>
    setForm((atual) => ({ ...atual, [campo]: valor }));

  const salvar = async (evento) => {
    evento.preventDefault();
    if (!opcoesProntas) return;
    setSalvando(true);
    setErro('');

    try {
      const resposta = await fetch(
        `http://localhost:8081/livros/${encodeURIComponent(obra.raw.isbn)}`,
        {
          method: 'PUT',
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
            categoriasIds: form.categoriasIds.map(Number),
            quantidadeTotal: Number(form.quantidadeTotal),
            autoresIds: form.autoresIds.map(Number),
          }),
        },
      );

      if (!resposta.ok) {
        const texto = await resposta.text();
        throw new Error(
          extrairMensagem(
            texto,
            `Não foi possível atualizar o livro (HTTP ${resposta.status}).`,
          ),
        );
      }

      onSalvo();
    } catch (erroAtualizacao) {
      setErro(
        erroAtualizacao instanceof TypeError
          ? 'Não foi possível conectar à API de livros em localhost:8081.'
          : erroAtualizacao.message,
      );
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <form
        onSubmit={salvar}
        className="max-h-[92vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl font-semibold">Editar livro</h2>
            <p className="mt-1 text-xs text-[#6B7280]">
              As alterações serão enviadas ao acervo da biblioteca.
            </p>
          </div>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar edição"
            className="rounded-lg p-1.5 text-[#6B7280] hover:bg-[#F3EFEA]"
          >
            <Close sx={{ fontSize: 20 }} />
          </button>
        </div>

        {carregandoOpcoes && (
          <p role="status" className="rounded-lg bg-[#FAF8F5] p-3 text-sm text-[#6B7280]">
            Carregando autores e categorias...
          </p>
        )}
        {erroOpcoes && (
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
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-semibold text-[#4B5563] sm:col-span-2">
            Título
            <input
              value={form.titulo}
              onChange={(evento) => alterar('titulo', evento.target.value)}
              required
              className="mt-1.5 w-full rounded-lg border border-[#E5E0D8] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#1B4332]"
            />
          </label>

          <label className="text-xs font-semibold text-[#4B5563]">
            ISBN
            <input
              value={form.isbn}
              onChange={(evento) => alterar('isbn', evento.target.value)}
              required
              className="mt-1.5 w-full rounded-lg border border-[#E5E0D8] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#1B4332]"
            />
          </label>

          <label className="text-xs font-semibold text-[#4B5563]">
            Editora
            <input
              value={form.editora}
              onChange={(evento) => alterar('editora', evento.target.value)}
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
              disabled={!opcoesProntas}
              onChange={(evento) =>
                alterar(
                  'categoriasIds',
                  Array.from(evento.target.selectedOptions, (option) => option.value),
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
              disabled={!opcoesProntas}
              onChange={(evento) =>
                alterar(
                  'autoresIds',
                  Array.from(evento.target.selectedOptions, (option) => option.value),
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
            {salvando ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </div>
      </form>
    </div>
  );
}
