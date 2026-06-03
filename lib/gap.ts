export function calcGap(domesticKrw: number, foreignKrw: number): number {
  return ((domesticKrw - foreignKrw) / foreignKrw) * 100;
}
