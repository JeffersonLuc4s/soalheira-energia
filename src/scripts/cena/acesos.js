/** Quais cômodos estão acesos: [sala, cozinha, quarto]. Segue energia.ligada; a hora só diz quem ainda está acordado. */
export function comodosAcesos(e) {
  const h = e.hora < 6 ? e.hora + 24 : e.hora, on = e.energia.ligada, so = e.energia.so_prioridade;
  return [on && h >= 17.4 && h < 29.65, on && h >= 17.6 && h < 29.65, on && !so && h >= 17.8 && h < 23].map(Number);
}
