import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';
import { getAchievementTier } from '@/lib/achievements';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const scoreParam = request.nextUrl.searchParams.get('score');
  const rawName = request.nextUrl.searchParams.get('name');
  const safeName =
    typeof rawName === 'string' ? rawName.replace(/\s+/g, ' ').trim().slice(0, 40) : '';
  const parsedScore = scoreParam !== null ? Number.parseInt(scoreParam, 10) : Number.NaN;
  const hasScore = Number.isFinite(parsedScore);
  const clampedScore = hasScore ? Math.min(100, Math.max(0, parsedScore)) : 100;

  const tier = getAchievementTier(clampedScore);

  let badgeDataUrl = '';
  try {
    const relativeImg = tier.imageSrc.replace(/^\/+/, '');
    const imgPath = path.join(process.cwd(), 'public', relativeImg);
    const buffer = await readFile(imgPath);
    badgeDataUrl = `data:image/jpeg;base64,${buffer.toString('base64')}`;
  } catch {
    badgeDataUrl = '';
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #0b2035 0%, #0f2942 52%, #0f5e59 100%)',
          padding: '56px 64px',
          color: '#ffffff',
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        }}
      >
        {/* Top brand bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: '26px',
              fontWeight: 700,
              color: '#99f6e4',
              letterSpacing: '0.02em',
            }}
          >
            Artificial Intelligence Quiz · Tricky Toddlers
          </div>
          <div
            style={{
              display: 'flex',
              padding: '8px 20px',
              borderRadius: '14px',
              backgroundColor: 'rgba(255, 255, 255, 0.14)',
              border: '1px solid rgba(255, 255, 255, 0.28)',
              fontSize: '20px',
              fontWeight: 700,
              color: '#fef3c7',
            }}
          >
            School Educarnival
          </div>
        </div>

        {/* Main badge artwork + unlocked achievement details */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: '52px',
          }}
        >
          <div
            style={{
              width: '340px',
              height: '340px',
              borderRadius: '34px',
              overflow: 'hidden',
              border: '5px solid rgba(255, 255, 255, 0.88)',
              backgroundColor: '#0f2942',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {badgeDataUrl ? (
              <img
                src={badgeDataUrl}
                alt={tier.title}
                width={340}
                height={340}
                style={{
                  width: '340px',
                  height: '340px',
                  objectFit: 'cover',
                }}
              />
            ) : (
              <div
                style={{
                  display: 'flex',
                  fontSize: '42px',
                  fontWeight: 800,
                  color: '#ffffff',
                }}
              >
                AI Quiz
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              flex: 1,
              gap: '10px',
            }}
          >
            <div
              style={{
                display: 'flex',
                fontSize: '28px',
                fontWeight: 700,
                color: '#5eead4',
              }}
            >
              {hasScore
                ? safeName
                  ? `Unlocked Achievement · ${safeName}`
                  : 'Unlocked Achievement'
                : 'Test Your AI Knowledge'}
            </div>

            <div
              style={{
                display: 'flex',
                fontSize: '68px',
                fontWeight: 800,
                lineHeight: 1.08,
                color: '#ffffff',
              }}
            >
              {hasScore ? tier.title : 'Earn Your AI Badge'}
            </div>

            {hasScore && (
              <div
                style={{
                  display: 'flex',
                  fontSize: '60px',
                  fontWeight: 800,
                  lineHeight: 1.1,
                  color: '#fcd34d',
                  marginTop: '4px',
                }}
              >
                {`${clampedScore} / 100`}
              </div>
            )}

            <div
              style={{
                display: 'flex',
                fontSize: '26px',
                fontWeight: 500,
                lineHeight: 1.4,
                color: '#e2e8f0',
                marginTop: '8px',
              }}
            >
              {hasScore
                ? tier.message
                : 'Play 21 interactive AI puzzles, earn your achievement level, and challenge friends!'}
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(255, 255, 255, 0.18)',
            paddingTop: '18px',
            fontSize: '22px',
            fontWeight: 600,
            color: '#99f6e4',
          }}
        >
          <div style={{ display: 'flex' }}>
            Try the quiz and unlock your achievement level!
          </div>
          <div style={{ display: 'flex', color: '#fde68a', fontWeight: 700 }}>
            Tricky Toddlers
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      },
    }
  );
}
