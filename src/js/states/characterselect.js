var zombiegame = zombiegame || {};

zombiegame.characterselect = function(game) {};

zombiegame.characterselect.prototype = {

  preload: function() {
    this.game.time.advancedTiming = true;
    this.game.time.desiredFps = 35;
  },

  create: function() {
    console.log("Character Selection state created!");
    
    // Show the background
    zombiegame.world.drawBackground();

    // Show the clouds
    this.clouds = zombiegame.world.createClouds(3);

    zombiegame.world.createCityBackground(0);

    // Create houses for background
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
      60,
      'font1', 'SELECT CHARACTER', 32);
    this.titleText.anchor.setTo(0.5, 0.5);
    this.titleText.tint = 0xFFFFFF;

    // Instructions
    this.instructionsText = this.game.add.bitmapText(
      this.game.width / 2,
      100,
      'font1', 'LEFT/RIGHT ARROWS to select, ENTER to start', 14);
    this.instructionsText.anchor.setTo(0.5, 0.5);
    this.instructionsText.tint = 0xCCCCCC;

    // Character selection area
    this.createCharacterOptions();

    // Start Game button
    this.startText = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height - 60,
      'font1', 
      'START GAME', 
      24
    );
    this.startText.anchor.setTo(0.5, 0.5);
    this.startText.inputEnabled = true;
    this.startText.input.useHandCursor = true;
    this.startText.events.onInputDown.add(this.onStartGame, this);
    this.startText.events.onInputOver.add(this.onStartGameHover, this);
    this.startText.events.onInputOut.add(this.onStartGameOut, this);
    this.startText.tint = 0x00FF00; // Green color

    // Back button
    this.backText = this.game.add.bitmapText(
      100,
      this.game.height - 60,
      'font1', 
      'BACK', 
      20
    );
    this.backText.anchor.setTo(0.5, 0.5);
    this.backText.inputEnabled = true;
    this.backText.input.useHandCursor = true;
    this.backText.events.onInputDown.add(this.onBack, this);
    this.backText.events.onInputOver.add(this.onBackHover, this);
    this.backText.events.onInputOut.add(this.onBackOut, this);
    this.backText.tint = 0xFF0000; // Red color

    // overlay for better look
    this.game.add.sprite(-10, -10, 'overlay');

    this.cursors = this.game.input.keyboard.createCursorKeys();
  },

  createCharacterOptions: function() {
    var centerY = this.game.height / 2;
    var spacing = 200;
    
    // Blaze character option (original character)
    this.originalCharacter = this.game.add.sprite(this.game.width / 2 - spacing/2, centerY, 'player');
    this.originalCharacter.anchor.setTo(0.5, 0.5);
    this.originalCharacter.scale.setTo(3, 3);
    this.originalCharacter.frame = 0;
    this.originalCharacter.inputEnabled = true;
    this.originalCharacter.input.useHandCursor = true;
    this.originalCharacter.events.onInputDown.add(function() { 
      this.selectCharacter('original'); 
    }, this);

    
    // Rouge character option (MC character)
    this.mcCharacter = this.game.add.sprite(this.game.width / 2 + spacing/2, centerY, 'mcRunning');
    this.mcCharacter.anchor.setTo(0.5, 0.5);
    this.mcCharacter.scale.setTo(2, 2);
    this.mcCharacter.frame = 0;
    this.mcCharacter.inputEnabled = true;
    this.mcCharacter.input.useHandCursor = true;
    this.mcCharacter.events.onInputDown.add(function() { 
      this.selectCharacter('mc'); 
    }, this);


    // Character labels
    this.originalLabel = this.game.add.bitmapText(
      this.originalCharacter.x,
      this.originalCharacter.y + 60,
      'font1', 'BLAZE', 16);
    this.originalLabel.anchor.setTo(0.5, 0.5);

    this.mcLabel = this.game.add.bitmapText(
      this.mcCharacter.x,
      this.mcCharacter.y + 60,
      'font1', 'ROUGE', 16);
    this.mcLabel.anchor.setTo(0.5, 0.5);

    // Set default character if none selected
    if (!zombiegame.game.model.selectedCharacter) {
      zombiegame.game.model.selectedCharacter = 'original'; // Default to Blaze
    }
    
    this.updateSelection();
    
    // Set initial scales
    this.originalCharacter.scale.setTo(3, 3);
    this.mcCharacter.scale.setTo(2, 2);
  },

  selectCharacter: function(characterType) {
    zombiegame.game.model.selectedCharacter = characterType;
    this.updateSelection();
  },

  updateSelection: function() {
    // Reset all character tints to white (no green tint)
    this.originalCharacter.tint = 0xFFFFFF;
    this.mcCharacter.tint = 0xFFFFFF;
    this.originalLabel.tint = 0xFFFFFF;
    this.mcLabel.tint = 0xFFFFFF;
    
    // Turn selected character name green
    if (zombiegame.game.model.selectedCharacter === 'original') {
      this.originalLabel.text = 'BLAZE';
      this.originalLabel.tint = 0x00FF00; // Green
      this.mcLabel.text = 'ROUGE';
      this.mcLabel.tint = 0xFFFFFF; // White
    } else if (zombiegame.game.model.selectedCharacter === 'mc') {
      this.originalLabel.text = 'BLAZE';
      this.originalLabel.tint = 0xFFFFFF; // White
      this.mcLabel.text = 'ROUGE';
      this.mcLabel.tint = 0x00FF00; // Green
    }
  },

  onStartGame: function() {
    console.log("Starting game with character:", zombiegame.game.model.selectedCharacter);
    this.game.state.start('Game');
  },


  
  onBack: function() {
    this.game.state.start('Menu');
  },

  // Hover effects for buttons
  onStartGameHover: function() {
    this.startText.tint = 0x00FF00; // Bright green
    this.startText.scale.setTo(1.1, 1.1); // Slightly larger
  },

  onStartGameOut: function() {
    this.startText.tint = 0x00FF00; // Keep green
    this.startText.scale.setTo(1.0, 1.0); // Normal size
  },

  onBackHover: function() {
    this.backText.tint = 0xFF6666; // Lighter red
    this.backText.scale.setTo(1.1, 1.1); // Slightly larger
  },

  onBackOut: function() {
    this.backText.tint = 0xFF0000; // Back to red
    this.backText.scale.setTo(1.0, 1.0); // Normal size
  },



  update: function() {
    // Only update clouds, keep houses static during character selection
    zombiegame.world.updateSpeed(this.clouds, 0.5);
    // Don't update houses - keep them static
    
    // Keyboard controls for character selection
    if (this.cursors.left.isDown) {
      this.selectCharacter('original');
    } else if (this.cursors.right.isDown) {
      this.selectCharacter('mc');
    }
    
    // Enter key to start game
    if (this.game.input.keyboard.isDown(Phaser.Keyboard.ENTER)) {
      this.onStartGame();
    }
    
    // Escape key to go back
    if (this.game.input.keyboard.isDown(Phaser.Keyboard.ESC)) {
      this.onBack();
    }
  }
};
