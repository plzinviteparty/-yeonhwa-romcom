from pathlib import Path
root=Path(__file__).resolve().parent
src=root/"src"
# All modules share a single private game scope, including the BGM controller.
script=b"(function(){\n"+b"".join(p.read_bytes() for p in sorted(src.glob("*.js")))+b"\n})();\n"
html=(src/"template.html").read_bytes().replace(b"@@STYLE@@",(src/"style.css").read_bytes()).replace(b"@@SCRIPT@@",script)
(root/"index.html").write_bytes(html)
