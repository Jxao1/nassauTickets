import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();
// Validação das variáveis de ambiente
const variaveisObrigatorias = [
  'DB_HOST',
  'DB_USER',
  'DB_PASSWORD',
  'DB_NAME',
  'DB_PORT'
];

for (const variavel of variaveisObrigatorias) {
  if (!process.env[variavel]?.trim()) {
    throw new Error(
      `Variável de ambiente obrigatória ausente: ${variavel}`
    );
  }
}

const porta = Number(process.env.DB_PORT);

if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
  throw new Error('Porta do MySQL inválida.');
}

const pool = mysql.createPool({
host: process.env.DB_HOST,
user: process.env.DB_USER,
password: process.env.DB_PASSWORD,
database: process.env.DB_NAME,
port: porta,

  // Gerenciamento das conexões
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 50,
  connectTimeout: 10000,

  // Configuração de caracteres
  charset: 'utf8mb4'
});

export default pool;