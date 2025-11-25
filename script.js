// MEMÓRIA VOLÁTIL (Variáveis de Sessão)
// Armazena as filas enquanto a página está aberta
let filas = {
    'SP': [], // Senha Prioritária
    'SE': [], // Senha Exame
    'SG': []  // Senha Geral
};

// Contadores sequenciais para cada tipo
let sequencias = {
    'SP': 0,
    'SE': 0,
    'SG': 0
};

// Histórico do painel (5 últimas chamadas)
let historicoChamadas = [];

// Controle de fluxo de prioridade (Regra do PDF):
// Alternância entre SP e (SE ou SG)
// true = a última chamada foi SP (agora deve tentar SE ou SG)
// false = a última não foi SP (agora deve tentar SP)
let ultimaFoiSP = false; 

// Relógio no topo da página
setInterval(() => {
    const agora = new Date();
    document.getElementById('relogio').innerText = agora.toLocaleTimeString('pt-BR');
}, 1000);

// --- FUNÇÃO 1: GERAR SENHA (TOTEM) ---
function gerarSenha(tipo) {
    const data = new Date();
    
    // Formata a data para YYMMDD
    const ano = String(data.getFullYear()).slice(-2);
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    
    // Incrementa a sequência do tipo escolhido
    sequencias[tipo]++;
    const seq = String(sequencias[tipo]).padStart(2, '0');
    
    // Cria a etiqueta no formato exigido: YYMMDD-PPSQ
    const etiqueta = `${ano}${mes}${dia}-${tipo}${seq}`;
    
    // Adiciona na fila correta
    filas[tipo].push(etiqueta);
    
    // Atualiza a tela
    atualizarContadores();
    mostrarMensagemTotem(`Senha impressa: ${etiqueta}`);
}

// Feedback visual no Totem
function mostrarMensagemTotem(msg) {
    const el = document.getElementById('mensagem-totem');
    el.innerText = msg;
    // Apaga a mensagem após 3 segundos
    setTimeout(() => el.innerText = '', 3000);
}

// --- FUNÇÃO 2: CHAMAR PRÓXIMO (ALGORITMO DE PRIORIDADE) ---
function chamarProximo() {
    const guiche = document.getElementById('numero-guiche').value;
    let senhaChamada = null;

    // Lógica baseada no diagrama: [SP] -> [SE|SG] -> [SP]
    
    if (ultimaFoiSP) {
        // Se a última foi Prioritária, a vez agora é de Exame ou Geral
        if (filas['SE'].length > 0) {
            senhaChamada = filas['SE'].shift();
            ultimaFoiSP = false; // Próxima deve ser SP
        } else if (filas['SG'].length > 0) {
            senhaChamada = filas['SG'].shift();
            ultimaFoiSP = false; // Próxima deve ser SP
        } else if (filas['SP'].length > 0) {
            // Se não tem ninguém de Exame ou Geral, mas tem Prioritária, chama Prioritária
            senhaChamada = filas['SP'].shift();
            ultimaFoiSP = true; 
        }
    } else {
        // Se a última NÃO foi Prioritária, agora É a vez da Prioritária
        if (filas['SP'].length > 0) {
            senhaChamada = filas['SP'].shift();
            ultimaFoiSP = true;
        } else {
            // Se não tem Prioritária, tenta Exame, depois Geral
            if (filas['SE'].length > 0) {
                senhaChamada = filas['SE'].shift();
            } else if (filas['SG'].length > 0) {
                senhaChamada = filas['SG'].shift();
            }
            ultimaFoiSP = false;
        }
    }

    if (senhaChamada) {
        atualizarPainel(senhaChamada, guiche);
        atualizarContadores();
        document.getElementById('log-atendimento').innerText = `Chamando: ${senhaChamada}`;
    } else {
        alert("Não há senhas nas filas!");
    }
}

// --- FUNÇÃO 3: ATUALIZAR INTERFACE (PAINEL E HISTÓRICO) ---
function atualizarPainel(senha, guiche) {
    // Pega o que estava no display principal
    const displaySenha = document.getElementById('display-senha');
    const displayGuiche = document.getElementById('display-guiche');
    const senhaAnterior = displaySenha.innerText;
    
    // Se havia uma senha antes, move para o histórico
    if (senhaAnterior !== '---') {
        adicionarAoHistorico(senhaAnterior);
    }

    // Atualiza o display principal com a nova senha
    displaySenha.innerText = senha;
    displayGuiche.innerText = guiche;
}

function adicionarAoHistorico(senha) {
    historicoChamadas.unshift(senha); // Adiciona no início da lista
    
    // Mantém apenas as 5 últimas, removendo a mais antiga se passar de 5
    if (historicoChamadas.length > 5) {
        historicoChamadas.pop();
    }
    
    // Redesenha a lista na tela
    const lista = document.getElementById('lista-historico');
    lista.innerHTML = '';
    historicoChamadas.forEach(s => {
        const li = document.createElement('li');
        li.innerText = s;
        lista.appendChild(li);
    });
}

function atualizarContadores() {
    document.getElementById('qtd-sp').innerText = filas['SP'].length;
    document.getElementById('qtd-se').innerText = filas['SE'].length;
    document.getElementById('qtd-sg').innerText = filas['SG'].length;
}