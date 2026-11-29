import React, { useState, useEffect, useRef } from 'react';
import './Painel.css';

function Painel() {
    const [senhas, setSenhas] = useState([]);
    const [erro, setErro] = useState('');
    const [audioAtivo, setAudioAtivo] = useState(false);
    const [telaCheia, setTelaCheia] = useState(false);

    const chamadasAnunciadas = useRef(new Set());
    const primeiraConsulta = useRef(true);
    const contextoAudio = useRef(null);

    const filaAnuncios = useRef([]);
    const anunciando = useRef(false);
    useEffect(() => {
        function atualizarTelaCheia() {
            setTelaCheia(Boolean(document.fullscreenElement));
        }

        document.addEventListener(
            'fullscreenchange',
            atualizarTelaCheia
        );

        return () => {
            document.removeEventListener(
                'fullscreenchange',
                atualizarTelaCheia
            );
        };
    }, []);
    async function alternarTelaCheia() {
        try {
            if (!document.fullscreenElement) {
                await document.documentElement.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch (erro) {
            console.error(erro);
            setErro('Não foi possível alterar o modo de tela');
        }
    }
    async function ativarAudio() {
        try {
            const AudioContext =
                window.AudioContext || window.webkitAudioContext;

            if (!contextoAudio.current) {
                contextoAudio.current = new AudioContext();
            }

            await contextoAudio.current.resume();

            const voz = new SpeechSynthesisUtterance(
                'Sistema de chamadas ativado'
            );

            voz.lang = 'pt-BR';

            window.speechSynthesis.speak(voz);

            setAudioAtivo(true);

        } catch (erro) {
            console.error(erro);
            setErro('Não foi possível ativar o áudio');
        }
    }

    function tocarAviso() {
        const contexto = contextoAudio.current;

        if (!contexto) return;

        const som = contexto.createOscillator();
        const volume = contexto.createGain();

        som.type = 'sine';
        som.frequency.value = 880;

        volume.gain.value = 0.2;

        som.connect(volume);
        volume.connect(contexto.destination);

        som.start();
        som.stop(contexto.currentTime + 0.4);
    }

    function anunciarSenha(senha, aoTerminar) {
        const tipos = {
            SP: 'prioritária',
            SE: 'retirada de exames',
            SG: 'geral'
        };

        const tipo = tipos[senha.type] || '';

        const codigo = senha.code.match(/(SP|SE|SG)-?(\d{3,})$/);

        const numero = codigo
            ? codigo[2].split('').join(' ')
            : senha.code;

        const categoria = senha.type.split('').join(' ');

        const aviso = senha.status === 'CHAMADA_NOVAMENTE'
            ? 'Última chamada. '
            : '';

        const guiche = senha.guicheId
            ? String(senha.guicheId).padStart(2, '0').split('').join(' ')
            : '';

        const mensagem = `${aviso}Senha ${tipo}, ${categoria} ${numero}.
    ${guiche ? `Dirigir-se ao guichê ${guiche}.` : 'Guichê não informado.'}`;

        tocarAviso();

        const voz = new SpeechSynthesisUtterance(mensagem);

        voz.lang = 'pt-BR';
        voz.rate = 0.9;
        voz.pitch = 1;
        voz.volume = 1;

        voz.onend = aoTerminar;
        voz.onerror = aoTerminar;

        setTimeout(() => {
            window.speechSynthesis.speak(voz);
        }, 600);
    }
    // Reproduz os anúncios em sequência
    function processarFilaAnuncios() {
        if (anunciando.current) return;

        if (filaAnuncios.current.length === 0) return;

        anunciando.current = true;

        const senha = filaAnuncios.current.shift();

        anunciarSenha(senha, () => {
            anunciando.current = false;

            processarFilaAnuncios();
        });
    }
    async function carregarPainel() {
        try {
            const resposta = await fetch(
                'http://localhost:3001/api/painel'
            );

            if (!resposta.ok) {
                throw new Error('Erro ao consultar painel');
            }

            const dados = await resposta.json();
            if (primeiraConsulta.current) {
                for (const senha of dados) {
                    const identificador = `${senha.id}-${senha.calledAt}`;

                    chamadasAnunciadas.current.add(identificador);
                }

                primeiraConsulta.current = false;
            }
            setSenhas(dados);
            setErro('');

        } catch (erro) {
            console.error(erro);
            setErro('Falha na comunicação com o servidor');
        }
    }

    useEffect(() => {
        carregarPainel();

        const intervalo = setInterval(carregarPainel, 2000);

        return () => clearInterval(intervalo);
    }, []);

    useEffect(() => {
        if (primeiraConsulta.current) return;

        // Organiza as chamadas da mais antiga para a mais recente
        const chamadas = [...senhas].reverse();

        for (const senha of chamadas) {
            const identificador = `${senha.id}-${senha.calledAt}`;

            // Ignora chamadas já processadas
            if (chamadasAnunciadas.current.has(identificador)) {
                continue;
            }

            chamadasAnunciadas.current.add(identificador);

            if (audioAtivo) {
                filaAnuncios.current.push(senha);
            }
        }

        if (audioAtivo) {
            processarFilaAnuncios();
        }

    }, [senhas, audioAtivo]);

    const senhaAtual = senhas[0];

    return (
        <div className="painel-tv">

            <header className="painel-header">
                <h1>nassauTickets</h1>
                <p>Painel de chamadas</p>

                <button
                    className="painel-tela-cheia"
                    onClick={alternarTelaCheia}
                >
                    {telaCheia ? '⛶ Sair da tela cheia' : '⛶ Tela cheia'}
                </button>
            </header>

            <main className="painel-conteudo">

                <section className="painel-atual">
                    <p>ÚLTIMA SENHA CHAMADA</p>

                    <h2>
                        {senhaAtual ? senhaAtual.code : '---'}
                    </h2>

                    <h3>
                        {senhaAtual
                            ? (senhaAtual.guicheNome || 'Guichê não informado').toUpperCase()
                            : 'Aguardando chamada'}
                    </h3>
                </section>

                <section className="painel-historico">
                    <h2>Últimas chamadas</h2>

                    {senhas.map((senha) => (
                        <div
                            className="painel-item"
                            key={senha.id}
                        >
                            <strong>{senha.code}</strong>
                            <span>{senha.guicheNome || 'Guichê não informado'}</span>
                        </div>
                    ))}
                </section>

            </main>

            <footer className="painel-footer">

                <p>
                    {erro || 'Aguarde sua senha ser chamada.'}
                </p>

                {!audioAtivo ? (
                    <button
                        className="painel-audio"
                        onClick={ativarAudio}
                    >
                        🔊 Ativar áudio
                    </button>
                ) : (
                    <span className="painel-audio-ativo">
                        🔊 Áudio ativado
                    </span>
                )}

            </footer>

        </div>
    );
}

export default Painel;