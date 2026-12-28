import type { Question } from '../engine/types.ts';
import { advanced } from './advanced.ts';
import { algebra } from './algebra.ts';
import { data } from './data.ts';
import { geometry } from './geometry.ts';
import { build, type Template } from './kit.ts';
import { more } from './more.ts';

export const TEMPLATES: Template[] = [...algebra, ...advanced, ...data, ...geometry, ...more];
const byId = new Map(TEMPLATES.map((t) => [t.id, t]));
export const makeMath = (id: string, seed: number, spr = false): Question => build(byId.get(id)!, seed, spr);
