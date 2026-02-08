export const GAME_CONFIG = {
  GRAVITY: 0.6,          // Cât de repede cade Mara
  JUMP_FORCE: -10,       // Cât de tare sare
  GROUND_HEIGHT: 60,     // Înălțimea podelei (parchetului)
  GAME_SPEED: 5,         // Viteza de scroll a nivelului
  
  // Dimensiuni Placeholder (până punem poze)
  PLAYER_SIZE: 50,       
  OBSTACLE_SIZE: 50,
};

export const GAME_STATE = {
  START: 'START',
  PLAYING: 'PLAYING',
  GAME_OVER: 'GAME_OVER',
  VICTORY: 'VICTORY' // Aici apare cererea
};