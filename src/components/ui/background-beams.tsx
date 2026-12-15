import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../../utils/cn';

const BEAM_PATHS = [
  'M-380 -189C-380 -189 -312 216 152 343C616 470 684 875 684 875',
  'M-359 -205C-359 -205 -291 200 173 327C637 454 705 859 705 859',
  'M-338 -221C-338 -221 -270 184 194 311C658 438 726 843 726 843',
  'M-317 -237C-317 -237 -249 168 215 295C679 422 747 827 747 827',
  'M-296 -253C-296 -253 -228 152 236 279C700 406 768 811 768 811',
  'M-275 -269C-275 -269 -207 136 257 263C721 390 789 795 789 795',
  'M-254 -285C-254 -285 -186 120 278 247C742 374 810 779 810 779',
  'M-233 -301C-233 -301 -165 104 299 231C763 358 831 763 831 763',
  'M-212 -317C-212 -317 -144 88 320 215C784 342 852 747 852 747',
  'M-191 -333C-191 -333 -123 72 341 199C805 326 873 731 873 731',
  'M-170 -349C-170 -349 -102 56 362 183C826 310 894 715 894 715',
  'M-149 -365C-149 -365 -81 40 383 167C847 294 915 699 915 699',
  'M-128 -381C-128 -381 -60 24 404 151C868 278 936 683 936 683',
  'M-107 -397C-107 -397 -39 8 425 135C889 262 957 667 957 667',
  'M-86 -413C-86 -413 -18 -8 446 119C910 246 978 651 978 651',
  'M-65 -429C-65 -429 3 -24 467 103C931 230 999 635 999 635',
  'M-44 -445C-44 -445 24 -40 488 87C952 214 1020 619 1020 619',
  'M-23 -461C-23 -461 45 -56 509 71C973 198 1041 603 1041 603',
  'M-2 -477C-2 -477 66 -72 530 55C994 182 1062 587 1062 587',
  'M19 -493C19 -493 87 -88 551 39C1015 166 1083 571 1083 571',
  'M40 -509C40 -509 108 -104 572 23C1036 150 1104 555 1104 555',
  'M61 -525C61 -525 129 -120 593 7C1057 134 1125 539 1125 539',
];

export const BackgroundBeams = React.memo(({ className }: { className?: string }) => {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed inset-0 -z-10 flex h-full w-full items-center justify-center overflow-hidden [mask-repeat:no-repeat] [mask-size:100%]',
        className
      )}
    >
      <svg
        className="pointer-events-none h-full w-full opacity-75 dark:opacity-95"
        width="100%"
        height="100%"
        viewBox="0 0 696 316"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M-380 -189C-380 -189 -312 216 152 343C616 470 684 875 684 875"
          stroke="url(#skillswap-beam-radial)"
          strokeOpacity="0.2"
          strokeWidth="0.55"
        />
        {BEAM_PATHS.map((path, index) => (
          <path
            key={`beam-base-${index}`}
            d={path}
            stroke={`url(#beam-grad-${index})`}
            strokeOpacity="0.42"
            strokeWidth="0.7"
          />
        ))}
        <defs>
          {BEAM_PATHS.map((_, index) => {
            const duration = 11 + (index % 7) * 2;
            const delay = (index % 6) * 0.85;
            const isEmeraldLead = index % 4 === 0;
            return (
              <motion.linearGradient
                key={`beam-grad-${index}`}
                id={`beam-grad-${index}`}
                gradientUnits="userSpaceOnUse"
                initial={{
                  x1: '0%',
                  x2: '0%',
                  y1: '0%',
                  y2: '0%',
                }}
                animate={{
                  x1: ['0%', '100%'],
                  x2: ['0%', '95%'],
                  y1: ['0%', '100%'],
                  y2: ['0%', `${92 + (index % 8)}%`],
                }}
                transition={{
                  duration,
                  ease: 'easeInOut',
                  repeat: Infinity,
                  repeatType: 'loop',
                  delay,
                }}
              >
                <stop stopColor="#2563EB" stopOpacity="0" />
                <stop
                  stopColor={isEmeraldLead ? '#00E5A0' : '#2563EB'}
                  stopOpacity="0.85"
                />
                <stop
                  offset="38%"
                  stopColor={isEmeraldLead ? '#38BDF8' : '#00E5A0'}
                  stopOpacity="0.65"
                />
                <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0" />
              </motion.linearGradient>
            );
          })}
          <radialGradient
            id="skillswap-beam-radial"
            cx="0"
            cy="0"
            r="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform="translate(352 34) rotate(90) scale(555 1560)"
          >
            <stop offset="0.06" stopColor="#2563EB" />
            <stop offset="0.32" stopColor="#00E5A0" />
            <stop offset="0.6" stopColor="#1E3A8A" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>
    </div>
  );
});

BackgroundBeams.displayName = 'BackgroundBeams';
