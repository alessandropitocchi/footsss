const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const js = fs.readFileSync(path.join(root, "src", "app.js"), "utf8");
const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

for (const id of ["board", "passBtn", "shootBtn", "tackleBtn", "endTurnBtn", "eventLog", "shotPanel", "actionNotice", "possessionInfo", "selectedInfo", "actionHint"]) {
  assert(html.includes(`id="${id}"`), `Missing HTML id: ${id}`);
}

for (const symbol of [
  "const WIDTH = 7",
  "const HEIGHT = 10",
  "const MAX_TURNS = HALF_LENGTH * 2",
  "const HALF_LINE_Y = 5",
  "function handleCellClick",
  "function attemptTackle",
  "function passTo",
  "function firstInterceptor",
  "function tackle",
  "function performHumanTackle",
  "function humanTackleCandidate",
  "function logAction",
  "function renderInfo",
  "function actionHint",
  "function shoot",
  "function aiTurn",
  "function canShoot",
  "function movementLimit",
  "function canTackle",
  "function isValidMovePath",
  "function reachableByPath",
  "function tackleChance",
  "function isLegalCellForPlayer",
  "function aiPassScore",
  "function aiMoveScore"
]) {
  assert(js.includes(symbol), `Missing JS symbol: ${symbol}`);
}

assert(js.includes("GOAL_X = [2, 3, 4]"), "Expected three-sector goal");
assert(js.includes("player.id === state.ballOwnerId ? 1 : 4"), "Expected 1 step with ball, 4 without");
assert(js.includes("function isAdjacentForTackle"), "Expected role-based tackle adjacency");
assert(js.includes("function reachableByPath"), "Expected BFS clear-path movement");
assert(js.includes("Contrasto non valido"), "Expected invalid tackle feedback");
assert(js.includes("Contrasto bloccato"), "Expected blocked tackle feedback");
assert(js.includes("Contrasto riuscito"), "Expected visible tackle success");
assert(js.includes("Contrasto fallito"), "Expected visible tackle failure");
assert(js.includes("const shooter = humanBallOwner()"), "Expected shot to use ball owner");
assert(js.includes('state.mode === "shoot" && y === 0 && GOAL_X.includes(x)'), "Expected goal-cell shot shortcut");
assert(js.includes("function humanBallOwner"), "Expected robust human ball owner helper");
assert(js.includes('document.querySelectorAll("[data-shot]")'), "Expected direct shot button handling");
assert(css.includes(".cell.shoot-target"), "Expected visible shot targets");
assert(css.includes(".app-shell"), "Expected rebuilt app shell");
assert(css.includes(".score-strip"), "Expected rebuilt scoreboard strip");
assert(css.includes(".action-banner"), "Expected visible action notice");
assert(css.includes(".readout-grid"), "Expected status readout grid");
assert(css.includes(".field-rail"), "Expected field direction rails");
assert(css.includes(".control-deck"), "Expected rebuilt command deck");
assert(html.includes("ui · min"), "Expected visible version marker");
assert(html.includes("user-scalable=no"), "Expected mobile zoom lock for board interactions");
assert(js.includes("canTackle(player, target)"), "Expected clicking adjacent human player to tackle");
assert(js.includes("tackle(player, target);\n    return true;"), "Expected AI tackle attempt to count as an action");
assert(css.includes("touch-action: manipulation"), "Expected tap zoom prevention");
assert(css.includes("pointer-events: none"), "Expected piece clicks to hit board cell");
assert(js.includes("function handleBoardClick"), "Expected board-level click handling");
assert(js.includes('$("board").addEventListener("click", handleBoardClick)'), "Expected board click listener");
assert(js.includes('document.createElement("div")'), "Expected grid cells not to be buttons");
assert(css.includes(".cell.tackle-ready"), "Expected visible tackle-ready cells");
assert(css.includes("touch-action: none"), "Expected board touch zoom prevention");
assert(!js.includes("AI perde il tempo"), "AI error copy should not leak into game log");
assert(js.includes('player.role !== "GK"'), "Expected goalkeeper movement rule");
assert(js.includes("GOAL_X.includes(x)"), "Expected goalkeeper constrained to goal sectors");
assert(js.includes("state.ballOwnerId = interceptor.id"), "Expected interception changes possession");
assert(css.includes(".grid-board"), "Expected grid board styles");
assert(css.includes("aspect-ratio: 7 / 10"), "Expected 7x8 board ratio");
assert(css.includes(".piece.human"), "Expected human piece styles");
assert(css.includes(".piece.ai"), "Expected AI piece styles");
assert(js.includes("function clamp"), "Expected clamp helper to be defined");
assert(js.includes("function isRecoveryBlocked"), "Expected recovery-cooldown helper");
assert(js.includes("target.noRecoverUntilPly = state.ply + 2"), "Expected dispossessed player to be locked for a turn");
assert(js.includes("!isRecoveryBlocked(attacker)"), "Expected canTackle to honour the recovery cooldown");
assert(js.includes("function shotBlocker"), "Expected shot-trajectory blocking helper");
assert(js.includes("function keeperGuess"), "Expected reactive keeper guess");
assert(js.includes("function foulChance"), "Expected foul probability in tackles");
assert(js.includes("function commitFoul"), "Expected foul as a tackle outcome");
assert(js.includes("function dribbleCell"), "Expected beaten-defender consequence on failed tackle");
assert(js.includes("attacker.noRecoverUntilPly = state.ply + 3"), "Expected fouling player to be booked");
assert(!js.includes("attemptTackle(player, target);\n      return;"), "Tackle must not be auto-triggered on selecting an adjacent player");
assert(css.includes(".piece.cooling"), "Expected visual cooldown styling");
assert(js.includes("Math.max(Math.abs(x - player.x), Math.abs(y - player.y)) === 1"), "Expected diagonal 1-step movement for the ball carrier");
assert(html.includes('id="overlay"'), "Expected full-screen announcement overlay");
assert(js.includes("function announce"), "Expected announcement helper");
assert(css.includes(".overlay"), "Expected overlay styles");
assert(js.includes('announce("GOL!"'), "Expected GOAL overlay on a scored shot");
assert(js.includes('announce("TIRO"'), "Expected shot suspense overlay");
assert(js.includes("state.busy = true"), "Expected input lock during shot suspense");
assert(js.includes("function isMoveLocked"), "Expected consecutive-move lock helper");
assert(js.includes("if (isMoveLocked(player)) return false;"), "Expected isReachable to block a consecutively-moved off-ball player");
assert(js.includes("recordOffBallMove(selected)"), "Expected off-ball moves to be recorded");
assert(css.includes(".piece.move-locked"), "Expected visual marker for the locked player");
assert(html.includes('id="savePanel"'), "Expected keeper-dive save panel");
assert(html.includes('data-save="left"'), "Expected save direction buttons");
assert(js.includes("function aiInitiateShot"), "Expected interactive AI shot");
assert(js.includes("function resolveSave"), "Expected player-controlled save resolution");
assert(js.includes("state.pendingSave"), "Expected pending-save state for the dive choice");
assert(js.includes("function forwardLineOpponent"), "Expected straight/diagonal shot block");
assert(js.includes('attacker.role === "D" ? Math.max(dx, dy) === 1'), "Expected defenders to tackle diagonally");
assert(js.includes("function dribbleChance"), "Expected role-based dribble probability");
assert(js.includes("function roleShotBonus"), "Expected role-based shooting bonus");
assert(js.includes("const HALF_LENGTH = 25"), "Expected 25-turn halves");
assert(js.includes("function startSecondHalf"), "Expected halftime logic");
assert(js.includes("return state.turnNumber > MAX_TURNS;"), "Expected timed match (no sudden-death at 3 goals)");

console.log("Smoke checks passed");
