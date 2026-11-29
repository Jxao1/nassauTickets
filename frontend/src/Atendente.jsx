import React, { useState, useEffect } from 'react';
import './Atendente.css';

function Atendente({ usuario, token, onLogout, onGestor }) {
    const [senha, setSenha] = useState(null);
    const [mensagem, setMensagem] = useState('');
    const [carregando, setCarregando] = useState(false);
    const [senhas, setSenhas] = useState([]);
    const [guicheId, setGuicheId] = useState(() => {
        const parametros = new URLSearchParams(window.location.search);
        const id = Number(parametros.get('guiche'));

        return [1, 2, 3].includes(id) ? id : 1;
    });
    async function fetchAutenticado(url, opcoes = {}) {
        const resposta = await fetch(url, {
            ...opcoes,
            headers: {
                ...opcoes.headers,
                Authorization: `Bearer ${token}`
            }
        });

        if (resposta.status === 401) {
            onLogout();
            throw new Error('Sessão inválida ou expirada.');
        }

        return resposta;
    }
    // Recupera a senha atual do guichê
    async function carregarSenhaAtual() {
        try {
            const resposta = await fetchAutenticado(
                `http://localhost:3001/api/guiches/${guicheId}/atual`
            );

            if (!resposta.ok) {
                throw new Error('Erro ao consultar guichê');
            }

            const dados = await resposta.json();

            setSenha(dados.ticket);

        } catch (erro) {
            console.error(erro);
            setMensagem('Erro ao recuperar atendimento.');
        }
    }
    // Consulta as senhas no banco de dados
    async function carregarSenhas() {
        try {
            const resposta = await fetchAutenticado(
                'http://localhost:3001/api/tickets'
            );

            if (!resposta.ok) {
                throw new Error('Erro ao consultar senhas');
            }

            const dados = await resposta.json();
            setSenhas(dados);

        } catch (erro) {
            console.error(erro);
            setMensagem('Não foi possível atualizar a fila.');
        }
    }

    // Atualiza a fila a cada 5 segundos
    useEffect(() => {
        let ativo = true;

        async function consultarGuiche() {
            try {
                const resposta = await fetchAutenticado(
                    `http://localhost:3001/api/guiches/${guicheId}/atual`
                );

                if (!resposta.ok) {
                    throw new Error('Erro ao consultar guichê');
                }

                const dados = await resposta.json();

                if (ativo) {
                    setSenha(dados.ticket);
                }
            } catch (erro) {
                if (ativo) {
                    setMensagem('Erro ao recuperar atendimento.');
                }
            }
        }

        carregarSenhas();
        consultarGuiche();

        const intervalo = setInterval(() => {
            carregarSenhas();
            consultarGuiche();
        }, 5000);

        return () => {
            ativo = false;
            clearInterval(intervalo);
        };
    }, [guicheId]);

    // Conta as senhas aguardando por categoria
    function contarSenhas(tipo) {
        const hoje = new Date().toLocaleDateString('pt-BR');

        return senhas.filter(
            item =>
                item.type === tipo &&
                item.status === 'AGUARDANDO' &&
                new Date(item.createdAt)
                    .toLocaleDateString('pt-BR') === hoje
        ).length;
    }
    async function atualizarStatus(novoStatus) {
        if (!senha) return;

        setCarregando(true);

        try {
            const resposta = await fetchAutenticado(
                `http://localhost:3001/api/tickets/${senha.id}/status`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        status: novoStatus,
                        guicheId: guicheId
                    })
                }
            );

            const dados = await resposta.json();

            if (!resposta.ok) {
                setMensagem(dados.error);
                return;
            }

            setSenha(dados.ticket);
            setMensagem(dados.message);

            await carregarSenhas();

        } catch (erro) {
            setMensagem('Erro ao atualizar atendimento.');
        } finally {
            setCarregando(false);
        }
    }
    // Chama a próxima senha
    async function chamarProximaSenha() {
        setCarregando(true);

        try {
            const resposta = await fetchAutenticado(
                'http://localhost:3001/api/tickets/next',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        guicheId: guicheId
                    })
                }
            );

            const dados = await resposta.json();

            if (!resposta.ok) {
                setMensagem(dados.message || dados.error);
                return;
            }

            setSenha(dados.ticket);
            setMensagem(dados.message);

            await carregarSenhas();

        } catch (erro) {
            setMensagem('Erro ao conectar com o servidor.');
        } finally {
            setCarregando(false);
        }
    }

    return (
        <div className="atendente-page">

            <header className="atendente-header">
                <div>
                    <h1>nassauTickets</h1>
                    <p>LABORATÓRIO DE ANÁLISES CLÍNICAS</p>
                </div>

                <div className="atendente-guiche">
                    <select
                        value={guicheId}
                        disabled={carregando}
                        onChange={(evento) => {
                            setSenha(null);
                            setMensagem('');
                            setGuicheId(Number(evento.target.value));
                        }}
                    >
                        <option value={1}>Guichê 01</option>
                        <option value={2}>Guichê 02</option>
                        <option value={3}>Guichê 03</option>
                    </select>
                </div>
                <div className="atendente-usuario">
                    <div>
                        <strong>{usuario.nome}</strong>
                        <span>Perfil: {usuario.perfil}</span>
                    </div>

                    <div className="atendente-acoes">
                        {usuario.perfil === 'GESTOR' && (
                            <button
                                className="atendente-logout"
                                onClick={onGestor}
                                disabled={carregando}
                            >
                                Administração
                            </button>
                        )}

                        <button
                            className="atendente-logout"
                            onClick={onLogout}
                            disabled={carregando}
                        >
                            Sair
                        </button>
                    </div>
                </div>
            </header>

            <main className="atendente-content">

                <h2>Painel do Atendente</h2>

                <div className="atendente-contadores">

                    <div className="atendente-contador">
                        <h3>Prioritárias</h3>
                        <strong>{contarSenhas('SP')}</strong>
                        <span>Aguardando</span>
                    </div>

                    <div className="atendente-contador exames">
                        <h3>Retirada de exames</h3>
                        <strong>{contarSenhas('SE')}</strong>
                        <span>Aguardando</span>
                    </div>

                    <div className="atendente-contador gerais">
                        <h3>Gerais</h3>
                        <strong>{contarSenhas('SG')}</strong>
                        <span>Aguardando</span>
                    </div>

                </div>

                <div className="atendente-senha">

                    <p>SENHA ATUAL</p>

                    <h2>{senha ? senha.code : '---'}</h2>

                    <span className="atendente-status">
                        {senha
                            ? senha.status.replaceAll('_', ' ')
                            : 'Nenhuma senha chamada'}
                    </span>

                </div>

                <div className="atendente-acoes">

                    <button
                        className="atendente-btn chamar"
                        onClick={chamarProximaSenha}
                        disabled={carregando || (senha &&
                            !['ATENDIDA', 'NÃO_COMPARECEU'].includes(senha.status))}
                    >
                        Chamar próxima senha
                    </button>

                    <button
                        className="atendente-btn rechamar"
                        onClick={() => atualizarStatus('CHAMADA_NOVAMENTE')}
                        disabled={carregando || senha?.status !== 'CHAMADA'}
                    >
                        Chamar novamente
                    </button>

                    <button
                        className="atendente-btn iniciar"
                        onClick={() => atualizarStatus('EM_ATENDIMENTO')}
                        disabled={carregando ||
                            !['CHAMADA', 'CHAMADA_NOVAMENTE'].includes(senha?.status)}
                    >
                        Iniciar atendimento
                    </button>

                    <button
                        className="atendente-btn finalizar"
                        onClick={() => atualizarStatus('ATENDIDA')}
                        disabled={carregando || senha?.status !== 'EM_ATENDIMENTO'}
                    >
                        Finalizar atendimento
                    </button>

                    <button
                        className="atendente-btn ausente"
                        onClick={() => atualizarStatus('NÃO_COMPARECEU')}
                        disabled={carregando || senha?.status !== 'CHAMADA_NOVAMENTE'}
                    >
                        Cliente não compareceu
                    </button>

                </div>

                <p className="atendente-mensagem">
                    {mensagem}
                </p>

            </main>

        </div>
    );
}

export default Atendente;