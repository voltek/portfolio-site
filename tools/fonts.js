// Trims Cartoon's two display faces to the glyphs their few fixed words use: Pacifico sets "in"/"en", the years and
// the suitcase prop's “Bon Voyage”, Gochi Hand letters the notepad prop. Gochi Hand's license (OFL) reserves its
// name, so its trimmed copy, a modified font, is renamed (`rename`: in the file and as the CSS family). The full
// fonts stay in git at FULL; each run subsets from them again, so a glyph added to KEEP only needs
// `node tools/fonts.js` (needs Python with fonttools and brotli: `py -m pip install --user fonttools brotli`). It
// writes data/fonts.lock.json (each file's characters and hash); tests/fonts.test.js fails if a page shows a
// character a face lacks, or a file is not the one KEEP makes.
const fs = require("fs"), os = require("os"), path = require("path"), crypto = require("crypto");
const { execFileSync } = require("child_process");

const FULL = "06c1cc6"; // the commit that holds the untrimmed files
const DIGITS = "0123456789";
// per file served: the full file it comes from, every character the pages may set in it (both languages), its CSS
// family, and for a reserved name, the name it had
const KEEP = {
  "pacifico-latin.woff2": { from: "pacifico-latin.woff2", chars: "ein –“”BonVyag" + DIGITS, family: "Pacifico" },
  "notepad-hand.woff2": { from: "gochi-hand-latin.woff2", chars: "“” WrittenbyHandEscritoamo", family: "Notepad Hand",
    rename: "Gochi Hand" },
};
// writes the new name over the reserved one only in the naming records (family, unique, full, PostScript, typographic);
// the copyright (ID 0), which names the original and its reserved names, stays as the OFL requires, and the
// description (ID 10) says where the font comes from
const RENAME = `import sys
from fontTools.ttLib import TTFont
f = TTFont(sys.argv[1]); old, new = sys.argv[2], sys.argv[3]; t = f["name"]
for r in t.names:
    if r.nameID in (1, 3, 4, 6, 16, 17, 18, 21, 22):
        r.string = r.toUnicode().replace(old, new).replace(old.replace(" ", ""), new.replace(" ", ""))
t.setName(f"{new}: {old}, trimmed to the glyphs a site uses and renamed as the OFL asks of a modified font", 10, 3, 1, 0x409)
f.flavor = "woff2"; f.save(sys.argv[1])`;
const root = path.join(__dirname, ".."), LOCK = path.join(root, "data/fonts.lock.json");
const hash = file => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");

if (require.main === module) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "fonts-")), lock = {};
  try {
    // every subset is made first; the files move into place only once all of them succeeded
    const py = process.platform === "win32" ? "py" : "python3";
    for (const [file, { from, chars, family, rename }] of Object.entries(KEEP)) {
      const src = path.join(tmp, "full-" + from), out = path.join(tmp, file);
      fs.writeFileSync(src, execFileSync("git", ["show", `${FULL}:assets/fonts/${from}`], { cwd: root }));
      execFileSync(py, ["-m", "fontTools.subset", src, `--text=${chars}`,
        "--flavor=woff2", "--layout-features=*", `--output-file=${out}`], { stdio: "inherit" });
      if (rename) execFileSync(py, ["-c", RENAME, out, rename, family], { stdio: "inherit" });
      lock[file] = { chars, sha256: hash(out) };
      console.log(`${file}  ${(fs.statSync(src).size / 1024).toFixed(1)} KB → ${(fs.statSync(out).size / 1024).toFixed(1)} KB`);
    }
    for (const file of Object.keys(KEEP)) fs.copyFileSync(path.join(tmp, file), path.join(root, "assets/fonts", file));
    fs.writeFileSync(LOCK, JSON.stringify(lock, null, 2) + "\n");
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

module.exports = { KEEP, LOCK, hash };
