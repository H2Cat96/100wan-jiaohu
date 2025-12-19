export enum GameState {
  START = 'START',
  PLAYING = 'PLAYING',
  VICTORY = 'VICTORY'
}

export interface PolaroidData {
  id: number;
  imageId: string;
  videoId: string; // Changed from audioId to videoId
  isCorrect: boolean;
  rotation: string; // Tailwind class for slight rotation
}

export interface DriveAsset {
  id: string;
  type: 'image' | 'video' | 'audio';
}