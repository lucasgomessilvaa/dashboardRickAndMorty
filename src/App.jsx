import { useEffect, useState } from 'react'
import './App.css'

const API = 'https://rickandmortyapi.com/api'

function App() {
  const [pagina, setPagina] = useState('personagens')
  const [personagens, setPersonagens] = useState([])
  const [episodios, setEpisodios] = useState([])
  const [info, setInfo] = useState(null)

  const [busca, setBusca] = useState('')
  const [status, setStatus] = useState('')
  const [especie, setEspecie] = useState('')
  const [genero, setGenero] = useState('')
  const [paginaAtual, setPaginaAtual] = useState(1)

  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function buscarDados() {
      setCarregando(true)
      setErro('')

      try {
        const parametros = new URLSearchParams()
        parametros.set('page', paginaAtual)

        if (busca.trim()) parametros.set(pagina === 'personagens' ? 'name' : 'name', busca.trim())

        if (pagina === 'personagens') {
          if (status) parametros.set('status', status)
          if (especie) parametros.set('species', especie)
          if (genero) parametros.set('gender', genero)
        }

        const endpoint = pagina === 'personagens' ? 'character' : 'episode'
        const resposta = await fetch(
          `${API}/${endpoint}?${parametros.toString()}`,
          { signal: controller.signal }
        )

        if (!resposta.ok) {
          if (resposta.status === 404) {
            setPersonagens([])
            setEpisodios([])
            setInfo(null)
            return
          }
          throw new Error('Não foi possível consultar a API.')
        }

        const dados = await resposta.json()

        if (pagina === 'personagens') {
          setPersonagens(dados.results)
        } else {
          setEpisodios(dados.results)
        }

        setInfo(dados.info)
      } catch (error) {
        if (error.name !== 'AbortError') {
          setErro('Erro ao carregar os dados. Verifique sua conexão com a internet.')
        }
      } finally {
        if (!controller.signal.aborted) setCarregando(false)
      }
    }

    buscarDados()

    return () => controller.abort()
  }, [pagina, paginaAtual, busca, status, especie, genero])

  function trocarTela(tela) {
    setPagina(tela)
    setBusca('')
    setStatus('')
    setEspecie('')
    setGenero('')
    setPaginaAtual(1)
    setErro('')
  }

  function limparFiltros() {
    setBusca('')
    setStatus('')
    setEspecie('')
    setGenero('')
    setPaginaAtual(1)
  }

  function mudarBusca(valor) {
    setBusca(valor)
    setPaginaAtual(1)
  }

  return (
    <div className="app">
      <header className="topo">
        <div className="marca">
          <span className="marca-icone">✦</span>
          <div>
            <h1>Rick and Morty</h1>
            <p>Multiverse Dashboard</p>
          </div>
        </div>

        <nav>
          <button
            className={pagina === 'personagens' ? 'ativo' : ''}
            onClick={() => trocarTela('personagens')}
          >
            Personagens
          </button>

          <button
            className={pagina === 'episodios' ? 'ativo' : ''}
            onClick={() => trocarTela('episodios')}
          >
            Episódios
          </button>
        </nav>
      </header>

      <main>
        <section className="apresentacao">
          <span className="etiqueta">EXPLORE O MULTIVERSO</span>
          <h2>
            {pagina === 'personagens'
              ? 'Conheça os personagens'
              : 'Explore os episódios'}
          </h2>
          <p>
            {pagina === 'personagens'
              ? 'Descubra os habitantes do universo de Rick and Morty.'
              : 'Encontre episódios, temporadas e datas de exibição.'}
          </p>
        </section>

        <section className="filtros">
          <input
            type="search"
            placeholder={pagina === 'personagens'
              ? 'Buscar personagem pelo nome...'
              : 'Buscar episódio pelo nome...'}
            value={busca}
            onChange={(e) => mudarBusca(e.target.value)}
          />

          {pagina === 'personagens' && (
            <>
              <select value={status} onChange={(e) => {
                setStatus(e.target.value)
                setPaginaAtual(1)
              }}>
                <option value="">Todos os status</option>
                <option value="alive">Vivo</option>
                <option value="dead">Morto</option>
                <option value="unknown">Desconhecido</option>
              </select>

              <select value={especie} onChange={(e) => {
                setEspecie(e.target.value)
                setPaginaAtual(1)
              }}>
                <option value="">Todas as espécies</option>
                <option value="Human">Humano</option>
                <option value="Alien">Alienígena</option>
                <option value="Robot">Robô</option>
                <option value="Animal">Animal</option>
              </select>

              <select value={genero} onChange={(e) => {
                setGenero(e.target.value)
                setPaginaAtual(1)
              }}>
                <option value="">Todos os gêneros</option>
                <option value="Female">Feminino</option>
                <option value="Male">Masculino</option>
                <option value="Genderless">Sem gênero</option>
                <option value="unknown">Desconhecido</option>
              </select>
            </>
          )}

          <button className="limpar" onClick={limparFiltros}>
            Limpar filtros
          </button>
        </section>

        {carregando && (
          <div className="mensagem">Carregando dados do multiverso...</div>
        )}

        {erro && <div className="mensagem erro">{erro}</div>}

        {!carregando && !erro && (
          <>
            {pagina === 'personagens' ? (
              <section className="grade">
                {personagens.map((personagem) => (
                  <article className="card personagem" key={personagem.id}>
                    <img src={personagem.image} alt={personagem.name} />
                    <div className="card-conteudo">
                      <span className={`status ${personagem.status.toLowerCase()}`}>
                        {personagem.status === 'Alive' ? '● Vivo' :
                          personagem.status === 'Dead' ? '● Morto' : '● Desconhecido'}
                      </span>
                      <h3>{personagem.name}</h3>
                      <p><strong>Espécie:</strong> {personagem.species}</p>
                      <p><strong>Gênero:</strong> {personagem.gender}</p>
                      <p><strong>Origem:</strong> {personagem.origin.name}</p>
                      <p><strong>Localização:</strong> {personagem.location.name}</p>
                    </div>
                  </article>
                ))}
              </section>
            ) : (
              <section className="grade episodios">
                {episodios.map((episodio) => (
                  <article className="card episodio" key={episodio.id}>
                    <span className="episodio-icone">▶</span>
                    <div className="card-conteudo">
                      <span className="etiqueta">EPISÓDIO {episodio.id}</span>
                      <h3>{episodio.name}</h3>
                      <p><strong>Código:</strong> {episodio.episode}</p>
                      <p><strong>Temporada:</strong> {episodio.episode.slice(1, 3)}</p>
                      <p><strong>Exibição:</strong> {episodio.air_date}</p>
                      <p><strong>Personagens:</strong> {episodio.characters.length}</p>
                    </div>
                  </article>
                ))}
              </section>
            )}

            {info && (
              <div className="paginacao">
                <button
                  disabled={!info.prev}
                  onClick={() => setPaginaAtual((p) => p - 1)}
                >
                  ← Anterior
                </button>

                <span>
                  Página {paginaAtual} de {info.pages}
                </span>

                <button
                  disabled={!info.next}
                  onClick={() => setPaginaAtual((p) => p + 1)}
                >
                  Próxima →
                </button>
              </div>
            )}

            {!info && (
              <div className="mensagem">Nenhum resultado encontrado.</div>
            )}
          </>
        )}
      </main>

      <footer>
        <p>Rick and Morty Dashboard · Projeto acadêmico individual</p>
        <p>Dados fornecidos pela Rick and Morty API</p>
      </footer>
    </div>
  )
}

export default App