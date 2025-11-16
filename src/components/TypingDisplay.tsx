import React from 'react';
import { cn } from '../lib/utils';

interface TypingDisplayProps {
  text: string;
  typedText: string;
  currentPosition: number;
  errorPositions: number[];
  className?: string;
  cursorStyle?: 'highlight' | 'caret';
}

export const TypingDisplay: React.FC<TypingDisplayProps> = ({
  text,
  typedText,
  currentPosition,
  errorPositions,
  className = '',
  cursorStyle = 'highlight'
}) => {
  const renderText = () => {
    return text.split('').map((char, index) => {
      let charClass = 'text-gray-400';
      if (index < typedText.length) {
        if (errorPositions.includes(index)) {
          charClass = 'text-red-500 bg-red-100 underline';
        } else {
          charClass = 'text-green-600';
        }
      } else if (cursorStyle === 'highlight' && index === typedText.length) {
        charClass = 'text-gray-800 bg-yellow-200 ring-2 ring-blue-400 rounded-sm';
      }

      return (
        <React.Fragment key={index}>
          {cursorStyle === 'caret' && index === currentPosition && (
            <span className="inline-block align-text-bottom caret" />
          )}
          <span
            className={cn(
              'transition-colors duration-150',
              charClass,
              cursorStyle === 'highlight' && index === currentPosition && 'animate-pulse'
            )}
          >
            {char === ' ' ? '\u00A0' : char}
          </span>
        </React.Fragment>
      );
    });
  };

  return (
    <div className={cn(
      'font-mono text-xl leading-relaxed select-none',
      'bg-white p-6 rounded-lg border-2 border-gray-200',
      'focus:outline-none focus:border-blue-400',
      className
    )}>
      <div className="whitespace-pre-wrap break-words">
        {renderText()}
      </div>
    </div>
  );
};
