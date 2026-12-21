# Fornos Food

Delivery de Paragominas. Pedido rápido, sabor em casa!

App de delivery no estilo iFood. Uma conta só serve para tudo:

- **Cliente**: vê lojas e ofertas, monta o carrinho, faz o pedido (Pix, dinheiro ou cartão na entrega), acompanha a entrega e avalia.
- **Loja**: cadastra a loja, monta o cardápio com fotos e ofertas, divulga o link, abre e fecha, aceita ou recusa pedidos, marca como pronto e vê a taxa semanal.
- **Entregador**: se cadastra, fica online, aceita corridas, abre a rota no Google Maps ou no Waze e vê os ganhos e o acerto do dia.
- **Administrador**: aprova lojas e entregadores, marca as taxas pagas, define a porcentagem, a chave Pix e as taxas de entrega por bairro.

Os pedidos ficam no Supabase (projeto `fornos-go`, tabelas `food_*`) e aparecem na hora para a loja e para os entregadores.

## Endereço

https://oiinunber-commits.github.io/Fornos-Food/

As lojas e os cardápios aparecem sem cadastro; a conta só é pedida na hora de finalizar o pedido. Cada loja tem um link próprio: `?loja=ID`. O antigo `demo.html` só leva para o app.

## Ajustes que precisam ser feitos uma vez

1. **GitHub Pages**: em Settings > Pages, escolha a branch `main` e a pasta `/ (root)` e salve.
2. **Supabase > Authentication > Sign In / Providers > Email**: desligue **Confirm email**. Sem isso, quem cria conta precisa confirmar por e-mail, e o servidor de e-mail padrão do Supabase só entrega para os e-mails da sua equipe. Esse ajuste vale também para o app de corridas do mesmo projeto.
3. **Administrador**: crie sua conta no app e mande o e-mail para quem cuida do banco colocar você na tabela `food_admins`.

## Segurança

- O navegador só lê os dados. Tudo que muda dados passa pelas funções `food_*` do banco, que conferem quem está pedindo.
- O preço do pedido é calculado no servidor a partir do cardápio, não pelo celular do cliente.
- Cada pessoa só vê os próprios pedidos. A loja vê os pedidos dela, o entregador vê as corridas prontas e as dele.

## Arquivos

- `index.html` e `app.js`: o app.
- `demo.html`: manda o link antigo da demonstração para o app.
- `vendor/`: biblioteca do Supabase (supabase-js 2.120.0, licença MIT).
- `manifest.json` e `sw.js`: deixam o app instalável.
- `icons/`: ícones do app.
