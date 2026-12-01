import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  AirplaneIcon,
  ArrowRightIcon,
  BellIcon,
  BicycleIcon,
  BookOpenIcon,
  CameraIcon,
  CarIcon,
  ChatCircleIcon,
  CheckCircleIcon,
  CloudIcon,
  CoffeeIcon,
  CrownIcon,
  DiamondIcon,
  FireIcon,
  FlagIcon,
  GiftIcon,
  GlobeIcon,
  HeartIcon,
  HouseIcon,
  LightbulbIcon,
  LightningIcon,
  LockIcon,
  MapPinIcon,
  MoonIcon,
  MusicNoteIcon,
  PawPrintIcon,
  PhoneIcon,
  PlantIcon,
  RocketLaunchIcon,
  ShoppingCartIcon,
  SmileyIcon,
  SparkleIcon,
  StarIcon,
  SunIcon,
  ThumbsUpIcon,
  TrophyIcon,
  UserIcon,
  WarningIcon,
  XCircleIcon,
  type IconProps,
} from "@phosphor-icons/react";

/** The viewBox side of every Phosphor icon. */
export const ICON_VIEWBOX = 256;

export const ICON_CATALOG = {
  airplane: AirplaneIcon,
  arrow: ArrowRightIcon,
  bell: BellIcon,
  bicycle: BicycleIcon,
  book: BookOpenIcon,
  camera: CameraIcon,
  car: CarIcon,
  chat: ChatCircleIcon,
  check: CheckCircleIcon,
  cloud: CloudIcon,
  coffee: CoffeeIcon,
  crown: CrownIcon,
  diamond: DiamondIcon,
  fire: FireIcon,
  flag: FlagIcon,
  gift: GiftIcon,
  globe: GlobeIcon,
  heart: HeartIcon,
  house: HouseIcon,
  lightbulb: LightbulbIcon,
  lightning: LightningIcon,
  lock: LockIcon,
  mapPin: MapPinIcon,
  moon: MoonIcon,
  music: MusicNoteIcon,
  paw: PawPrintIcon,
  phone: PhoneIcon,
  plant: PlantIcon,
  rocket: RocketLaunchIcon,
  cart: ShoppingCartIcon,
  smiley: SmileyIcon,
  sparkle: SparkleIcon,
  star: StarIcon,
  sun: SunIcon,
  thumbsUp: ThumbsUpIcon,
  trophy: TrophyIcon,
  user: UserIcon,
  warning: WarningIcon,
  close: XCircleIcon,
} as const satisfies Record<string, ComponentType<IconProps>>;

export type IconName = keyof typeof ICON_CATALOG;

export const ICON_NAMES = Object.keys(ICON_CATALOG) as IconName[];

export const isIconName = (name: string): name is IconName =>
  Object.hasOwn(ICON_CATALOG, name);

const pathCache = new Map<IconName, string>();

/**
 * The outline of an icon as one SVG path in a 256 viewBox, so the canvas draws it as a vector that stays sharp
 * at any size and takes any colour. Phosphor draws its icons from paths; they are read off the rendered icon
 * once and kept.
 */
export const iconPath = (name: IconName): string => {
  const cached = pathCache.get(name);
  if (cached) return cached;
  const Icon = ICON_CATALOG[name];
  const markup = renderToStaticMarkup(<Icon weight="fill" />);
  const path = [...markup.matchAll(/<path[^>]*\sd="([^"]+)"/g)]
    .map((match) => match[1])
    .join(" ");
  pathCache.set(name, path);
  return path;
};
