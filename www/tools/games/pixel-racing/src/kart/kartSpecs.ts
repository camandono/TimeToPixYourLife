// Maße der Kostüm-Karts (Physik und Kameras rechnen damit). Die Kart-Optik kommt aus der Asset-Bibliothek,
// deren Karts gleich groß gebaut sind (1,82 m lang, 1,16 m breit).

/** Maße in Metern (Ursprung = Mitte des Radstands auf dem Boden). */
export const DIM = {
  length: 1.82,
  width: 1.16,
  height: 0.67,
  wheelbase: 1.045,
  frontAxleZ: 1.045 / 2,
  rearAxleZ: -1.045 / 2,
  frontTireR: 0.127,
  frontTireW: 0.114,
  rearTireR: 0.14,
  rearTireW: 0.18,
  rimR: 0.066,
  frontTrackHalf: 0.465,
  rearTrackHalf: 0.49,
};
