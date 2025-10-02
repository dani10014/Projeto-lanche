document.addEventListener('DOMContentLoaded', () => {
    const containerProdutos = document.getElementById('produtos-carrinho');
    const spanTotal = document.getElementById('total-carrinho');
    const btnFinalizar = document.querySelector('.btn-finalizar');
    const modal = document.getElementById('modal-qrcode');
    const spanFechar = document.querySelector('.fechar-modal');
    const spanTotalModal = document.getElementById('modal-total-valor');
    const btnConfirmarWhatsApp = document.getElementById('btn-confirmar-whatsapp');
    const inputNomeCliente = document.getElementById('nome-cliente');
    const inputEnderecoCliente = document.getElementById('endereco-cliente');
    const btnUsarLocalizacao = document.getElementById('btn-usar-localizacao');

    let map;
    let marker;
    let localizacaoSelecionada = null;

    let carrinho = JSON.parse(localStorage.getItem('carrinhoDeCompras')) || [];

    function salvarCarrinho() {
        localStorage.setItem('carrinhoDeCompras', JSON.stringify(carrinho));
    }

    function renderizarCarrinho() {
        containerProdutos.innerHTML = ''; // Limpa a visualização atual
        let total = 0;

        if (carrinho.length === 0) {
            containerProdutos.innerHTML = '<p class="carrinho-vazio">Seu carrinho está vazio.</p>';
            btnFinalizar.style.display = 'none'; // Esconde o botão se o carrinho estiver vazio
        } else {
            btnFinalizar.style.display = 'block'; // Mostra o botão se houver itens no carrinho
            carrinho.forEach((produto, index) => {
                const itemCarrinho = document.createElement('div');
                itemCarrinho.classList.add('item-carrinho');

                // Informações do produto (Nome e Preço)
                itemCarrinho.innerHTML = `
                    <img src="${produto.imagem}" alt="${produto.nome}" class="imagem-produto-carrinho">
                    <div class="info-produto">
                    <span class="nome-produto">${produto.nome}</span>
                    <span class="preco-produto">${produto.preco}</span>
                    </div>
                    <div class="controle-quantidade">
                    <button class="btn-quantidade" data-index="${index}" data-action="decrease">-</button>
                    <span class="quantidade">${produto.quantidade}</span>
                    <button class="btn-quantidade" data-index="${index}" data-action="increase">+</button>
                    </div>
                `;
                containerProdutos.appendChild(itemCarrinho);

                // Calcula o total
                const precoNumerico = parseFloat(produto.preco.replace('R$', '').replace('Porção', '').replace(',', '.').trim());
                if (!isNaN(precoNumerico)) {
                    total += precoNumerico * produto.quantidade;
                }
            });
        }

        // Formata e exibe o total
        spanTotal.innerText = `R$ ${total.toFixed(2).replace('.', ',')}`;
    }

    // Delegação de eventos para os botões de quantidade
    containerProdutos.addEventListener('click', (event) => {
        if (event.target.classList.contains('btn-quantidade')) {
            const index = parseInt(event.target.dataset.index);
            const action = event.target.dataset.action;

            if (action === 'increase') {
                carrinho[index].quantidade++;
            } else if (action === 'decrease') {
                carrinho[index].quantidade--;
                if (carrinho[index].quantidade <= 0) {
                    // Remove o item se a quantidade for 0 ou menos
                    carrinho.splice(index, 1);
                }
            }

            salvarCarrinho();
            renderizarCarrinho();
        }
    });

    function inicializarMapa(lat = -23.55052, lng = -46.633308) { // Coordenadas de São Paulo como padrão
        if (map) {
            map.remove();
        }
        map = L.map('map').setView([lat, lng], 15);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);

        marker = L.marker([lat, lng], { draggable: true }).addTo(map);

        localizacaoSelecionada = { lat, lng };

        marker.on('dragend', function(event) {
            const position = marker.getLatLng();
            localizacaoSelecionada = { lat: position.lat, lng: position.lng };
        });
    }

    // --- LÓGICA DE LA VENTANA MODAL ---
    btnFinalizar.addEventListener('click', () => {
        if (carrinho.length > 0) {
            spanTotalModal.innerText = spanTotal.innerText; // Copia o total para a modal
            modal.style.display = 'block'; // Muestra la modal
            setTimeout(() => inicializarMapa(), 100); // Inicializa o mapa um pouco depois de abrir o modal
        } else {
            alert('Seu carrinho está vazio. Adicione produtos antes de finalizar o pedido.');
        }
    });

    btnUsarLocalizacao.addEventListener('click', () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(position => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                localizacaoSelecionada = { lat, lng };
                map.setView([lat, lng], 17);
                marker.setLatLng([lat, lng]);
            }, () => {
                alert('Não foi possível obter sua localização. Por favor, selecione no mapa manualmente.');
            });
        } else {
            alert('Geolocalização não é suportada por este navegador.');
        }
    });

    spanFechar.addEventListener('click', () => {
        modal.style.display = 'none'; // Oculta la modal
    });

    btnConfirmarWhatsApp.addEventListener('click', () => {
        const nomeCliente = inputNomeCliente.value.trim();
        const enderecoCliente = inputEnderecoCliente.value.trim();

        if (nomeCliente === "") {
            alert("Por favor, preencha seu nome.");
            return;
        }
        if (enderecoCliente === "" && !localizacaoSelecionada) {
            alert("Por favor, preencha seu endereço ou selecione uma localização no mapa.");
            return;
        }

        // --- IMPORTANTE: Coloque seu número aqui ---
        const numeroVendedor = '5567991070222'; // Exemplo: 55 (cód. país) + 11 (DDD) + 999998888 (seu número)

        let mensagem = `Olá! 👋 Pedido novo!\n\n*Cliente:* ${nomeCliente}\n`;

        if (enderecoCliente) {
            mensagem += `*Endereço Digitado:* ${enderecoCliente}\n`;
        }
        if (localizacaoSelecionada) {
            const linkMapa = `https://www.google.com/maps?q=${localizacaoSelecionada.lat},${localizacaoSelecionada.lng}`;
            mensagem += `*Localização no Mapa:* ${linkMapa}\n`;
        }

        mensagem += `\n*Itens do Pedido:*\n`;

        carrinho.forEach(produto => {
            mensagem += `▪️ ${produto.quantidade}x ${produto.nome}\n`;
        });

        mensagem += `\n*Total do Pedido: ${spanTotal.innerText}*`;

        const linkWhatsApp = `https://wa.me/${numeroVendedor}?text=${encodeURIComponent(mensagem)}`;

        carrinho = [];
        salvarCarrinho();
        window.open(linkWhatsApp, '_blank');
        modal.style.display = 'none';
        renderizarCarrinho();
        document.querySelector('.container-finalizacao').innerHTML = '<h2>Pedido Enviado!</h2><p>Sua ordem foi enviada. Ele será preparado assim que o pagamento for confirmado.</p>';
    });

    // Renderiza o carrinho ao carregar a página
    renderizarCarrinho();
});