var zombiegame = zombiegame || {};

zombiegame.instructions = function(game) {};

zombiegame.instructions.prototype = {

  preload: function() {
    this.game.time.advancedTiming = true;
    this.game.time.desiredFps = 35;
  },

  create: function() {
    console.log("📖 Instructions state created!");
    
    // Show the background first
    zombiegame.world.drawBackground();

    // Show the clouds
    this.clouds = zombiegame.world.createClouds(3);

    zombiegame.world.createCityBackground(0);

    this.houses = zombiegame.world.createHouse(230, 290, 'h2');
    zombiegame.world.createHouse(230, 290, 'h2', this.houses);
    zombiegame.world.createHouse(5, 260, 'h1', this.houses);
    zombiegame.world.createHouse(400, 270, 'h1', this.houses);
    zombiegame.world.createHouse(600, 220, 'h1', this.houses);
    zombiegame.world.createHouse(900, 280, 'h2', this.houses);
    zombiegame.world.createHouse(1200, 240, 'h1', this.houses);
    
    // Title
    this.titleText = this.game.add.bitmapText(
      this.game.width / 2,
      50,
      'font1', '📖 INSTRUCTIONS', 32
    );
    this.titleText.anchor.setTo(0.5, 0.5);
    this.titleText.tint = 0xFF6B35;

    // Back button
    this.backText = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height - 20,
      'font1', 'BACK', 24
    );
    this.backText.anchor.setTo(0.5, 0.5);
    this.backText.tint = 0xFF6B35;
    this.backText.inputEnabled = true;
    this.backText.input.useHandCursor = true;
    this.backText.events.onInputDown.add(this.onBack, this);

    // overlay for a better look
    this.game.add.sprite(-10, -10, 'overlay');

    // Show instructions
    this.showInstructions();
  },

  showInstructions: function() {
    // Instructions panel background
    this.instructionsPanel = this.game.add.graphics();
    this.instructionsPanel.beginFill(0x333333, 0.95);
    this.instructionsPanel.lineStyle(2, 0xFFFFFF, 1);
    this.instructionsPanel.drawRoundedRect(this.game.width/2 - 200, 80, 400, 280, 10);
    this.instructionsPanel.endFill();

    // Instructions content
    const instructions = [
      '🎮 MOVEMENT:',
      'UP arrow key or SPACE to jump',
      'Hold SPACE for higher airtime',
      '',
      '🎯 COMBAT:',
      'RIGHT arrow key or click on shoot area',
      '',
      '🎯 OBJECTIVE:',
      'Survive and kill zombies',
      'Earn $KILZ tokens per kill',
      '',
      '🏆 COMPETE:',
      'Record scores on blockchain',
      'Compete on leaderboard'
    ];

    let yOffset = 110;
    instructions.forEach((line, index) => {
      if (line === '') {
        yOffset += 8; // Extra spacing for empty lines
      } else {
        const text = this.game.add.bitmapText(this.game.width/2, yOffset, 'font1', line, 14);
        text.anchor.setTo(0.5, 0.5);
        
        if (line.includes('🎮') || line.includes('🎯') || line.includes('🏆')) {
          text.tint = 0x00FF00; // Green for headers
        } else {
          text.tint = 0xFFFFFF; // White for content
        }
        
        yOffset += 18;
      }
    });
  },

  onBack: function() {
    this.game.state.start("Menu");
  },

  update: function() {
    zombiegame.world.rotate(this.clouds);
  }
};
