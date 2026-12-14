/*
 * pnpm db:seed — idempotent: the catalog and badges are upserted, the admin is upserted,
 * and the 30 demo users (with all their history) are deleted and recreated.
 */
import './env';
import { db } from '../../lib/db';
import { localizedTextSchema, questionOptionsSchema } from '../../lib/shared/localized';
import { badges } from './badges';
import { exams, neutralLocaleFor } from './catalog';
import { seedDemoWorld } from './demo';
import { toLocalizedOption } from './types';

async function seedCatalog() {
  let questionCount = 0;
  for (const [examOrder, exam] of exams.entries()) {
    const examRow = await db.exam.upsert({
      where: { slug: exam.slug },
      update: { title: exam.title, description: exam.description, order: examOrder },
      create: {
        slug: exam.slug,
        title: exam.title,
        description: exam.description,
        order: examOrder,
      },
    });
    const neutral = neutralLocaleFor(exam.slug);

    for (const [subjectOrder, subject] of exam.subjects.entries()) {
      const subjectRow = await db.subject.upsert({
        where: { examId_slug: { examId: examRow.id, slug: subject.slug } },
        update: { title: subject.title, icon: subject.icon, order: subjectOrder },
        create: {
          examId: examRow.id,
          slug: subject.slug,
          title: subject.title,
          icon: subject.icon,
          order: subjectOrder,
        },
      });

      for (const [topicOrder, topic] of subject.topics.entries()) {
        const topicData = {
          title: topic.title,
          description: topic.description,
          isPremium: topic.isPremium,
          order: topicOrder,
        };
        const topicRow = await db.topic.upsert({
          where: { subjectId_slug: { subjectId: subjectRow.id, slug: topic.slug } },
          update: topicData,
          create: { subjectId: subjectRow.id, slug: topic.slug, ...topicData },
        });

        for (const question of topic.questions) {
          // Validate with the same schemas the API and admin import will use.
          const options = questionOptionsSchema.parse(
            question.options.map((option) => toLocalizedOption(option, neutral)),
          );
          const data = {
            topicId: topicRow.id,
            text: localizedTextSchema.parse(question.text),
            options,
            correctIndex: question.correct,
            shortExplanation: localizedTextSchema.parse(question.short),
            fullSolution: localizedTextSchema.parse(question.full),
            difficulty: question.difficulty,
          };
          await db.question.upsert({
            where: { externalId: question.key },
            update: data,
            create: { externalId: question.key, ...data },
          });
          questionCount += 1;
        }
      }
    }
  }
  return questionCount;
}

async function seedBadges() {
  for (const [order, badge] of badges.entries()) {
    const data = { title: badge.title, description: badge.description, icon: badge.icon, order };
    await db.badge.upsert({
      where: { code: badge.code },
      update: data,
      create: { code: badge.code, ...data },
    });
  }
}

async function seedAdmin(): Promise<string | null> {
  const raw = process.env.ADMIN_TELEGRAM_ID?.trim();
  if (!raw) {
    console.warn('⚠ ADMIN_TELEGRAM_ID is empty — skipping the admin account.');
    return null;
  }
  if (!/^\d+$/.test(raw))
    throw new Error(`ADMIN_TELEGRAM_ID must be a numeric Telegram id, got "${raw}"`);
  const admin = await db.user.upsert({
    where: { telegramId: BigInt(raw) },
    update: { role: 'ADMIN', isBanned: false },
    create: { telegramId: BigInt(raw), firstName: 'Admin', role: 'ADMIN' },
  });
  return admin.id;
}

async function main() {
  const started = Date.now();
  const questions = await seedCatalog();
  await seedBadges();
  const adminId = await seedAdmin();
  const demo = await seedDemoWorld(db, adminId);

  console.log('✔ Seed complete in', ((Date.now() - started) / 1000).toFixed(1), 's');
  console.table({
    exams: exams.length,
    subjects: exams.reduce((n, exam) => n + exam.subjects.length, 0),
    topics: exams.reduce(
      (n, exam) => n + exam.subjects.reduce((m, s) => m + s.topics.length, 0),
      0,
    ),
    questions,
    badgeTypes: badges.length,
    admin: adminId ? 'yes' : 'skipped',
    ...demo,
  });
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
