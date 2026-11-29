import React, { useState } from 'react';
import './Login.css';

export default function Login({ onLogin }) {
    const [usuario, setUsuario] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const [carregando, setCarregando] = useState(false);

    async function realizarLogin(evento) {
        evento.preventDefault();

        setErro('');
        setCarregando(true);

        try {
            const resposta = await fetch(
                'http://localhost:3001/api/login',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ usuario, senha })
                }
            );

            const dados = await resposta.json();

            if (!resposta.ok) {
                setErro(dados.error || 'Erro ao realizar login.');
                return;
            }

            onLogin(dados);

        } catch (erro) {
            setErro('Não foi possível conectar ao servidor.');
        } finally {
            setCarregando(false);
        }
    }

    return (
        <div className="login-container">
            <div className="login-card">

                <h1>nassauTickets</h1>
                <p>Sistema de controle de atendimento</p>

                <form onSubmit={realizarLogin}>

                    <label htmlFor="usuario">Usuário</label>

                    <input
                        id="usuario"
                        type="text"
                        placeholder="Digite seu usuário"
                        value={usuario}
                        onChange={(e) => setUsuario(e.target.value)}
                        autoComplete="username"
                        required
                    />

                    <label htmlFor="senha">Senha</label>

                    <input
                        id="senha"
                        type="password"
                        placeholder="Digite sua senha"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        autoComplete="current-password"
                        required
                    />

                    {erro && (
                        <div className="login-erro" role="alert">
                            {erro}
                        </div>
                    )}

                    <button type="submit" disabled={carregando}>
                        {carregando ? 'Entrando...' : 'Entrar'}
                    </button>

                </form>

                <footer>
                    Acesso exclusivo para funcionários
                </footer>

            </div>
        </div>
    );
}