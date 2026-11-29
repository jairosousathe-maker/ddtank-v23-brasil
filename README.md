# 🎯 DDTank v2.3 Brasil — Edição Pro (GitHub / GitHub Pages)

Reescrita modular e fiel em **HTML5 Canvas 60 FPS**, **CSS3** e **JavaScript** do **DDTank v2.3** 100% em Português do Brasil, empacotada com **116 ativos oficiais** extraídos diretamente dos seus arquivos do Drive e dos 5 pacotes RAR (`Resource.rar`, `Web.rar`, `image.rar`, `image2.rar`, `image3.rar`).

## 📂 Estrutura do Repositório

```text
ddtank-v23-brasil-pro/
├── index.html                  # Entrada limpa (8,7 KB — pronto para GitHub Pages)
├── css/style.css               # Estilos completos (Praça, Mochila, Ferreiro, Sala, Batalha)
├── js/
│   ├── assets_manifest.js      # Manifesto dos 116 arquivos oficiais em assets/
│   └── game.js                 # Motor X1 60 FPS, física, Ferreiro, Pérolas, Sala e PvE
├── assets/
│   ├── maps/                   # 9 mapas oficiais destrutíveis (back.jpg + fore.webp)
│   ├── weapons/                # Armas oficiais, Anjo/Escudo e sprites de batalha raros
│   ├── avatars/                # Até 8 trajes oficiais 3-quadros + halos +10/+12 (circlelight)
│   ├── bosses/                 # Sprites animados 4-quadros (Living001/002/003/004/005/006/108)
│   ├── fx/                     # Explosões SWF 6-quadros (Normal, Rara, Lança e POW)
│   ├── emotes/                 # 10 GIFs animados oficiais (smallface/*.gif)
│   ├── ui/                     # Praça (hall.swf), HUD (game.swf) e ícones oficiais (tool/*.png)
│   └── audio/                  # 12 efeitos sonoros MP3 oficiais extraídos de DDT/audio.swf
├── server/
│   ├── server.js               # Servidor HTTP + relay WebSocket pronto para salas X1 online
│   └── package.json
├── docs/relatorio_paridade.html# Auditoria forense completa dos 5 RARs (8.466 arquivos)
└── scripts/index_extra_maps.py # Indexador automático para adicionar os 125 mapas extras de image2.rar
```

## 🚀 Publicar no GitHub Pages (3 passos)

1. Crie um repositório no GitHub e envie todo o conteúdo da pasta `ddtank-v23-brasil-pro/`.
2. Acesse **Settings → Pages**.
3. Em **Build and deployment**, selecione **Deploy from a branch**, escolha `main` e `/ (root)`, e salve.

## 💻 Rodar Localmente

```bash
# Opção 1 (Python)
python3 -m http.server 8080

# Opção 2 (Node.js + WebSocket X1)
cd server && npm install && npm start
```
