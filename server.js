const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('public'));


// =====================
// TESTE
// =====================
app.get('/', (req, res) => {
    res.send('Servidor online 🚀');
});


// =====================
// LISTAR AGENDAMENTOS
// =====================
app.get('/agendamentos', (req, res) => {

    const sql = `
        SELECT *
        FROM agendamentos
        ORDER BY data_hora ASC
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.error(err);

            return res.status(500).json({
                erro: 'Erro ao buscar agendamentos.'
            });
        }

        res.status(200).json(results);

    });

});


// =====================
// CRIAR AGENDAMENTO
// =====================
app.post('/agendamentos', (req, res) => {

    const { nome_cliente, servico, data_hora } = req.body;

    if (!nome_cliente || !servico || !data_hora) {

        return res.status(400).json({
            erro: 'Preencha todos os campos.'
        });

    }

    const dataAgendamento = new Date(data_hora);
    const agora = new Date();

    // Bloquear passado
    if (dataAgendamento.getTime() < (agora.getTime() - 60000)) {

        return res.status(400).json({
            erro: 'Não é permitido agendar no passado.'
        });

    }

    // Horário comercial
    const hora = parseInt(
        data_hora.split('T')[1].split(':')[0],
        10
    );

    if (hora < 8 || hora >= 19) {

        return res.status(400).json({
            erro: 'Atendemos apenas das 08:00 às 19:00.'
        });

    }

    const sql = `
        INSERT INTO agendamentos
        (nome_cliente, servico, data_hora)
        VALUES (?, ?, ?)
    `;

    db.query(
        sql,
        [nome_cliente, servico, data_hora],
        (err, result) => {

            if (err) {

                // Horário ocupado
                if (err.code === 'ER_DUP_ENTRY') {

                    return res.status(400).json({
                        erro: 'Este horário já está reservado.'
                    });

                }

                console.error(err);

                return res.status(500).json({
                    erro: 'Erro ao salvar agendamento.'
                });

            }

            res.status(201).json({
                mensagem: 'Agendamento realizado com sucesso!',
                id: result.insertId
            });

        }
    );

});


// =====================
// EDITAR AGENDAMENTO
// =====================
app.put('/agendamentos/:id', (req, res) => {

    const { id } = req.params;
    const { nome_cliente, servico, data_hora } = req.body;

    if (!nome_cliente || !servico || !data_hora) {

        return res.status(400).json({
            erro: 'Preencha todos os campos.'
        });

    }

    const dataAgendamento = new Date(data_hora);
    const agora = new Date();

    // TRAVA: Bloquear alteração para o passado
    if (dataAgendamento.getTime() < (agora.getTime() - 60000)) {

        return res.status(400).json({
            erro: 'Não é permitido alterar o agendamento para uma data no passado.'
        });

    }

    // TRAVA: Horário comercial na edição
    const hora = parseInt(
        data_hora.split('T')[1].split(':')[0],
        10
    );

    if (hora < 8 || hora >= 19) {

        return res.status(400).json({
            erro: 'Horário inválido. Atendemos apenas das 08:00 às 19:00.'
        });

    }

    const sql = `
        UPDATE agendamentos
        SET nome_cliente = ?,
            servico = ?,
            data_hora = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [nome_cliente, servico, data_hora, id],
        (err, result) => {

            if (err) {

                if (err.code === 'ER_DUP_ENTRY') {

                    return res.status(400).json({
                        erro: 'Este horário já está ocupado por outro cliente.'
                    });

                }

                console.error(err);

                return res.status(500).json({
                    erro: 'Erro ao atualizar agendamento.'
                });

            }

            res.status(200).json({
                mensagem: 'Agendamento atualizado com sucesso!'
            });

        }
    );

});


// =====================
// EXCLUIR AGENDAMENTO
// =====================
app.delete('/agendamentos/:id', (req, res) => {

    const { id } = req.params;

    const sql = `
        DELETE FROM agendamentos
        WHERE id = ?
    `;

    db.query(sql, [id], (err, result) => {

        if (err) {

            console.error(err);

            return res.status(500).json({
                erro: 'Erro ao cancelar agendamento.'
            });

        }

        if (result.affectedRows === 0) {

            return res.status(404).json({
                erro: 'Agendamento não encontrado.'
            });

        }

        res.status(200).json({
            mensagem: 'Agendamento cancelado com sucesso!'
        });

    });

});


// Procure por isso no final do seu server.js:
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);

});