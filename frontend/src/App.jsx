import React, { useState } from 'react';
import Atendente from './Atendente.jsx';
import Painel from './Painel.jsx';
import Login from './Login.jsx';
import Gestor from './Gestor.jsx';

const API = 'http://localhost:3001/api';

export default function App() {
  const [sessao, setSessao] = useState(null);
  const [area, setArea] = useState('gestor');

  function realizarLogin(dados) {
    setSessao(dados);
    setArea(dados.usuario.perfil === 'GESTOR'
      ? 'gestor'
      : 'atendente');
  }

  function realizarLogout() {
    setSessao(null);
    setArea('gestor');
  }

  const caminho = window.location.pathname;

  if (caminho === '/atendente' || caminho === '/gestor') {
    if (!sessao) {
      return <Login onLogin={realizarLogin} />;
    }

    if (sessao.usuario.perfil === 'GESTOR' && area === 'gestor') {
      return (
        <Gestor
          usuario={sessao.usuario}
          token={sessao.token}
          onLogout={realizarLogout}
          onAtendimento={() => setArea('atendente')}
        />
      );
    }

    if (caminho === '/gestor' && sessao.usuario.perfil !== 'GESTOR') {
      return (
        <div className="login-container">
          <div className="login-card">
            <h1>Acesso restrito</h1>
            <p>Esta área é exclusiva para gestores.</p>
            <button onClick={realizarLogout}>Sair</button>
          </div>
        </div>
      );
    }

    return (
      <Atendente
        usuario={sessao.usuario}
        token={sessao.token}
        onLogout={realizarLogout}
        onGestor={() => setArea('gestor')}
      />
    );
  }

  if (caminho === '/painel') {
    return <Painel />;
  }

  return <Totem />;
} 

function Totem() {
  const [latest, setLatest] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function createTicket(type) {
    setLoading(true);
    setError('');
    setLatest(null);

    try {
      const response = await fetch(`${API}/tickets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ type })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao emitir senha');
      }

      setLatest(data.ticket);

    } catch (err) {
      setError(err.message);

    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <header className="topbar">
        <div className="brand-mark">nT</div>
        <div>
          <p className="eyebrow">
            LABORATÓRIO DE ANÁLISES CLÍNICAS
          </p>
          <h1>nassauTickets</h1>
        </div>
      </header>

      <section className="welcome">
        <span className="tag">
          SISTEMA DE ATENDIMENTO
        </span>
        <h2>Retire sua senha</h2>
        <p>Selecione o tipo de atendimento desejado.</p>
      </section>

      <section className="ticket-grid">
        <button
          className="ticket-card priority"
          disabled={loading}
          onClick={() => createTicket('SP')}
        >
          <span>SP</span>
          <h3>Prioritária</h3>
          <p>Atendimento prioritário</p>
        </button>

        <button
          className="ticket-card exams"
          disabled={loading}
          onClick={() => createTicket('SE')}
        >
          <span>SE</span>
          <h3>Retirada de exames</h3>
          <p>Retirada de resultados</p>
        </button>

        <button
          className="ticket-card general"
          disabled={loading}
          onClick={() => createTicket('SG')}
        >
          <span>SG</span>
          <h3>Geral</h3>
          <p>Atendimento geral</p>
        </button>
      </section>

      {loading && (
        <p className="message">Emitindo sua senha...</p>
      )}

      {error && (
        <p className="error">{error}</p>
      )}

      {latest && (
        <section className="result">
          <p>Senha emitida com sucesso!</p>
          <h2>{latest.code}</h2>
          <span>Status: AGUARDANDO</span>
        </section>
      )}

      <footer>Projeto nassauTickets</footer>
    </main>
  );
}