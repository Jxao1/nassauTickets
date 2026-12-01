import jwt from 'jsonwebtoken';
import db from '../database.js';

// Autentica o usuário
export async function autenticar(req, res, next) {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
        return res.status(401).json({
            error: 'Acesso não autorizado.'
        });
    }

    const token = authorization.split(' ')[1];

    let dados;

    try {
        dados = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ['HS256']
        });

        // Valida o identificador do usuário
        if (
            !Number.isSafeInteger(dados?.id) ||
            dados.id <= 0 ||
            dados.id > 2147483647
        ) {
            return res.status(401).json({
                error: 'Token inválido.'
            });
        }

    } catch (erro) {
        return res.status(401).json({
            error: 'Token inválido ou expirado.'
        });
    }

    try {
        const [usuarios] = await db.execute(
            'SELECT id, nome, usuario, perfil FROM usuarios WHERE id = ? AND ativo = 1',
            [dados.id]
        );

        if (usuarios.length === 0) {
            return res.status(401).json({
                error: 'Usuário inexistente ou inativo.'
            });
        }

        req.usuario = usuarios[0];

        return next();

    } catch (erro) {
        return next(erro);
    }
}

// Verifica se o usuário possui perfil de gestor
export function autorizarGestor(req, res, next) {
    if (req.usuario?.perfil !== 'GESTOR') {
        return res.status(403).json({
            error: 'Acesso restrito ao gestor.'
        });
    }

    return next();
}