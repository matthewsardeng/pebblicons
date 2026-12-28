/**
 * Shared geometric primitives and path builders enforcing Pebblicons'
 * continuous rounded superellipse and ink-trap visual grammar on a 24x24 grid.
 */

export function circleHolePath(cx: number, cy: number, r: number): string {
  const xStart = (cx - r).toFixed(2);
  const xEnd = (cx + r).toFixed(2);
  const rs = r.toFixed(2);
  return `M${xStart} ${cy} A${rs} ${rs} 0 1 0 ${xEnd} ${cy} A${rs} ${rs} 0 1 0 ${xStart} ${cy} Z`;
}

export function pillHolePath(x: number, y: number, w: number, h: number, r: number): string {
  const cr = Math.min(r, w / 2, h / 2);
  const x2 = x + w;
  const y2 = y + h;
  return `M${(x + cr).toFixed(2)} ${y.toFixed(2)} H${(x2 - cr).toFixed(2)} A${cr.toFixed(2)} ${cr.toFixed(2)} 0 0 1 ${x2.toFixed(2)} ${(y + cr).toFixed(2)} V${(y2 - cr).toFixed(2)} A${cr.toFixed(2)} ${cr.toFixed(2)} 0 0 1 ${(x2 - cr).toFixed(2)} ${y2.toFixed(2)} H${(x + cr).toFixed(2)} A${cr.toFixed(2)} ${cr.toFixed(2)} 0 0 1 ${x.toFixed(2)} ${(y2 - cr).toFixed(2)} V${(y + cr).toFixed(2)} A${cr.toFixed(2)} ${cr.toFixed(2)} 0 0 1 ${(x + cr).toFixed(2)} ${y.toFixed(2)} Z`;
}

export function pebbleRectPath(x: number, y: number, w: number, h: number, r: number): string {
  return pillHolePath(x, y, w, h, r);
}

export function buildRoundedGearPath(
  outerAmp: number,
  baseRadius: number,
  samples: number,
  lobes = 6,
): string {
  const pts: string[] = [];
  for (let i = 0; i < samples; i++) {
    const theta = (i / samples) * Math.PI * 2 - Math.PI / 2;
    const wave = Math.cos(lobes * theta);
    const smoothLobe = Math.tanh(1.65 * wave) / Math.tanh(1.65);
    const r = baseRadius + outerAmp * smoothLobe;
    const x = 12 + r * Math.cos(theta);
    const y = 12 + r * Math.sin(theta);
    pts.push(`${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  return `M${pts[0]} ${pts.slice(1).map((p) => `L${p}`).join(" ")} Z`;
}

export const PEBBLE_HOME =
  "M12 2.9C13.95 2.9 15.65 3.7 17.55 5.45C19.65 7.4 20.9 8.85 20.9 11.2V15.5C20.9 19.05 19.05 20.9 15.5 20.9H8.5C4.95 20.9 3.1 19.05 3.1 15.5V11.2C3.1 8.85 4.35 7.4 6.45 5.45C8.35 3.7 10.05 2.9 12 2.9Z";

export const PEBBLE_SHIELD =
  "M12 2.7C13.05 2.7 15.6 3.72 18.05 4.88C19.35 5.5 20.15 6.72 20.15 8.12V11.15C20.15 16.05 16.75 19.62 13.12 21.05C12.4 21.34 11.6 21.34 10.88 21.05C7.25 19.62 3.85 16.05 3.85 11.15V8.12C3.85 6.72 4.65 5.5 5.95 4.88C8.4 3.72 10.95 2.7 12 2.7Z";

export const BELL_DOME =
  "M12 4.4C8.1 4.4 5.45 7.35 5.45 11.1V12.6C5.45 13.55 5.05 14.4 4.35 15C3.25 15.95 3.92 17.55 5.38 17.55H18.62C20.08 17.55 20.75 15.95 19.65 15C18.95 14.4 18.55 13.55 18.55 12.6V11.1C18.55 7.35 15.9 4.4 12 4.4Z";

export const BELL_CLAPPER =
  "M8.85 19.15C9.5 20.65 10.65 21.4 12 21.4C13.35 21.4 14.5 20.65 15.15 19.15C14.15 19.45 13.1 19.6 12 19.6C10.9 19.6 9.85 19.45 8.85 19.15Z";

export const FOLDER_TAB =
  "M2.8 6.8C2.8 4.85 4.35 3.35 6.3 3.35H8.5C9.65 3.35 10.72 3.9 11.4 4.82L12.15 5.85C12.42 6.22 12.84 6.45 13.3 6.45H17.65C19.6 6.45 21.2 8 21.2 9.95V10.1H2.8V6.8Z";

export const FOLDER_BODY =
  "M2.8 11.4C2.8 9.85 4.05 8.6 5.6 8.6H18.4C19.95 8.6 21.2 9.85 21.2 11.4V16.6C21.2 18.85 19.4 20.65 17.15 20.65H6.85C4.6 20.65 2.8 18.85 2.8 16.6V11.4Z";

export const MAIL_FLAP =
  "M5.4 4.9H18.6C20.05 4.9 21.05 5.82 21.18 7.05L13.32 12.22C12.52 12.75 11.48 12.75 10.68 12.22L2.82 7.05C2.95 5.82 3.95 4.9 5.4 4.9Z";

export const MAIL_BODY =
  "M2.8 9.35L9.92 14.02C11.18 14.85 12.82 14.85 14.08 14.02L21.2 9.35V15.35C21.2 17.75 19.35 19.55 16.95 19.55H7.05C4.65 19.55 2.8 17.75 2.8 15.35V9.35Z";

export const LOCK_BODY =
  "M4.1 13.6C4.1 11.9 5.45 10.55 7.15 10.55H16.85C18.55 10.55 19.9 11.9 19.9 13.6V17.15C19.9 19.45 18.1 21.25 15.8 21.25H8.2C5.9 21.25 4.1 19.45 4.1 17.15V13.6Z";

export const KEYHOLE_CUT =
  "M12 13.35C11.03 13.35 10.25 14.13 10.25 15.1C10.25 15.72 10.57 16.27 11.06 16.58V17.6C11.06 18.12 11.48 18.54 12 18.54C12.52 18.54 12.94 18.12 12.94 17.6V16.58C13.43 16.27 13.75 15.72 13.75 15.1C13.75 14.13 12.97 13.35 12 13.35Z";

export const CHECK_CUT =
  "M15.78 8.95C16.28 9.45 16.28 10.25 15.78 10.75L11.68 14.85C11.18 15.35 10.38 15.35 9.88 14.85L7.95 12.92C7.45 12.42 7.45 11.62 7.95 11.12C8.45 10.62 9.25 10.62 9.75 11.12L10.78 12.15L13.98 8.95C14.48 8.45 15.28 8.45 15.78 8.95Z";

export const GEAR_6_LOBE = buildRoundedGearPath(1.55, 8.1, 108, 6);

export const SQUIRCLE_CARD =
  "M3 9.2C3 5.2 5.2 3 9.2 3H14.8C18.8 3 21 5.2 21 9.2V14.8C21 18.8 18.8 21 14.8 21H9.2C5.2 21 3 18.8 3 14.8V9.2Z";
