const express = require('express');
const cors = require('cors'); // Importando a segurança do CORS
const db = require('./db');
const app = express();

app.use(cors()); // Liberando o acesso para o Front-end conversar com o Back-end
app.use(express.json());
app.use(express.static('public')); 

// 1. Rota de teste
app.get('/', (req, res) => {
    res.send('Servidor do Sistema de Agendamentos está online! 🚀');
});

// 2. Criar um novo agendamento (POST) com trava anti-duplicação definitiva
app.post('/agendamentos', (req, res) => {
    const { nome_cliente, servico, data_hora } = req.body;

    // Trava Definitiva: O DATE_FORMAT força o MySQL a ignorar segundos e fuso horário, 
    // comparando apenas Ano-Mês-Dia Hora:Minuto de forma idêntica.
    const queryVerificar = "SELECT id FROM agendamentos WHERE DATE_FORMAT(data_hora, '%Y-%m-%d %H:%i') = DATE_FORMAT(?, '%Y-%m-%d %H:%i')";
    
    db.query(queryVerificar, [data_hora], (err, rows) => {
        if (err) {
            console.error('Erro ao verificar disponibilidade:', err);
            return res.status(500).json({ erro: 'Erro interno ao verificar horário.' });
        }

        // Se o banco retornar qualquer registro no mesmo minuto, o horário está ocupado!
        if (rows && rows.length > 0) {
            return res.status(400).json({ erro: 'Desculpe, este horário já está reservado por outro cliente!' });
        }

        // Se estiver livre, realiza o insert normalmente
        const sqlInsert = 'INSERT INTO agendamentos (nome_cliente, servico, data_hora) VALUES (?, ?, ?)';
        db.query(sqlInsert, [nome_cliente, servico, data_hora], (err, result) => {
            if (err) {
                console.error('Erro ao salvar no banco:', err);
                return res.status(500).json({ erro: 'Erro ao salvar o agendamento.' });
            }
            res.status(201).json({
                mensagem: 'Agendamento realizado com sucesso! 📅',
                id_agendamento: result.insertId
            });
        });
    });
});

// 3. Listar todos os agendamentos (GET)
app.get('/agendamentos', (req, res) => {
    const sql = 'SELECT * FROM agendamentos ORDER BY data_hora ASC';

    db.query(sql, (err, results) => {
        if (err) {
            console.error('Erro ao buscar agendamentos:', err);
            return res.status(500).json({ erro: 'Erro ao buscar a lista de agendamentos.' });
        }
        res.status(200).json(results);
    });
});

// 4. Deletar um agendamento (DELETE)
app.delete('/agendamentos/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM agendamentos WHERE id = ?';

    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error('Erro ao deletar no banco:', err);
            return res.status(500).json({ erro: 'Erro ao deletar o agendamento.' });
        }
        res.status(200).json({ mensagem: 'Agendamento cancelado com sucesso! ❌' });
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando com sucesso na porta ${PORT}!`);
});