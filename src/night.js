// Keep the legacy mode id in stored runs. Display names can change independently.
export const seats = ["poker", "uno", "spades"];
export function moonPair(card, top) {
  return (
    /^[0-9]$/.test(card?.rank) &&
    /^[0-9]$/.test(top?.rank) &&
    Number(card.rank) + Number(top.rank) === 9
  );
}
export function recordSeal(profile, state, previous) {
  if (
    !previous ||
    previous.roundEnded ||
    !state.roundEnded ||
    state.humanResult !== "won" ||
    !seats.includes(state.gameType)
  )
    return 0;
  const seals = new Set(seats.filter((s) => profile.seals?.includes?.(s)));
  if (seals.has(state.gameType)) return 0;
  seals.add(state.gameType);
  profile.seals = [...seals];
  return seals.size === 3 ? 30 : 0;
}
export function plainText(value, limit = 32) {
  return String(value ?? "")
    .replace(/[<>\u0000-\u001f]/g, "")
    .trim()
    .slice(0, limit);
}
export function showSeals(profile) {
  const seals = seats.filter((s) => profile.seals?.includes?.(s));
  document.querySelectorAll("[data-table-game]").forEach((b) => {
    b.querySelector("small").textContent = seals.includes(b.dataset.tableGame)
      ? "✦ Sealed"
      : "◇";
  });
  document.querySelector("#seals").textContent =
    seals.length === 3
      ? "✦  All three seals collected  ·  30 gold earned"
      : seals.length + " / 3 seals  ·  Win a hand at each table for 30 gold";
}
