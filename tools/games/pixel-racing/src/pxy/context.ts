import type { PxyApi } from './api';

// Zugriff auf die PXY-Schnittstelle für Module, die tief im Spiel stecken (z. B. Fahrer-Gesichter, Gegner-Namen).
let current: PxyApi | null = null;
export const setGameContext = (api: PxyApi | null) => (current = api);
export const gameContext = () => current;
