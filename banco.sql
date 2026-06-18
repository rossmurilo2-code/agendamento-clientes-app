-- Criando o nosso banco de dados do zero
CREATE DATABASE db_barbearia;

-- Avisando o MySQL que vamos usar esse banco a partir de agora
USE db_barbearia;

-- Criando a tabela onde os agendamentos vão ficar salvos
CREATE TABLE agendamentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome_cliente VARCHAR(100) NOT NULL,
    servico VARCHAR(100) NOT NULL,
    data_hora DATETIME NOT NULL
);