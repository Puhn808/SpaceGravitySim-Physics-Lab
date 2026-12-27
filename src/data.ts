export const G0 = 9.80665

// gm: m³/s², r: mean radius km, rho: surface air kg/m³, hs: scale height km
export type Body = { name: string; gm: number; r: number; color: string; rho?: number; hs?: number; noSurface?: boolean }

export const BODIES: Body[] = [
  { name: 'Sun', gm: 1.32712e20, r: 695700, color: '#ffc14d', noSurface: true },
  { name: 'Mercury', gm: 2.2032e13, r: 2439.7, color: '#9a928a' },
  { name: 'Venus', gm: 3.24859e14, r: 6051.8, color: '#d9a85b', rho: 65, hs: 15.9 },
  { name: 'Earth', gm: 3.986004e14, r: 6371, color: '#3f7fd1', rho: 1.225, hs: 8.5 },
  { name: 'Moon', gm: 4.9028e12, r: 1737.4, color: '#b8b8b8' },
  { name: 'Mars', gm: 4.2828e13, r: 3389.5, color: '#c1562f', rho: 0.02, hs: 11.1 },
  { name: 'Ceres', gm: 6.263e10, r: 469.7, color: '#7d7a75' },
  { name: 'Jupiter', gm: 1.26687e17, r: 69911, color: '#c99b73', noSurface: true },
  { name: 'Io', gm: 5.9599e12, r: 1821.6, color: '#d8c84a' },
  { name: 'Europa', gm: 3.2027e12, r: 1560.8, color: '#c9bfa8' },
  { name: 'Ganymede', gm: 9.8878e12, r: 2634.1, color: '#8f857a' },
  { name: 'Saturn', gm: 3.7931e16, r: 58232, color: '#d8c08a', noSurface: true },
  { name: 'Titan', gm: 8.9781e12, r: 2574.7, color: '#c88a2e', rho: 5.4, hs: 20 },
  { name: 'Uranus', gm: 5.794e15, r: 25362, color: '#8fd3d8', noSurface: true },
  { name: 'Neptune', gm: 6.8365e15, r: 24622, color: '#4565d6', noSurface: true },
  { name: 'Pluto', gm: 8.7e11, r: 1188.3, color: '#c7ad95' },
]

export const gravity = (b: Body, altM = 0) => b.gm / (b.r * 1000 + altM) ** 2

// masses in tonnes, thrust in kN, isp in seconds
export type Stage = { dry: number; fuel: number; thrust: number; isp: number }
export type Craft = { name: string; payload: number; cda: number; stages: Stage[] }

// Approximate public figures, one average Isp per stage
export const CRAFT: Craft[] = [
  { name: 'Saturn V', payload: 47, cda: 40, stages: [
    { dry: 131, fuel: 2149, thrust: 35100, isp: 283 },
    { dry: 36, fuel: 451, thrust: 5141, isp: 421 },
    { dry: 10, fuel: 109, thrust: 1033, isp: 421 } ] },
  { name: 'Falcon 9', payload: 10, cda: 5, stages: [
    { dry: 25.6, fuel: 395.7, thrust: 7900, isp: 297 },
    { dry: 3.9, fuel: 92.7, thrust: 981, isp: 348 } ] },
  { name: 'Starship', payload: 100, cda: 30, stages: [
    { dry: 200, fuel: 3400, thrust: 74000, isp: 335 },
    { dry: 120, fuel: 1500, thrust: 12300, isp: 365 } ] },
  { name: 'Apollo LM ascent stage', payload: 0, cda: 8, stages: [
    { dry: 2.2, fuel: 2.35, thrust: 16, isp: 311 } ] },
]