import { forwardRef, type ComponentType } from 'react';
import type { Icon as PhosphorIcon, IconProps } from '@phosphor-icons/react';
import { AtomIcon } from '@phosphor-icons/react/dist/ssr/Atom';
import { BookIcon } from '@phosphor-icons/react/dist/ssr/Book';
import { BookOpenIcon } from '@phosphor-icons/react/dist/ssr/BookOpen';
import { ClockIcon } from '@phosphor-icons/react/dist/ssr/Clock';
import { CrownIcon } from '@phosphor-icons/react/dist/ssr/Crown';
import { FlagIcon } from '@phosphor-icons/react/dist/ssr/Flag';
import { HouseIcon } from '@phosphor-icons/react/dist/ssr/House';
import { LockIcon } from '@phosphor-icons/react/dist/ssr/Lock';
import { PlayIcon } from '@phosphor-icons/react/dist/ssr/Play';
import { SigmaIcon } from '@phosphor-icons/react/dist/ssr/Sigma';
import { SwordIcon } from '@phosphor-icons/react/dist/ssr/Sword';
import { TargetIcon } from '@phosphor-icons/react/dist/ssr/Target';
import { TextAaIcon } from '@phosphor-icons/react/dist/ssr/TextAa';
import { TrophyIcon } from '@phosphor-icons/react/dist/ssr/Trophy';
import { UserIcon } from '@phosphor-icons/react/dist/ssr/User';
import { UsersIcon } from '@phosphor-icons/react/dist/ssr/Users';
import { FireIcon } from '@phosphor-icons/react/dist/ssr/Fire';
import { LightningIcon } from '@phosphor-icons/react/dist/ssr/Lightning';
import { SignOutIcon } from '@phosphor-icons/react/dist/ssr/SignOut';
import { GearIcon } from '@phosphor-icons/react/dist/ssr/Gear';
import { InfinityIcon as PhInfinityIcon } from '@phosphor-icons/react/dist/ssr/Infinity';
import { CaretUpIcon } from '@phosphor-icons/react/dist/ssr/CaretUp';
import { WifiSlashIcon } from '@phosphor-icons/react/dist/ssr/WifiSlash';
import { ProjectorScreenIcon } from '@phosphor-icons/react/dist/ssr/ProjectorScreen';
import { CornersOutIcon } from '@phosphor-icons/react/dist/ssr/CornersOut';
import { CornersInIcon } from '@phosphor-icons/react/dist/ssr/CornersIn';
import { UserPlusIcon } from '@phosphor-icons/react/dist/ssr/UserPlus';
import { ShareNetworkIcon } from '@phosphor-icons/react/dist/ssr/ShareNetwork';
import { EyeIcon } from '@phosphor-icons/react/dist/ssr/Eye';
import { MedalIcon } from '@phosphor-icons/react/dist/ssr/Medal';
import { CloverIcon } from '@phosphor-icons/react/dist/ssr/Clover';
import { SealCheckIcon } from '@phosphor-icons/react/dist/ssr/SealCheck';
import { StarIcon } from '@phosphor-icons/react/dist/ssr/Star';
import { UploadSimpleIcon } from '@phosphor-icons/react/dist/ssr/UploadSimple';
import { EyeSlashIcon } from '@phosphor-icons/react/dist/ssr/EyeSlash';
import { DotsSixVerticalIcon } from '@phosphor-icons/react/dist/ssr/DotsSixVertical';
import { PencilSimpleIcon } from '@phosphor-icons/react/dist/ssr/PencilSimple';
import { CheckCircleIcon } from '@phosphor-icons/react/dist/ssr/CheckCircle';
import { DownloadSimpleIcon } from '@phosphor-icons/react/dist/ssr/DownloadSimple';
import { XCircleIcon } from '@phosphor-icons/react/dist/ssr/XCircle';
import { ProhibitIcon } from '@phosphor-icons/react/dist/ssr/Prohibit';
import { ShieldCheckIcon } from '@phosphor-icons/react/dist/ssr/ShieldCheck';
import { ArrowLeftIcon } from '@phosphor-icons/react/dist/ssr/ArrowLeft';
import { ArrowRightIcon } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import { ArrowUpRightIcon } from '@phosphor-icons/react/dist/ssr/ArrowUpRight';
import { CaretDownIcon } from '@phosphor-icons/react/dist/ssr/CaretDown';
import { CheckIcon } from '@phosphor-icons/react/dist/ssr/Check';
import { CopyIcon } from '@phosphor-icons/react/dist/ssr/Copy';
import { MinusIcon } from '@phosphor-icons/react/dist/ssr/Minus';
import { PaperPlaneTiltIcon } from '@phosphor-icons/react/dist/ssr/PaperPlaneTilt';
import { PlusIcon } from '@phosphor-icons/react/dist/ssr/Plus';
import { TrashIcon } from '@phosphor-icons/react/dist/ssr/Trash';
import { WarningIcon } from '@phosphor-icons/react/dist/ssr/Warning';
import { XIcon } from '@phosphor-icons/react/dist/ssr/X';

/*
 * The one icon set of the product: Phosphor at the bold weight (a 2px-like stroke). Few icons:
 * where a word does the job, use the word. No sparkles, and an arrow only on links that lead to
 * another page. Import icons from here, never from the package, so the weight stays the same.
 * These work in server and client components alike (the SSR build has no context).
 */
function bold(Icon: PhosphorIcon, name: string): ComponentType<IconProps> {
  const Bold = forwardRef<SVGSVGElement, IconProps>(function Bold(props, ref) {
    return <Icon ref={ref} weight="bold" aria-hidden="true" {...props} />;
  });
  Bold.displayName = name;
  return Bold;
}

export type { IconProps };

export const ArrowLeft = bold(ArrowLeftIcon, 'ArrowLeft');
export const ArrowRight = bold(ArrowRightIcon, 'ArrowRight');
export const ArrowUpRight = bold(ArrowUpRightIcon, 'ArrowUpRight');
export const CaretDown = bold(CaretDownIcon, 'CaretDown');
export const Check = bold(CheckIcon, 'Check');
export const Copy = bold(CopyIcon, 'Copy');
export const Minus = bold(MinusIcon, 'Minus');
export const PaperPlane = bold(PaperPlaneTiltIcon, 'PaperPlane');
export const Plus = bold(PlusIcon, 'Plus');
export const Trash = bold(TrashIcon, 'Trash');
export const Warning = bold(WarningIcon, 'Warning');
export const X = bold(XIcon, 'X');
export const Atom = bold(AtomIcon, 'Atom');
export const Book = bold(BookIcon, 'Book');
export const BookOpen = bold(BookOpenIcon, 'BookOpen');
export const Clock = bold(ClockIcon, 'Clock');
export const Crown = bold(CrownIcon, 'Crown');
export const Flag = bold(FlagIcon, 'Flag');
export const House = bold(HouseIcon, 'House');
export const Lock = bold(LockIcon, 'Lock');
export const Play = bold(PlayIcon, 'Play');
export const Sigma = bold(SigmaIcon, 'Sigma');
export const Sword = bold(SwordIcon, 'Sword');
export const Target = bold(TargetIcon, 'Target');
export const TextAa = bold(TextAaIcon, 'TextAa');
export const Trophy = bold(TrophyIcon, 'Trophy');
export const User = bold(UserIcon, 'User');
export const Users = bold(UsersIcon, 'Users');
export const Fire = bold(FireIcon, 'Fire');
export const Lightning = bold(LightningIcon, 'Lightning');
export const SignOut = bold(SignOutIcon, 'SignOut');
export const Gear = bold(GearIcon, 'Gear');
export const InfinityIcon = bold(PhInfinityIcon, 'Infinity');
export const CaretUp = bold(CaretUpIcon, 'CaretUp');
export const WifiSlash = bold(WifiSlashIcon, 'WifiSlash');
export const ProjectorScreen = bold(ProjectorScreenIcon, 'ProjectorScreen');
export const CornersOut = bold(CornersOutIcon, 'CornersOut');
export const CornersIn = bold(CornersInIcon, 'CornersIn');
export const UserPlus = bold(UserPlusIcon, 'UserPlus');
export const ShareNetwork = bold(ShareNetworkIcon, 'ShareNetwork');
export const Eye = bold(EyeIcon, 'Eye');
export const Medal = bold(MedalIcon, 'Medal');
export const Clover = bold(CloverIcon, 'Clover');
export const SealCheck = bold(SealCheckIcon, 'SealCheck');
export const Star = bold(StarIcon, 'Star');
export const UploadSimple = bold(UploadSimpleIcon, 'UploadSimple');
export const EyeSlash = bold(EyeSlashIcon, 'EyeSlash');
export const DotsSixVertical = bold(DotsSixVerticalIcon, 'DotsSixVertical');
export const PencilSimple = bold(PencilSimpleIcon, 'PencilSimple');
export const CheckCircle = bold(CheckCircleIcon, 'CheckCircle');
export const DownloadSimple = bold(DownloadSimpleIcon, 'DownloadSimple');
export const XCircle = bold(XCircleIcon, 'XCircle');
export const Prohibit = bold(ProhibitIcon, 'Prohibit');
export const ShieldCheck = bold(ShieldCheckIcon, 'ShieldCheck');
