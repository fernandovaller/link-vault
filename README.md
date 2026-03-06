# Link Vault

Link Vault é uma aplicação simples de gerenciamento de URLs construída com Electron (ou ambiente web simples). Permite salvar, buscar e categorizar links com descrição e tags. O foco é uma interface limpa, escura e moderna utilizando glassmorphism.

![Link Vault](screenshot.png)

## Estrutura do Projeto

- `index.html` - Página principal da interface.
- `styles.css` - Estilos globais e componentes.
- `renderer.js` - Lógica de interação com o DOM e armazenamento de links.
- `preload.js` - (Se aplicável) carrega APIs seguras para o renderer (no contexto de Electron).
- `main.js` - Arquivo de entrada do Electron / inicialização da aplicação.
- `generate-icon.js` - Script de geração de ícone (aparentemente).
- `package.json` - Metadados do projeto e dependências.
- `assets/` - Recursos estáticos (imagens, ícones, etc.).

## Funcionalidades

- Adicionar links com URL, descrição e tags.
- Visualizar lista de links recentes.
- Filtrar por busca em URL, descrição ou tags.
- Excluir links.
- Configurar local de armazenamento (`links.json`) através de uma janela de configurações.

## Dependências

Definidas em `package.json`. Tipicamente incluem Electron e bibliotecas utilitárias.

## Como Usar

1. Clone ou baixe este repositório.
2. Instale as dependências:
   ```sh
   npm install
   ```
3. Inicie o aplicativo:
   ```sh
   npm start
   ```
   (ou conforme a configuração do `package.json`)

4. A interface será aberta; adicione/gerencie seus links.

## Desenvolvimento

- Edite os arquivos HTML/CSS/JS conforme necessário.
- Use `npm run build` se houver script de empacotamento.

## Licença

Projeto geralmente aberto; adicione sua licença preferida.

> Mantenha seus links organizados e acessíveis com Link Vault!
