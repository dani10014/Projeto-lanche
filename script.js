document.addEventListener('DOMContentLoaded', () => {
    const botoesAdicionar = document.querySelectorAll('.adicionar-carrinho');

    // Pega o carrinho do localStorage ou cria um array vazio se não existir
    let carrinho = JSON.parse(localStorage.getItem('carrinhoDeCompras')) || [];

    botoesAdicionar.forEach(botao => {
        botao.addEventListener('click', (event) => {
            const produtoElemento = event.target.closest('.produto');
            const nomeProduto = produtoElemento.querySelector('h3').innerText;
            const precoProduto = produtoElemento.querySelector('.preco').innerText;
            const imagemProduto = produtoElemento.querySelector('img').src;

            // Verifica se o produto já existe no carrinho
            const produtoExistente = carrinho.find(item => item.nome === nomeProduto);

            if (produtoExistente) {
                // Se existe, incrementa a quantidade
                produtoExistente.quantidade++;
            } else {
                // Se não existe, adiciona com quantidade 1
                carrinho.push({
                    nome: nomeProduto,
                    preco: precoProduto,
                    imagem: imagemProduto,
                    quantidade: 1,
                });
            }

            // Salva o array atualizado no localStorage
            localStorage.setItem('carrinhoDeCompras', JSON.stringify(carrinho));

            // Feedback visual para o usuário
            botao.innerText = 'Adicionado!';
            botao.style.backgroundColor = '#28a745'; // Verde para confirmar
            setTimeout(() => {
                botao.innerText = 'Adicionar ao carrinho';
                botao.style.backgroundColor = '#c92222';
            }, 1000); // Volta ao normal depois de 1 segundo
        });
    });
});