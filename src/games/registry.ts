import type { ComponentType } from 'react'
import type { GameProps } from '../core/engine'
import type { GameId } from '../core/worlds'
import { Apples } from './Apples'
import { Memory } from './Memory'
import { English, Planets } from './Pictures'
import { Safari } from './Safari'

export const games: Record<GameId, ComponentType<GameProps>> = {
  apple: Apples,
  memory: Memory,
  english: English,
  planet: Planets,
  safari: Safari,
}
