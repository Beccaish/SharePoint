import React, { useState } from 'react';
import { NewsArtKind } from '../types/portal';

import heroMountainImage from '../assets/images/hero_mountain_hikers_1796774674129.jpg';
import johnSmithAvatarImage from '../assets/images/avatar_john_smith_1796774674843.jpg';
import wordTutorialImage from '../assets/images/news_word_tutorial_1796774674845.jpg';
import charityHikeImage from '../assets/images/news_charity_hike_1796774675157.jpg';
import notebookDeskImage from '../assets/images/news_notebook_desk_1796774675822.jpg';

const IMAGE_PATHS = {
  hero: heroMountainImage,
  avatar: johnSmithAvatarImage,
  word: wordTutorialImage,
  hiking: charityHikeImage,
  notebook: notebookDeskImage,
};

export const HeroMountainsArtwork: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!imgFailed) {
    return (
      <img
        src={IMAGE_PATHS.hero}
        alt="Three colleagues looking out over sunlit mountain peaks"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={className}
      />
    );
  }

  return (
    <div
      className={`${className} bg-gradient-to-br from-[#6D8CB0] via-[#9DBAD8] to-[#857360]`}
      aria-hidden="true"
    />
  );
};

export const JohnSmithAvatar: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!imgFailed) {
    return (
      <img
        src={IMAGE_PATHS.avatar}
        alt="John Smith portrait"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${className} object-cover`}
      />
    );
  }

  return (
    <div
      className={`${className} bg-[#25293A] text-white flex items-center justify-center font-semibold text-sm`}
      aria-label="John Smith avatar"
    >
      JS
    </div>
  );
};

export const NewsCardArtwork: React.FC<{ kind: NewsArtKind; alt: string; className?: string }> = ({
  kind,
  alt,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const src =
    kind === 'word'
      ? IMAGE_PATHS.word
      : kind === 'hiking'
        ? IMAGE_PATHS.hiking
        : kind === 'notebook'
          ? IMAGE_PATHS.notebook
          : null;

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={className}
      />
    );
  }

  if (kind === 'security') {
    return (
      <svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
        <rect width="400" height="320" fill="#251D3A" />
        <circle cx="315" cy="70" r="110" fill="#B40082" opacity="0.28" />
        <path
          d="M200 52 L272 82 V146 C272 198 240 234 200 252 C160 234 128 198 128 146 V82 Z"
          fill="#372B56"
          stroke="#D780C1"
          strokeWidth="4"
        />
        <path
          d="M178 146 L194 162 L226 128"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <rect width="400" height="320" fill="#E6EEF2" />
      <rect x="65" y="135" width="42" height="110" rx="6" fill="#B40082" />
      <rect x="132" y="95" width="42" height="150" rx="6" fill="#251D3A" />
      <rect x="199" y="65" width="42" height="180" rx="6" fill="#2B7CD3" />
      <rect x="266" y="110" width="42" height="135" rx="6" fill="#185ABD" />
    </svg>
  );
};
