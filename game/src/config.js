export const CONFIG = {
  width: 1280, height: 720,
  pitch: { x: 100, y: 170, width: 1080, height: 450, goalWidth: 142, goalDepth: 30 },
  teams: [
    { name: 'Harbor FC', short: 'HFC', color: '#43b7ff', dark: '#15577d', keeper: '#e5d487' },
    { name: 'Ember United', short: 'EMU', color: '#ff795b', dark: '#a13e34', keeper: '#d0b3ed' }
  ],
  playersPerTeam: 5, matchLength: 120,
  playerRadius: 15, ballRadius: 7,
  playerSpeed: 184, aiSpeed: 151, keeperSpeed: 205,
  shotSpeed: 640, passSpeed: 370, friction: 0.987,
  bounce: 0.76, goalPause: 2.1
};
