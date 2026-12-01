import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import db from './database.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { autenticar, autorizarGestor } from './middlewares/auth.js';

dotenv.config();

const app = express();

// Remove a identificação do Express nos cabeçalhos
app.disable('x-powered-by');

// Origens autorizadas a acessar a API
const origensPermitidas = [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:4173'
];

// Configuração de acesso à API
app.use(cors({
    origin: origensPermitidas,
    methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Limita o tamanho das requisições JSON
app.use(express.json({
    limit: '20kb'
}));
// Encaminha erros assíncronos ao middleware global
function rotaAsync(funcao) {
    return (req, res, next) => {
        return Promise.resolve()
            .then(() => funcao(req, res, next))
            .catch(next);
    };
}
// Desfaz uma transação com tratamento de falhas
async function rollbackSeguro(connection) {
    if (!connection) {
        return;
    }

    try {
        await connection.rollback();

    } catch (erro) {
        console.error('Erro ao desfazer transação:', erro.code);

        // Descarta a conexão comprometida
        connection.destroy();

        throw erro;
    }
}
// Valida identificadores inteiros positivos
function idValido(valor) {
    if (
        typeof valor !== 'number' &&
        typeof valor !== 'string'
    ) {
        return false;
    }

    if (!/^[1-9]\d*$/.test(String(valor))) {
        return false;
    }

    const id = Number(valor);

    return Number.isSafeInteger(id) &&
        id > 0 &&
        id <= 2147483647;
}
// Valida datas no formato AAAA-MM-DD
function dataValida(valor) {
    if (
        typeof valor !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(valor)
    ) {
        return false;
    }

    const ano = Number(valor.slice(0, 4));

    if (ano < 1000 || ano > 9999) {
        return false;
    }

    const data = new Date(`${valor}T00:00:00.000Z`);

    if (Number.isNaN(data.getTime())) {
        return false;
    }

    return data.toISOString().slice(0, 10) === valor;
}
// Retorna a data atual no horário de Recife
function getToday() {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Recife',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(new Date());
}

// Retorna o horário atual de Recife
function getHorarioAtual() {
    return new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Recife',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
    }).format(new Date());
}
async function registrarAuditoria(
    connection,
    usuarioId,
    acao,
    ticketId = null,
    guicheId = null,
    detalhes = null
) {
    await connection.execute(
        `INSERT INTO auditoria
        (usuario_id, ticket_id, guiche_id, acao, detalhes)
        VALUES (?, ?, ?, ?, ?)`,
        [usuarioId, ticketId, guicheId, acao, detalhes]
    );
}
// Verifica se o expediente está aberto
function expedienteAberto() {
    if (process.env.IGNORAR_HORARIO === 'true') {
        return true;
    }

    const agora = getHorarioAtual();

    const abertura =
        process.env.HORARIO_ABERTURA || '07:00';

    const fechamento =
        process.env.HORARIO_FECHAMENTO || '17:00';

    return agora >= abertura && agora < fechamento;
}
async function encerrarFila() {
    let connection;

    try {
        const date = getToday();

        const fechamento =
            process.env.HORARIO_FECHAMENTO || '17:00';

        const expedienteEncerrado =
            process.env.IGNORAR_HORARIO !== 'true' &&
            getHorarioAtual() >= fechamento;

        connection = await db.getConnection();
        await connection.beginTransaction();

        // Bloqueia os guichês durante a atualização
        await connection.execute(
            'SELECT id FROM guiches FOR UPDATE'
        );

        // Expira as senhas sem atendimento iniciado
        await connection.execute(
            `UPDATE tickets
             SET status = 'EXPIRADA'
             WHERE status IN (
                 'AGUARDANDO',
                 'CHAMADA',
                 'CHAMADA_NOVAMENTE'
             )
             AND (
                 ticket_date < ?
                 OR (ticket_date = ? AND ? = 1)
             )`,
            [date, date, expedienteEncerrado ? 1 : 0]
        );

        // Libera os guichês com senhas expiradas
        await connection.execute(
            `UPDATE guiches g
             INNER JOIN tickets t
             ON g.ticket_atual_id = t.id
             SET g.ticket_atual_id = NULL
             WHERE t.status = 'EXPIRADA'`
        );

        await connection.commit();

    } catch (error) {
        console.error('Erro ao encerrar fila:', error);

        if (connection) {
            try {
                await rollbackSeguro(connection);

            } catch (erroRollback) {
                // A conexão foi descartada pelo rollbackSeguro
                connection = null;
            }
        }

    } finally {
        if (connection) {
            connection.release();
        }
    }
}
// Autenticação dos usuários
app.post('/api/login', rotaAsync(async (req, res) => {
    const { usuario, senha } = req.body || {};

    // Valida as credenciais recebidas
    if (
        typeof usuario !== 'string' ||
        typeof senha !== 'string' ||
        !usuario.trim() ||
        !senha.trim()
    ) {
        return res.status(400).json({
            error: 'Informe o usuário e a senha.'
        });
    }

    // Verifica os limites das credenciais
    if (
        usuario.length > 50 ||
        Buffer.byteLength(senha, 'utf8') > 72
    ) {
        return res.status(400).json({
            error: 'Usuário ou senha inválidos.'
        });
    }

    try {
        const [usuarios] = await db.execute(
            'SELECT * FROM usuarios WHERE usuario = ? AND ativo = 1',
            [usuario]
        );

        if (usuarios.length === 0) {
            return res.status(401).json({
                error: 'Usuário ou senha inválidos.'
            });
        }

        const conta = usuarios[0];

        const senhaValida = await bcrypt.compare(
            senha,
            conta.senha_hash
        );

        if (!senhaValida) {
            return res.status(401).json({
                error: 'Usuário ou senha inválidos.'
            });
        }

        const token = jwt.sign(
            {
                id: conta.id,
                perfil: conta.perfil
            },
            process.env.JWT_SECRET,
            {
                algorithm: 'HS256',
                expiresIn: process.env.JWT_EXPIRES_IN || '8h'
            }
        );

        return res.json({
            message: 'Login realizado com sucesso!',
            token,
            usuario: {
                id: conta.id,
                nome: conta.nome,
                usuario: conta.usuario,
                perfil: conta.perfil
            }
        });

    } catch (erro) {
        console.error('Erro no login:', erro);

        return res.status(500).json({
            error: 'Erro interno do servidor.'
        });
    }
}));
// Cadastro de funcionários pelo gestor
app.post('/api/usuarios', autenticar, autorizarGestor, rotaAsync(async (req, res) => {
    const { nome, usuario, senha } = req.body || {};

    // Valida os campos obrigatórios
    if (
        typeof nome !== 'string' ||
        typeof usuario !== 'string' ||
        typeof senha !== 'string' ||
        !nome.trim() ||
        !usuario.trim() ||
        !senha.trim()
    ) {
        return res.status(400).json({
            error: 'Preencha todos os campos.'
        });
    }

    if (nome.length > 100 || usuario.length > 50) {
        return res.status(400).json({
            error: 'Nome ou usuário muito longo.'
        });
    }

    if (senha.length < 8 || Buffer.byteLength(senha, 'utf8') > 72) {
        return res.status(400).json({
            error: 'A senha deve ter pelo menos 8 caracteres e no máximo 72 bytes.'
        });
    }

    let connection;

    try {
        const senhaHash = await bcrypt.hash(senha, 12);

        connection = await db.getConnection();

        await connection.beginTransaction();

        const [resultado] = await connection.execute(
            `INSERT INTO usuarios
            (nome, usuario, senha_hash, perfil, ativo)
            VALUES (?, ?, ?, ?, ?)`,
            [nome.trim(), usuario.trim(), senhaHash, 'ATENDENTE', true]
        );

        // Registra o cadastro na auditoria
        await registrarAuditoria(
            connection,
            req.usuario.id,
            'CADASTRAR_FUNCIONARIO',
            null,
            null,
            JSON.stringify({
                funcionario_id: resultado.insertId,
                nome: nome.trim(),
                usuario: usuario.trim()
            })
        );

        await connection.commit();

        return res.status(201).json({
            message: 'Atendente cadastrado com sucesso!',
            id: resultado.insertId
        });

    } catch (erro) {
        if (connection) {
            try {
                await rollbackSeguro(connection);

            } catch (erroRollback) {
                // Impede a reutilização da conexão descartada
                connection = null;

                // Registra o erro original
                console.error('Erro ao cadastrar usuário:', erro.code || erro.name);

                // Encaminha a falha ao middleware global
                throw erroRollback;
            }
        }

        if (erro.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                error: 'Esse usuário já está cadastrado.'
            });
        }

        console.error('Erro ao cadastrar usuário:', erro);

        return res.status(500).json({
            error: 'Erro interno do servidor.'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
}));
app.get('/api/usuarios', autenticar, autorizarGestor, rotaAsync(async (req, res) => {
    try {
        const [usuarios] = await db.execute(`
            SELECT
                id,
                nome,
                usuario,
                perfil,
                ativo,
                created_at
            FROM usuarios
            ORDER BY nome ASC
        `);

        return res.json(usuarios);

    } catch (erro) {
        console.error('Erro ao listar usuários:', erro);

        return res.status(500).json({
            error: 'Erro ao listar funcionários.'
        });
    }
}));
// Edição de funcionários pelo gestor
app.patch('/api/usuarios/:id', autenticar, autorizarGestor, rotaAsync(async (req, res) => {
    // Valida o identificador do funcionário
    if (!idValido(req.params.id)) {
        return res.status(400).json({
            error: 'ID inválido.'
        });
    }

    const id = Number(req.params.id);
    const { nome, usuario } = req.body || {};

    if (
        typeof nome !== 'string' ||
        typeof usuario !== 'string' ||
        !nome.trim() ||
        !usuario.trim()
    ) {
        return res.status(400).json({
            error: 'Preencha todos os campos.'
        });
    }

    if (nome.length > 100 || usuario.length > 50) {
        return res.status(400).json({
            error: 'Nome ou usuário muito longo.'
        });
    }

    let connection;

    try {
        connection = await db.getConnection();

        await connection.beginTransaction();

        // Recupera os dados anteriores do funcionário
        const [funcionarios] = await connection.execute(
            `SELECT id, nome, usuario
             FROM usuarios
             WHERE id = ? AND perfil = 'ATENDENTE'
             FOR UPDATE`,
            [id]
        );

        if (funcionarios.length === 0) {
            try {
                await rollbackSeguro(connection);

            } catch (erroRollback) {
                connection = null;
                throw erroRollback;
            }

            return res.status(404).json({
                error: 'Atendente não encontrado.'
            });
        }

        const funcionarioAnterior = funcionarios[0];

        // Atualiza os dados do funcionário
        await connection.execute(
            `UPDATE usuarios
             SET nome = ?, usuario = ?
             WHERE id = ? AND perfil = 'ATENDENTE'`,
            [nome.trim(), usuario.trim(), id]
        );

        // Registra a edição na auditoria
        await registrarAuditoria(
            connection,
            req.usuario.id,
            'EDITAR_FUNCIONARIO',
            null,
            null,
            JSON.stringify({
                funcionario_id: id,
                antes: {
                    nome: funcionarioAnterior.nome,
                    usuario: funcionarioAnterior.usuario
                },
                depois: {
                    nome: nome.trim(),
                    usuario: usuario.trim()
                }
            })
        );

        await connection.commit();

        return res.json({
            message: 'Funcionário atualizado com sucesso!'
        });

    } catch (erro) {
    if (connection) {
        try {
            await rollbackSeguro(connection);

        } catch (erroRollback) {
            // Impede a reutilização da conexão descartada
            connection = null;

            // Registra o erro original
            console.error('Erro ao editar funcionário:', erro.code || erro.name);

            // Encaminha a falha ao middleware global
            throw erroRollback;
        }
    } else {
        throw erro;
    }

        if (erro.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                error: 'Esse usuário já está cadastrado.'
            });
        }

        console.error('Erro ao editar funcionário:', erro);

        return res.status(500).json({
            error: 'Erro ao editar funcionário.'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
}));
// Ativação e desativação de funcionários pelo gestor
app.patch('/api/usuarios/:id/ativo', autenticar, autorizarGestor, rotaAsync(async (req, res) => {
    // Valida o identificador do funcionário
    if (!idValido(req.params.id)) {
        return res.status(400).json({
            error: 'ID inválido.'
        });
    }

    const id = Number(req.params.id);
    const { ativo } = req.body || {};

// Valida o status do funcionário
if (typeof ativo !== 'boolean') {
    return res.status(400).json({
        error: 'Status inválido.'
    });
}

    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        const [funcionarios] = await connection.execute(
            `SELECT id, nome, usuario, ativo
             FROM usuarios
             WHERE id = ? AND perfil = 'ATENDENTE'
             FOR UPDATE`,
            [id]
        );

        if (funcionarios.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                error: 'Atendente não encontrado.'
            });
        }

        const funcionario = funcionarios[0];

        if (Boolean(funcionario.ativo) === ativo) {
            await connection.rollback();

            return res.json({
                message: 'O funcionário já possui esse status.'
            });
        }

        await connection.execute(
            `UPDATE usuarios
             SET ativo = ?
             WHERE id = ?`,
            [ativo, id]
        );

        // Registra a alteração na auditoria
        await registrarAuditoria(
            connection,
            req.usuario.id,
            ativo ? 'ATIVAR_FUNCIONARIO' : 'DESATIVAR_FUNCIONARIO',
            null,
            null,
            JSON.stringify({
                funcionario_id: id,
                nome: funcionario.nome,
                usuario: funcionario.usuario,
                antes: Boolean(funcionario.ativo),
                depois: ativo
            })
        );

        await connection.commit();

        return res.json({
            message: ativo
                ? 'Funcionário ativado com sucesso!'
                : 'Funcionário desativado com sucesso!'
        });

    } catch (erro) {
        if (connection) {
            await connection.rollback();
        }

        console.error('Erro ao alterar status:', erro);

        return res.status(500).json({
            error: 'Erro ao alterar status do funcionário.'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
}));
// Consulta dos registros de auditoria pelo gestornode --check backend/src/server.js
app.get('/api/relatorios/diario', autenticar, autorizarGestor, rotaAsync(async (req, res) => {
    const data = req.query.data ?? getToday();

    // Valida a data informada
    if (!dataValida(data)) {
        return res.status(400).json({
            error: 'Data inválida.'
        });
    }

    try {
        const [senhas] = await db.execute(
            `SELECT
                t.id,
                t.code,
                t.type,
                t.status,
                t.created_at,
                t.started_at,
                t.finished_at,
                g.nome AS guiche,
                CASE
    WHEN t.status = 'ATENDIDA'
        AND t.started_at IS NOT NULL
        AND t.finished_at IS NOT NULL
        AND t.finished_at >= t.started_at
    THEN TIMESTAMPDIFF(
        SECOND,
        t.started_at,
        t.finished_at
    )
    ELSE NULL
END AS tempo_atendimento
             FROM tickets t
             LEFT JOIN guiches g ON g.id = t.guiche_id
             WHERE t.ticket_date = ?
             ORDER BY t.created_at ASC`,
            [data]
        );

        const atendidas = senhas.filter(
            senha => senha.status === 'ATENDIDA'
        );

        const temposValidos = atendidas.filter(
            senha => senha.tempo_atendimento !== null &&
                senha.tempo_atendimento >= 0
        );

        const tempoTotal = temposValidos.reduce(
            (total, senha) => total + Number(senha.tempo_atendimento),
            0
        );

        const porTipo = {};

        for (const tipo of ['SP', 'SE', 'SG']) {
            const temposTipo = temposValidos.filter(
                senha => senha.type === tipo
            );

            const tempoMedioTipo = temposTipo.length > 0
                ? Math.round(
                    temposTipo.reduce(
                        (total, senha) =>
                            total + Number(senha.tempo_atendimento),
                        0
                    ) / temposTipo.length
                )
                : null;

            porTipo[tipo] = {
                emitidas: senhas.filter(
                    senha => senha.type === tipo
                ).length,

                atendidas: atendidas.filter(
                    senha => senha.type === tipo
                ).length,

                tempoMedioAtendimento: tempoMedioTipo
            };
        }

        const resumo = {
            totalEmitidas: senhas.length,
            totalAtendidas: atendidas.length,
            porTipo,

            tempoMedioAtendimento: temposValidos.length > 0
                ? Math.round(tempoTotal / temposValidos.length)
                : null
        };

        return res.json({
            data,
            resumo,
            senhas
        });

    } catch (erro) {
        console.error('Erro no relatório diário:', erro);

        return res.status(500).json({
            error: 'Erro ao consultar relatório diário.'
        });
    }
}));
// Relatório mensal de atendimentos
app.get('/api/relatorios/mensal', autenticar, autorizarGestor, rotaAsync(async (req, res) => {
    const mes = req.query.mes ?? getToday().slice(0, 7);

    // Valida o mês informado
    if (
        typeof mes !== 'string' ||
        !/^\d{4}-(0[1-9]|1[0-2])$/.test(mes) ||
        !dataValida(`${mes}-01`) ||
        mes === '9999-12'
    ) {
        return res.status(400).json({
            error: 'Mês inválido.'
        });
    }

    try {
        const [senhas] = await db.execute(
            `SELECT
                t.id,
                t.code,
                t.type,
                t.status,
                t.created_at,
                t.started_at,
                t.finished_at,
                g.nome AS guiche,
                CASE
    WHEN t.status = 'ATENDIDA'
        AND t.started_at IS NOT NULL
        AND t.finished_at IS NOT NULL
        AND t.finished_at >= t.started_at
    THEN TIMESTAMPDIFF(
        SECOND,
        t.started_at,
        t.finished_at
    )
    ELSE NULL
END AS tempo_atendimento
            FROM tickets t
            LEFT JOIN guiches g ON t.guiche_id = g.id
            WHERE t.ticket_date >= ?
            AND t.ticket_date < DATE_ADD(?, INTERVAL 1 MONTH)
            ORDER BY t.created_at ASC`,
            [`${mes}-01`, `${mes}-01`]
        );

        const atendidas = senhas.filter(
            senha => senha.status === 'ATENDIDA'
        );

        const tempos = atendidas.filter(
            senha => senha.tempo_atendimento !== null
                && senha.tempo_atendimento >= 0
        );

        const tempoMedio = tempos.length > 0
            ? Math.round(
                tempos.reduce(
                    (total, senha) =>
                        total + Number(senha.tempo_atendimento),
                    0
                ) / tempos.length
            )
            : null;

        const porTipo = {};

        for (const tipo of ['SP', 'SE', 'SG']) {
            const temposTipo = tempos.filter(
                senha => senha.type === tipo
            );

            const tempoMedioTipo = temposTipo.length > 0
                ? Math.round(
                    temposTipo.reduce(
                        (total, senha) =>
                            total + Number(senha.tempo_atendimento),
                        0
                    ) / temposTipo.length
                )
                : null;

            porTipo[tipo] = {
                emitidas: senhas.filter(
                    senha => senha.type === tipo
                ).length,

                atendidas: atendidas.filter(
                    senha => senha.type === tipo
                ).length,

                tempoMedioAtendimento: tempoMedioTipo
            };
        }

        const resumo = {
            totalEmitidas: senhas.length,
            totalAtendidas: atendidas.length,
            porTipo,
            tempoMedioAtendimento: tempoMedio
        };

        return res.json({
            mes,
            resumo,
            senhas
        });

    } catch (erro) {
        console.error('Erro no relatório mensal:', erro);

        return res.status(500).json({
            error: 'Erro ao consultar relatório mensal.'
        });
    }
}));
app.get('/api/auditoria', autenticar, autorizarGestor, rotaAsync(async (req, res) => {
    try {
        const [registros] = await db.execute(`
            SELECT
                a.id,
                a.usuario_id,
                u.nome AS funcionario,
                u.perfil,
                a.ticket_id,
                t.code AS senha,
                a.guiche_id,
                g.nome AS guiche,
                a.acao,
                a.detalhes,
                a.created_at
            FROM auditoria a
            INNER JOIN usuarios u ON a.usuario_id = u.id
            LEFT JOIN tickets t ON a.ticket_id = t.id
            LEFT JOIN guiches g ON a.guiche_id = g.id
            ORDER BY a.created_at DESC, a.id DESC
        `);

        return res.json(registros);

    } catch (erro) {
        console.error('Erro ao consultar auditoria:', erro);

        return res.status(500).json({
            error: 'Erro ao consultar registros de auditoria.'
        });
    }
}));
// Retorna os dados do usuário autenticado
app.get('/api/me', autenticar, (req, res) => {
    res.json({
        usuario: req.usuario
    });
});
// Verifica se a API está funcionando
app.get('/api/health', (_req, res) => {
    res.json({
        status: 'ok',
        message: 'API nassauTickets funcionando'
    });
});

// Emissão de senhas
app.post('/api/tickets', rotaAsync(async (req, res) => {
    if (!expedienteAberto()) {
        return res.status(403).json({
            error: 'Expediente encerrado. Atendimento das 07h às 17h.'
        });
    }
    const { type } = req.body || {};
    const validTypes = ['SP', 'SE', 'SG'];

    if (!validTypes.includes(type)) {
        return res.status(400).json({
            error: 'Tipo de senha inválido'
        });
    }

    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        const date = getToday();

        // Atualiza o contador da categoria
        await connection.execute(
            `INSERT INTO ticket_counters
        (ticket_date, type, last_sequence)
       VALUES (?, ?, 1)
       ON DUPLICATE KEY UPDATE
        last_sequence = last_sequence + 1`,
            [date, type]
        );

        // Busca o número da próxima senha
        const [rows] = await connection.execute(
            `SELECT last_sequence
       FROM ticket_counters
       WHERE ticket_date = ? AND type = ?`,
            [date, type]
        );

        const sequence = rows[0].last_sequence;

        // Verifica o limite diário da categoria
        if (sequence > 999) {
            await connection.rollback();

            return res.status(409).json({
                error: 'Limite diário de senhas desta categoria atingido.'
            });
        }

        const number = String(sequence).padStart(3, '0');
        const formattedDate = date.slice(2).replaceAll('-', '');

        const code = `${formattedDate}-${type}${number}`;
        const createdAt = new Date();

        // Salva a senha no banco de dados
        const [result] = await connection.execute(
            `INSERT INTO tickets
        (code, type, sequence, status, ticket_date, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
            [code, type, sequence, 'AGUARDANDO', date, createdAt]
        );

        await connection.commit();

        const ticket = {
            id: result.insertId,
            code,
            type,
            status: 'AGUARDANDO',
            createdAt: createdAt.toISOString()
        };

        return res.status(201).json({
            message: 'Senha emitida com sucesso!',
            ticket
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error('Erro ao emitir senha:', error);

        return res.status(500).json({
            error: 'Não foi possível emitir a senha'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
}));

// Consulta as senhas emitidas
app.get('/api/tickets', autenticar, rotaAsync(async (req, res) => {
    try {
        const [tickets] = await db.execute(
            `SELECT id, code, type, status,
        created_at AS createdAt
       FROM tickets
       ORDER BY id ASC`
        );

        return res.json(tickets);

    } catch (error) {
        console.error('Erro ao consultar senhas:', error);

        return res.status(500).json({
            error: 'Não foi possível consultar as senhas'
        });
    }
}));
async function chamarProximaSenha(req, res) {
    if (!expedienteAberto()) {
        return res.status(403).json({
            error: 'Expediente encerrado. Atendimento das 07h às 17h.'
        });
    }

    // Valida o identificador do guichê
    const { guicheId: guicheRecebido } = req.body || {};

    if (!idValido(guicheRecebido)) {
        return res.status(400).json({
            error: 'Guichê inválido.'
        });
    }

    const guicheId = Number(guicheRecebido);

    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        // Verifica a disponibilidade do guichê

        const [guiches] = await connection.execute(
            `SELECT * FROM guiches
     WHERE id = ?
     FOR UPDATE`,
            [guicheId]
        );

        if (guiches.length === 0 || !guiches[0].ativo) {
            await connection.rollback();

            return res.status(400).json({
                error: 'Guichê indisponível'
            });
        }

        if (guiches[0].ticket_atual_id !== null) {
            await connection.rollback();

            return res.status(409).json({
                error: 'O guichê já possui uma senha em atendimento'
            });
        }
        const date = getToday();

        await connection.execute(
            `INSERT INTO queue_control
    (ticket_date, last_type)
    VALUES (?, NULL)
    ON DUPLICATE KEY UPDATE
    ticket_date = ticket_date`,
            [date]
        );

        // Consulta a última categoria chamada
        const [control] = await connection.execute(
            `SELECT last_type FROM queue_control
            WHERE ticket_date = ?
            FOR UPDATE`,
            [date]
        );

        const lastType = control[0].last_type;

        // Define a ordem de prioridade
        let priorities;

        if (lastType === 'SP') {
            priorities = ['SE', 'SG', 'SP'];
        } else {
            priorities = ['SP', 'SE', 'SG'];
        }

        let ticket = null;

        // Procura a próxima senha disponível
        for (const type of priorities) {
            const [rows] = await connection.execute(
                `SELECT * FROM tickets
                WHERE type = ?
                AND status = 'AGUARDANDO'
                AND ticket_date = ?
                ORDER BY sequence ASC
                LIMIT 1
                FOR UPDATE`,
                [type, date]
            );

            if (rows.length > 0) {
                ticket = rows[0];
                break;
            }
        }

        // Verifica se a fila está vazia
        if (!ticket) {
            await connection.commit();

            return res.status(404).json({
                message: 'Nenhuma senha aguardando'
            });
        }

        // Atualiza o estado da senha
        await connection.execute(
            `UPDATE tickets
     SET status = 'CHAMADA',
         called_at = NOW(3),
         guiche_id = ?
     WHERE id = ?`,
            [guicheId, ticket.id]
        );
        // Registra a primeira chamada da senha
        await connection.execute(
            `INSERT INTO chamadas
    (ticket_id, guiche_id, numero_chamada)
    VALUES (?, ?, ?)`,
            [ticket.id, guicheId, 1]
        );
        await registrarAuditoria(
            connection,
            req.usuario.id,
            'CHAMAR_SENHA',
            ticket.id,
            guicheId
        );
        // Vincula a senha ao guichê
        await connection.execute(
            `UPDATE guiches
    SET ticket_atual_id = ?
    WHERE id = ?`,
            [ticket.id, guicheId]
        );
        // Registra a última categoria chamada
        await connection.execute(
            `UPDATE queue_control
            SET last_type = ?
            WHERE ticket_date = ?`,
            [ticket.type, date]
        );

        await connection.commit();

        return res.json({
            message: 'Senha chamada com sucesso!',
            ticket: {
                id: ticket.id,
                code: ticket.code,
                type: ticket.type,
                status: 'CHAMADA'
            }
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }
        if (error.code === 'ER_LOCK_DEADLOCK') {
            throw error;
        }
        console.error('Erro ao chamar senha:', error);

        return res.status(500).json({
            error: 'Não foi possível chamar a senha'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
}
// Rota de chamada com proteção contra deadlocks
app.post('/api/tickets/next', autenticar, rotaAsync(async (req, res) => {
    const maxTentativas = 3;

    for (let tentativa = 1; tentativa <= maxTentativas; tentativa++) {
        try {
            return await chamarProximaSenha(req, res);

        } catch (error) {
            if (
                error.code === 'ER_LOCK_DEADLOCK' &&
                tentativa < maxTentativas
            ) {
                console.warn(
                    `Deadlock detectado. Tentativa ${tentativa + 1}`
                );

                await new Promise(resolve =>
                    setTimeout(resolve, 100 * tentativa)
                );

                continue;
            }

            console.error('Erro ao chamar senha:', error);

            return res.status(500).json({
                error: 'Não foi possível chamar a senha. Tente novamente.'
            });
        }
    }
}));
app.patch('/api/tickets/:id/status', autenticar, rotaAsync(async (req, res) => {

    // Valida o identificador da senha
    if (!idValido(req.params.id)) {
        return res.status(400).json({
            error: 'ID da senha inválido.'
        });
    }

    const id = Number(req.params.id);

    const {
        status,
        guicheId: guicheRecebido
    } = req.body || {};

    // Valida o identificador do guichê
    if (!idValido(guicheRecebido)) {
        return res.status(400).json({
            error: 'Guichê inválido.'
        });
    }

    const guicheId = Number(guicheRecebido);

    // Valida os status aceitos pela rota
    const statusValidos = [
        'CHAMADA_NOVAMENTE',
        'EM_ATENDIMENTO',
        'ATENDIDA',
        'NÃO_COMPARECEU'
    ];

    if (!statusValidos.includes(status)) {
        return res.status(400).json({
            error: 'Status inválido.'
        });
    }
    if (
        !expedienteAberto() &&
        (
            status === 'EM_ATENDIMENTO' ||
            status === 'CHAMADA_NOVAMENTE'
        )
    ) {
        return res.status(403).json({
            error: 'Expediente encerrado.'
        });
    }
    // Define as mudanças de estado permitidas
    const transicoes = {
        CHAMADA: [
            'CHAMADA_NOVAMENTE',
            'EM_ATENDIMENTO'
        ],
        CHAMADA_NOVAMENTE: [
            'EM_ATENDIMENTO',
            'NÃO_COMPARECEU'
        ],
        EM_ATENDIMENTO: [
            'ATENDIDA'
        ]
    };

    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        const [guiches] = await connection.execute(
            `SELECT * FROM guiches
     WHERE id = ?
     FOR UPDATE`,
            [guicheId]
        );

        if (
            guiches.length === 0 ||
            !guiches[0].ativo ||
            Number(guiches[0].ticket_atual_id) !== Number(id)
        ) {
            await connection.rollback();

            return res.status(400).json({
                error: 'Esta senha não pertence ao guichê informado'
            });
        }
        const [rows] = await connection.execute(
            'SELECT * FROM tickets WHERE id = ? FOR UPDATE',
            [id]
        );
        if (rows.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                error: 'Senha não encontrada'
            });
        }

        const ticket = rows[0];

        // Verifica se a mudança é permitida
        const permitidos = transicoes[ticket.status] || [];

        if (!permitidos.includes(status)) {
            await connection.rollback();

            return res.status(400).json({
                error: 'Mudança de status não permitida'
            });
        }

        await connection.execute(
            `UPDATE tickets
     SET status = ?
     WHERE id = ?`,
            [status, id]
        );

        // Registra o horário da segunda chamada
        if (status === 'CHAMADA_NOVAMENTE') {
            await connection.execute(
                'UPDATE tickets SET called_at = NOW(3) WHERE id = ?',
                [id]
            );

            // Registra a segunda chamada no histórico
            await connection.execute(
                `INSERT INTO chamadas
        (ticket_id, guiche_id, numero_chamada)
        VALUES (?, ?, ?)`,
                [id, guicheId, 2]
            );

            // Registra a segunda chamada na auditoria
            await registrarAuditoria(
                connection,
                req.usuario.id,
                'CHAMAR_NOVAMENTE',
                id,
                guicheId
            );
        }
        // Registra o horário de início do atendimento
        if (status === 'EM_ATENDIMENTO') {
            await connection.execute(
                'UPDATE tickets SET started_at = NOW(3) WHERE id = ?',
                [id]
            );

            await registrarAuditoria(
                connection,
                req.usuario.id,
                'INICIAR_ATENDIMENTO',
                id,
                guicheId
            );
        }
        // Registra o horário de finalização
        if (status === 'ATENDIDA') {
            await connection.execute(
                'UPDATE tickets SET finished_at = NOW(3) WHERE id = ?',
                [id]
            );

            await registrarAuditoria(
                connection,
                req.usuario.id,
                'FINALIZAR_ATENDIMENTO',
                id,
                guicheId
            );
        }
        // Libera o guichê após encerrar o atendimento
        if (status === 'ATENDIDA' || status === 'NÃO_COMPARECEU') {
            await connection.execute(
                `UPDATE guiches
         SET ticket_atual_id = NULL
         WHERE ticket_atual_id = ?`,
                [id]
            );
        }
        if (status === 'NÃO_COMPARECEU') {
            await registrarAuditoria(
                connection,
                req.usuario.id,
                'NAO_COMPARECEU',
                id,
                guicheId
            );
        }
        await connection.commit();

        return res.json({
            message: 'Status atualizado com sucesso!',
            ticket: {
                id: ticket.id,
                code: ticket.code,
                type: ticket.type,
                status: status
            }
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error('Erro ao atualizar senha:', error);

        return res.status(500).json({
            error: 'Não foi possível atualizar a senha'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
}));
// Consulta a senha atual do guichê
app.get('/api/guiches/:id/atual', autenticar, rotaAsync(async (req, res) => {
    // Valida o identificador do guichê
    if (!idValido(req.params.id)) {
        return res.status(400).json({
            error: 'Guichê inválido.'
        });
    }

    const id = Number(req.params.id);

    try {
        const [rows] = await db.execute(
            `SELECT
                g.id AS guicheId,
                g.nome,
                g.ativo,
                t.id AS ticketId,
                t.code,
                t.type,
                t.status
             FROM guiches g
             LEFT JOIN tickets t
                ON g.ticket_atual_id = t.id
             WHERE g.id = ?`,
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                error: 'Guichê não encontrado'
            });
        }

        const guiche = rows[0];

        return res.json({
            guiche: {
                id: guiche.guicheId,
                nome: guiche.nome,
                ativo: Boolean(guiche.ativo)
            },
            ticket: guiche.ticketId ? {
                id: guiche.ticketId,
                code: guiche.code,
                type: guiche.type,
                status: guiche.status
            } : null
        });

    } catch (error) {
        console.error('Erro ao consultar guichê:', error);

        return res.status(500).json({
            error: 'Não foi possível consultar o guichê'
        });
    }
}));
// Consulta as últimas senhas chamadas
app.get('/api/painel', rotaAsync(async (req, res) => {
    try {
        const date = getToday();

        const [tickets] = await db.execute(
            `SELECT
        t.id,
        t.code,
        t.type,
        t.status,
        t.called_at AS calledAt,
        t.guiche_id AS guicheId,
        g.nome AS guicheNome
     FROM tickets t
     LEFT JOIN guiches g
        ON t.guiche_id = g.id
     WHERE t.ticket_date = ?
     AND t.called_at IS NOT NULL
     ORDER BY t.called_at DESC, t.id DESC
     LIMIT 5`,
            [date]
        );

        return res.json(tickets);

    } catch (error) {
        console.error('Erro ao consultar painel:', error);

        return res.status(500).json({
            error: 'Não foi possível consultar o painel'
        });
    }
}));
// Tratamento de rotas inexistentes
app.use((req, res) => {
    return res.status(404).json({
        error: 'Rota não encontrada.'
    });
});

// Tratamento global de erros
app.use((erro, req, res, next) => {
    if (res.headersSent) {
        return next(erro);
    }

    // JSON malformado
    if (erro.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: 'JSON inválido.'
        });
    }

    // Requisição acima do limite permitido
    if (erro.type === 'entity.too.large') {
        return res.status(413).json({
            error: 'Requisição muito grande.'
        });
    }

    // Outros erros de requisição
    if (erro.status >= 400 && erro.status < 500) {
        return res.status(erro.status).json({
            error: 'Requisição inválida.'
        });
    }

    // Registra informações básicas no servidor
    console.error('Erro interno da API:', erro.name);

    return res.status(500).json({
        error: 'Erro interno do servidor.'
    });
});
// Inicia o servidor
const port = process.env.PORT || 3001;

app.listen(port, () => {
    console.log(`API nassauTickets disponível em http://localhost:${port}`);

    // Verifica a fila ao iniciar o servidor
    encerrarFila();

    // Verifica a fila a cada 30 segundos
    setInterval(encerrarFila, 30000);
});