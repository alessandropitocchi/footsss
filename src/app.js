const WIDTH = 7;
const HEIGHT = 10;
const HALF_LENGTH = 25;
const MAX_TURNS = HALF_LENGTH * 2;
const HALF_LINE_Y = 5;
const CENTER_X = 3;
const GOAL_X = [2, 3, 4];
const SHOT_BLOCK_PENALTY = 38;

const state = {
  turn: "human",
  turnNumber: 1,
  half: 1,
  ply: 0,
  busy: false,
  lastOffBallMove: { human: null, ai: null },
  pendingSave: null,
  score: { human: 0, ai: 0 },
  selectedId: null,
  mode: "move",
  ballOwnerId: "h3",
  players: [],
  log: [],
  notice: "Pronto."
};

let overlayTimer = null;

const $ = (id) => document.getElementById(id);

function newGame() {
  state.turn = "human";
  state.turnNumber = 1;
  state.half = 1;
  state.ply = 0;
  state.busy = false;
  state.lastOffBallMove = { human: null, ai: null };
  state.pendingSave = null;
  hideOverlay();
  state.score = { human: 0, ai: 0 };
  state.selectedId = null;
  state.mode = "move";
  state.ballOwnerId = "h3";
  state.notice = "Pronto.";
  state.players = [
    { id: "h0", team: "human", role: "GK", name: "POR", x: 3, y: 9 },
    { id: "h1", team: "human", role: "D", name: "D1", x: 2, y: 8 },
    { id: "h2", team: "human", role: "D", name: "D2", x: 4, y: 8 },
    { id: "h3", team: "human", role: "M", name: "M", x: 3, y: 7 },
    { id: "h4", team: "human", role: "A", name: "A", x: 3, y: 6 },
    { id: "a0", team: "ai", role: "GK", name: "POR", x: 3, y: 0 },
    { id: "a1", team: "ai", role: "D", name: "D1", x: 2, y: 1 },
    { id: "a2", team: "ai", role: "D", name: "D2", x: 4, y: 1 },
    { id: "a3", team: "ai", role: "M", name: "M", x: 3, y: 2 },
    { id: "a4", team: "ai", role: "A", name: "A", x: 3, y: 3 }
  ];
  state.log = [
    "MVP griglia avviato. Tu attacchi verso l'alto, AI verso il basso.",
    "Hai palla con M. Crea una linea di passaggio o porta palla oltre meta campo per tirare."
  ];
  render();
}

function render() {
  $("humanScore").textContent = state.score.human;
  $("aiScore").textContent = state.score.ai;
  $("phaseLabel").textContent = state.turn === "human" ? "Tu" : "AI";
  $("turnCounter").textContent = turnLabel();
  $("statusTitle").textContent = statusTitle();
  $("statusText").textContent = statusText();
  $("actionNotice").textContent = state.notice;
  renderInfo();
  renderBoard();
  renderControls();
  renderLog();
}

function renderInfo() {
  const owner = ballOwner();
  const selected = selectedPlayer();
  $("possessionInfo").textContent = owner ? `${teamLabel(owner.team)} · ${owner.name}` : "Nessuno";
  $("selectedInfo").textContent = selected ? `${teamLabel(selected.team)} · ${selected.name}` : "Nessuno";
  $("actionHint").textContent = actionHint();
}

function actionHint() {
  if (isGameOver()) return "Partita finita";
  if (state.pendingSave) return "Scegli il tuffo del portiere";
  if (state.turn === "ai" || state.busy) return "Attendi la mossa AI";
  const owner = ballOwner();
  if (owner?.team === "human") {
    if (canShoot(owner)) return "Puoi tirare, passare o muovere il portatore";
    return "Porta la palla oltre meta campo o cerca un passaggio";
  }
  if (humanTackleCandidate()) return "Puoi contrastare il portatore AI";
  return "Seleziona un giocatore per chiudere linee e pressare";
}

function teamLabel(team) {
  return team === "human" ? "Tu" : "AI";
}

function turnLabel() {
  const half = state.turnNumber > HALF_LENGTH ? 2 : 1;
  const within = state.turnNumber > HALF_LENGTH ? state.turnNumber - HALF_LENGTH : state.turnNumber;
  return `${half}º tempo · ${Math.min(within, HALF_LENGTH)}/${HALF_LENGTH}`;
}

function statusTitle() {
  if (isGameOver()) return finalTitle();
  if (state.pendingSave) return "Tiro dell'AI: para!";
  if (state.turn === "ai") return "Sta pensando l'AI";
  const selected = selectedPlayer();
  if (!selected) return ballOwner().team === "human" ? "Palla tua" : "Difendi";
  if (state.mode === "pass") return `Passaggio con ${selected.name}`;
  if (state.mode === "shoot") return `Tiro con ${selected.name}`;
  return `Muovi ${selected.name}`;
}

function statusText() {
  if (isGameOver()) return "Premi Nuova partita per rigiocare.";
  if (state.pendingSave) return "Scegli dove tuffarti: indovina l'angolo per parare.";
  if (state.turn === "ai") return "L'AI muove, passa o tira in base alla posizione.";
  if (state.mode === "pass") return "Clicca un compagno: se un avversario e' sulla linea, intercetta.";
  if (state.mode === "shoot") return canShoot(ballOwner()) ? "Scegli un settore: bottoni o caselle porta avversaria." : "Non sei ancora in zona tiro: il log ti dice cosa manca.";
  return "Clicca un tuo giocatore, poi una casella raggiungibile. Se entri sul portatore avversario, rubi palla.";
}

function renderBoard() {
  const board = $("board");
  board.innerHTML = "";
  for (let y = 0; y < HEIGHT; y += 1) {
    for (let x = 0; x < WIDTH; x += 1) {
      const cell = document.createElement("div");
      cell.role = "button";
      cell.tabIndex = 0;
      cell.className = cellClass(x, y);
      cell.dataset.x = x;
      cell.dataset.y = y;
      const player = playerAt(x, y);
      if (player) cell.appendChild(playerNode(player));
      board.appendChild(cell);
    }
  }
}

function cellClass(x, y) {
  const classes = ["cell"];
  const player = playerAt(x, y);
  if (y === HALF_LINE_Y) classes.push("half");
  if ((y === 0 || y === HEIGHT - 1) && GOAL_X.includes(x)) classes.push("goal");
  if (state.selectedId && isReachable(selectedPlayer(), x, y)) classes.push("reachable");
  if (player?.team === "human" && canTackle(player, ballOwner())) classes.push("tackle-ready");
  if (state.mode === "shoot" && y === 0 && GOAL_X.includes(x) && canShoot(humanBallOwner()) && !shotBlocker(humanBallOwner(), sectorForX(x), "ai")) classes.push("shoot-target");
  return classes.join(" ");
}

function handleBoardClick(event) {
  event.preventDefault();
  const cell = event.target.closest(".cell");
  if (!cell) return;
  handleCellClick(Number(cell.dataset.x), Number(cell.dataset.y));
}

function playerNode(player) {
  const node = document.createElement("span");
  const selected = player.id === state.selectedId ? "selected" : "";
  const cooling = isRecoveryBlocked(player) ? "cooling" : "";
  const locked = isMoveLocked(player) && player.team === state.turn ? "move-locked" : "";
  node.className = `piece ${player.team} ${selected} ${cooling} ${locked}`.replace(/\s+/g, " ").trim();
  node.textContent = player.name;
  if (player.id === state.ballOwnerId) {
    const ball = document.createElement("span");
    ball.className = "ball";
    ball.textContent = "●";
    node.appendChild(ball);
  }
  return node;
}

function renderControls() {
  const owner = ballOwner();
  const humanOwner = owner?.team === "human" ? owner : null;
  const locked = state.turn !== "human" || isGameOver() || state.busy;
  $("passBtn").disabled = locked || !humanOwner;
  $("shootBtn").disabled = locked || !humanOwner;
  $("tackleBtn").disabled = locked || !humanTackleCandidate();
  $("endTurnBtn").disabled = locked;
  $("shotPanel").classList.toggle("hidden", state.mode !== "shoot" || !humanOwner);
  $("savePanel").classList.toggle("hidden", !state.pendingSave);
}

function renderLog() {
  $("eventLog").innerHTML = state.log.slice(-12).map((line) => `<p>${line}</p>`).join("");
  $("eventLog").scrollTop = $("eventLog").scrollHeight;
}

function logAction(message) {
  state.notice = message;
  state.log.push(message);
}

// annuncio a schermo intero (gol, parata, fallo, tiro...) che svanisce da solo
function announce(title, sub, kind, duration = 1500) {
  const overlay = $("overlay");
  if (!overlay) return;
  $("overlayTitle").textContent = title;
  $("overlaySub").textContent = sub || "";
  overlay.dataset.kind = kind || "";
  overlay.classList.remove("hidden");
  if (overlayTimer) window.clearTimeout(overlayTimer);
  overlayTimer = window.setTimeout(hideOverlay, duration);
}

function hideOverlay() {
  const overlay = $("overlay");
  if (overlay) overlay.classList.add("hidden");
  if (overlayTimer) {
    window.clearTimeout(overlayTimer);
    overlayTimer = null;
  }
}

function handleCellClick(x, y) {
  if (state.turn !== "human" || isGameOver() || state.busy) return;
  const player = playerAt(x, y);

  if (state.mode === "shoot" && y === 0 && GOAL_X.includes(x)) {
    shoot(sectorForX(x));
    return;
  }

  const selected = selectedPlayer();
  if (selected && player?.team === "ai" && player.id === state.ballOwnerId) {
    attemptTackle(selected, player);
    return;
  }

  if (state.mode === "pass") {
    if (player?.team === "human" && selectedPlayer()?.id !== player.id) passTo(player);
    return;
  }

  if (player?.team === "human") {
    const target = ballOwner();
    state.selectedId = player.id;
    state.mode = "move";
    if (isMoveLocked(player)) {
      logAction(`${player.name} si e' gia' mosso lo scorso turno: muovi un altro giocatore o gioca la palla.`);
    } else if (target?.team === "ai" && distance(player, target) === 1) {
      if (isRecoveryBlocked(player)) {
        logAction(`${player.name} ha appena perso palla: non puo' contrastare per questo turno.`);
      } else if (canTackle(player, target)) {
        logAction(`${player.name} selezionato. Clicca sul portatore per contrastare, o muoviti altrove.`);
      }
    }
    render();
    return;
  }

  if (!selected || !isReachable(selected, x, y)) return;
  moveSelectedTo(x, y);
}

function moveSelectedTo(x, y) {
  const selected = selectedPlayer();
  const target = playerAt(x, y);
  if (target?.team === "ai" && target.id === state.ballOwnerId) {
    attemptTackle(selected, target);
    return;
  }
  if (target) return;
  const wasCarrier = selected.id === state.ballOwnerId;
  selected.x = x;
  selected.y = y;
  logAction(`${selected.name} si muove in ${coord(x, y)}.`);
  if (wasCarrier) clearOffBallMove("human");
  else recordOffBallMove(selected);
  endHumanTurn();
}

function attemptTackle(attacker, target) {
  if (!canTackle(attacker, target)) {
    logAction("Contrasto non valido: devi essere adiacente in orizzontale o verticale al portatore.");
    render();
    return;
  }
  clearOffBallMove("human");
  tackle(attacker, target);
  endHumanTurn();
}

function humanTackleCandidate() {
  const target = ballOwner();
  if (!target || target.team !== "ai") return null;
  const selected = selectedPlayer();
  if (selected?.team === "human" && canTackle(selected, target)) return selected;
  return teamPlayers("human").find((player) => canTackle(player, target)) || null;
}

function performHumanTackle() {
  const target = ballOwner();
  const attacker = humanTackleCandidate();
  if (!target || target.team !== "ai") {
    logAction("Non puoi contrastare: l'AI non ha la palla.");
    render();
    return;
  }
  if (!attacker) {
    logAction("Nessun tuo giocatore e' adiacente al portatore AI.");
    render();
    return;
  }
  state.selectedId = attacker.id;
  attemptTackle(attacker, target);
}

function passTo(receiver) {
  const passer = selectedPlayer();
  const interceptor = firstInterceptor(passer, receiver, "ai");
  if (interceptor) {
    state.ballOwnerId = interceptor.id;
    logAction(`Passaggio intercettato: ${interceptor.name} era sulla linea.`);
  } else {
    state.ballOwnerId = receiver.id;
    logAction(`${passer.name} trova ${receiver.name}. Linea libera, possesso mantenuto.`);
  }
  clearOffBallMove("human");
  state.mode = "move";
  endHumanTurn();
}

function shoot(sector) {
  if (state.busy || state.turn !== "human" || isGameOver()) return;
  const shooter = humanBallOwner();
  if (!shooter || shooter.id !== state.ballOwnerId) {
    logAction("Non puoi tirare: non hai il possesso.");
    render();
    return;
  }
  if (!canShoot(shooter)) {
    logAction(`${shooter.name} non puo' tirare: deve superare la meta campo.`);
    render();
    return;
  }
  const blocker = shotBlocker(shooter, sector, "ai");
  state.selectedId = shooter.id;
  const keeper = teamPlayers("ai").find((player) => player.role === "GK");
  const keeperSector = keeperGuess();
  keeper.x = sectorX(keeperSector);
  const base = sector === keeperSector ? 22 : 80;
  const pressure = adjacentOpponents(shooter, "ai") * 12;
  const depthBonus = (HALF_LINE_Y - shooter.y) * 8;
  const contested = blocker ? SHOT_BLOCK_PENALTY : 0;
  const chance = clamp(base + depthBonus + roleShotBonus(shooter) - pressure - contested, 6, 94);
  const scored = Math.random() * 100 < chance;

  // tiro meno immediato: prima la suspense, poi l'esito a schermo
  clearOffBallMove("human");
  state.mode = "move";
  state.busy = true;
  logAction(`${shooter.name} calcia verso ${sectorLabel(sector)}... (${chance}%)`);
  announce("TIRO", `${shooter.name} • ${sectorLabel(sector)}`, "shot", 900);
  render();

  window.setTimeout(() => {
    if (scored) {
      state.score.human += 1;
      logAction(`Gol! ${shooter.name} batte il portiere (tuffo su ${sectorLabel(keeperSector)}).`);
      announce("GOL!", `${shooter.name} — ${state.score.human}-${state.score.ai}`, "goal", 1800);
      resetAfterGoal("ai");
    } else {
      state.ballOwnerId = keeper.id;
      logAction(`Parata! Il portiere copre ${sectorLabel(keeperSector)}.`);
      announce("PARATA", `Il portiere respinge su ${sectorLabel(keeperSector)}`, "save", 1500);
    }
    state.busy = false;
    render();
    endHumanTurn();
  }, 950);
}

// non si puo' tirare con un avversario sulla traiettoria del settore,
// ne' con un avversario in linea retta o diagonale davanti al tiratore
function shotBlocker(shooter, sector, opponentTeam) {
  const goalCell = { x: sectorX(sector), y: attackGoalY(shooter.team) };
  return firstInterceptor(shooter, goalCell, opponentTeam)
    || forwardLineOpponent(shooter, opponentTeam)
    || null;
}

// avversario che ti marca davanti (entro 2 caselle) sulla stessa colonna o su una diagonale a 45 gradi
const MARK_RANGE = 2;
function forwardLineOpponent(shooter, opponentTeam) {
  const dir = forwardDir(shooter.team);
  const goalY = attackGoalY(shooter.team);
  return teamPlayers(opponentTeam).find((opp) => {
    if (opp.y === goalY) return false; // il portiere in porta non conta come blocco
    const ddx = opp.x - shooter.x;
    const ddy = opp.y - shooter.y;
    if (Math.sign(ddy) !== dir) return false; // dev'essere davanti, verso la porta
    if (Math.max(Math.abs(ddx), Math.abs(ddy)) > MARK_RANGE) return false; // solo marcatura ravvicinata
    return ddx === 0 || Math.abs(ddx) === Math.abs(ddy);
  }) || null;
}

function keeperGuess() {
  return ["left", "center", "right"][Math.floor(Math.random() * 3)];
}

function sectorX(sector) {
  return { left: GOAL_X[0], center: GOAL_X[1], right: GOAL_X[2] }[sector];
}

function attackGoalY(team) {
  return team === "human" ? 0 : HEIGHT - 1;
}

function forwardDir(team) {
  return team === "human" ? -1 : 1;
}

function tackle(attacker, target) {
  const chance = tackleChance(attacker, target);
  const roll = Math.random() * 100;
  if (roll < chance) return winTackle(attacker, target, chance);
  // contrasto non vinto: puo' degenerare in fallo, altrimenti l'avversario salta l'uomo
  if (Math.random() * 100 < foulChance(attacker)) return commitFoul(attacker, target);
  return failTackle(attacker, target, chance);
}

function winTackle(attacker, target, chance) {
  const targetCell = { x: target.x, y: target.y };
  const push = displacementCell(target, { x: attacker.x, y: attacker.y }, attacker.id);
  if (!push) {
    logAction(`Contrasto bloccato: ${target.name} non ha una casella libera dove essere spostato.`);
    return false;
  }
  state.ballOwnerId = attacker.id;
  target.x = push.x;
  target.y = push.y;
  attacker.x = targetCell.x;
  attacker.y = targetCell.y;
  // chi perde palla non puo' recuperarla per il turno immediatamente successivo (anti-ping-pong)
  target.noRecoverUntilPly = state.ply + 2;
  logAction(`Contrasto riuscito: ${attacker.name} ruba palla a ${target.name} (${chance}%). ${target.name} non puo' recuperare per un turno.`);
  announce("PALLA RUBATA", `${attacker.name} su ${target.name}`, "steal", 1300);
  return true;
}

function failTackle(attacker, target, chance) {
  const dribble = dribbleCell(target);
  if (dribble && Math.random() * 100 < dribbleChance(target)) {
    target.x = dribble.x;
    target.y = dribble.y;
    logAction(`Saltato! ${target.name} brucia ${attacker.name} e guadagna campo (contrasto al ${chance}%).`);
  } else {
    logAction(`Contrasto fallito: ${attacker.name} non strappa palla a ${target.name} (${chance}%).`);
  }
  return false;
}

// quanto spesso il portatore salta l'uomo: i centrocampisti dribblano di piu'
function dribbleChance(carrier) {
  return carrier.role === "M" ? 78 : carrier.role === "A" ? 58 : carrier.role === "D" ? 42 : 30;
}

function commitFoul(attacker, target) {
  // fallo: nessun cambio possesso, l'autore viene "ammonito" e non puo' contrastare al suo prossimo turno
  attacker.noRecoverUntilPly = state.ply + 3;
  logAction(`Fallo! ${attacker.name} stende ${target.name}: punizione per ${target.team === "human" ? "te" : "l'AI"}, ${attacker.name} non puo' contrastare al prossimo turno.`);
  announce("FALLO", `${attacker.name} stende ${target.name}`, "foul", 1400);
  return false;
}

// l'avversario che subisce un contrasto fallito avanza di una casella verso la porta
function dribbleCell(carrier) {
  const dir = forwardDir(carrier.team);
  const options = [
    { x: carrier.x, y: carrier.y + dir },
    { x: carrier.x - 1, y: carrier.y + dir },
    { x: carrier.x + 1, y: carrier.y + dir }
  ];
  return options.find((pos) =>
    pos.x >= 0 && pos.x < WIDTH && pos.y >= 0 && pos.y < HEIGHT
    && isLegalCellForPlayer(carrier, pos.x, pos.y)
    && !playerAt(pos.x, pos.y)
  ) || null;
}

function tackleChance(attacker, target) {
  const base = attacker.role === "D" ? 72 : attacker.role === "M" ? 64 : 56;
  const targetShield = target.role === "GK" ? 14 : target.role === "M" ? 6 : 0;
  return clamp(base - targetShield, 35, 82);
}

function foulChance(attacker) {
  // i difensori contrastano piu' puliti, gli attaccanti sono piu' falccosi
  const base = attacker.role === "D" ? 14 : attacker.role === "M" ? 20 : 26;
  return clamp(base, 8, 35);
}

// gli attaccanti sono piu' letali sotto porta
function roleShotBonus(shooter) {
  return shooter.role === "A" ? 14 : shooter.role === "M" ? 6 : 0;
}

function displacementCell(player, fallbackCell, vacatingId) {
  const options = [
    { x: clamp(player.x - 1, 0, WIDTH - 1), y: player.y },
    { x: clamp(player.x + 1, 0, WIDTH - 1), y: player.y },
    fallbackCell
  ].filter((pos) => (pos.x !== player.x || pos.y !== player.y) && isLegalCellForPlayer(player, pos.x, pos.y) && isCellFreeForPush(pos, player.id, vacatingId));
  return options[0] || null;
}

function endHumanTurn() {
  state.selectedId = null;
  state.mode = "move";
  if (isGameOver()) {
    render();
    return;
  }
  state.ply += 1;
  state.turn = "ai";
  render();
  window.setTimeout(aiTurn, 700);
}

function aiTurn() {
  try {
    if (isGameOver()) return render();
    const owner = ballOwner();
    let acted = false;
    if (owner.team === "ai") {
      // se l'AI tira, parte la parata interattiva: il turno si chiude dopo la scelta del giocatore
      if (canShoot(owner) && Math.random() > 0.35 && aiInitiateShot(owner)) return;
      const target = bestAiPassTarget(owner);
      if (target && (hasForwardGain(owner, target) || Math.random() > 0.25)) acted = aiPass(owner, target);
      if (!acted) acted = aiMove(owner);
    } else {
      const free = teamPlayers("ai").filter((player) => !isMoveLocked(player));
      const hunters = (free.length ? free : teamPlayers("ai")).sort((a, b) => distance(a, owner) - distance(b, owner));
      acted = aiMoveToward(hunters[0], owner);
    }
    if (!acted) logAction("AI non trova una giocata utile e resta compatta.");
  } catch (error) {
    logAction("AI non trova una giocata utile e resta compatta.");
  }
  finishAiTurn();
}

function finishAiTurn() {
  state.ply += 1;
  state.turn = "human";
  state.turnNumber += 1;
  if (state.half === 1 && state.turnNumber > HALF_LENGTH && !isGameOver()) startSecondHalf();
  if (state.turnNumber > MAX_TURNS) logAction(finalTitle());
  render();
}

function startSecondHalf() {
  state.half = 2;
  // intervallo: posizioni resettate, calcio d'inizio alla squadra che non ha iniziato (AI)
  resetAfterGoal("ai");
  state.selectedId = null;
  state.mode = "move";
  logAction("Intervallo. Secondo tempo: calcio d'inizio all'AI.");
  announce("2º TEMPO", "Calcio d'inizio all'AI", "shot", 1600);
}

function aiMove(player) {
  const candidates = reachableCells(player)
    .filter((cell) => !playerAt(cell.x, cell.y))
    .sort((a, b) => aiMoveScore(player, b) - aiMoveScore(player, a));
  const cell = candidates[0];
  if (!cell) return false;
  player.x = cell.x;
  player.y = cell.y;
  logAction(`AI muove ${player.name} in ${coord(cell.x, cell.y)}.`);
  // aiMove sposta il portatore: nessun blocco "consecutivo" da registrare
  clearOffBallMove("ai");
  return true;
}

function aiMoveScore(player, cell) {
  const forward = player.team === "ai" ? cell.y : HEIGHT - 1 - cell.y;
  const center = -Math.abs(cell.x - CENTER_X);
  const passingOptions = teamPlayers(player.team)
    .filter((mate) => mate.id !== player.id)
    .filter((mate) => !firstInterceptor({ ...player, x: cell.x, y: cell.y }, mate, opponentOf(player.team)))
    .length;
  const pressure = adjacentOpponents({ ...player, x: cell.x, y: cell.y }, opponentOf(player.team));
  return forward * 5 + center * 2 + passingOptions * 6 - pressure * 8;
}

function aiMoveToward(player, target) {
  if (!player || !target) return false;
  if (canTackle(player, target)) {
    clearOffBallMove("ai");
    tackle(player, target);
    return true;
  }
  const targetCell = reachableCells(player)
    .filter((cell) => !playerAt(cell.x, cell.y))
    .sort((a, b) => distance(a, target) - distance(b, target) || Math.abs(a.x - CENTER_X) - Math.abs(b.x - CENTER_X))[0];
  if (!targetCell) return false;
  player.x = targetCell.x;
  player.y = targetCell.y;
  logAction(`AI chiude la linea con ${player.name}.`);
  recordOffBallMove(player);
  return true;
}

function aiPass(passer, receiver) {
  const interceptor = firstInterceptor(passer, receiver, "human");
  if (interceptor) {
    state.ballOwnerId = interceptor.id;
    logAction(`AI prova il passaggio, ma ${interceptor.name} intercetta.`);
  } else {
    state.ballOwnerId = receiver.id;
    logAction(`AI passa a ${receiver.name}, linea pulita.`);
  }
  clearOffBallMove("ai");
  return true;
}

// l'AI sceglie un settore (preferendo quelli liberi) e attende che il giocatore scelga dove tuffarsi
function aiInitiateShot(shooter) {
  const clear = ["left", "center", "right"].filter((s) => !shotBlocker(shooter, s, "human"));
  const sectors = clear.length ? clear : ["left", "center", "right"];
  clearOffBallMove("ai");
  const sector = sectors[Math.floor(Math.random() * sectors.length)];
  const contested = shotBlocker(shooter, sector, "human") ? SHOT_BLOCK_PENALTY : 0;
  state.pendingSave = { shooterId: shooter.id, sector, contested };
  state.busy = true;
  logAction(`${shooter.name} (AI) calcia verso la porta: scegli dove tuffarti!`);
  announce("TIRO AI", "Scegli dove tuffarti", "shot", 1300);
  render();
  return true;
}

// il giocatore ha scelto l'angolo di tuffo: si risolve il tiro dell'AI
function resolveSave(dive) {
  const pending = state.pendingSave;
  if (!pending) return;
  const shooter = byId(pending.shooterId);
  const keeper = teamPlayers("human").find((player) => player.role === "GK");
  keeper.x = sectorX(dive);
  const guessed = dive === pending.sector;
  const base = guessed ? 20 : 76;
  const pressure = adjacentOpponents(shooter, "human") * 12;
  const depthBonus = (shooter.y - HALF_LINE_Y + 1) * 8;
  const contested = pending.contested || 0;
  const chance = clamp(base + depthBonus + roleShotBonus(shooter) - pressure - contested, 6, 92);
  const scored = Math.random() * 100 < chance;
  state.pendingSave = null;
  state.busy = false;
  if (scored) {
    state.score.ai += 1;
    logAction(`Gol AI: tiro ${sectorLabel(pending.sector)}, ti tuffavi ${sectorLabel(dive)} (${chance}%).`);
    announce("GOL AI", `${state.score.human}-${state.score.ai}`, "foul", 1800);
    resetAfterGoal("human");
  } else {
    state.ballOwnerId = keeper.id;
    const why = guessed ? `Hai letto l'angolo su ${sectorLabel(dive)}!` : `Tiro impreciso, palla al portiere.`;
    logAction(`Parata! ${why} (tiro AI ${sectorLabel(pending.sector)}, ${chance}%)`);
    announce("PARATA!", why, "save", 1600);
  }
  render();
  finishAiTurn();
}

function bestAiPassTarget(passer) {
  const best = teamPlayers("ai")
    .filter((player) => player.id !== passer.id)
    .map((player) => ({ player, score: aiPassScore(passer, player) }))
    .sort((a, b) => b.score - a.score)[0];
  return best?.score > 0 ? best.player : null;
}

function aiPassScore(passer, receiver) {
  const intercepted = Boolean(firstInterceptor(passer, receiver, "human"));
  const forwardGain = receiver.y - passer.y;
  const lateralRotation = Math.abs(receiver.x - passer.x);
  const receiverPressure = adjacentOpponents(receiver, "human");
  const shootingThreat = canShoot(receiver) ? 14 : 0;
  return (intercepted ? -100 : 0)
    + forwardGain * 10
    + lateralRotation * 5
    + shootingThreat
    - receiverPressure * 12
    - distance(passer, receiver);
}

function hasForwardGain(from, to) {
  return to.y > from.y;
}

function resetAfterGoal(nextPossession) {
  const humanSetup = [
    ["h0", 3, 9], ["h1", 2, 8], ["h2", 4, 8], ["h3", 3, 7], ["h4", 3, 6]
  ];
  const aiSetup = [
    ["a0", 3, 0], ["a1", 2, 1], ["a2", 4, 1], ["a3", 3, 2], ["a4", 3, 3]
  ];
  for (const [id, x, y] of [...humanSetup, ...aiSetup]) {
    const player = byId(id);
    player.x = x;
    player.y = y;
    player.noRecoverUntilPly = 0;
  }
  state.lastOffBallMove = { human: null, ai: null };
  state.ballOwnerId = nextPossession === "human" ? "h3" : "a3";
}

function canShoot(player) {
  if (!player) return false;
  return player.team === "human" ? player.y < HALF_LINE_Y : player.y >= HALF_LINE_Y;
}

function firstInterceptor(from, to, opponentTeam) {
  const line = lineCells(from.x, from.y, to.x, to.y).slice(1, -1);
  return line.map((cell) => playerAt(cell.x, cell.y)).find((player) => player?.team === opponentTeam);
}

function lineCells(x0, y0, x1, y1) {
  const cells = [];
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  let x = x0;
  let y = y0;
  while (true) {
    cells.push({ x, y });
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      x += sx;
    }
    if (e2 < dx) {
      err += dx;
      y += sy;
    }
  }
  return cells;
}

function reachableCells(player) {
  const cells = [];
  for (let y = 0; y < HEIGHT; y += 1) {
    for (let x = 0; x < WIDTH; x += 1) {
      if (isReachable(player, x, y)) cells.push({ x, y });
    }
  }
  return cells;
}

function isReachable(player, x, y) {
  if (!player) return false;
  if (x < 0 || y < 0 || x >= WIDTH || y >= HEIGHT) return false;
  if (!isLegalCellForPlayer(player, x, y)) return false;
  if (player.x === x && player.y === y) return false;
  const occupant = playerAt(x, y);
  if (occupant && occupant.id !== state.ballOwnerId) return false;
  if (occupant?.id === state.ballOwnerId && occupant.team !== player.team) return canTackle(player, occupant);
  if (isMoveLocked(player)) return false;
  return isValidMovePath(player, x, y);
}

function movementLimit(player) {
  // col pallone 1 passo; senza palla 4 passi ortogonali
  return player.id === state.ballOwnerId ? 1 : 4;
}

function isValidMovePath(player, x, y) {
  // col pallone: 1 passo in ogni direzione, anche obliquo (distanza di Chebyshev)
  if (player.id === state.ballOwnerId) {
    return Math.max(Math.abs(x - player.x), Math.abs(y - player.y)) === 1;
  }
  // senza palla: fino a `limit` passi ortogonali, senza attraversare altri giocatori
  return reachableByPath(player, x, y, movementLimit(player));
}

// BFS ortogonale: raggiungibile entro `limit` passi con percorso e arrivo liberi
function reachableByPath(player, x, y, limit) {
  const seen = new Set([`${player.x},${player.y}`]);
  let frontier = [{ x: player.x, y: player.y, d: 0 }];
  while (frontier.length) {
    const next = [];
    for (const cell of frontier) {
      if (cell.d >= limit) continue;
      for (const [ex, ey] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cell.x + ex;
        const ny = cell.y + ey;
        const key = `${nx},${ny}`;
        if (nx < 0 || ny < 0 || nx >= WIDTH || ny >= HEIGHT) continue;
        if (seen.has(key)) continue;
        if (!isLegalCellForPlayer(player, nx, ny)) continue;
        if (playerAt(nx, ny)) continue;
        if (nx === x && ny === y) return true;
        seen.add(key);
        next.push({ x: nx, y: ny, d: cell.d + 1 });
      }
    }
    frontier = next;
  }
  return false;
}

function canTackle(attacker, target) {
  return Boolean(
    attacker
    && target
    && attacker.team !== target.team
    && target.id === state.ballOwnerId
    && !isRecoveryBlocked(attacker)
    && isAdjacentForTackle(attacker, target)
    && isLegalCellForPlayer(attacker, target.x, target.y)
    && Boolean(displacementCell(target, { x: attacker.x, y: attacker.y }, attacker.id))
  );
}

// i difensori possono contrastare anche in diagonale, gli altri solo ortogonalmente
function isAdjacentForTackle(attacker, target) {
  const dx = Math.abs(attacker.x - target.x);
  const dy = Math.abs(attacker.y - target.y);
  return attacker.role === "D" ? Math.max(dx, dy) === 1 : dx + dy === 1;
}

function isRecoveryBlocked(player) {
  return (player.noRecoverUntilPly || 0) > state.ply;
}

// un giocatore senza palla non puo' essere mosso due turni di fila
function isMoveLocked(player) {
  return player.id !== state.ballOwnerId && state.lastOffBallMove[player.team] === player.id;
}

function recordOffBallMove(player) {
  state.lastOffBallMove[player.team] = player.id;
}

function clearOffBallMove(team) {
  state.lastOffBallMove[team] = null;
}

function isLegalCellForPlayer(player, x, y) {
  if (player.role !== "GK") return true;
  if (!GOAL_X.includes(x)) return false;
  return player.team === "human" ? y >= HEIGHT - 2 : y <= 1;
}

function isCellFreeForPush(pos, movingId, vacatingId) {
  const occupant = playerAt(pos.x, pos.y, movingId);
  return !occupant || occupant.id === vacatingId;
}

function adjacentOpponents(player, opponentTeam) {
  return teamPlayers(opponentTeam).filter((other) => distance(player, other) === 1).length;
}

function nearestPlayer(target, team) {
  return teamPlayers(team).sort((a, b) => distance(a, target) - distance(b, target))[0];
}

function distance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function playerAt(x, y, ignoreId = null) {
  return state.players.find((player) => player.id !== ignoreId && player.x === x && player.y === y);
}

function byId(id) {
  return state.players.find((player) => player.id === id);
}

function selectedPlayer() {
  return state.selectedId ? byId(state.selectedId) : null;
}

function ballOwner() {
  return byId(state.ballOwnerId);
}

function humanBallOwner() {
  const owner = ballOwner();
  return owner?.team === "human" ? owner : null;
}

function teamPlayers(team) {
  return state.players.filter((player) => player.team === team);
}

function sectorForX(x) {
  if (x <= 2) return "left";
  if (x >= 4) return "right";
  return "center";
}

function opponentOf(team) {
  return team === "human" ? "ai" : "human";
}

function sectorLabel(sector) {
  return { left: "sinistra", center: "centro", right: "destra" }[sector];
}

function coord(x, y) {
  return `${String.fromCharCode(65 + x)}${y + 1}`;
}

function isGameOver() {
  return state.turnNumber > MAX_TURNS;
}

function finalTitle() {
  if (state.score.human > state.score.ai) return "Partita finita: vittoria.";
  if (state.score.human < state.score.ai) return "Partita finita: sconfitta.";
  return "Partita finita: pareggio.";
}

$("newGameBtn").addEventListener("click", newGame);
$("board").addEventListener("click", handleBoardClick);
$("board").addEventListener("dblclick", (event) => event.preventDefault());
$("board").addEventListener("contextmenu", (event) => event.preventDefault());
$("passBtn").addEventListener("click", () => {
  const owner = humanBallOwner();
  if (owner) state.selectedId = owner.id;
  state.mode = "pass";
  render();
});
$("shootBtn").addEventListener("click", () => {
  const owner = humanBallOwner();
  if (owner) {
    state.selectedId = owner.id;
    if (!canShoot(owner)) {
      logAction(`${owner.name} non e' ancora in zona tiro: devi portare la palla oltre meta campo.`);
    } else {
      logAction(`${owner.name} prepara il tiro: scegli sinistra, centro o destra.`);
    }
  }
  state.mode = "shoot";
  render();
});
$("tackleBtn").addEventListener("click", performHumanTackle);
$("endTurnBtn").addEventListener("click", () => {
  // saltare il turno libera il blocco "mossa consecutiva"
  clearOffBallMove("human");
  endHumanTurn();
});
document.querySelectorAll("[data-shot]").forEach((button) => {
  button.addEventListener("click", () => shoot(button.dataset.shot));
});
document.querySelectorAll("[data-save]").forEach((button) => {
  button.addEventListener("click", () => resolveSave(button.dataset.save));
});

newGame();
