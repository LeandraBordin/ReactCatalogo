import { Close, MenuBookOutlined } from '@mui/icons-material';

export default function DetalhesLivroModal({ obra, onFechar }) {
  const dados = obra.raw;
  const autores = Array.isArray(dados.autores)
    ? dados.autores.map((autor) => autor.nome).filter(Boolean)
    : [];
  const categorias = Array.isArray(dados.categorias)
    ? dados.categorias.map((categoria) => categoria.nome).filter(Boolean)
    : [];
  const informacoes = [
    ['ISBN', dados.isbn],
    ['Editora', dados.editora],
    ['Ano de publicação', dados.anoPublicacao],
    ['Exemplares no acervo', dados.quantidadeTotal],
    ['Disponíveis', dados.quantidadeDisponivel],
  ].filter(([, valor]) => valor !== null && valor !== undefined && valor !== '');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="detalhes-livro-titulo"
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
              Detalhes da obra
            </p>
            <h2
              id="detalhes-livro-titulo"
              className="mt-1 font-serif text-xl font-semibold"
            >
              {obra.titulo}
            </h2>
          </div>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar detalhes"
            className="rounded-lg p-1.5 text-[#6B7280] hover:bg-[#F3EFEA]"
          >
            <Close sx={{ fontSize: 20 }} />
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-[150px_minmax(0,1fr)]">
          <div className="relative flex min-h-48 items-center justify-center overflow-hidden rounded-xl bg-[#17392d]">
            {obra.capaUrl ? (
              <img
                src={obra.capaUrl}
                alt={`Capa de ${obra.titulo}`}
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <MenuBookOutlined sx={{ color: '#FCD34D', fontSize: 52 }} />
            )}
          </div>

          <div className="space-y-4">
            <span className="inline-flex rounded-md bg-[#E8F0EC] px-2.5 py-1 text-xs font-semibold text-[#1B4332]">
              {obra.status}
            </span>

            <div className="grid grid-cols-2 gap-3">
              {informacoes.map(([rotulo, valor]) => (
                <div
                  key={rotulo}
                  className="rounded-lg border border-[#EEE9E2] p-3"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-[#6B7280]">
                    {rotulo}
                  </p>
                  <p className="mt-1 break-words text-sm text-[#1F2937]">
                    {valor}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
              Autor(es)
            </h3>
            <p className="mt-1 text-sm text-[#1F2937]">
              {autores.length ? autores.join(', ') : 'Não informado'}
            </p>
          </section>
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
              Categoria(s)
            </h3>
            <p className="mt-1 text-sm text-[#1F2937]">
              {categorias.length ? categorias.join(', ') : 'Não informada'}
            </p>
          </section>
        </div>

        <section className="mt-5 border-t border-[#EEE9E2] pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
            Descrição
          </h3>
          <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[#4B5563]">
            {obra.descricao || 'Nenhuma descrição informada.'}
          </p>
        </section>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onFechar}
            className="rounded-lg bg-[#1B4332] px-4 py-2 text-sm font-semibold text-white hover:bg-[#163528]"
          >
            Fechar
          </button>
        </div>
      </section>
    </div>
  );
}
