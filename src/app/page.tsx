import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { QuizApp } from '@/components/QuizApp';
import { getAchievementTier } from '@/lib/achievements';

interface HomePageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

const FALLBACK_ORIGIN =
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : 'https://ai-quiz-sigma.vercel.app');

async function resolveRequestOrigin(): Promise<string> {
  try {
    const hdrs = await headers();
    const forwardedHost = hdrs.get('x-forwarded-host');
    const host = forwardedHost || hdrs.get('host');
    if (host) {
      const proto =
        hdrs.get('x-forwarded-proto') ||
        (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https');
      return `${proto}://${host}`;
    }
  } catch {
    // Fallback below
  }
  return FALLBACK_ORIGIN;
}

export async function generateMetadata({ searchParams }: HomePageProps): Promise<Metadata> {
  const params = await searchParams;
  const rawScore = Array.isArray(params?.score) ? params.score[0] : params?.score;
  const parsedScore = rawScore !== undefined ? Number.parseInt(rawScore, 10) : Number.NaN;
  const origin = await resolveRequestOrigin();

  if (!Number.isFinite(parsedScore)) {
    const defaultOgImage = `${origin}/api/og`;
    return {
      openGraph: {
        title: 'Artificial Intelligence Quiz by Tricky Toddlers',
        description:
          'Artificial Intelligence Quiz by Tricky Toddlers for parents, teachers, and students at the School Educarnival.',
        url: origin,
        type: 'website',
        images: [
          {
            url: defaultOgImage,
            width: 1200,
            height: 630,
            alt: 'Artificial Intelligence Quiz by Tricky Toddlers',
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title: 'Artificial Intelligence Quiz by Tricky Toddlers',
        description:
          'Artificial Intelligence Quiz by Tricky Toddlers for parents, teachers, and students at the School Educarnival.',
        images: [defaultOgImage],
      },
    };
  }

  const clampedScore = Math.min(100, Math.max(0, parsedScore));
  const rawName = Array.isArray(params?.name) ? params.name[0] : params?.name;
  const safeName =
    typeof rawName === 'string' ? rawName.replace(/\s+/g, ' ').trim().slice(0, 40) : '';
  const tier = getAchievementTier(clampedScore);
  const query = safeName
    ? `score=${clampedScore}&name=${encodeURIComponent(safeName)}`
    : `score=${clampedScore}`;
  const ogImageUrl = `${origin}/api/og?${query}`;
  const shareUrl = `${origin}/?${query}`;
  const title = safeName
    ? `${safeName} earned ${tier.title} (${clampedScore}/100) - Artificial Intelligence Quiz by Tricky Toddlers`
    : `${tier.title} (${clampedScore}/100) - Artificial Intelligence Quiz by Tricky Toddlers`;
  const description = `${tier.message} Test your AI knowledge at the School Educarnival quiz!`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: shareUrl,
      type: 'website',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: safeName
            ? `${safeName} - ${tier.title} (${clampedScore}/100) badge for Artificial Intelligence Quiz by Tricky Toddlers`
            : `${tier.title} (${clampedScore}/100) badge for Artificial Intelligence Quiz by Tricky Toddlers`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default function HomePage() {
  return <QuizApp />;
}
