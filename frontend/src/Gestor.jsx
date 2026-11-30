import React, { useState } from 'react';
import './Gestor.css';

function Gestor({ usuario, token, onLogout, onAtendimento }) {
    const [secao, setSecao] = useState('inicio');
    const [nome, setNome] = useState('');
    const [novoUsuario, setNovoUsuario] = useState('');
    const [senha, setSenha] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [erro, setErro] = useState('');
    const [carregando, setCarregando] = useState(false);
    const [funcionarios, setFuncionarios] = useState([]);
    const [auditoria, setAuditoria] = useState([]);
    const [relatorioDiario, setRelatorioDiario] = useState(null);
    const [relatorioMensal, setRelatorioMensal] = useState(null);

    const [mesRelatorio, setMesRelatorio] = useState(
        new Date().toLocaleDateString('en-CA', {
            timeZone: 'America/Recife'
        }).slice(0, 7)
    );

    const [carregandoMensal, setCarregandoMensal] = useState(false);

    const [erroMensal, setErroMensal] = useState('');

    const [dataRelatorio, setDataRelatorio] = useState(
        new Date().toLocaleDateString('en-CA', {
            timeZone: 'America/Recife'
        })
    );

    const [carregandoRelatorio, setCarregandoRelatorio] = useState(false);

    const [erroRelatorio, setErroRelatorio] = useState('');
    const [carregandoAuditoria, setCarregandoAuditoria] = useState(false);
    const [erroAuditoria, setErroAuditoria] = useState('');
    const [funcionarioEditando, setFuncionarioEditando] = useState(null);
    const [nomeEdicao, setNomeEdicao] = useState('');
    const [usuarioEdicao, setUsuarioEdicao] = useState('');
    async function alterarStatusFuncionario(funcionario) {
        const novoStatus = !funcionario.ativo;

        const confirmar = window.confirm(
            `Deseja ${novoStatus ? 'ativar' : 'desativar'} o funcionário ${funcionario.nome}?`
        );

        if (!confirmar) return;

        setErro('');
        setMensagem('');
        setCarregando(true);

        try {
            const resposta = await fetch(
                `http://localhost:3001/api/usuarios/${funcionario.id}/ativo`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        ativo: novoStatus
                    })
                }
            );

            if (resposta.status === 401) {
                onLogout();
                return;
            }

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    dados.error || 'Erro ao alterar status.'
                );
            }

            await carregarFuncionarios();

            setMensagem(dados.message);

        } catch (erro) {
            setErro(erro.message);

        } finally {
            setCarregando(false);
        }
    }
    async function salvarEdicao(evento) {
        evento.preventDefault();

        if (!funcionarioEditando) return;

        setErro('');
        setMensagem('');
        setCarregando(true);

        try {
            const resposta = await fetch(
                `http://localhost:3001/api/usuarios/${funcionarioEditando.id}`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        nome: nomeEdicao.trim(),
                        usuario: usuarioEdicao.trim()
                    })
                }
            );

            if (resposta.status === 401) {
                onLogout();
                return;
            }

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    dados.error || 'Erro ao editar funcionário.'
                );
            }

            await carregarFuncionarios();

            setMensagem('Funcionário atualizado com sucesso!');

            setFuncionarioEditando(null);
            setSecao('funcionarios');

        } catch (erro) {
            setErro(erro.message);

        } finally {
            setCarregando(false);
        }
    }
    function iniciarEdicao(funcionario) {
        setFuncionarioEditando(funcionario);
        setNomeEdicao(funcionario.nome);
        setUsuarioEdicao(funcionario.usuario);
        setErro('');
        setMensagem('');
        setSecao('editar');
    }
    function formatarTempo(segundos) {
        if (segundos == null) {
            return 'Sem dados';
        }

        const minutos = Math.floor(segundos / 60);
        const restante = Math.floor(segundos % 60);

        return `${minutos}m ${restante}s`;
    }
    function formatarAcao(acao) {
        const acoes = {
            CADASTRAR_FUNCIONARIO: 'Cadastro de funcionário',
            EDITAR_FUNCIONARIO: 'Edição de funcionário',
            ATIVAR_FUNCIONARIO: 'Ativação de funcionário',
            DESATIVAR_FUNCIONARIO: 'Desativação de funcionário',
            CHAMAR_SENHA: 'Chamada de senha',
            CHAMAR_NOVAMENTE: 'Segunda chamada',
            INICIAR_ATENDIMENTO: 'Início do atendimento',
            FINALIZAR_ATENDIMENTO: 'Finalização do atendimento',
            NAO_COMPARECEU: 'Não compareceu'
        };

        return acoes[acao] || acao;
    }
    function formatarDetalhes(registro) {
        if (!registro.detalhes) {
            return '-';
        }

        try {
            const dados = typeof registro.detalhes === 'string'
                ? JSON.parse(registro.detalhes)
                : registro.detalhes;

            switch (registro.acao) {
                case 'ATIVAR_FUNCIONARIO':
                    return `${dados.nome}: Inativo → Ativo`;

                case 'DESATIVAR_FUNCIONARIO':
                    return `${dados.nome}: Ativo → Inativo`;

                case 'CADASTRAR_FUNCIONARIO':
                    return `Funcionário cadastrado: ${dados.nome}`;

                case 'EDITAR_FUNCIONARIO':
                    return `Nome: ${dados.antes.nome} → ${dados.depois.nome}. Usuário: ${dados.antes.usuario} → ${dados.depois.usuario}`;

                default:
                    return JSON.stringify(dados);
            }

        } catch {
            return String(registro.detalhes);
        }
    }
    async function carregarRelatorioMensal() {
        setErroMensal('');
        setCarregandoMensal(true);
        setRelatorioMensal(null);

        try {
            const resposta = await fetch(
                `http://localhost:3001/api/relatorios/mensal?mes=${mesRelatorio}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (resposta.status === 401) {
                onLogout();
                return;
            }

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    dados.error || 'Erro ao consultar relatório mensal.'
                );
            }

            setRelatorioMensal(dados);

        } catch (erro) {
            setErroMensal(erro.message);

        } finally {
            setCarregandoMensal(false);
        }
    }
    async function carregarRelatorioDiario(data = dataRelatorio) {
        setErroRelatorio('');
        setCarregandoRelatorio(true);

        try {
            const resposta = await fetch(
                `http://localhost:3001/api/relatorios/diario?data=${encodeURIComponent(data)}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (resposta.status === 401) {
                onLogout();
                return;
            }

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    dados.error || 'Erro ao consultar relatório diário.'
                );
            }

            setRelatorioDiario(dados);

        } catch (erro) {
            setErroRelatorio(erro.message);

        } finally {
            setCarregandoRelatorio(false);
        }
    }
    async function carregarAuditoria() {
        setErroAuditoria('');
        setCarregandoAuditoria(true);

        try {
            const resposta = await fetch(
                'http://localhost:3001/api/auditoria',
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (resposta.status === 401) {
                onLogout();
                return;
            }

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    dados.error || 'Erro ao consultar auditoria.'
                );
            }

            setAuditoria(dados);

        } catch (erro) {
            setErroAuditoria(erro.message);

        } finally {
            setCarregandoAuditoria(false);
        }
    }
    async function carregarFuncionarios() {
        setErro('');
        setCarregando(true);

        try {
            const resposta = await fetch(
                'http://localhost:3001/api/usuarios',
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (resposta.status === 401) {
                onLogout();
                return;
            }

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    dados.error || 'Erro ao listar funcionários.'
                );
            }

            setFuncionarios(dados);

        } catch (erro) {
            setErro(erro.message);

        } finally {
            setCarregando(false);
        }
    }
    async function cadastrarAtendente(evento) {
        evento.preventDefault();

        setMensagem('');
        setErro('');
        setCarregando(true);

        try {
            const resposta = await fetch(
                'http://localhost:3001/api/usuarios',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        nome: nome.trim(),
                        usuario: novoUsuario.trim(),
                        senha: senha
                    })
                }
            );

            const dados = await resposta.json();

            if (resposta.status === 401) {
                onLogout();
                return;
            }

            if (!resposta.ok) {
                throw new Error(
                    dados.error || 'Erro ao cadastrar atendente.'
                );
            }

            setMensagem(dados.message);

            setNome('');
            setNovoUsuario('');
            setSenha('');

        } catch (erro) {
            setErro(erro.message);

        } finally {
            setCarregando(false);
        }
    }

    return (
        <div className="gestor-page">

            <header className="gestor-header">
                <div>
                    <h1>nassauTickets</h1>
                    <p>PAINEL ADMINISTRATIVO</p>
                </div>

                <div className="gestor-usuario">
                    <div>
                        <strong>{usuario.nome}</strong>
                        <span>Perfil: {usuario.perfil}</span>
                    </div>

                    <button onClick={onLogout}>
                        Sair
                    </button>
                </div>
            </header>

            <main className="gestor-content">

                <h2>Bem-vindo, {usuario.nome}</h2>
                <p>Selecione uma funcionalidade administrativa.</p>

                <div className="gestor-menu">

                    <button onClick={() => setSecao('cadastro')}>
                        <h3>Cadastrar atendente</h3>
                        <p>Criar novos acessos ao sistema</p>
                    </button>

                    <button onClick={() => {
                        setSecao('funcionarios');
                        carregarFuncionarios();
                    }}>
                        <h3>Funcionários</h3>
                        <p>Gerenciar usuários cadastrados</p>
                    </button>

                    <button
                        onClick={() => {
                            setSecao('diario');
                            carregarRelatorioDiario();
                        }}
                    >
                        <h3>Relatório diário</h3>
                        <p>Consultar atendimentos do dia</p>
                    </button>

                    <button onClick={() => setSecao('mensal')}>
                        <h3>Relatório mensal</h3>
                        <p>Consultar indicadores mensais</p>
                    </button>

                    <button onClick={() => {
                        setSecao('auditoria');
                        carregarAuditoria();
                    }}>
                        <h3>Auditoria</h3>
                        <p>Consultar registros de operações</p>
                    </button>

                    <button onClick={onAtendimento}>
                        <h3>Atendimento</h3>
                        <p>Acessar o painel de atendimento</p>
                    </button>

                </div>

                {secao !== 'inicio' && (
                    <section className="gestor-secao">

                        <button onClick={() => setSecao('inicio')}>
                            Voltar
                        </button>

                        {secao === 'cadastro' ? (
                            <form
                                className="gestor-form"
                                onSubmit={cadastrarAtendente}
                            >
                                <h2>Cadastrar atendente</h2>
                                <p>Preencha os dados do novo funcionário.</p>

                                <label htmlFor="nome">Nome completo</label>
                                <input
                                    id="nome"
                                    type="text"
                                    value={nome}
                                    onChange={(e) => setNome(e.target.value)}
                                    placeholder="Digite o nome completo"
                                    maxLength={100}
                                    required
                                />

                                <label htmlFor="novoUsuario">Usuário</label>
                                <input
                                    id="novoUsuario"
                                    type="text"
                                    value={novoUsuario}
                                    onChange={(e) => setNovoUsuario(e.target.value)}
                                    placeholder="Digite o nome de usuário"
                                    maxLength={50}
                                    autoComplete="off"
                                    required
                                />

                                <label htmlFor="senha">Senha</label>
                                <input
                                    id="senha"
                                    type="password"
                                    value={senha}
                                    onChange={(e) => setSenha(e.target.value)}
                                    placeholder="Mínimo de 8 caracteres"
                                    autoComplete="new-password"
                                    minLength={8}
                                    required
                                />

                                <label htmlFor="perfil">Perfil de acesso</label>
                                <input
                                    id="perfil"
                                    type="text"
                                    value="ATENDENTE"
                                    disabled
                                />

                                {mensagem && (
                                    <p className="gestor-sucesso" role="status">
                                        {mensagem}
                                    </p>
                                )}

                                {erro && (
                                    <p className="gestor-erro" role="alert">
                                        {erro}
                                    </p>
                                )}

                                <button type="submit" disabled={carregando}>
                                    {carregando
                                        ? 'Cadastrando...'
                                        : 'Cadastrar atendente'}
                                </button>
                            </form>
                        ) : secao === 'funcionarios' ? (
                            <div className="gestor-funcionarios">

                                <h2>Funcionários cadastrados</h2>
                                <p>Consulte os usuários do sistema.</p>
                                {mensagem && (
                                    <p className="gestor-sucesso" role="status">
                                        {mensagem}
                                    </p>
                                )}
                                {!carregando && !erro && (
                                    <div className="gestor-contadores">

                                        <div className="gestor-contador">
                                            <h3>Total de usuários</h3>
                                            <strong>{funcionarios.length}</strong>
                                        </div>

                                        <div className="gestor-contador ativos">
                                            <h3>Usuários ativos</h3>
                                            <strong>
                                                {funcionarios.filter(f => f.ativo).length}
                                            </strong>
                                        </div>

                                        <div className="gestor-contador inativos">
                                            <h3>Usuários inativos</h3>
                                            <strong>
                                                {funcionarios.filter(f => !f.ativo).length}
                                            </strong>
                                        </div>

                                    </div>
                                )}

                                {carregando && (
                                    <p>Carregando funcionários...</p>
                                )}

                                {erro && (
                                    <p className="gestor-erro">{erro}</p>
                                )}

                                {!carregando && !erro && (
                                    <div className="gestor-tabela-container">
                                        <table className="gestor-tabela">
                                            <thead>
                                                <tr>
                                                    <th>ID</th>
                                                    <th>Nome</th>
                                                    <th>Usuário</th>
                                                    <th>Perfil</th>
                                                    <th>Status</th>
                                                    <th>Ações</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {funcionarios.map((funcionario) => (
                                                    <tr key={funcionario.id}>
                                                        <td>{funcionario.id}</td>
                                                        <td>{funcionario.nome}</td>
                                                        <td>{funcionario.usuario}</td>
                                                        <td>{funcionario.perfil}</td>
                                                        <td>
                                                            {funcionario.ativo ? 'Ativo' : 'Inativo'}
                                                        </td>
                                                        <td>
                                                            {funcionario.perfil === 'ATENDENTE' ? (
                                                                <div className="gestor-acoes">
                                                                    <button
                                                                        className="gestor-editar"
                                                                        type="button"
                                                                        onClick={() => iniciarEdicao(funcionario)}
                                                                    >
                                                                        Editar
                                                                    </button>

                                                                    <button
                                                                        className={funcionario.ativo
                                                                            ? 'gestor-desativar'
                                                                            : 'gestor-ativar'}
                                                                        type="button"
                                                                        onClick={() => alterarStatusFuncionario(funcionario)}
                                                                        disabled={carregando}
                                                                    >
                                                                        {funcionario.ativo ? 'Desativar' : 'Ativar'}
                                                                    </button>
                                                                </div>
                                                            ) : (
                                                                <span>Protegido</span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>

                                        {funcionarios.length === 0 && (
                                            <p>Nenhum funcionário cadastrado.</p>
                                        )}
                                    </div>
                                )}

                            </div>
                        ) : secao === 'editar' ? (
                            <form
                                className="gestor-form"
                                onSubmit={salvarEdicao}
                            >

                                <h2>Editar funcionário</h2>
                                <p>Atualize os dados do funcionário selecionado.</p>

                                <label htmlFor="nomeEdicao">Nome completo</label>
                                <input
                                    id="nomeEdicao"
                                    type="text"
                                    value={nomeEdicao}
                                    onChange={(e) => setNomeEdicao(e.target.value)}
                                    maxLength={100}
                                    required
                                />

                                <label htmlFor="usuarioEdicao">Usuário</label>
                                <input
                                    id="usuarioEdicao"
                                    type="text"
                                    value={usuarioEdicao}
                                    onChange={(e) => setUsuarioEdicao(e.target.value)}
                                    maxLength={50}
                                    required
                                />

                                <label htmlFor="perfilEdicao">Perfil de acesso</label>
                                <input
                                    id="perfilEdicao"
                                    type="text"
                                    value="ATENDENTE"
                                    disabled
                                />

                                {erro && (
                                    <p className="gestor-erro" role="alert">
                                        {erro}
                                    </p>
                                )}

                                <button type="submit" disabled={carregando}>
                                    {carregando
                                        ? 'Salvando...'
                                        : 'Salvar alterações'}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setSecao('funcionarios')}
                                >
                                    Cancelar
                                </button>

                            </form>
                        ) : secao === 'diario' ? (
                            <div className="gestor-relatorio">
                                <h2>Relatório diário</h2>

                                <p>Consulte os atendimentos realizados por data.</p>

                                <div className="gestor-filtros">
                                    <label htmlFor="dataRelatorio">
                                        Data do relatório
                                    </label>

                                    <input
                                        id="dataRelatorio"
                                        type="date"
                                        value={dataRelatorio}
                                        onChange={(e) => setDataRelatorio(e.target.value)}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => carregarRelatorioDiario()}
                                        disabled={carregandoRelatorio || !dataRelatorio}
                                    >
                                        Consultar
                                    </button>
                                </div>

                                {carregandoRelatorio && (
                                    <p>Carregando relatório...</p>
                                )}

                                {erroRelatorio && (
                                    <p className="gestor-erro">
                                        {erroRelatorio}
                                    </p>
                                )}
                                {!carregandoRelatorio && !erroRelatorio && relatorioDiario?.resumo && (
                                    <div className="gestor-contadores">

                                        <div className="gestor-contador">
                                            <h3>Senhas emitidas</h3>
                                            <strong>
                                                {relatorioDiario.senhas.length}
                                            </strong>
                                        </div>

                                        <div className="gestor-contador ativos">
                                            <h3>Senhas atendidas</h3>
                                            <strong>
                                                {relatorioDiario.senhas.filter(
                                                    senha => senha.status === 'ATENDIDA'
                                                ).length}
                                            </strong>
                                        </div>

                                        <div className="gestor-contador">
                                            <h3>Tempo médio de atendimento</h3>
                                            <strong>
                                                {relatorioDiario.resumo.tempoMedioAtendimento != null
                                                    ? `${Math.floor(relatorioDiario.resumo.tempoMedioAtendimento / 60)}m ${Math.floor(relatorioDiario.resumo.tempoMedioAtendimento % 60)}s`
                                                    : 'Sem dados'}
                                            </strong>
                                        </div>

                                    </div>
                                )}
                                {!carregandoRelatorio && !erroRelatorio && relatorioDiario?.resumo && (
                                    <div className="gestor-resumo-categorias">
                                        <h3>Resumo por categoria</h3>

                                        <div className="gestor-tabela-container">
                                            <table className="gestor-tabela">
                                                <thead>
                                                    <tr>
                                                        <th>Categoria</th>
                                                        <th>Emitidas</th>
                                                        <th>Atendidas</th>
                                                        <th>Tempo médio</th>
                                                    </tr>
                                                </thead>

                                                <tbody>
                                                    <tr>
                                                        <td>Prioritárias (SP)</td>
                                                        <td>{relatorioDiario.resumo.porTipo.SP.emitidas}</td>
                                                        <td>{relatorioDiario.resumo.porTipo.SP.atendidas}</td>
                                                        <td>
                                                            {formatarTempo(relatorioDiario.resumo.porTipo.SP.tempoMedioAtendimento)}
                                                        </td>
                                                    </tr>

                                                    <tr>
                                                        <td>Retirada de exames (SE)</td>
                                                        <td>{relatorioDiario.resumo.porTipo.SE.emitidas}</td>
                                                        <td>{relatorioDiario.resumo.porTipo.SE.atendidas}</td>
                                                        <td>
                                                            {formatarTempo(relatorioDiario.resumo.porTipo.SE.tempoMedioAtendimento)}
                                                        </td>
                                                    </tr>

                                                    <tr>
                                                        <td>Gerais (SG)</td>
                                                        <td>{relatorioDiario.resumo.porTipo.SG.emitidas}</td>
                                                        <td>{relatorioDiario.resumo.porTipo.SG.atendidas}</td>
                                                        <td>
                                                            {formatarTempo(relatorioDiario.resumo.porTipo.SG.tempoMedioAtendimento)}
                                                        </td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}
                                {!carregandoRelatorio && !erroRelatorio && relatorioDiario?.senhas && (
                                    <div className="gestor-detalhamento">

                                        <h3>Detalhamento das senhas</h3>

                                        <div className="gestor-tabela-container">
                                            <table className="gestor-tabela">
                                                <thead>
                                                    <tr>
                                                        <th>Senha</th>
                                                        <th>Tipo</th>
                                                        <th>Emissão</th>
                                                        <th>Início</th>
                                                        <th>Término</th>
                                                        <th>Guichê</th>
                                                        <th>Status</th>
                                                    </tr>
                                                </thead>

                                                <tbody>
                                                    {relatorioDiario.senhas.map((senha) => (
                                                        <tr key={senha.id}>
                                                            <td>{senha.code}</td>

                                                            <td>{senha.type}</td>

                                                            <td>
                                                                {new Date(senha.created_at).toLocaleString('pt-BR', {
                                                                    timeZone: 'America/Recife'
                                                                })}
                                                            </td>

                                                            <td>
                                                                {senha.started_at
                                                                    ? new Date(senha.started_at).toLocaleString('pt-BR', {
                                                                        timeZone: 'America/Recife'
                                                                    })
                                                                    : '-'}
                                                            </td>

                                                            <td>
                                                                {senha.finished_at
                                                                    ? new Date(senha.finished_at).toLocaleString('pt-BR', {
                                                                        timeZone: 'America/Recife'
                                                                    })
                                                                    : '-'}
                                                            </td>

                                                            <td>{senha.guiche || '-'}</td>

                                                            <td>
                                                                <span className={`gestor-status-senha ${senha.status === 'ATENDIDA'
                                                                    ? 'status-atendida'
                                                                    : senha.status === 'NÃO_COMPARECEU'
                                                                        ? 'status-ausente'
                                                                        : 'status-outros'}`}>
                                                                    {senha.status.replaceAll('_', ' ')}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>

                                        {relatorioDiario.senhas.length === 0 && (
                                            <p>Nenhuma senha emitida nesta data.</p>
                                        )}

                                    </div>
                                )}
                            </div>
                        ) : secao === 'mensal' ? (
                            <div className="gestor-relatorio">
                                <h2>Relatório mensal</h2>

                                <p>Consulte os atendimentos realizados por mês.</p>

                                <div className="gestor-filtros">
                                    <label htmlFor="mesRelatorio">
                                        Mês do relatório
                                    </label>

                                    <input
                                        id="mesRelatorio"
                                        type="month"
                                        value={mesRelatorio}
                                        onChange={(e) => setMesRelatorio(e.target.value)}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => carregarRelatorioMensal()}
                                        disabled={carregandoMensal || !mesRelatorio}
                                    >
                                        Consultar
                                    </button>
                                </div>

                                {carregandoMensal && (
                                    <p>Carregando relatório mensal...</p>
                                )}

                                {erroMensal && (
                                    <p className="gestor-erro">
                                        {erroMensal}
                                    </p>
                                )}
                                {relatorioMensal && !carregandoMensal && !erroMensal && (
                                    <div className="gestor-contadores">
                                        <div className="gestor-contador">
                                            <h3>Senhas emitidas</h3>
                                            <strong>
                                                {relatorioMensal.resumo.totalEmitidas}
                                            </strong>
                                        </div>

                                        <div className="gestor-contador ativos">
                                            <h3>Senhas atendidas</h3>
                                            <strong>
                                                {relatorioMensal.resumo.totalAtendidas}
                                            </strong>
                                        </div>

                                        <div className="gestor-contador">
                                            <h3>Tempo médio de atendimento</h3>
                                            <strong>
                                                {relatorioMensal.resumo.tempoMedioAtendimento != null
                                                    ? `${Math.floor(relatorioMensal.resumo.tempoMedioAtendimento / 60)}m ${Math.floor(relatorioMensal.resumo.tempoMedioAtendimento % 60)}s`
                                                    : 'Sem dados'}
                                            </strong>
                                        </div>
                                    </div>
                                )}
                                {relatorioMensal && !carregandoMensal && !erroMensal && (
                                    <div>
                                        <h3>Resumo por categoria</h3>

                                        <div className="gestor-tabela-container">
                                            <table className="gestor-tabela">
                                                <thead>
                                                    <tr>
                                                        <th>Categoria</th>
                                                        <th>Emitidas</th>
                                                        <th>Atendidas</th>
                                                        <th>Tempo médio</th>
                                                    </tr>
                                                </thead>

                                                <tbody>
                                                    <tr>
                                                        <td>Prioritárias (SP)</td>
                                                        <td>{relatorioMensal.resumo.porTipo.SP.emitidas}</td>
                                                        <td>{relatorioMensal.resumo.porTipo.SP.atendidas}</td>
                                                        <td>
                                                            {formatarTempo(relatorioMensal.resumo.porTipo.SP.tempoMedioAtendimento)}
                                                        </td>
                                                    </tr>

                                                    <tr>
                                                        <td>Retirada de exames (SE)</td>
                                                        <td>{relatorioMensal.resumo.porTipo.SE.emitidas}</td>
                                                        <td>{relatorioMensal.resumo.porTipo.SE.atendidas}</td>
                                                        <td>
                                                            {formatarTempo(relatorioMensal.resumo.porTipo.SE.tempoMedioAtendimento)}
                                                        </td>
                                                    </tr>

                                                    <tr>
                                                        <td>Gerais (SG)</td>
                                                        <td>{relatorioMensal.resumo.porTipo.SG.emitidas}</td>
                                                        <td>{relatorioMensal.resumo.porTipo.SG.atendidas}</td>
                                                        <td>
                                                            {formatarTempo(relatorioMensal.resumo.porTipo.SG.tempoMedioAtendimento)}
                                                        </td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}
                                {relatorioMensal && !carregandoMensal && !erroMensal && (
                                    <div>
                                        <h3>Detalhamento das senhas</h3>

                                        <div className="gestor-tabela-container">
                                            <table className="gestor-tabela">
                                                <thead>
                                                    <tr>
                                                        <th>Senha</th>
                                                        <th>Tipo</th>
                                                        <th>Emissão</th>
                                                        <th>Início</th>
                                                        <th>Término</th>
                                                        <th>Guichê</th>
                                                        <th>Status</th>
                                                    </tr>
                                                </thead>

                                                <tbody>
                                                    {relatorioMensal.senhas.map((senha) => (
                                                        <tr key={senha.id}>
                                                            <td>{senha.code}</td>
                                                            <td>{senha.type}</td>

                                                            <td>
                                                                {new Date(senha.created_at).toLocaleString('pt-BR', {
                                                                    timeZone: 'America/Recife'
                                                                })}
                                                            </td>

                                                            <td>
                                                                {senha.started_at
                                                                    ? new Date(senha.started_at).toLocaleString('pt-BR', {
                                                                        timeZone: 'America/Recife'
                                                                    })
                                                                    : '-'}
                                                            </td>

                                                            <td>
                                                                {senha.finished_at
                                                                    ? new Date(senha.finished_at).toLocaleString('pt-BR', {
                                                                        timeZone: 'America/Recife'
                                                                    })
                                                                    : '-'}
                                                            </td>

                                                            <td>{senha.guiche || '-'}</td>
                                                            <td>
                                                                <span className={`gestor-status-senha ${senha.status === 'ATENDIDA'
                                                                    ? 'status-atendida'
                                                                    : senha.status === 'NÃO_COMPARECEU'
                                                                        ? 'status-ausente'
                                                                        : 'status-outros'}`}>
                                                                    {senha.status.replaceAll('_', ' ')}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}

                                                    {relatorioMensal.senhas.length === 0 && (
                                                        <tr>
                                                            <td colSpan={7}>
                                                                Nenhuma senha encontrada neste mês.
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : secao === 'auditoria' ? (
                            <div className="gestor-auditoria">
                                <h2>Auditoria do sistema</h2>

                                <p>Consulte os registros de operações realizadas no sistema.</p>
                                {carregandoAuditoria && (
                                    <p>Carregando registros de auditoria...</p>
                                )}

                                {erroAuditoria && (
                                    <p className="gestor-erro">
                                        {erroAuditoria}
                                    </p>
                                )}

                                {!carregandoAuditoria && !erroAuditoria && (
                                    <p>Total de registros: {auditoria.length}</p>
                                )}
                                <div className="gestor-tabela-container">
                                    <table className="gestor-tabela">
                                        <thead>
                                            <tr>
                                                <th>ID</th>
                                                <th>Funcionário</th>
                                                <th>Perfil</th>
                                                <th>Senha</th>
                                                <th>Guichê</th>
                                                <th>Ação</th>
                                                <th>Data e hora</th>
                                                <th>Detalhes</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {auditoria.map((registro) => (
                                                <tr key={registro.id}>
                                                    <td>{registro.id}</td>
                                                    <td>{registro.funcionario}</td>
                                                    <td>{registro.perfil}</td>
                                                    <td>{registro.senha || '-'}</td>
                                                    <td>{registro.guiche || '-'}</td>
                                                    <td>{formatarAcao(registro.acao)}</td>
                                                    <td>
                                                        {new Date(registro.created_at).toLocaleString('pt-BR')}
                                                    </td>
                                                    <td>{formatarDetalhes(registro)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ) : (
                            <p>Funcionalidade em desenvolvimento.</p>
                        )}

                    </section>
                )}

            </main>

            <footer className="gestor-footer">
                Projeto nassauTickets
            </footer>

        </div>
    );
}

export default Gestor;