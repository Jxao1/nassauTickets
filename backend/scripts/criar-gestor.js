import bcrypt from 'bcryptjs';
import db from '../src/database.js';

async function criarGestor() {
    try {
        const nome = process.env.GESTOR_NOME?.trim();
        const usuario = process.env.GESTOR_USUARIO?.trim();
        const senha = process.env.GESTOR_SENHA;

        if (!nome || !usuario || !senha) {
            throw new Error('Informe o nome, usuário e senha do gestor.');
        }

        if (nome.length > 100 || usuario.length > 50) {
            throw new Error('Nome ou usuário muito longo.');
        }

        if (senha.length < 8 || Buffer.byteLength(senha, 'utf8') > 72) {
            throw new Error('Senha fora dos limites permitidos.');
        }

        const [gestores] = await db.execute(
            "SELECT id FROM usuarios WHERE perfil = 'GESTOR'"
        );

        if (gestores.length > 0) {
            console.log('Já existe um gestor cadastrado.');
            return;
        }

        const senhaHash = await bcrypt.hash(senha, 12);

        await db.execute(
            `INSERT INTO usuarios
            (nome, usuario, senha_hash, perfil, ativo)
            VALUES (?, ?, ?, ?, ?)`,
            [nome, usuario, senhaHash, 'GESTOR', true]
        );

        console.log('Gestor criado com sucesso!');

    } catch (erro) {
        console.error('Erro:', erro.message);
        process.exitCode = 1;
    } finally {
        await db.end();
    }
}

criarGestor();