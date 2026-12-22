import 'server-only';
import { ApiError, notFound } from '@/lib/api/errors';
import { db, type ThemePreference, type User } from '@/lib/db';
import { completeOnboardingStep, setDailyGoal } from '@/lib/progress/habits';
import type { AvatarFrame } from '@/lib/shared/constants';
import { parseTitleKey } from '@/lib/shared/titles';

export interface SettingsInput {
  dailyGoal?: number;
  soundEnabled?: boolean;
  theme?: ThemePreference;
  notifyDailyQuestion?: boolean;
  notifyStreakReminder?: boolean;
  notifyRating?: boolean;
  preferredExamId?: string;
  titleKey?: string | null;
  avatarFrame?: AvatarFrame | null;
}

export interface SettingsView {
  dailyGoal: number;
  soundEnabled: boolean;
  theme: ThemePreference;
  notifyDailyQuestion: boolean;
  notifyStreakReminder: boolean;
  notifyRating: boolean;
  preferredExamId: string | null;
  titleCode: string | null;
  avatarFrame: string | null;
}

export function settingsView(user: User): SettingsView {
  return {
    dailyGoal: user.dailyGoal,
    soundEnabled: user.soundEnabled,
    theme: user.theme,
    notifyDailyQuestion: user.notifyDailyQuestion,
    notifyStreakReminder: user.notifyStreakReminder,
    notifyRating: user.notifyRating,
    preferredExamId: user.preferredExamId,
    titleCode: user.titleCode,
    avatarFrame: user.avatarFrame,
  };
}

export async function updateSettings(user: User, input: SettingsInput): Promise<SettingsView> {
  const { dailyGoal, preferredExamId, titleKey, ...plain } = input;
  const data: Partial<User> = { ...plain };

  if (preferredExamId !== undefined) {
    const exam = await db.exam.findFirst({
      where: { id: preferredExamId, isPublished: true },
      select: { id: true },
    });
    if (!exam) throw notFound();
    data.preferredExamId = exam.id;
  }
  if (titleKey !== undefined) {
    if (titleKey === null) data.titleCode = null;
    else {
      // Only a title the user has earned can be shown under their name.
      const { code, subjectId } = parseTitleKey(titleKey);
      const owned = await db.userTitle.findUnique({
        where: { userId_titleCode_subjectId: { userId: user.id, titleCode: code, subjectId } },
        select: { titleCode: true },
      });
      if (!owned) throw new ApiError(403, 'TITLE_NOT_OWNED');
      data.titleCode = titleKey;
    }
  }

  if (dailyGoal !== undefined && dailyGoal !== user.dailyGoal)
    await setDailyGoal(user.id, dailyGoal);
  const updated =
    Object.keys(data).length > 0
      ? await db.user.update({ where: { id: user.id }, data })
      : { ...user, ...(dailyGoal !== undefined ? { dailyGoal } : {}) };
  if (data.preferredExamId) await completeOnboardingStep(db, user.id, 'EXAM_CHOSEN');
  return settingsView({ ...updated, ...(dailyGoal !== undefined ? { dailyGoal } : {}) });
}
