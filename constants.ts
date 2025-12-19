import { PolaroidData } from './types';

// Helper to convert Google Drive IDs to usable direct links
export const getDriveUrl = (id: string, type: 'video' | 'image' | 'audio' = 'image'): string => {
  // If the ID is actually a full URL, return it directly
  if (id.startsWith('http') || id.startsWith('https')) {
    return id;
  }

  if (type === 'video' || type === 'audio') {
    return `https://docs.google.com/uc?export=download&id=${id}`; 
  }
  
  return `https://drive.google.com/thumbnail?id=${id}&sz=w2560`;
};

export const ASSETS = {
  bgVideo: 'https://raw.githubusercontent.com/H2Cat96/game/4548c58a753da429ae0ab99936e2521abf016975/12%E6%9C%8819%E6%97%A5.mp4',
  titleImg: '1nxTRhh6dP4gcsoUbVKmwuTXlbPg-gdFq',
  startBtn: '1UR6LNdArh6D8yi5NQUDWU-ogmyFtcDub',
  notebookImg: '19vns7T9-ku670Ov9o2DcgMzq9aMI4_tS',
  // Replaced static image with video, added BGM
  victoryVideo: 'https://raw.githubusercontent.com/H2Cat96/game/42f2c9ec51529c74ea35e1deb0eea2c1ac94f0dc/%E6%B8%B8%E6%88%8F%E7%BB%93%E7%AE%97%E9%A1%B5%E9%9D%A2%E5%8A%A8%E8%B5%B7%E6%9D%A5.mp4',
  bgm: 'https://raw.githubusercontent.com/H2Cat96/game/42f2c9ec51529c74ea35e1deb0eea2c1ac94f0dc/%E7%8E%8B%E5%BE%B7%E5%85%B5%20-%20%E7%AB%A5%E8%AF%9D%E5%8D%A1%E9%80%9A%E6%B8%B8%E6%88%8F.mp3',
};

// Updated URLs to raw.githubusercontent.com for video playback
export const POLAROIDS: PolaroidData[] = [
  {
    id: 1,
    imageId: '1cqf9YUM6J4YVckexerSs2Qj2mZXwvhFk',
    videoId: 'https://raw.githubusercontent.com/H2Cat96/game/b100f069b32178046cfd0cea0a8509063267dde2/1.mp4',
    isCorrect: false,
    rotation: '-rotate-2',
  },
  {
    id: 2,
    imageId: '1qQYdADXFlrg_nZBX7qsJ3Tlz8V-qFEdb',
    videoId: 'https://raw.githubusercontent.com/H2Cat96/game/b100f069b32178046cfd0cea0a8509063267dde2/2.mp4',
    isCorrect: false,
    rotation: 'rotate-3',
  },
  {
    id: 3,
    imageId: '1hPr0t718jJ_j_TVxvmfvLqp47DIgUUCQ',
    videoId: 'https://raw.githubusercontent.com/H2Cat96/game/b100f069b32178046cfd0cea0a8509063267dde2/3.mp4',
    isCorrect: true, 
    rotation: '-rotate-1',
  },
  {
    id: 4,
    imageId: '1XsJeQDHo9dqpZCk6JHVkQmDRBsZdYkm6',
    videoId: 'https://raw.githubusercontent.com/H2Cat96/game/b100f069b32178046cfd0cea0a8509063267dde2/4.mp4',
    isCorrect: false,
    rotation: 'rotate-6',
  },
];