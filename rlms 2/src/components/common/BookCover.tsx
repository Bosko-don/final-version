import React, { useState } from 'react';
import { BookOpen, Bookmark } from 'lucide-react';

interface BookCoverProps {
  coverUrl?: string;
  title: string;
  author?: string;
  category?: string;
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

export const BookCover: React.FC<BookCoverProps> = ({
  coverUrl,
  title,
  author,
  category,
  className = '',
  size = 'md',
}) => {
  const [hasError, setHasError] = useState(false);

  const hasValidUrl = Boolean(coverUrl && coverUrl.trim().length > 0 && !hasError);

  if (hasValidUrl) {
    return (
      <img
        src={coverUrl}
        alt={title}
        onError={() => setHasError(true)}
        className={`object-cover rounded-xl shadow-xs transition-opacity duration-200 ${className}`}
      />
    );
  }

  // Pick deterministic accent gradient based on title length
  const gradients = [
    'from-slate-800 via-[#0B4F8C] to-slate-900',
    'from-[#0B4F8C] via-indigo-950 to-slate-900',
    'from-teal-900 via-[#0B4F8C] to-slate-900',
    'from-sky-900 via-blue-950 to-slate-900',
    'from-purple-950 via-[#0B4F8C] to-slate-900',
  ];
  const charSum = (title || 'Book').split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const selectedGradient = gradients[charSum % gradients.length];

  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${selectedGradient} text-white flex flex-col justify-between p-3 select-none border border-slate-700/50 shadow-inner group ${className}`}
      style={{ aspectRatio: '2/3' }}
    >
      {/* Decorative Spine Accent */}
      <div className="absolute left-0 top-0 bottom-0 w-2 bg-amber-500/80 backdrop-blur-xs border-r border-amber-300/30" />

      {/* Top Header / Category Tag */}
      <div className="pl-2 flex items-center justify-between gap-1 z-10">
        <span className="text-[9px] font-extrabold uppercase tracking-widest text-amber-300 line-clamp-1 bg-black/40 px-1.5 py-0.5 rounded-md backdrop-blur-xs">
          {category || 'RLMS Book'}
        </span>
        <Bookmark className="w-3.5 h-3.5 text-amber-400 shrink-0 opacity-80" />
      </div>

      {/* Middle Spine & Title Content */}
      <div className="pl-2 my-auto z-10 space-y-1">
        <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center mb-1 border border-amber-400/30">
          <BookOpen className="w-3.5 h-3.5" />
        </div>
        <p className="font-black text-white leading-tight text-xs line-clamp-3 tracking-tight font-serif">
          {title}
        </p>
        {author && (
          <p className="text-[10px] text-amber-200/90 font-medium line-clamp-1">
            {author}
          </p>
        )}
      </div>

      {/* Footer Branding Badge */}
      <div className="pl-2 z-10 flex items-center justify-between pt-1 border-t border-white/10 text-[8px] text-slate-300 font-extrabold uppercase tracking-widest">
        <span>RYSA</span>
        <span className="text-amber-400">Library</span>
      </div>

      {/* Decorative Overlay Texture */}
      <div className="absolute -right-6 -bottom-6 w-20 h-20 rounded-full bg-amber-500/10 blur-xl pointer-events-none" />
    </div>
  );
};
