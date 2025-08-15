
var zombiegame = zombiegame || {};

function initGame () {
  zombiegame.language.detectLang();

  // Mobile-optimized game configuration
  var config = {
    width: window.innerWidth,
    height: window.innerHeight,
    renderer: Phaser.AUTO,
    parent: 'game',
    transparent: false,
    antialias: true, // Better quality on mobile
    reserveDrawingBuffer: true,
    enableDebug: false,
    // Mobile-specific Phaser settings
    scaleMode: Phaser.ScaleManager.SHOW_ALL,
    alignH: true,
    alignV: true,
  };

  zombiegame.game = new Phaser.Game(config);
  
  // Mobile scaling configuration
  zombiegame.game.scale.scaleMode = Phaser.ScaleManager.SHOW_ALL;
  zombiegame.game.scale.pageAlignHorizontally = true;
  zombiegame.game.scale.pageAlignVertically = true;
  zombiegame.game.scale.refresh();
  
  zombiegame.game.state.add("Boot", zombiegame.boot);
  zombiegame.game.state.add("Preload", zombiegame.preload);
  zombiegame.game.state.add("WalletConnect", zombiegame.walletConnect);
  zombiegame.game.state.add("Menu", zombiegame.menu);
  zombiegame.game.state.add("CitySelect", zombiegame.cityselect);
  zombiegame.game.state.add("CharacterSelect", zombiegame.characterselect);
  zombiegame.game.state.add("Game", zombiegame.rungame);
  zombiegame.game.state.add("GameOver", zombiegame.gameover);
      zombiegame.game.state.add("MyStats", zombiegame.mystats);
    zombiegame.game.state.add("Leaderboard", zombiegame.leaderboardState);
    zombiegame.game.state.add("Instructions", zombiegame.instructions);
  
  zombiegame.game.model = {
  
    /* Saves the scores and does logic handling */
    score: new zombiegame.leaderboard.ScoreManager(),
  
    /* Speed for the cloud movement */
    cloudspeed: 10,
  
    /* Speed for the house-rotation */
    gamespeed: 130,
  
    /* Time in milliseconds to spawn the next zombie */
    spawntime: 1200,
  
    /* Handle for the background music */
    music: null,
    isMusicEnabled: getMusicState(),

    playername: localStorage.getItem('zombiehunter.playername'),

    // Character selection system
    selectedCharacter: localStorage.getItem('zombiehunter.selectedCharacter') || 'original',
    
    // City selection system
    selectedCity: localStorage.getItem('zombiehunter.selectedCity') || 'original',
    
    saveSelectedCharacter: function() {
      localStorage.setItem('zombiehunter.selectedCharacter', zombiegame.game.model.selectedCharacter);
    },

    saveSelectedCity: function() {
      localStorage.setItem('zombiehunter.selectedCity', zombiegame.game.model.selectedCity);
    },

    savePlayername: function() {
      localStorage.setItem('zombiehunter.playername', zombiegame.game.model.playername);
    },
  }
  
  zombiegame.game.state.start("Boot");
}

initGame();