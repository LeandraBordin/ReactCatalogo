import { useEffect, useState } from 'react';

function extrairMensagem(texto, alternativa) {
  if (!texto) return alternativa;
  try {
    const dados = JSON.parse(texto);
    return dados.message || dados.mensagem || alternativa;
  } catch {
    return texto;
  }
}

export default function useLivroOpcoes(token) {
  const [categorias, setCategorias] = useState([]);
  const [autores, setAutores] = useState([]);
  const [carregandoOpcoes, setCarregandoOpcoes] = useState(true);
  const [erroOpcoes, setErroOpcoes] = useState('');
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const carregarOpcoes = async () => {
      setCarregandoOpcoes(true);
      setErroOpcoes('');

      try {
        const headers = { Accept: 'application/json', Authorization: token };
        const [respostaCategorias, respostaAutores] = await Promise.all([
          fetch('http://localhost:8081/categorias', {
            headers,
            signal: controller.signal,
          }),
          fetch('http://localhost:8081/autores', {
            headers,
            signal: controller.signal,
          }),
        ]);

        if (!respostaCategorias.ok) {
          const texto = await respostaCategorias.text();
          throw new Error(
            extrairMensagem(
              texto,
              `Não foi possível carregar as categorias (HTTP ${respostaCategorias.status}).`,
            ),
          );
        }
        if (!respostaAutores.ok) {
          const texto = await respostaAutores.text();
          throw new Error(
            extrairMensagem(
              texto,
              `Não foi possível carregar os autores (HTTP ${respostaAutores.status}).`,
            ),
          );
        }

        const listaCategorias = await respostaCategorias.json();
        const listaAutores = await respostaAutores.json();
        if (!Array.isArray(listaCategorias) || !Array.isArray(listaAutores)) {
          throw new Error(
            'A API retornou categorias ou autores em formato inesperado.',
          );
        }

        setCategorias(listaCategorias);
        setAutores(listaAutores);
      } catch (erroCarregamento) {
        if (erroCarregamento.name !== 'AbortError') {
          setErroOpcoes(
            erroCarregamento instanceof TypeError
              ? 'Não foi possível conectar à API de livros em localhost:8081.'
              : erroCarregamento.message,
          );
        }
      } finally {
        if (!controller.signal.aborted) setCarregandoOpcoes(false);
      }
    };

    carregarOpcoes();
    return () => controller.abort();
  }, [tentativa, token]);

  return {
    autores,
    categorias,
    carregandoOpcoes,
    erroOpcoes,
    recarregarOpcoes: () => setTentativa((valor) => valor + 1),
  };
}
