# Fornos Food

Delivery de Paragominas. Pedido rápido, sabor em casa!

App de delivery no estilo iFood, com quatro áreas no mesmo app:

- **Cliente**: escolhe a loja, monta o carrinho, faz o pedido (Pix, dinheiro ou cartão na entrega), acompanha a entrega e avalia.
- **Loja**: abre e fecha a loja, aceita ou recusa pedidos, marca como pronto, edita o cardápio e vê a taxa semanal do Fornos Food.
- **Entregador**: fica online, aceita corridas, abre a rota no Google Maps ou no Waze, confirma a entrega e vê os ganhos e o acerto do dia.
- **Administrador**: aprova lojas e entregadores, marca as taxas pagas, define a porcentagem, a chave Pix e as taxas de entrega por bairro.

## Como abrir

Depois de ligar o GitHub Pages, o app fica em:
https://oiinunber-commits.github.io/Fornos-Food/

Na tela de entrada, use o **Acesso rápido** para entrar como Cliente, Loja, Entregador ou Administrador.
No Chrome do Android, toque nos três pontinhos e em **Instalar app** para ele ficar na tela do celular.

## Ligar o GitHub Pages (uma vez só)

1. No repositório, abra **Settings** e depois **Pages**.
2. Em **Branch**, escolha `main` e a pasta `/ (root)`.
3. Toque em **Save** e espere uns 2 minutos.

## O que é demonstração

Esta versão guarda tudo no próprio aparelho. Isso serve para mostrar o app funcionando às lojas.
Para pedidos entre celulares diferentes, login com Google e localização do entregador ao vivo,
o próximo passo é ligar o app ao Firebase (Authentication e Firestore).

## Arquivos

- `index.html`: o app inteiro.
- `manifest.json` e `sw.js`: deixam o app instalável e abrindo sem internet.
- `icons/`: ícones do app.
