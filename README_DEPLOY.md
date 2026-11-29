# Como atualizar o seu repositório `ddtank-v23-brasil` no GitHub

Este pacote substitui os 7 scripts remendados e os 3 CSS conflitantes por uma arquitetura modular limpa (ES Modules) que roda **100% no GitHub Pages**, preservando **todos os seus assets oficiais** (`assets/`) e o seu `js/assets_manifest.js`.

## Passo a passo

1. **NÃO apague** a pasta `assets/` nem o arquivo `js/assets_manifest.js` do seu repositório.
2. Extraia todo o conteúdo deste ZIP na raiz da pasta do seu repositório `ddtank-v23-brasil`, substituindo o `index.html`.
3. *(Opcional, recomendado para limpeza)* Remova os arquivos legados antigos que não são mais carregados:
   - `css/style.css`, `css/classic_v23_skin.css`, `css/replica_v23.css`
   - `js/game.js`, `js/modular_avatar_v23.js`, `js/catalog_loader.js`, `js/full_pack_activator.js`, `js/classic_lobby_v23.js`, `js/replica_screens_v23.js`
4. Faça o commit e push para a branch `main`:
   ```bash
   git add .
   git commit -m "Rebuild fiel DDTank v2.3: motor 1000x600, fisica calibrada e HUD classico"
   git push origin main
   ```
5. Aguarde ~1 minuto para o GitHub Pages atualizar e recarregue com `Ctrl + Shift + R` (para limpar o cache antigo).

## Testar localmente antes de subir
Por usar ES Modules (`<script type="module">`), abra via servidor HTTP local (não via `file://`):
```bash
python3 -m http.server 8080
```
Depois acesse `http://localhost:8080`.
