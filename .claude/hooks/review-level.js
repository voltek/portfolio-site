// PreToolUse on Skill: refuse a /code-review that names no level, which would reuse the level Claude Code stored.
let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let input = {};
  try { input = JSON.parse(raw).tool_input || {}; } catch { process.exit(0); }
  if (!/(^|:)code-review$/.test(input.skill || "")) process.exit(0);
  const first = String(input.args || "").trim().split(/\s+/)[0];
  if (/^(low|medium|high|xhigh|max|ultra)$/.test(first)) process.exit(0);
  process.stderr.write("Name the level first: /code-review <level> <target>. Pick it from the diff with deliver-change's table.\n");
  process.exit(2);
});
