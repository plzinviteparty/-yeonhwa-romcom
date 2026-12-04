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
# Bundle the approved paragraphs directly so the game and its dialogue archive agree.
approved=json.loads((root/"data/approved-doorway-registers.json").read_text(encoding="utf-8"))
polite_scenes={}
for entry in approved["entries"]:
    npc=entry["npc"]
    if npc in polite_scenes:
        raise ValueError(f"Duplicate doorway approval: {npc}")
    polite_scenes[npc]={}
    for phase in ("early","later"):
        scene=entry[phase]
        speakers=iter(scene["speakers"])
        lines=[]
        for paragraph in scene["text"].split("\n\n"):
            if paragraph.startswith("“"):
                speaker=next(speakers,None)
                if not paragraph.endswith("”") or speaker not in ("npc","player"):
                    raise ValueError(f"Invalid doorway dialogue: {npc} {phase}")
                lines.append([speaker,paragraph[1:-1]])
            else:
                lines.append(["narration",paragraph])
        if next(speakers,None) is not None or not any(side=="npc" for side,_ in lines):
            raise ValueError(f"Invalid doorway speakers: {npc} {phase}")
        variant={"lines":lines}
        if "host" in scene:
            variant["host"]=scene["host"]
        polite_scenes[npc][phase]=variant
doorway_prelude=("const doorwayPoliteScenes="+json.dumps(polite_scenes,ensure_ascii=False,separators=(",",":"))+";\n").encode("utf-8")
phone_lines=json.loads((root/"data/approved-phone-corrections.json").read_text(encoding="utf-8"))
phone_prelude=("const approvedPhoneLines="+json.dumps(phone_lines,ensure_ascii=False,separators=(",",":"))+";\n").encode("utf-8")
jihan_choices=json.loads((root/"data/approved-jihan-daily-player.json").read_text(encoding="utf-8"))
jihan_prelude=("const jihanDailyPlayerChoices="+json.dumps(jihan_choices,ensure_ascii=False,separators=(",",":"))+";\n").encode("utf-8")
cafe_outings=json.loads((root/"data/approved-cafe-outing-registers.json").read_text(encoding="utf-8"))
cafe_prelude=("const cafeOutingRegisters="+json.dumps(cafe_outings,ensure_ascii=False,separators=(",",":"))+";\n").encode("utf-8")
taeo_lines=json.loads((root/"data/approved-taeo-casual.json").read_text(encoding="utf-8"))
taeo_prelude=("const approvedTaeoCasual="+json.dumps(taeo_lines,ensure_ascii=False,separators=(",",":"))+";\n").encode("utf-8")
alley_witness=json.loads((root/"data/approved-alley-kiss-witness.json").read_text(encoding="utf-8"))
alley_prelude=("const alleyWitnessNarration="+json.dumps(alley_witness["narration"],ensure_ascii=False)+";\n").encode("utf-8")
ijun_mugs=json.loads((root/"data/approved-ijun-couple-mugs.json").read_text(encoding="utf-8"))
mug_prelude=("const ijunCoupleMugReplies="+json.dumps(ijun_mugs,ensure_ascii=False,separators=(",",":"))+";\n").encode("utf-8")
spring_lines=json.loads((root/"data/approved-second-spring.json").read_text(encoding="utf-8"))
spring_prelude=("const springTripPhotoRecall="+json.dumps(spring_lines["springTripPhotoRecall"],ensure_ascii=False)+";\n").encode("utf-8")
# All modules share a single private game scope, including the BGM controller.
contact_copy=json.loads((root/"data/approved-friend-contacts.json").read_text(encoding="utf-8"))
contact_prelude=("const friendContactCopy="+json.dumps(contact_copy,ensure_ascii=False,separators=(",",":"))+";\n").encode("utf-8")
script=b"(function(){\n"+contact_prelude+room_prelude+doorway_prelude+phone_prelude+jihan_prelude+cafe_prelude+taeo_prelude+alley_prelude+mug_prelude+spring_prelude+b"".join(p.read_bytes() for p in sorted(src.glob("*.js")))+b"\n})();\n"
html=(src/"template.html").read_bytes().replace(b"@@STYLE@@",(src/"style.css").read_bytes()).replace(b"@@SCRIPT@@",script)
(root/"index.html").write_bytes(html)
