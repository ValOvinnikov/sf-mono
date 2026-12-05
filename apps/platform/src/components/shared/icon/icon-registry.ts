import ArrowDown from '@platform/assets/icons/arrow-down.svg';
import ArrowUp from '@platform/assets/icons/arrow-up.svg';
import Arrow from '@platform/assets/icons/arrow.svg';
import Bold from '@platform/assets/icons/bold.svg';
import Book from '@platform/assets/icons/book.svg';
import Browser from '@platform/assets/icons/browser.svg';
import Camera from '@platform/assets/icons/camera.svg';
import CheckCircle from '@platform/assets/icons/check-circle.svg';
import CheckSheet from '@platform/assets/icons/check-sheet.svg';
import ChevronDown from '@platform/assets/icons/chevron-down.svg';
import ChevronRight from '@platform/assets/icons/chevron-right.svg';
import ChevronUp from '@platform/assets/icons/chevron-up.svg';
import Clock from '@platform/assets/icons/clock.svg';
import Code from '@platform/assets/icons/code.svg';
import Comment from '@platform/assets/icons/comment.svg';
import Cookie from '@platform/assets/icons/cookie.svg';
import Copy from '@platform/assets/icons/copy.svg';
import Crosshair from '@platform/assets/icons/crosshair.svg';
import ErrorExclamation from '@platform/assets/icons/error-exclamation.svg';
import ErrorCircle from '@platform/assets/icons/error.svg';
import ExternalLink from '@platform/assets/icons/external-link.svg';
import EyeOff from '@platform/assets/icons/eye-off.svg';
import Eye from '@platform/assets/icons/eye.svg';
import GitHub from '@platform/assets/icons/github.svg';
import Globe from '@platform/assets/icons/globe.svg';
import Google from '@platform/assets/icons/google.svg';
import Grid from '@platform/assets/icons/grid.svg';
import Grip from '@platform/assets/icons/grip.svg';
import Hash from '@platform/assets/icons/hash.svg';
import Highlight from '@platform/assets/icons/highlight.svg';
import House from '@platform/assets/icons/house.svg';
import ImageIcon from '@platform/assets/icons/image.svg';
import Info from '@platform/assets/icons/info.svg';
import Italic from '@platform/assets/icons/italic.svg';
import Layers from '@platform/assets/icons/layers.svg';
import LayoutDashboard from '@platform/assets/icons/layout-dashboard.svg';
import Link from '@platform/assets/icons/link.svg';
import ListBullet from '@platform/assets/icons/list-bullet.svg';
import ListNumbered from '@platform/assets/icons/list-numbered.svg';
import Lock from '@platform/assets/icons/lock.svg';
import Mail from '@platform/assets/icons/mail.svg';
import Maximize from '@platform/assets/icons/maximize.svg';
import MenuRows from '@platform/assets/icons/menu-rows.svg';
import Menu from '@platform/assets/icons/menu.svg';
import Monitor from '@platform/assets/icons/monitor.svg';
import Moon from '@platform/assets/icons/moon.svg';
import MoreVertical from '@platform/assets/icons/more-vertical.svg';
import More from '@platform/assets/icons/more.svg';
import Palette from '@platform/assets/icons/palette.svg';
import Pause from '@platform/assets/icons/pause.svg';
import Pen from '@platform/assets/icons/pen.svg';
import Phone from '@platform/assets/icons/phone.svg';
import Pin from '@platform/assets/icons/pin.svg';
import Plus from '@platform/assets/icons/plus.svg';
import Power from '@platform/assets/icons/power.svg';
import Quote from '@platform/assets/icons/quote.svg';
import Redirect from '@platform/assets/icons/redirect.svg';
import Rocket from '@platform/assets/icons/rocket.svg';
import Search from '@platform/assets/icons/search.svg';
import SelectChevron from '@platform/assets/icons/select-chevron.svg';
import Send from '@platform/assets/icons/send.svg';
import Settings from '@platform/assets/icons/settings.svg';
import ShieldCheck from '@platform/assets/icons/shield-check.svg';
import Sidebar from '@platform/assets/icons/sidebar.svg';
import StrikeThrough from '@platform/assets/icons/strike-through.svg';
import Studio from '@platform/assets/icons/studio.svg';
import Subscript from '@platform/assets/icons/subscript.svg';
import Sun from '@platform/assets/icons/sun.svg';
import Superscript from '@platform/assets/icons/superscript.svg';
import Table from '@platform/assets/icons/table.svg';
import Tablet from '@platform/assets/icons/tablet.svg';
import Tag from '@platform/assets/icons/tag.svg';
import Tick from '@platform/assets/icons/tick.svg';
import Trash from '@platform/assets/icons/trash.svg';
import Underline from '@platform/assets/icons/underline.svg';
import Undo from '@platform/assets/icons/undo.svg';
import Unfold from '@platform/assets/icons/unfold.svg';
import Upload from '@platform/assets/icons/upload.svg';
import UserCheck from '@platform/assets/icons/user-check.svg';
import User from '@platform/assets/icons/user.svg';
import Users from '@platform/assets/icons/users.svg';
import Warning from '@platform/assets/icons/warning.svg';
import X from '@platform/assets/icons/x.svg';
import Zap from '@platform/assets/icons/zap.svg';
import { PLATFORM_ICONS } from '@platform/constants/icon';
import { ICONS, type TIconName } from '@shinefold/config';
import type { TValueOf } from '@shinefold/config/utils';
import type { FC, SVGProps } from 'react';

type TPlatformIconName = TValueOf<typeof PLATFORM_ICONS>;

export type TGlyph = FC<SVGProps<SVGSVGElement>>;

export const ICON_REGISTRY = {
  [ICONS.ARROW]: Arrow,
  [ICONS.ARROW_DOWN]: ArrowDown,
  [ICONS.ARROW_UP]: ArrowUp,
  [ICONS.BOLD]: Bold,
  [ICONS.BOOK]: Book,
  [ICONS.CAMERA]: Camera,
  [ICONS.CHECK]: CheckCircle,
  [ICONS.CHECK_SHEET]: CheckSheet,
  [ICONS.CHEVRON_DOWN]: ChevronDown,
  [ICONS.SELECT_CHEVRON]: SelectChevron,
  [ICONS.CHEVRON_RIGHT]: ChevronRight,
  [ICONS.CHEVRON_UP]: ChevronUp,
  [ICONS.CLOCK]: Clock,
  // The error notice's circled cross, the same key @shinefold/ui's Alert uses for ERROR.
  [ICONS.CLOSE]: ErrorCircle,
  [ICONS.CODE]: Code,
  [ICONS.COMMENT]: Comment,
  [ICONS.COOKIE]: Cookie,
  [ICONS.COPY]: Copy,
  [ICONS.CROSSHAIR]: Crosshair,
  [ICONS.DASHBOARD]: LayoutDashboard,
  [ICONS.ERROR]: ErrorExclamation,
  [ICONS.EXTERNAL_LINK]: ExternalLink,
  [ICONS.EYE]: Eye,
  [ICONS.EYE_OFF]: EyeOff,
  [ICONS.GITHUB]: GitHub,
  [ICONS.GLOBE]: Globe,
  [ICONS.GOOGLE]: Google,
  [ICONS.GRID]: Grid,
  [ICONS.GRIP]: Grip,
  [ICONS.HIGHLIGHT]: Highlight,
  [ICONS.HOUSE]: House,
  [ICONS.IMAGE]: ImageIcon,
  [ICONS.INFO]: Info,
  [ICONS.ITALIC]: Italic,
  [ICONS.LAYERS]: Layers,
  [ICONS.LINK]: Link,
  [PLATFORM_ICONS.LIST_BULLET]: ListBullet,
  [PLATFORM_ICONS.LIST_NUMBERED]: ListNumbered,
  [ICONS.LOCK]: Lock,
  [ICONS.MAIL]: Mail,
  [ICONS.MAXIMIZE]: Maximize,
  [ICONS.MENU]: Menu,
  [ICONS.MENU_ROWS]: MenuRows,
  [ICONS.MONITOR]: Monitor,
  [ICONS.MOON]: Moon,
  [ICONS.MORE]: More,
  [ICONS.PALETTE]: Palette,
  [ICONS.PAUSE]: Pause,
  [ICONS.PEN]: Pen,
  [ICONS.PHONE]: Phone,
  [ICONS.PIN]: Pin,
  [ICONS.PLUS]: Plus,
  [ICONS.POWER]: Power,
  [ICONS.QUOTE]: Quote,
  [ICONS.ROCKET]: Rocket,
  [ICONS.SEND]: Send,
  [ICONS.SETTINGS]: Settings,
  [ICONS.SHIELD_CHECK]: ShieldCheck,
  [ICONS.SEARCH]: Search,
  [ICONS.SIDEBAR]: Sidebar,
  [ICONS.STRIKE_THROUGH]: StrikeThrough,
  [ICONS.STUDIO]: Studio,
  [ICONS.SUBSCRIPT]: Subscript,
  [ICONS.SUPERSCRIPT]: Superscript,
  [ICONS.SUN]: Sun,
  [ICONS.TABLE]: Table,
  [ICONS.TABLET]: Tablet,
  [ICONS.TICK]: Tick,
  [ICONS.TRASH]: Trash,
  [ICONS.MORE_VERTICAL]: MoreVertical,
  [ICONS.UNDO]: Undo,
  [ICONS.BROWSER]: Browser,
  [ICONS.REDIRECT]: Redirect,
  [ICONS.TAG]: Tag,
  [ICONS.HASH]: Hash,
  [ICONS.UNDERLINE]: Underline,
  [ICONS.UNFOLD]: Unfold,
  [ICONS.UPLOAD]: Upload,
  [ICONS.USER]: User,
  [ICONS.USERS]: Users,
  [ICONS.USER_CHECK]: UserCheck,
  [ICONS.WARNING]: Warning,
  [ICONS.X]: X,
  [ICONS.ZAP]: Zap,
} as const satisfies Partial<Record<TIconName | TPlatformIconName, TGlyph>>;

export type TRegisteredIconName = keyof typeof ICON_REGISTRY;
