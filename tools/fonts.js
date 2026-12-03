// Trims Cartoon's two display faces to the glyphs their few fixed words use: Pacifico sets "in"/"en", the years and
// the suitcase prop's “Bon Voyage”, Gochi Hand letters the notepad prop. The full fonts stay in git at FULL; each run subsets from them again, so a
// glyph added to KEEP only needs `node tools/fonts.js` (needs Python with fonttools and brotli:
// `py -m pip install --user fonttools brotli`). tests/fonts.test.js fails if a page shows a character a face lacks.
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync } = require("child_process");

const FULL = "06c1cc6"; // the commit that holds the untrimmed files
const DIGITS = "0123456789";
// per file: every character the pages may set in that face, in both languages, and the face's name
const KEEP = {
  "pacifico-latin.woff2": { chars: "ein –“”BonVyag" + DIGITS, family: "Pacifico" },
  "gochi-hand-latin.woff2": { chars: "“” WrittenbyHandEscritoamo", family: "Gochi Hand" },
};

if (require.main === module) {
  const root = path.join(__dirname, ".."), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "fonts-"));
  for (const [file, { chars }] of Object.entries(KEEP)) {
    const src = path.join(tmp, file), out = path.join(root, "assets/fonts", file);
    fs.writeFileSync(src, execFileSync("git", ["show", `${FULL}:assets/fonts/${file}`], { cwd: root }));
    execFileSync(process.platform === "win32" ? "py" : "python3", ["-m", "fontTools.subset", src, `--text=${chars}`,
      "--flavor=woff2", "--layout-features=*", `--output-file=${out}`], { stdio: "inherit" });
    console.log(`${file}  ${(fs.statSync(src).size / 1024).toFixed(1)} KB → ${(fs.statSync(out).size / 1024).toFixed(1)} KB`);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
}

module.exports = { KEEP };
