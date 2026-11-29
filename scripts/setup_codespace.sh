#!/usr/bin/env bash
set -e
echo "=== Instalando 7z, unrar e Pillow no Codespace ==="
sudo apt-get update -qq && sudo apt-get install -y -qq p7zip-full unrar python3-pil
echo "=== Executando pipeline de conversao dos 8.466 arquivos ==="
python3 scripts/import_all_8466.py
