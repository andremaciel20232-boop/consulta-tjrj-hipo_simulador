# Lista Hipossuficientes · Capital · TJRJ 1ªR

Consulta, projeções e simulador da lista de hipossuficientes. Funciona em celular (navegação inferior) e em computador (barra superior, tabela com detalhe lateral).

O site publicado é o arquivo único `index.html` (sem dependências externas além da fonte Lora). O `status.json` continua sendo escrito pelo moderador pelo próprio app e não muda.

## Como o projeto está organizado

| Caminho | Conteúdo |
| --- | --- |
| `src/data.js` | Lista dos 237 candidatos (planilha de 30/10/2026) |
| `src/logic.js` | Regras de cálculo: situação, fila efetiva, fila ativa, reposições, projeções |
| `src/mod.jsx` | Painel do moderador e linha da lista (celular) |
| `src/Lista.jsx`, `Posicoes.jsx`, `Projecoes.jsx`, `Simulador.jsx` | Telas |
| `src/App.jsx` | Estado, leitura/publicação do `status.json`, navegação |
| `src/styles.base.css`, `src/styles.layout.css` | Estilos (tema claro/escuro por variáveis) |
| `src/template.html` | Casca da página |
| `build.mjs` | Gera o `index.html` final |

## Como alterar e publicar

```
npm install      # uma vez
npm run build    # gera index.html a partir de src/
```

Depois é só enviar o `index.html` gerado para o repositório (como antes).

**Automático:** o fluxo `.github/workflows/build.yml` gera e publica o `index.html` sozinho sempre que algo em `src/` muda na branch `main`. Assim basta editar os arquivos de `src/` (por exemplo `src/data.js`) pelo site do GitHub; o `index.html` é atualizado em cerca de 1 minuto. Para atualizar os dados da planilha, edite `src/data.js` e rode o build novamente.

O `index.html` publicado é sempre o resultado do build; não o edite à mão.
