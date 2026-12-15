import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../../utils/cn';

interface TextGenerateEffectProps {
  words: string;
  className?: string;
  filter?: boolean;
  duration?: number;
}

export const TextGenerateEffect: React.FC<TextGenerateEffectProps> = ({
  words,
  className,
  filter = true,
  duration = 0.45,
}) => {
  const wordsArray = words.split(' ');

  return (
    <span className={cn('inline-block', className)}>
      {wordsArray.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{
            opacity: 0,
            y: 8,
            filter: filter ? 'blur(8px)' : 'none',
          }}
          animate={{
            opacity: 1,
            y: 0,
            filter: filter ? 'blur(0px)' : 'none',
          }}
          transition={{
            duration,
            delay: idx * 0.065,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block mr-[0.28em]"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
};
