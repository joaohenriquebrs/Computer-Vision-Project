# Realidades Múltiplas — Simulador Interativo

Simulador educacional de **AR, VR, XR e Visão Computacional** construído com HTML5 Canvas puro — sem dependências externas.

## Estrutura

```
realidades-multiplas/
├── index.html      # Estrutura e estilos
├── simulation.js   # Motor de renderização Canvas 2D
└── README.md
```

## Como rodar

### Opção 1 — VS Code + Live Server (recomendado)

1. Instale a extensão **Live Server** (Ritwick Dey) no VS Code
2. Abra a pasta do projeto no VS Code
3. Clique com o botão direito em `index.html` → **Open with Live Server**
4. O navegador abre automaticamente em `http://127.0.0.1:5500`

### Opção 2 — Abrir direto no navegador

Basta arrastar o arquivo `index.html` para qualquer aba do navegador.  
Funciona sem servidor pois não usa módulos ES ou fetch.

### Opção 3 — VS Code terminal (Python)

```bash
# Python 3
python -m http.server 5500

# Acesse: http://localhost:5500
```

## Modos disponíveis

| Modo | Descrição |
|------|-----------|
| **AR** | Grade de perspectiva, objetos flutuantes ancorados com crosshairs e scan-line |
| **VR** | Campo estelar animado com túnel de anéis em perspectiva estereoscópica |
| **XR** | Divisor dinâmico real/virtual com objetos transitando entre os dois mundos |
| **CV** | Grafo de feature points com bounding boxes e scores de detecção |

## Controles

- **Slider 1** — opacidade / imersão / fusão / limiar (varia por modo)
- **Slider 2** — velocidade / paralaxe / densidade / resolução (varia por modo)

## Tecnologias

- HTML5 Canvas 2D API
- JavaScript vanilla (ES6+)
- CSS custom properties
- `requestAnimationFrame` para animação fluida
