from pathlib import Path
import json
import hashlib
root=Path(__file__).resolve().parent
src=root/"src"
# Only enable the recovered daytime rooms when the complete asset set exists.
resident_ids=[f"{npc}-home-{slot}" for npc in "ijun doyun siwoo taeo jihan hana yuri serin jian jaehee".split() for slot in "morning day afternoon evening".split()]
resident_ids=[id for id in resident_ids if (root/"assets"/(id+".webp")).is_file()]
if len(resident_ids) not in (0,40):
    raise ValueError("Resident daytime room pack is incomplete")
manifest_path=root/"data/resident-room-assets-manifest.json"
if resident_ids or manifest_path.exists():
    manifest=json.loads(manifest_path.read_text(encoding="utf-8"))
    expected={"assets/"+id+".webp" for id in resident_ids}
    if len(resident_ids)!=40 or manifest["count"]!=40 or len(manifest["files"])!=40 or {x["file"] for x in manifest["files"]}!=expected:
        raise ValueError("Invalid resident room manifest")
    for row in manifest["files"]:
        if hashlib.sha256((root/row["file"]).read_bytes()).hexdigest()!=row["webp_sha256"]:
            raise ValueError("Resident room hash mismatch: "+row["file"])
room_prelude=("const residentDayRoomAssetIds = new Set("+json.dumps(resident_ids)+");\n").encode("utf-8")
# All modules share a single private game scope, including the BGM controller.
script=b"(function(){\n"+room_prelude+b"".join(p.read_bytes() for p in sorted(src.glob("*.js")))+b"\n})();\n"
html=(src/"template.html").read_bytes().replace(b"@@STYLE@@",(src/"style.css").read_bytes()).replace(b"@@SCRIPT@@",script)
(root/"index.html").write_bytes(html)
