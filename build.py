"""Gộp src/*.html + assets thành 1 file index.html (router theo #hash). Chạy: python3 build.py"""
import re, json, pathlib
root = pathlib.Path(__file__).parent; src = root / "src"
link = lambda s: re.sub(r"\b([a-z][a-z-]*)\.html", r"#\1", s)
css = (src / "assets/app.css").read_text()
js = link((src / "assets/data.js").read_text()) + "\n" + link((src / "assets/app.js").read_text())
pages = []
for f in sorted(src.glob("*.html")):
    s = f.read_text()
    style = "\n".join(re.findall(r"<style>(.*?)</style>", s, re.S))
    body = re.search(r"<body>(.*)</body>", s, re.S).group(1)
    script = "\n".join(re.findall(r"<script>(.*?)</script>", body, re.S))
    body = re.sub(r"<script.*?</script>", "", body, flags=re.S)
    title = re.search(r"<title>(.*?)</title>", s).group(1)
    pages.append(f'{json.dumps(f.stem)}:{{t:{json.dumps(title)},css:{json.dumps(style)},html:{json.dumps(link(body).strip())},run:function(){{{link(script)}\n}}}}')
out = f"""<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<link rel="icon" href="data:,">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sổ Tiến Độ</title>
<style>{css}</style>
<style id="pagecss"></style>
<script>{js}</script>
<script>
const PAGES = {{{",".join(pages)}}};
function route() {{
  const name = location.hash.slice(1).split("?")[0] || "index";
  const p = PAGES[name] || PAGES.index;
  document.title = p.t;
  document.getElementById("pagecss").textContent = p.css;
  document.body.innerHTML = p.html;
  window.scrollTo(0, 0);
  p.run();
}}
window.addEventListener("hashchange", route);
document.addEventListener("DOMContentLoaded", route);
</script>
</head>
<body></body>
</html>
"""
(root / "index.html").write_text(out)
print("index.html", len(out) // 1024, "KB,", len(pages), "trang")
