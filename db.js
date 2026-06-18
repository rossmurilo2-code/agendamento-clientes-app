const mysql = require('mysql2');

// Cria a conexão com o banco de dados
const connection = mysql.createConnection({
    host: '127.0.0.1',
    user: 'root',
    password: 'mysql', // Se você colocou senha no SENAI, digite ela aqui dentro das aspas (ex: 'root' ou 'mysql')
    database: 'db_barbearia',
    port: 3306
});

// Testa se a conexão funcionou
connection.connect((err) => {
    if (err) {
        console.error('Erro ao conectar no MySQL: ' + err.stack);
        return;
    }
    console.log('Conectado ao banco de dados MySQL com sucesso! 🗄️');
});

module.exports = connection;