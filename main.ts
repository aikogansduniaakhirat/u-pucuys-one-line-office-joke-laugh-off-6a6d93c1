import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE: string = "The all-hands moved to 8am so the CEO could make it. At 7:58 he declined, and the projector put the decline on the wall in 40-point type: his only appearance at the meeting.";
const CHARACTER_LIMIT = 200;
const STORY_BEATS: readonly string[] = ["all-hands", "7:58", "declined", "projector"];
const FINAL_TURN = "his only appearance at the meeting.";

/**
 * Guard-to-criterion map:
 * - No CR/LF: one-line submission eligibility; no hidden second line.
 * - Nonblank: an actual joke entry rather than an empty submission.
 * - ASCII: the requested plain-text format, without Unicode substitutions.
 * - Printable characters: readable text, without invisible control characters.
 * - Length 1..200: the competition's tight, one-line character budget.
 * - Each required beat present: the office-life setup and visual payoff survive.
 * - Strict beat order: narrative clarity and timing preserve the comic reversal.
 * - No saturated token: freshness; avoid the specified recycled office material.
 * - Exact final turn: concision and punchline placement, without explanation after it.
 * These mechanical checks protect the entry's shape, not a guarantee of laughter.
 */
function validateEntry(line: string): void {
  assert.ok(!/[\r\n]/.test(line), "gate: entry must be a single line");
  assert.ok(line.trim().length > 0, "gate: entry must not be blank");
  assert.ok(/^[\x00-\x7f]*$/.test(line), "gate: entry must use ASCII only");
  assert.ok(!/[^\x20-\x7e]/.test(line), "gate: entry must contain printable characters only");
  assert.ok(line.length >= 1 && line.length <= CHARACTER_LIMIT,
    `gate: character count ${line.length} must be within 1..${CHARACTER_LIMIT}`);

  let previousPosition = -1;
  for (const beat of STORY_BEATS) {
    const position = line.indexOf(beat);
    assert.ok(position !== -1, `gate: missing story beat: ${beat}`);
    assert.ok(position > previousPosition, `gate: story beat out of narrative order: ${beat}`);
    previousPosition = position;
  }

  const saturatedToken = line.match(/\b(?:printer|Monday|Zoom|mute|standup|reply-all|thermostat|cubicle plant)\b/i);
  assert.ok(saturatedToken === null,
    `gate: saturated office-joke token: ${saturatedToken?.[0] ?? "unknown"}`);

  assert.ok(line.endsWith(FINAL_TURN), "gate: entry must end on his only appearance at the meeting.");
}

validateEntry(LINE);
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDirectory, { recursive: true });
writeFileSync(join(outputDirectory, "entry.txt"), LINE, "utf8");
console.log(`chars ${LINE.length} / bytes ${Buffer.byteLength(LINE, "utf8")}`);
console.log(LINE);
