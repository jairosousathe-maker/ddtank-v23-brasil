#!/usr/bin/env python3
"""
DDTank v2.3 Brasil — Reescritor 100% Original de js/assets_manifest.js
Varre TODOS os arquivos reais presentes no repositorio (assets/ + assets/full_pack/ + assets/ui_v23/)
e gera um js/assets_manifest.js limpo, sem 404, mapeando armas, roupas, mapas, emotes e UI originais.
"""
import os, re, json

ROOT = os.getcwd()
MANIFEST_PATH = os.path.join(ROOT, "js", "assets_manifest.js")

def nat_key(s):
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r"(\d+)", s)]

def rel_exists(rel):
    return os.path.isfile(os.path.join(ROOT, rel))

# 1. Carrega chaves existentes que realmente existem no disco (audio MP3, bosses, explosoes, icones)
existing = {}
if os.path.isfile(MANIFEST_PATH):
    raw = open(MANIFEST_PATH, encoding="utf-8", errors="ignore").read()
    i, j = raw.find("{"), raw.rfind("}")
    if i != -1 and j != -1:
        try:
            old = json.loads(raw[i:j+1])
            for k, v in old.items():
                if isinstance(v, str) and rel_exists(v):
                    existing[k] = v
        except Exception:
            pass

assets = dict(existing)

# 2. Texturas limpas dos SWFs originais (assets/ui_v23/)
ui_map = {
    "plaza_bg": "assets/ui_v23/plaza_bg.jpg",
    "plaza_clouds": "assets/ui_v23/plaza_clouds.png",
    "store_bg": "assets/ui_v23/store_panel_str.jpg",
    "store_panel_str": "assets/ui_v23/store_panel_str.jpg",
    "store_panel_embed": "assets/ui_v23/store_panel_embed.jpg",
    "store_panel_comp": "assets/ui_v23/store_panel_comp.jpg",
    "store_panel_trans": "assets/ui_v23/store_panel_trans.jpg",
    "room_boss_banner": "assets/ui_v23/room_boss_banner.png",
    "pow_bg": "assets/ui_v23/pow_bg.jpg",
    "battle_hud_bar": "assets/ui_v23/battle_hud_bar.png",
}
for k, v in ui_map.items():
    if rel_exists(v):
        assets[k] = v

# 3. Varre TODOS os mapas reais em assets/full_pack/maps/
maps_dir = os.path.join(ROOT, "assets", "full_pack", "maps")
maps_found = []
if os.path.isdir(maps_dir):
    files = set(os.listdir(maps_dir))
    mids = sorted(
        set(m.group(1) for fn in files for m in [re.match(r"^map_(\d+)\.jpg$", fn)] if m),
        key=nat_key
    )
    for mid in mids:
        bg = f"assets/full_pack/maps/map_{mid}.jpg"
        fore = f"assets/full_pack/maps/fore_{mid}.webp"
        if not rel_exists(fore):
            fore = f"assets/full_pack/maps/fore_{mid}.png"
        if rel_exists(bg) and rel_exists(fore):
            assets[f"map_{mid}"] = bg
            assets[f"fore_{mid}"] = fore
            maps_found.append(mid)

# 4. Varre TODAS as armas reais em assets/full_pack/arm/
arm_dir = os.path.join(ROOT, "assets", "full_pack", "arm")
arms_index = {}
if os.path.isdir(arm_dir):
    for name in sorted(os.listdir(arm_dir), key=nat_key):
        base = f"assets/full_pack/arm/{name}"
        if not os.path.isdir(os.path.join(ROOT, base)):
            continue
        icon = f"{base}/1/icon.png"
        show = f"{base}/1/0/show.png"
        game = f"{base}/1/0/game.png"
        rec = {}
        if rel_exists(icon):
            rec["icon"] = icon
            assets[f"arm_icon_{name}"] = icon
        if rel_exists(show):
            rec["show"] = show
            assets[f"arm_show_{name}"] = show
        if rel_exists(game):
            rec["game"] = game
            assets[f"arm_game_{name}"] = game
        if rec:
            arms_index[name] = rec

# Remapeia chaves wp_* do jogo para os icones 100% reais de assets/full_pack/arm/
wp_arm_map = {
    "wp_brick": "brick", "wp_sbrick": "Sbrick",
    "wp_dart": "dart", "wp_sdart": "Sdart",
    "wp_bomb": "bomb", "wp_sbomb": "Sbomb",
    "wp_bombpack": "bombpack", "wp_sbombpack": "Sbombpack",
    "wp_tv": "television", "wp_stv": "Stelevision",
    "wp_toilet": "closestool", "wp_stoilet": "Sclosestool",
    "wp_opsbox": "OPSbox", "wp_sopsbox": "SOPSbox",
    "wp_electric": "electricbar", "wp_selectric": "Selectricbar",
    "wp_fruit": "fruit", "wp_sfruit": "Sfruit",
    "wp_axe": "axe", "wp_bow": "bow",
    "wp_boomerang": "boomerang", "wp_pike": "pike",
    "wp_gun": "gun", "wp_goldgun": "goldgun",
    "wp_bsh": "bsh",
}
for wkey, arm_name in wp_arm_map.items():
    if arm_name in arms_index and "icon" in arms_index[arm_name]:
        assets[wkey] = arms_index[arm_name]["icon"]

# 5. Varre TODAS as camadas modulares reais em assets/full_pack/equip/{m,f}/
equip_index = {"m": {}, "f": {}}
for g in ("m", "f"):
    for cat in ("cloth", "face", "head", "glass", "eff", "hair"):
        cdir = os.path.join(ROOT, "assets", "full_pack", "equip", g, cat)
        found = []
        if os.path.isdir(cdir):
            for item in sorted(os.listdir(cdir), key=nat_key):
                if not re.match(r"^[a-zA-Z0-9_]+$", item):
                    continue
                icon_p = f"assets/full_pack/equip/{g}/{cat}/{item}/icon_1.png"
                show_p = (
                    f"assets/full_pack/equip/{g}/hair/{item}/1/A/show.png"
                    if cat == "hair"
                    else f"assets/full_pack/equip/{g}/{cat}/{item}/1/show.png"
                )
                if rel_exists(icon_p) and rel_exists(show_p):
                    found.append(item)
        equip_index[g][cat] = found

# 6. Varre asas, pulseiras e aneis reais em assets/full_pack/equip/{wing,armlet,ring}
def scan_simple_icons(sub):
    sdir = os.path.join(ROOT, "assets", "full_pack", "equip", sub)
    out = []
    if os.path.isdir(sdir):
        for item in sorted(os.listdir(sdir), key=nat_key):
            p = f"assets/full_pack/equip/{sub}/{item}/icon.png"
            if rel_exists(p):
                out.append({"id": item, "icon": p})
                assets[f"eq_{sub}_{item}"] = p
    return out

wings_list = scan_simple_icons("wing")
armlets_list = scan_simple_icons("armlet")
rings_list = scan_simple_icons("ring")

if len(wings_list) >= 2:
    assets["eq_wing1"] = wings_list[1]["icon"]
if len(wings_list) >= 3:
    assets["eq_wing2"] = wings_list[2]["icon"]
if len(armlets_list) >= 1:
    assets["eq_brac1"] = armlets_list[0]["icon"]
if len(rings_list) >= 1:
    assets["eq_ring1"] = rings_list[0]["icon"]

# 7. Varre TODOS os emotes animados reais em assets/full_pack/smallface/
sf_dir = os.path.join(ROOT, "assets", "full_pack", "smallface")
smallfaces = []
if os.path.isdir(sf_dir):
    for fn in sorted(os.listdir(sf_dir), key=nat_key):
        if fn.lower().endswith(".gif"):
            p = f"assets/full_pack/smallface/{fn}"
            smallfaces.append(p)
            assets[f"emote_{os.path.splitext(fn)[0]}"] = p

# 8. Varre trajes de casamento reais em assets/full_pack/church/
church_info = {}
for g in ("M", "F"):
    p = f"assets/full_pack/church/{g}/cloth/cloth1/wedding_1.png"
    if rel_exists(p):
        church_info[g.lower()] = p
        assets[f"church_wedding_{g.lower()}"] = p

original_index = {
    "maps": maps_found,
    "arms": arms_index,
    "equip": equip_index,
    "wings": wings_list,
    "armlets": armlets_list,
    "rings": rings_list,
    "smallface": smallfaces,
    "church": church_info,
}

out_js = (
    "// Gerado automaticamente por rebuild_manifest_100_original.py — 100% arquivos reais do repositorio\n"
    "window.DDT_ASSETS = " + json.dumps(assets, indent=2, ensure_ascii=False) + ";\n"
    "window.DDT_ORIGINAL_INDEX = " + json.dumps(original_index, ensure_ascii=False) + ";\n"
)
with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
    f.write(out_js)

tot_eq = sum(len(v) for g in equip_index.values() for v in g.values())
print(f"MANIFEST 100% ORIGINAL REESCRITO COM SUCESSO!")
print(f"  Total de chaves em DDT_ASSETS: {len(assets)}")
print(f"  Mapas reais: {len(maps_found)} | Armas reais: {len(arms_index)} | Pecas de Avatar: {tot_eq} | Emotes GIF: {len(smallfaces)}")
