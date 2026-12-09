'use client';

import type React from 'react';

interface BoxLoaderProps {
  className?: string;
}

const Loader: React.FC<BoxLoaderProps> = ({ className = '' }) => {
  return (
    <div
      data-testid="box-loader"
      className={`relative flex items-center justify-center w-32 h-24 min-w-[128px] min-h-[96px] select-none ${className}`}
      aria-hidden="true"
    >
      <div className="boxes">
        <div className="box box-1">
          <div className="face face-front" />
          <div className="face face-right" />
          <div className="face face-top" />
          <div className="face face-back" />
        </div>
        <div className="box box-2">
          <div className="face face-front" />
          <div className="face face-right" />
          <div className="face face-top" />
          <div className="face face-back" />
        </div>
        <div className="box box-3">
          <div className="face face-front" />
          <div className="face face-right" />
          <div className="face face-top" />
          <div className="face face-back" />
        </div>
        <div className="box box-4">
          <div className="face face-front" />
          <div className="face face-right" />
          <div className="face face-top" />
          <div className="face face-back" />
        </div>
      </div>
    </div>
  );
};

export { Loader as BoxLoader };
export default Loader;
