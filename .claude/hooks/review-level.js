// PreToolUse on Skill: refuse a /code-review that names no level, which would reuse the level Claude Code stored.
let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let input = {};
  try { input = JSON.parse(raw).tool_input || {}; } catch { process.exit(0); }
  if (!/(^|:)code-review$/.test(input.skill || "")) process.exit(0);
  const words = String(input.args || "").toLowerCase().split(/\s+/);
  if (words.some((w) => /^(low|medium|high|xhigh|max|ultra)$/.test(w))) process.exit(0);
  process.stderr.write("Name the level: /code-review <level> <target>. Pick it from the diff with deliver-change step 3.\n");
  process.exit(2);
});
