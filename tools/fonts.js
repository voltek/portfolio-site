// Trims Cartoon's two display faces to the glyphs their few fixed words use: Pacifico sets "in"/"en", the years and
// the suitcase prop's “Bon Voyage”, Gochi Hand letters the notepad prop. The full fonts stay in git at FULL; each run
// subsets from them again, so a glyph added to KEEP only needs `node tools/fonts.js` (needs Python with fonttools and
// brotli: `py -m pip install --user fonttools brotli`). It writes data/fonts.lock.json (each file's characters and
// hash); tests/fonts.test.js fails if a page shows a character a face lacks, or a file is not the one KEEP makes.
const fs = require("fs"), os = require("os"), path = require("path"), crypto = require("crypto");
const { execFileSync } = require("child_process");

const FULL = "06c1cc6"; // the commit that holds the untrimmed files
const DIGITS = "0123456789";
// per file: every character the pages may set in that face, in both languages, and the face's name
const KEEP = {
  "pacifico-latin.woff2": { chars: "ein –“”BonVyag" + DIGITS, family: "Pacifico" },
  "gochi-hand-latin.woff2": { chars: "“” WrittenbyHandEscritoamo", family: "Gochi Hand" },
};
const root = path.join(__dirname, ".."), LOCK = path.join(root, "data/fonts.lock.json");
const hash = file => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");

if (require.main === module) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "fonts-")), lock = {};
  try {
    // every subset is made first; the files move into place only once all of them succeeded
    for (const [file, { chars }] of Object.entries(KEEP)) {
      const src = path.join(tmp, "full-" + file), out = path.join(tmp, file);
      fs.writeFileSync(src, execFileSync("git", ["show", `${FULL}:assets/fonts/${file}`], { cwd: root }));
      execFileSync(process.platform === "win32" ? "py" : "python3", ["-m", "fontTools.subset", src, `--text=${chars}`,
        "--flavor=woff2", "--layout-features=*", `--output-file=${out}`], { stdio: "inherit" });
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
