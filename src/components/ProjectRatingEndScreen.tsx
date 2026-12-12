'use client';

import { useMemo } from 'react';
import { ArrowLeft, ArrowRight, QrCode, RotateCcw, Sparkles, Star } from 'lucide-react';
import { motion } from 'motion/react';
import QRCode from 'qrcode';

const RATING_QR_URL = 'https://www.google.com';

interface ProjectRatingEndScreenProps {
  mode?: 'intro' | 'end';
  onStartQuiz?: () => void;
  onBackToResults?: () => void;
  onRestartQuiz?: () => void;
}

export function ProjectRatingEndScreen({
  mode = 'end',
  onStartQuiz,
  onBackToResults,
  onRestartQuiz,
}: ProjectRatingEndScreenProps) {
  const isIntro = mode === 'intro';

  const qrVector = useMemo(() => {
    const qr = QRCode.create(RATING_QR_URL, { errorCorrectionLevel: 'M' });
    const size = qr.modules.size;
    const margin = 2;
    let path = '';

    for (let row = 0; row < size; row += 1) {
      for (let col = 0; col < size; col += 1) {
        if (qr.modules.get(row, col)) {
          path += `M${col + margin} ${row + margin}h1v1h-1z`;
        }
      }
    }

    return {
      viewBoxSize: size + margin * 2,
      path,
    };
  }, []);

  return (
    <main className="min-h-dvh w-full flex flex-col p-2.5 sm:p-4 md:p-6 overflow-y-auto">
      <motion.section
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        aria-labelledby="rating-end-title"
        className="w-full flex-1 rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-lg overflow-hidden grid grid-cols-1 min-[820px]:landscape:grid-cols-12 lg:grid-cols-12"
      >
        {/* Left Project Showcase & Rating Invitation */}
        <div className="min-[820px]:landscape:col-span-6 lg:col-span-6 relative bg-gradient-to-br from-[#0b2035] via-[#0f2942] to-[#0f5e59] text-white p-6 sm:p-8 lg:p-10 xl:p-12 flex flex-col justify-center overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)',
              backgroundSize: '22px 22px',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-20 w-72 h-72 rounded-full bg-teal-400/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-20 w-72 h-72 rounded-full bg-amber-300/15 blur-3xl"
          />

          <div className="relative z-10 w-full max-w-xl mx-auto flex flex-col items-center min-[820px]:landscape:items-start lg:items-start text-center min-[820px]:landscape:text-left lg:text-left">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-wide text-teal-200">
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
              <span>School Educarnival</span>
            </div>

            <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((index) => (
                <motion.span
                  key={index}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 380,
                    damping: 20,
                    delay: 0.08 + index * 0.05,
                  }}
                >
                  <Star className="w-5 h-5 sm:w-6 sm:h-6 text-amber-300 fill-amber-300" />
                </motion.span>
              ))}
            </div>

            <h1
              id="rating-end-title"
              className="mt-4 font-display text-3xl sm:text-4xl lg:text-[2.65rem] xl:text-5xl font-extrabold tracking-tight text-white leading-[1.12] text-balance"
            >
              {isIntro
                ? "Don't forget to Rate my Project in School App"
                : 'Rate my project in School App'}
            </h1>

            <div className="mt-5 w-16 h-1 rounded-full bg-teal-300/45" aria-hidden="true" />

            <dl className="mt-5 w-full space-y-2.5 text-base sm:text-lg lg:text-xl">
              <div className="flex flex-wrap items-baseline justify-center min-[820px]:landscape:justify-start lg:justify-start gap-x-2.5 gap-y-1">
                <dt className="font-medium text-teal-200/90">Project Name:</dt>
                <dd className="font-display font-bold text-white text-xl sm:text-2xl">
                  Tricky Toddlers
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-center min-[820px]:landscape:justify-start lg:justify-start gap-x-2.5 gap-y-1">
                <dt className="font-medium text-teal-200/90">Category:</dt>
                <dd className="font-display font-bold text-amber-300 text-xl sm:text-2xl">
                  Innovation Hub
                </dd>
              </div>
            </dl>

            <p className="mt-5 text-sm sm:text-base lg:text-lg text-slate-100/90 leading-relaxed max-w-lg">
              {isIntro
                ? 'Before you begin the Artificial Intelligence Quiz, scan the QR code on the right to open the School App so you are ready to rate Tricky Toddlers!'
                : 'Enjoyed exploring Artificial Intelligence with us? Scan the QR code on the right to rate our project and support Tricky Toddlers!'}
            </p>

            <div className="mt-7 w-full flex flex-col sm:flex-row items-center justify-center min-[820px]:landscape:justify-start lg:justify-start gap-3">
              {isIntro ? (
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                  type="button"
                  onClick={onStartQuiz}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 min-h-[54px] sm:min-h-[58px] px-9 py-3.5 text-lg sm:text-xl font-bold text-[#0f2942] bg-amber-300 hover:bg-amber-200 rounded-xl shadow-md transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>Start Quiz</span>
                  <ArrowRight className="w-6 h-6 shrink-0" aria-hidden="true" />
                </motion.button>
              ) : (
                <>
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    whileHover={{ scale: 1.01 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                    type="button"
                    onClick={onRestartQuiz}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[52px] px-7 py-3 text-base sm:text-lg font-bold text-[#0f2942] bg-amber-300 hover:bg-amber-200 rounded-xl shadow-md transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <RotateCcw className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>Restart Quiz</span>
                  </motion.button>

                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    whileHover={{ scale: 1.01 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                    type="button"
                    onClick={onBackToResults}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[52px] px-6 py-3 text-base sm:text-lg font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/25 rounded-xl transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <ArrowLeft className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>Back to Results</span>
                  </motion.button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Scannable QR Code Stage */}
        <div className="min-[820px]:landscape:col-span-6 lg:col-span-6 bg-slate-50/75 p-6 sm:p-8 lg:p-10 flex flex-col items-center justify-center text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22, delay: 0.08 }}
            className="w-full max-w-sm rounded-3xl bg-white border border-slate-200 shadow-md p-6 sm:p-8 flex flex-col items-center"
          >
            <div className="relative p-3 sm:p-4 rounded-2xl bg-white border border-slate-100">
              {/* Decorative Viewfinder Corners */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 w-5 h-5 border-t-[3px] border-l-[3px] border-[#0d9488] rounded-tl-lg"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 w-5 h-5 border-t-[3px] border-r-[3px] border-[#0d9488] rounded-tr-lg"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 w-5 h-5 border-b-[3px] border-l-[3px] border-[#0d9488] rounded-bl-lg"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 w-5 h-5 border-b-[3px] border-r-[3px] border-[#0d9488] rounded-br-lg"
              />

              <svg
                viewBox={`0 0 ${qrVector.viewBoxSize} ${qrVector.viewBoxSize}`}
                role="img"
                aria-label="QR code to rate Tricky Toddlers in the School App"
                className="w-52 h-52 sm:w-64 sm:h-64 block"
                shapeRendering="crispEdges"
              >
                <rect
                  width={qrVector.viewBoxSize}
                  height={qrVector.viewBoxSize}
                  fill="#ffffff"
                />
                <path d={qrVector.path} fill="#0f2942" />
              </svg>
            </div>

            <div className="mt-5 space-y-1.5">
              <div className="inline-flex items-center justify-center gap-2 text-base sm:text-lg font-bold text-[#0f2942]">
                <QrCode className="w-5 h-5 text-[#0d9488] shrink-0" aria-hidden="true" />
                <span>Scan with your phone camera</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Tricky Toddlers · Innovation Hub
              </p>
            </div>
          </motion.div>
        </div>
      </motion.section>
    </main>
  );
}
