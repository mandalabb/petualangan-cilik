import { lazy, type ComponentType } from 'react'
import type { GameProps } from '../core/engine'
import type { GameId } from '../core/worlds'

const activity = <K extends keyof typeof import('./Activity')>(name: K) =>
  lazy(() => import('./Activity').then((module) => ({ default: module[name] })))
export const games: Record<GameId, ComponentType<GameProps>> = {
  apple: lazy(() => import('./Apples').then((m) => ({ default: m.Apples }))),
  memory: lazy(() => import('./Memory').then((m) => ({ default: m.Memory }))),
  english: lazy(() => import('./Pictures').then((m) => ({ default: m.English }))),
  planet: lazy(() => import('./Pictures').then((m) => ({ default: m.Planets }))),
  safari: lazy(() => import('./Safari').then((m) => ({ default: m.Safari }))),
  train: activity('Train'),
  shop: activity('Shop'),
  maze: activity('Maze'),
  pattern: activity('Pattern'),
  builder: activity('Builder'),
  colors: activity('Colors'),
  body: activity('Body'),
  float: activity('FloatGame'),
  recycle: activity('Recycle'),
  habitat: activity('Habitat'),
}
