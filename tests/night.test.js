import test from "node:test";
import assert from "node:assert/strict";
import { WizardPokerGame } from "../src/game.js";
import { moonPair, recordSeal, plainText } from "../src/night.js";
function deal() {
  const game = new WizardPokerGame({ seed: "eclipse" });
  game.setGameType("uno");
  game.startGame({ resetMatch: true });
  return game;
}
test("Eclipse permits a new color, flips order and recycles the old discard", () => {
  const game = deal();
  const seat = game.getCurrentPlayer();
  const top = { rank: "2", suit: "Gold", id: "card-900" };
  const card = { rank: "7", suit: "Leaf", id: "card-901" };
  game.state.unoModifier = null;
  game.state.communityCards = [top];
  game.state.unoCurrentColor = "Gold";
  seat.hand[0] = card;
  assert.equal(game.canPlayUnoCard(card), true);
  assert.equal(game.canPlayUnoCard({ ...card, rank: "6" }), false);
  assert.equal(moonPair({ rank: "+2" }, card), false);
  const direction = game.state.unoDirection;
  assert(game.performUnoAction(seat.id, "play", { handIndex: 0 }));
  assert.equal(game.state.unoDirection, -direction);
  assert.equal(game.state.unoCurrentColor, "Leaf");
  game.state.deck = [];
  assert.equal(game.drawUnoCard().id, top.id);
  assert.deepEqual(game.state.communityCards, [card]);
});
test("a restored game continues the exact random sequence and leaves the snapshot intact", () => {
  const game = deal();
  const snapshot = game.exportSaveState();
  const next = Array.from({ length: 20 }, () => game.random());
  const other = deal();
  assert(other.loadSaveState(snapshot));
  assert.deepEqual(
    Array.from({ length: 20 }, () => other.random()),
    next,
  );
  other.state.players[0].hand.length = 0;
  assert(snapshot.state.players[0].hand.length > 0);
  delete snapshot.rngCursor;
  delete snapshot.nextCardId;
  assert(other.loadSaveState(snapshot));
  assert.equal(other.state.round, snapshot.state.round);
});
test("three different winning tables pay the seal bonus exactly once", () => {
  const profile = {};
  const win = (gameType) => ({
    roundEnded: true,
    humanResult: "won",
    gameType,
  });
  assert.equal(recordSeal(profile, win("poker"), null), 0);
  assert.equal(recordSeal(profile, win("uno"), win("uno")), 0);
  assert.equal(
    recordSeal(profile, { ...win("uno"), humanResult: "lost" }, {}),
    0,
  );
  assert.equal(profile.seals, undefined);
  assert.deepEqual(
    ["uno", "poker", "poker", "spades", "spades"].map((k) =>
      recordSeal(profile, win(k), {}),
    ),
    [0, 0, 0, 30, 0],
  );
});
test("keep names and seeds as plain text", () => {
  assert.equal(plainText(" <Mira> "), "Mira");
  assert.equal(plainText("Moon✨", 4), "Moon");
});
