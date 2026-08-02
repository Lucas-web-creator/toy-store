# 🧸 ToyStore — E-Commerce de Brinquedos (UI/UX)

Uma interface moderna e responsiva para e-commerce de brinquedos, desenvolvida com foco em **User Interface (UI)** acessível e **User Experience (UX)** fluida. O projeto adota uma arquitetura limpa, sem dependência de bibliotecas externas ou frameworks, utilizando apenas as tecnologias fundamentais da Web.

---

## 🎯 Objetivos de UI/UX

* **Design Reativo & Limpo:** Uso de uma paleta de cores equilibrada para transmitir energia e diversão sem poluir visualmente a experiência de navegação.
* **Hierarquia Visual Direta:** Organização dos cards de produto priorizando preço, avaliações e botão de ação direta.
* **Microinterações:** Feedback imediato de interações no grid (hover em cards, botões) e transição fluida do carrinho lateral (*Drawer*).
* **Filtragem sem Reload:** Sistema de busca por texto, filtro por faixas etárias, categorias e limites de preço com atualização dinâmica do DOM.

---

## 🛠️ Arquitetura do Projeto

O projeto foi construído sob uma estrutura modular enxuta e focada na separação clara de responsabilidades:

```text
loja-de-brinquedos/
│
├── index.html          # Marcação semântica e acessibilidade (DOM)
├── variables.css       # Design Tokens (Cores, fontes, espaçamentos e reset global)
├── style.css           # Layouts (CSS Grid, Flexbox), componentes e responsividade
├── data.js             # Base de dados estruturada (Mock JSON/Array de produtos)
└── app.js              # Gerenciamento de estado, filtros e lógica do carrinho
