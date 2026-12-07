import { useEffect, useMemo, useState } from 'react';
import {
  AddOutlined,
  BookmarkBorderOutlined,
  BookmarkOutlined,
  Close,
  DeleteOutlineOutlined,
  EditOutlined,
  LogoutOutlined,
  MenuBookOutlined,
  SearchOutlined,
  TuneOutlined,
  ViewListOutlined,
  ViewModuleOutlined,
} from '@mui/icons-material';
import AdministracaoUsuarios from './AdministracaoUsuarios';
import CadastrarAutoresCategoriasModal from './CadastrarAutoresCategoriasModal';
import CadastrarLivroModal from './CadastrarLivroModal';
import DetalhesLivroModal from './DetalhesLivroModal';
import EditarLivroModal from './EditarLivroModal';

const coresCapas = [
  'bg-[#17392d]',
  'bg-[#203c60]',
  'bg-[#7d2b11]',
  'bg-[#4b3426]',
  'bg-[#244b3a]',
  'bg-[#35445a]',
];
const tipos = ['Todo o Acervo'];

function normalizarObra(obra, indice) {
  const categorias = Array.isArray(obra.categorias)
    ? obra.categorias.map((categoria) => categoria.nome).filter(Boolean)
    : [];
  const autores = Array.isArray(obra.autores)
    ? obra.autores.map((autor) => autor.nome).filter(Boolean)
    : [];
  const statusOriginal = String(obra.status || '').toUpperCase();
  const status =
    statusOriginal === 'DISPONIVEL' || Number(obra.quantidadeDisponivel) > 0
      ? 'Disponível'
      : statusOriginal === 'EMPRESTADO_A_VOCE'
        ? 'Emprestado a você'
        : 'Indisponível';

  return {
    id: obra.id ?? obra.isbn ?? indice,
    titulo: obra.titulo || 'Título não informado',
    autor: autores.join(', ') || 'Autor não informado',
    categorias,
    area: categorias[categorias.length - 1] || 'Sem categoria',
    ano: Number(obra.anoPublicacao) || 0,
    tipo: 'Livro digital',
    codigo: obra.isbn ? `ISBN ${obra.isbn}` : '',
    status,
    capa: coresCapas[indice % coresCapas.length],
    capaUrl: obra.capaUrl || '',
    descricao: obra.descricao || '',
    raw: obra,
  };
}

function extrairCargo(token) {
  try {
    const jwt = token.replace(/^Bearer\s+/i, '').trim();
    const partePayload = jwt.split('.')[1];
    if (!partePayload) return '';

    const base64 = partePayload.replace(/-/g, '+').replace(/_/g, '/');
    const preenchido = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const bytes = Uint8Array.from(atob(preenchido), (caractere) =>
      caractere.charCodeAt(0),
    );
    const payload = JSON.parse(new TextDecoder().decode(bytes));
    return String(payload.cargo || '')
      .trim()
      .toUpperCase();
  } catch {
    return '';
  }
}

function extrairIdentificadorUsuario(token) {
  try {
    const jwt = token.replace(/^Bearer\s+/i, '').trim();
    const partePayload = jwt.split('.')[1];
    if (!partePayload) return 'usuario';

    const base64 = partePayload.replace(/-/g, '+').replace(/_/g, '/');
    const preenchido = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const bytes = Uint8Array.from(atob(preenchido), (caractere) =>
      caractere.charCodeAt(0),
    );
    const payload = JSON.parse(new TextDecoder().decode(bytes));
    return String(payload.sub || payload.email || 'usuario')
      .trim()
      .toLocaleLowerCase('pt-BR');
  } catch {
    return 'usuario';
  }
}

function FiltroGrupo({ titulo, opcoes, selecionados, aoAlterar, contagens }) {
  return (
    <fieldset className="border-t border-[#E5E0D8] py-4">
      <legend className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
        {titulo}
      </legend>
      <div className="space-y-2">
        {opcoes.map((opcao) => (
          <label
            key={opcao}
            className="flex cursor-pointer items-center gap-2 text-xs text-[#4B5563]"
          >
            <input
              type="checkbox"
              checked={selecionados.includes(opcao)}
              onChange={() => aoAlterar(opcao)}
              className="h-3.5 w-3.5 accent-[#1B4332]"
            />
            <span className="flex-1">{opcao}</span>
            {contagens && (
              <span className="text-[11px] text-[#9CA3AF]">
                {contagens[opcao] ?? 0}
              </span>
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function CartaoObra({
  obra,
  salva,
  aoAlternarSalvo,
  visualLista,
  podeGerenciar,
  podeExcluir,
  excluindo,
  onEditar,
  onExcluir,
  onDetalhes,
}) {
  const disponivel = obra.status === 'Disponível';

  return (
    <article
      className={`rounded-xl border border-[#EAE5DE] bg-white p-3.5 shadow-[0_2px_8px_rgba(31,41,55,0.03)] ${
        visualLista ? 'flex gap-4' : ''
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <span
          className={`rounded-md px-2 py-1 text-[10px] font-medium ${
            disponivel
              ? 'bg-[#E8F0EC] text-[#1B4332]'
              : obra.status === 'Indisponível'
                ? 'bg-[#F3EFEA] text-[#6B7280]'
                : 'bg-amber-100 text-amber-800'
          }`}
        >
          <span className="mr-1">●</span>
          {obra.status}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => aoAlternarSalvo(obra.id)}
            aria-label={
              salva ? 'Remover dos favoritos' : 'Salvar nos favoritos'
            }
            aria-pressed={salva}
            className="rounded-md border border-[#EAE5DE] p-1.5 text-[#6B7280] transition hover:bg-[#FAF8F5] hover:text-[#1B4332]"
          >
            {salva ? (
              <BookmarkOutlined sx={{ fontSize: 16, color: '#1B4332' }} />
            ) : (
              <BookmarkBorderOutlined sx={{ fontSize: 16 }} />
            )}
          </button>
          {podeGerenciar && (
            <>
              <button
                type="button"
                onClick={() => onEditar(obra)}
                aria-label={`Editar ${obra.titulo}`}
                title="Editar livro"
                className="rounded-md border border-[#EAE5DE] p-1.5 text-[#1B4332] transition hover:bg-[#E8F0EC]"
              >
                <EditOutlined sx={{ fontSize: 16 }} />
              </button>
              {podeExcluir && (
                <button
                  type="button"
                  onClick={() => onExcluir(obra)}
                  disabled={excluindo}
                  aria-label={`Excluir ${obra.titulo}`}
                  title="Excluir livro"
                  className="rounded-md border border-[#EAE5DE] p-1.5 text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                >
                  <DeleteOutlineOutlined sx={{ fontSize: 16 }} />
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <div
        className={`relative mb-3 flex h-48 flex-col justify-between overflow-hidden rounded-lg p-4 text-white ${
          obra.capa
        } ${visualLista ? 'w-48 shrink-0' : ''}`}
      >
        {obra.capaUrl && (
          <>
            <img
              src={obra.capaUrl}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/20" />
          </>
        )}
        <div className="relative z-10 flex items-center justify-between text-[8px] font-semibold uppercase tracking-[0.12em] text-amber-100/90">
          <span>{obra.codigo}</span>
        </div>
        <div className="relative z-10">
          <p className="line-clamp-2 font-serif text-sm font-semibold leading-tight">
            {obra.titulo}
          </p>
          <p className="mt-1 truncate text-[9px] text-white/70">{obra.autor}</p>
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[9px] font-semibold uppercase tracking-wide text-[#B45309]">
          {obra.area}
        </p>
        <h3 className="mt-1 line-clamp-2 font-serif text-sm font-semibold leading-snug text-[#1F2937]">
          {obra.titulo}
        </h3>
        <p className="mt-1 text-[10px] text-[#6B7280]">
          {obra.autor} <span aria-hidden="true">•</span> {obra.ano}
        </p>
        <div className="mt-3 flex items-center gap-2 border-t border-[#EEE9E2] pt-3">
          {disponivel ? (
            <button
              type="button"
              className="flex-1 rounded-lg bg-[#1B4332] px-2 py-2 text-[10px] font-semibold text-white transition hover:bg-[#163528]"
            >
              Emprestar Obra
            </button>
          ) : (
            <button
              type="button"
              disabled
              className="flex-1 cursor-not-allowed rounded-lg bg-[#E8F0EC] px-2 py-2 text-[10px] font-semibold text-[#1B4332]"
            >
              {obra.status === 'Indisponível'
                ? 'Indisponível'
                : 'Abrir Leitor Digital'}
            </button>
          )}
          <button
            type="button"
            className="rounded-lg border border-[#E5E0D8] px-2.5 py-2 text-[10px] font-medium text-[#374151] transition hover:bg-[#FAF8F5]"
            onClick={() => onDetalhes(obra)}
          >
            Detalhes
          </button>
        </div>
      </div>
    </article>
  );
}

export default function Catalogo({ token, onSair, avisoSessao = '' }) {
  const cargo = extrairCargo(token);
  const identificadorUsuario = extrairIdentificadorUsuario(token);
  const chaveEstante = `acervo:minha-estante:${identificadorUsuario}`;
  const isAdmin = cargo === 'ADMIN';
  const podeGerenciarLivros = isAdmin || cargo === 'BIBLIOTECARIO';
  const [obras, setObras] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erroApi, setErroApi] = useState('');
  const [tentativa, setTentativa] = useState(0);
  const [termo, setTermo] = useState('');
  const [busca, setBusca] = useState('');
  const [campoBusca, setCampoBusca] = useState('Todos os campos');
  const [tipoAtivo, setTipoAtivo] = useState(tipos[0]);
  const [soDisponiveis, setSoDisponiveis] = useState(false);
  const [areasAtivas, setAreasAtivas] = useState([]);
  const [epoca, setEpoca] = useState('Qualquer época');
  const [ordem, setOrdem] = useState('Relevância');
  const [visualLista, setVisualLista] = useState(false);
  const [estadoInicialEstante] = useState(() => {
    try {
      const conteudo = window.localStorage.getItem(chaveEstante);
      if (!conteudo) return { salvos: [], erro: '' };

      const dados = JSON.parse(conteudo);
      if (!Array.isArray(dados)) {
        throw new Error('Os dados salvos da estante não são uma lista.');
      }

      return {
        salvos: dados.filter(
          (id) => typeof id === 'number' || typeof id === 'string',
        ),
        erro: '',
      };
    } catch {
      return {
        salvos: [],
        erro: 'Não foi possível carregar a estante salva neste dispositivo.',
      };
    }
  });
  const [salvos, setSalvos] = useState(estadoInicialEstante.salvos);
  const [erroEstante, setErroEstante] = useState(estadoInicialEstante.erro);
  const [abaAtiva, setAbaAtiva] = useState('catalogo');
  const [mostrarAdministracao, setMostrarAdministracao] = useState(false);
  const [cadastroLivroAberto, setCadastroLivroAberto] = useState(false);
  const [cadastrosAuxiliaresAbertos, setCadastrosAuxiliaresAbertos] =
    useState(false);
  const [obraEditando, setObraEditando] = useState(null);
  const [obraDetalhes, setObraDetalhes] = useState(null);
  const [excluindoId, setExcluindoId] = useState(null);
  const [mensagemAcao, setMensagemAcao] = useState('');

  const salvarEstante = (novosSalvos) => {
    setSalvos(novosSalvos);
    try {
      window.localStorage.setItem(chaveEstante, JSON.stringify(novosSalvos));
      setErroEstante('');
    } catch {
      setErroEstante('Não foi possível salvar sua estante neste dispositivo.');
    }
  };

  useEffect(() => {
    const controller = new AbortController();

    const carregarObras = async () => {
      setCarregando(true);
      setErroApi('');

      try {
        const resposta = await fetch('http://localhost:8081/livros', {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: token,
          },
          signal: controller.signal,
        });

        if (!resposta.ok) {
          throw new Error(
            `Não foi possível carregar o acervo (HTTP ${resposta.status}).`,
          );
        }

        const dados = await resposta.json();
        if (!Array.isArray(dados)) {
          throw new Error('A API de livros retornou um formato inesperado.');
        }

        setObras(dados.map(normalizarObra));
      } catch (erro) {
        if (erro.name !== 'AbortError') {
          setErroApi(
            erro instanceof TypeError
              ? 'Não foi possível conectar à API de livros em localhost:8081.'
              : erro.message,
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setCarregando(false);
        }
      }
    };

    carregarObras();
    return () => controller.abort();
  }, [tentativa, token]);

  const areas = useMemo(
    () => [...new Set(obras.flatMap((obra) => obra.categorias))].sort(),
    [obras],
  );
  const contagensAreas = useMemo(
    () =>
      obras.reduce((contagens, obra) => {
        obra.categorias.forEach((categoria) => {
          contagens[categoria] = (contagens[categoria] || 0) + 1;
        });
        return contagens;
      }, {}),
    [obras],
  );
  const resultados = useMemo(() => {
    const consulta = busca.toLocaleLowerCase('pt-BR');
    const filtradas = obras.filter((obra) => {
      const campo =
        campoBusca === 'Título'
          ? obra.titulo
          : campoBusca === 'Autor'
            ? obra.autor
            : `${obra.titulo} ${obra.autor} ${obra.categorias.join(' ')} ${obra.codigo} ${obra.descricao}`;
      const combinaBusca = campo.toLocaleLowerCase('pt-BR').includes(consulta);
      const combinaTipo =
        tipoAtivo === 'Todo o Acervo' ||
        (tipoAtivo === 'Livros Digitais' && obra.tipo === 'Livro digital') ||
        (tipoAtivo === 'Periódicos' && obra.tipo === 'Periódico') ||
        (tipoAtivo === 'Audiolivros' && obra.tipo === 'Audiolivro');
      const combinaEpoca =
        epoca === 'Qualquer época' ||
        (epoca === 'Até 1900' && obra.ano <= 1900) ||
        (epoca === '1901–2000' && obra.ano > 1900 && obra.ano <= 2000) ||
        (epoca === 'Após 2000' && obra.ano > 2000);

      return (
        combinaBusca &&
        combinaTipo &&
        combinaEpoca &&
        (abaAtiva !== 'estante' || salvos.includes(obra.id)) &&
        (!soDisponiveis || obra.status === 'Disponível') &&
        (!areasAtivas.length ||
          areasAtivas.some((area) => obra.categorias.includes(area)))
      );
    });

    if (ordem === 'Título') {
      filtradas.sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'));
    } else if (ordem === 'Mais recentes') {
      filtradas.sort((a, b) => b.ano - a.ano);
    }

    return filtradas;
  }, [
    areasAtivas,
    abaAtiva,
    busca,
    campoBusca,
    epoca,
    obras,
    ordem,
    salvos,
    soDisponiveis,
    tipoAtivo,
  ]);

  const alternar = (valor, atual, atualizar) => {
    atualizar(
      atual.includes(valor)
        ? atual.filter((item) => item !== valor)
        : [...atual, valor],
    );
  };

  const limparFiltros = () => {
    setSoDisponiveis(false);
    setAreasAtivas([]);
    setEpoca('Qualquer época');
  };

  const abrirEstante = () => {
    setAbaAtiva('estante');
    setBusca('');
    setTermo('');
    setCampoBusca('Todos os campos');
    setTipoAtivo(tipos[0]);
    setOrdem('Relevância');
    limparFiltros();
  };

  const alternarSalvo = (id) => {
    salvarEstante(
      salvos.includes(id)
        ? salvos.filter((item) => item !== id)
        : [...salvos, id],
    );
  };

  const excluirObra = async (obra) => {
    if (!window.confirm(`Deseja excluir "${obra.titulo}" do acervo?`)) return;

    setExcluindoId(obra.id);
    setMensagemAcao('');
    try {
      const resposta = await fetch(
        `http://localhost:8081/livros/id/${encodeURIComponent(obra.id)}`,
        {
          method: 'DELETE',
          headers: { Authorization: token },
        },
      );

      if (!resposta.ok) {
        const texto = await resposta.text();
        let mensagem = texto;
        try {
          const dados = JSON.parse(texto);
          mensagem = dados.message || dados.mensagem || texto;
        } catch {
          mensagem = texto;
        }
        throw new Error(
          mensagem ||
            `Não foi possível excluir o livro (HTTP ${resposta.status}).`,
        );
      }

      setObras((atuais) => atuais.filter((item) => item.id !== obra.id));
      setMensagemAcao('Livro excluído do acervo.');
    } catch (erroExclusao) {
      setMensagemAcao(
        erroExclusao instanceof TypeError
          ? 'Não foi possível conectar à API de livros em localhost:8081.'
          : erroExclusao.message,
      );
    } finally {
      setExcluindoId(null);
    }
  };

  if (mostrarAdministracao && isAdmin) {
    return (
      <AdministracaoUsuarios
        token={token}
        onVoltar={() => setMostrarAdministracao(false)}
      />
    );
  }

  const estanteVazia =
    abaAtiva === 'estante' && !obras.some((obra) => salvos.includes(obra.id));
  const quantidadeSalvos = obras.filter((obra) =>
    salvos.includes(obra.id),
  ).length;

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1F2937]">
      <header className="border-b border-[#E5E0D8] bg-[#FAF8F5]">
        <div className="mx-auto flex min-h-16 max-w-[1180px] items-center justify-between gap-4 px-4 sm:px-6">
          <a href="#" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B4332] text-amber-300">
              <MenuBookOutlined sx={{ fontSize: 18 }} />
            </span>
            <span>
              <strong className="block font-serif text-base leading-tight">
                Acervo Digital
              </strong>
              <span className="text-[8px] font-semibold uppercase tracking-[0.18em] text-[#6B7280]">
                Acervo &amp; Pesquisa
              </span>
            </span>
          </a>

          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-1 rounded-xl border border-[#E5E0D8] bg-[#F3EFEA] p-1 sm:flex"
          >
            <button
              type="button"
              onClick={() => setAbaAtiva('catalogo')}
              aria-current={abaAtiva === 'catalogo' ? 'page' : undefined}
              className={`rounded-lg px-3 py-1.5 text-[11px] ${
                abaAtiva === 'catalogo'
                  ? 'bg-white font-semibold text-[#1B4332] shadow-sm'
                  : 'text-[#6B7280] hover:text-[#1B4332]'
              }`}
            >
              Catálogo Geral
            </button>
            <button
              type="button"
              onClick={abrirEstante}
              aria-current={abaAtiva === 'estante' ? 'page' : undefined}
              className={`rounded-lg px-3 py-1.5 text-[11px] ${
                abaAtiva === 'estante'
                  ? 'bg-white font-semibold text-[#1B4332] shadow-sm'
                  : 'text-[#6B7280] hover:text-[#1B4332]'
              }`}
            >
              Minha Estante{' '}
              <span className="ml-1 text-[#1B4332]">{quantidadeSalvos}</span>
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setMostrarAdministracao(true)}
                className="rounded-lg px-3 py-1.5 text-[11px] font-semibold text-[#6B7280] hover:text-[#1B4332]"
              >
                Administração
              </button>
            )}
          </nav>

          <div className="flex items-center gap-2 rounded-lg border border-[#E5E0D8] bg-white px-2.5 py-1.5">
            <span className="text-right">
              <span className="block text-[9px] font-semibold">
                Cartão #2026-ATN
              </span>
              <span className="block text-[8px] text-[#1B4332]">
                {token ? 'Leitor Ativo' : 'Acesso de demonstração'}
              </span>
            </span>
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#E8F0EC] text-[10px] font-bold text-[#1B4332]">
              AL
            </span>
            {onSair && (
              <button
                type="button"
                onClick={onSair}
                aria-label="Sair"
                title="Sair"
                className="ml-1 rounded p-1 text-[#6B7280] hover:bg-[#F3EFEA] hover:text-[#1B4332]"
              >
                <LogoutOutlined sx={{ fontSize: 16 }} />
              </button>
            )}
          </div>
        </div>
      </header>

      <nav
        aria-label="Navegação do catálogo"
        className="flex items-center gap-2 border-b border-[#E5E0D8] bg-[#FAF8F5] px-4 py-2 sm:hidden"
      >
        <button
          type="button"
          onClick={() => setAbaAtiva('catalogo')}
          className={`rounded-lg px-3 py-1.5 text-xs ${
            abaAtiva === 'catalogo'
              ? 'bg-white font-semibold text-[#1B4332] shadow-sm'
              : 'text-[#6B7280]'
          }`}
        >
          Catálogo Geral
        </button>
        <button
          type="button"
          onClick={abrirEstante}
          className={`rounded-lg px-3 py-1.5 text-xs ${
            abaAtiva === 'estante'
              ? 'bg-white font-semibold text-[#1B4332] shadow-sm'
              : 'text-[#6B7280]'
          }`}
        >
          Minha Estante ({quantidadeSalvos})
        </button>
      </nav>

      <section className="bg-[#17392d] bg-textura text-white">
        <div className="mx-auto max-w-[1180px] px-4 py-5 sm:px-6 sm:py-7">
          <p className="mb-4 max-w-2xl text-xs leading-relaxed text-white/80 sm:text-sm">
            Pesquise por título, autor, assunto, código CDD ou ISBN em livros
            digitais, artigos acadêmicos e audiolivros disponíveis para
            empréstimo imediato.
          </p>

          <form
            onSubmit={(evento) => {
              evento.preventDefault();
              setBusca(termo.trim());
            }}
            className="flex max-w-[695px] flex-col gap-2 rounded-xl bg-white p-1.5 sm:flex-row sm:items-center"
          >
            <select
              aria-label="Campo de busca"
              value={campoBusca}
              onChange={(evento) => setCampoBusca(evento.target.value)}
              className="rounded-lg bg-[#F3EFEA] px-3 py-2.5 text-xs text-[#1F2937] outline-none"
            >
              <option>Todos os campos</option>
              <option>Título</option>
              <option>Autor</option>
            </select>
            <div className="flex min-w-0 flex-1 items-center gap-2 px-2">
              <SearchOutlined sx={{ color: '#6B7280', fontSize: 18 }} />
              <input
                value={termo}
                onChange={(evento) => setTermo(evento.target.value)}
                placeholder="Ex.: Machado de Assis, Engenharia de Software, Cálculo, 978"
                className="min-w-0 flex-1 py-2 text-xs text-[#1F2937] outline-none placeholder:text-[#9CA3AF]"
              />
              {termo && (
                <button
                  type="button"
                  onClick={() => {
                    setTermo('');
                    setBusca('');
                  }}
                  aria-label="Limpar busca"
                  className="text-[#6B7280]"
                >
                  <Close sx={{ fontSize: 16 }} />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="rounded-lg bg-[#1B4332] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#163528]"
            >
              Buscar no Acervo
            </button>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[10px] text-white/70">
            <span className="mr-1">Buscas frequentes:</span>
            {[
              'Literatura Brasileira',
              'Machado de Assis',
              'Romance',
              'Fantasia',
            ].map((assunto) => (
              <button
                key={assunto}
                type="button"
                onClick={() => {
                  setTermo(assunto);
                  setBusca(assunto);
                }}
                className="rounded-md border border-white/10 bg-white/10 px-2 py-1 text-[9px] text-white/90 hover:bg-white/20"
              >
                {assunto}
              </button>
            ))}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-[1180px] px-4 pb-12 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] py-4">
          <div className="flex flex-wrap gap-1 rounded-lg border border-[#E5E0D8] bg-[#F3EFEA] p-1">
            {tipos.map((tipo) => (
              <button
                key={tipo}
                type="button"
                onClick={() => setTipoAtivo(tipo)}
                className={`rounded-md px-2.5 py-1.5 text-[10px] transition ${
                  tipoAtivo === tipo
                    ? 'bg-white font-semibold text-[#1B4332] shadow-sm'
                    : 'text-[#6B7280] hover:text-[#1B4332]'
                }`}
              >
                {tipo}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {podeGerenciarLivros && (
              <>
                <button
                  type="button"
                  onClick={() => setCadastroLivroAberto(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-3 py-2 text-[10px] font-semibold text-white transition hover:bg-[#163528]"
                >
                  <AddOutlined sx={{ fontSize: 15 }} />
                  Cadastrar livro
                </button>
                <button
                  type="button"
                  onClick={() => setCadastrosAuxiliaresAbertos(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#1B4332] px-3 py-2 text-[10px] font-semibold text-[#1B4332] transition hover:bg-[#E8F0EC]"
                >
                  <AddOutlined sx={{ fontSize: 15 }} />
                  Cadastrar autor/categoria
                </button>
              </>
            )}
            <div className="flex items-center gap-2 text-[10px] text-[#6B7280]">
              <label htmlFor="ordem">Ordenar por:</label>
              <select
                id="ordem"
                value={ordem}
                onChange={(evento) => setOrdem(evento.target.value)}
                className="rounded-lg border border-[#E5E0D8] bg-white px-2.5 py-2 text-[10px] text-[#1F2937] outline-none"
              >
                <option>Relevância</option>
                <option>Título</option>
                <option>Mais recentes</option>
              </select>
              <div className="flex rounded-lg border border-[#E5E0D8] bg-[#F3EFEA] p-1">
                <button
                  type="button"
                  onClick={() => setVisualLista(false)}
                  aria-label="Exibir em grade"
                  aria-pressed={!visualLista}
                  className={`rounded p-1 ${
                    !visualLista ? 'bg-white text-[#1B4332]' : 'text-[#6B7280]'
                  }`}
                >
                  <ViewModuleOutlined sx={{ fontSize: 15 }} />
                </button>
                <button
                  type="button"
                  onClick={() => setVisualLista(true)}
                  aria-label="Exibir em lista"
                  aria-pressed={visualLista}
                  className={`rounded p-1 ${
                    visualLista ? 'bg-white text-[#1B4332]' : 'text-[#6B7280]'
                  }`}
                >
                  <ViewListOutlined sx={{ fontSize: 15 }} />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 pt-4 lg:grid-cols-[213px_minmax(0,1fr)]">
          <aside className="h-fit rounded-xl border border-[#EAE5DE] bg-white p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 font-serif text-sm font-semibold">
                <TuneOutlined sx={{ fontSize: 15, color: '#1B4332' }} />
                Refinar Busca
              </h2>
              <button
                type="button"
                onClick={limparFiltros}
                className="text-[10px] font-medium text-[#B45309] hover:underline"
              >
                Limpar
              </button>
            </div>

            <fieldset className="border-t border-[#E5E0D8] py-4">
              <legend className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
                Disponibilidade
              </legend>
              <label className="flex cursor-pointer items-center gap-2 text-xs text-[#4B5563]">
                <input
                  type="checkbox"
                  checked={soDisponiveis}
                  onChange={(evento) => setSoDisponiveis(evento.target.checked)}
                  className="h-3.5 w-3.5 accent-[#1B4332]"
                />
                <span className="flex-1">Disponível agora</span>
                <span className="text-[11px] text-[#9CA3AF]">
                  {obras.filter((obra) => obra.status === 'Disponível').length}
                </span>
              </label>
            </fieldset>

            <FiltroGrupo
              titulo="Área do conhecimento"
              opcoes={areas}
              selecionados={areasAtivas}
              aoAlterar={(valor) =>
                alternar(valor, areasAtivas, setAreasAtivas)
              }
              contagens={contagensAreas}
            />

            <label className="block border-t border-[#E5E0D8] py-4 text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
              Época de publicação
              <select
                value={epoca}
                onChange={(evento) => setEpoca(evento.target.value)}
                className="mt-2 w-full rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] px-2.5 py-2 text-xs font-normal normal-case tracking-normal text-[#374151] outline-none"
              >
                <option>Qualquer época</option>
                <option>Até 1900</option>
                <option>1901–2000</option>
                <option>Após 2000</option>
              </select>
            </label>
          </aside>

          <section aria-label="Resultados do catálogo">
            {mensagemAcao && (
              <p
                role="status"
                className="mb-3 rounded-lg border border-[#E5E0D8] bg-white p-3 text-xs text-[#4B5563]"
              >
                {mensagemAcao}
              </p>
            )}
            {avisoSessao && (
              <p
                role="alert"
                className="mb-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
              >
                {avisoSessao}
              </p>
            )}
            {erroEstante && (
              <p
                role="alert"
                className="mb-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
              >
                {erroEstante}
              </p>
            )}
            <p className="mb-3 px-0.5 text-[10px] text-[#6B7280]">
              Exibindo{' '}
              <strong className="font-semibold text-[#1F2937]">
                {resultados.length}{' '}
                {abaAtiva === 'estante' ? 'livros salvos' : 'obras'}
              </strong>{' '}
              {abaAtiva === 'estante'
                ? 'na sua estante'
                : 'encontradas no acervo'}
            </p>

            {carregando ? (
              <div
                role="status"
                className="rounded-xl border border-[#EAE5DE] bg-white p-8 text-center text-xs text-[#6B7280]"
              >
                Carregando obras do acervo...
              </div>
            ) : erroApi ? (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-5 text-center text-sm text-red-900"
              >
                <p>{erroApi}</p>
                <button
                  type="button"
                  onClick={() => setTentativa((valor) => valor + 1)}
                  className="mt-3 rounded-lg bg-[#1B4332] px-3 py-2 text-xs font-semibold text-white hover:bg-[#163528]"
                >
                  Tentar novamente
                </button>
              </div>
            ) : resultados.length ? (
              <div
                className={
                  visualLista
                    ? 'space-y-3'
                    : 'grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3'
                }
              >
                {resultados.map((obra) => (
                  <CartaoObra
                    key={obra.id}
                    obra={obra}
                    salva={salvos.includes(obra.id)}
                    aoAlternarSalvo={alternarSalvo}
                    visualLista={visualLista}
                    podeGerenciar={podeGerenciarLivros}
                    podeExcluir={isAdmin}
                    excluindo={excluindoId === obra.id}
                    onEditar={setObraEditando}
                    onExcluir={excluirObra}
                    onDetalhes={setObraDetalhes}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#D6CFC4] bg-white p-8 text-center">
                <SearchOutlined sx={{ color: '#9CA3AF', fontSize: 28 }} />
                <p className="mt-2 font-serif text-sm font-semibold">
                  {estanteVazia
                    ? 'Sua estante está vazia'
                    : 'Nenhuma obra encontrada'}
                </p>
                <p className="mt-1 text-xs text-[#6B7280]">
                  {estanteVazia
                    ? 'Marque o ícone de favorito em um livro para salvá-lo aqui.'
                    : 'Tente ajustar os termos ou limpar os filtros.'}
                </p>
                {abaAtiva === 'estante' && (
                  <button
                    type="button"
                    onClick={() => setAbaAtiva('catalogo')}
                    className="mt-3 rounded-lg bg-[#1B4332] px-3 py-2 text-xs font-semibold text-white hover:bg-[#163528]"
                  >
                    Explorar catálogo
                  </button>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
      {obraEditando && podeGerenciarLivros && (
        <EditarLivroModal
          obra={obraEditando}
          token={token}
          onFechar={() => setObraEditando(null)}
          onSalvo={() => {
            setObraEditando(null);
            setTentativa((valor) => valor + 1);
            setMensagemAcao('Livro atualizado com sucesso.');
          }}
        />
      )}
      {obraDetalhes && (
        <DetalhesLivroModal
          obra={obraDetalhes}
          onFechar={() => setObraDetalhes(null)}
        />
      )}
      {cadastroLivroAberto && podeGerenciarLivros && (
        <CadastrarLivroModal
          token={token}
          onFechar={() => setCadastroLivroAberto(false)}
          onSalvo={() => {
            setCadastroLivroAberto(false);
            setTentativa((valor) => valor + 1);
            setMensagemAcao('Livro cadastrado com sucesso.');
          }}
        />
      )}
      {cadastrosAuxiliaresAbertos && podeGerenciarLivros && (
        <CadastrarAutoresCategoriasModal
          token={token}
          onFechar={() => setCadastrosAuxiliaresAbertos(false)}
        />
      )}
    </div>
  );
}
