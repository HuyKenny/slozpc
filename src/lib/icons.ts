// Single icon registry (Lucide, ISC). Imported as raw SVG strings — shared by .astro components and Preact islands.
import appWindow from 'lucide-static/icons/app-window.svg?raw';
import arrowRight from 'lucide-static/icons/arrow-right.svg?raw';
import bookOpen from 'lucide-static/icons/book-open.svg?raw';
import box from 'lucide-static/icons/box.svg?raw';
import calculator from 'lucide-static/icons/calculator.svg?raw';
import chartLine from 'lucide-static/icons/chart-line.svg?raw';
import check from 'lucide-static/icons/check.svg?raw';
import chevronDown from 'lucide-static/icons/chevron-down.svg?raw';
import circleHelp from 'lucide-static/icons/circle-help.svg?raw';
import circuitBoard from 'lucide-static/icons/circuit-board.svg?raw';
import copy from 'lucide-static/icons/copy.svg?raw';
import cpu from 'lucide-static/icons/cpu.svg?raw';
import database from 'lucide-static/icons/database.svg?raw';
import download from 'lucide-static/icons/download.svg?raw';
import droplets from 'lucide-static/icons/droplets.svg?raw';
import externalLink from 'lucide-static/icons/external-link.svg?raw';
import fan from 'lucide-static/icons/fan.svg?raw';
import gpu from 'lucide-static/icons/gpu.svg?raw';
import hardDrive from 'lucide-static/icons/hard-drive.svg?raw';
import headphones from 'lucide-static/icons/headphones.svg?raw';
import info from 'lucide-static/icons/info.svg?raw';
import keyboard from 'lucide-static/icons/keyboard.svg?raw';
import list from 'lucide-static/icons/list.svg?raw';
import memoryStick from 'lucide-static/icons/memory-stick.svg?raw';
import menu from 'lucide-static/icons/menu.svg?raw';
import minus from 'lucide-static/icons/minus.svg?raw';
import monitor from 'lucide-static/icons/monitor.svg?raw';
import moon from 'lucide-static/icons/moon.svg?raw';
import mouse from 'lucide-static/icons/mouse.svg?raw';
import plugZap from 'lucide-static/icons/plug-zap.svg?raw';
import plus from 'lucide-static/icons/plus.svg?raw';
import printer from 'lucide-static/icons/printer.svg?raw';
import refreshCw from 'lucide-static/icons/refresh-cw.svg?raw';
import scale from 'lucide-static/icons/scale.svg?raw';
import search from 'lucide-static/icons/search.svg?raw';
import share2 from 'lucide-static/icons/share-2.svg?raw';
import store from 'lucide-static/icons/store.svg?raw';
import sun from 'lucide-static/icons/sun.svg?raw';
import trash2 from 'lucide-static/icons/trash-2.svg?raw';
import triangleAlert from 'lucide-static/icons/triangle-alert.svg?raw';
import wind from 'lucide-static/icons/wind.svg?raw';
import wrench from 'lucide-static/icons/wrench.svg?raw';
import x from 'lucide-static/icons/x.svg?raw';
import zap from 'lucide-static/icons/zap.svg?raw';
import circleX from 'lucide-static/icons/circle-x.svg?raw';
import circleCheck from 'lucide-static/icons/circle-check.svg?raw';
import arrowUpDown from 'lucide-static/icons/arrow-up-down.svg?raw';
import slidersHorizontal from 'lucide-static/icons/sliders-horizontal.svg?raw';
import arrowDown from 'lucide-static/icons/arrow-down.svg?raw';
import blocks from 'lucide-static/icons/blocks.svg?raw';
import gamepad2 from 'lucide-static/icons/gamepad-2.svg?raw';
import listChecks from 'lucide-static/icons/list-checks.svg?raw';
import piggyBank from 'lucide-static/icons/piggy-bank.svg?raw';
import rotateCcw from 'lucide-static/icons/rotate-ccw.svg?raw';
import table from 'lucide-static/icons/table.svg?raw';
import undo2 from 'lucide-static/icons/undo-2.svg?raw';

const ICONS = {
  'app-window': appWindow,
  'arrow-right': arrowRight,
  'arrow-up-down': arrowUpDown,
  'book-open': bookOpen,
  box,
  calculator,
  'chart-line': chartLine,
  check,
  'chevron-down': chevronDown,
  'circle-check': circleCheck,
  'circle-help': circleHelp,
  'circle-x': circleX,
  'circuit-board': circuitBoard,
  copy,
  cpu,
  database,
  download,
  droplets,
  'external-link': externalLink,
  fan,
  gpu,
  'hard-drive': hardDrive,
  headphones,
  info,
  keyboard,
  list,
  'memory-stick': memoryStick,
  menu,
  minus,
  monitor,
  moon,
  mouse,
  'plug-zap': plugZap,
  plus,
  printer,
  'refresh-cw': refreshCw,
  scale,
  search,
  'share-2': share2,
  'sliders-horizontal': slidersHorizontal,
  store,
  sun,
  'trash-2': trash2,
  'triangle-alert': triangleAlert,
  wind,
  wrench,
  x,
  zap,
  'arrow-down': arrowDown,
  blocks,
  'gamepad-2': gamepad2,
  'list-checks': listChecks,
  'piggy-bank': piggyBank,
  'rotate-ccw': rotateCcw,
  table,
  'undo-2': undo2,
} as const;
export type IconName = keyof typeof ICONS;
export const icon = (n: string): string => (ICONS as Record<string, string>)[n] ?? ICONS.box;
