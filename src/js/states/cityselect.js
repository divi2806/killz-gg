var zombiegame = zombiegame || {};

zombiegame.cityselect = function(game) {};

zombiegame.cityselect.prototype = {

  preload: function() {
    this.game.time.advancedTiming = true;
    this.game.time.desiredFps = 35;
  },

  create: function() {
    console.log("City Selection state created!");
    console.log("Selected city:", zombiegame.game.model.selectedCity);
    
    // Show current selected city background as preview
    var selectedCity = zombiegame.game.model.selectedCity || 'original';
    
    // Create a simple background first
    zombiegame.world.drawBackground();
    
    // Add clouds only for original city
    if (selectedCity === 'original') {
      this.clouds = zombiegame.world.createClouds(3);
    }
    
    // Add city background
    this.cities = zombiegame.world.createCityBackground(0);
    
    // Title
    this.titleText = this.game.add.bitmapText(
      this.game.width / 2,
      60,
      'font1', 'SELECT CITY', 32);
    this.titleText.anchor.setTo(0.5, 0.5);
    this.titleText.tint = 0xFFFFFF;

    // City selection area
    this.createCityOptions();

    // Continue button
    this.continueText = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height - 60,
      'font1', 
      'CONTINUE', 
      24
    );
    this.continueText.anchor.setTo(0.5, 0.5);
    this.continueText.inputEnabled = true;
    this.continueText.events.onInputDown.add(this.onContinue, this);
    this.continueText.tint = 0x00FF00; // Green color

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
    this.backText.events.onInputDown.add(this.onBack, this);
    this.backText.tint = 0xFF0000; // Red color

    // overlay for better look
    this.game.add.sprite(-10, -10, 'overlay');

    this.cursors = this.game.input.keyboard.createCursorKeys();
  },

  updateBackgroundPreview: function(cityType) {
    // Clear existing background
    if (this.bgGroup) {
      this.bgGroup.destroy();
    }
    
    // Create background group
    this.bgGroup = this.game.add.group();
    
    // Set background based on city type
    var bgKey = cityType === 'vaji' ? 'vajiCityBg' : 'bg';
    var bgImg = this.game.cache.getImage(bgKey);
    
    // Create tiled background
    for(var i = 0; i < this.game.width; i += bgImg.width) {
      this.bgGroup.create(i, 0, bgKey);
    }

    // Add city-specific elements
    if (cityType === 'vaji') {
      // Add some Vaji city buildings as preview
      this.bgGroup.create(100, 250, 'predio1');
      this.bgGroup.create(350, 280, 'predio4');
      this.bgGroup.create(600, 220, 'predio4'); // Use predio4 instead of predio8
    } else {
      // Add original city elements
      this.bgGroup.create(0, 110, 'bgCity');
      this.bgGroup.create(200, 270, 'h1');
      this.bgGroup.create(450, 280, 'h2');
    }
  },

  createCityOptions: function() {
    var centerY = this.game.height / 2;
    var spacing = 200;
    
    // Duskfield city option
    this.originalCityText = this.game.add.bitmapText(
      this.game.width / 2 - spacing/2,
      centerY,
      'font1', 
      'DUSKFIELD\nCITY', 
      20
    );
    this.originalCityText.anchor.setTo(0.5, 0.5);
    this.originalCityText.inputEnabled = true;
    this.originalCityText.events.onInputDown.add(function() { this.selectCity('original'); }, this);
    
    // Vaji city option - COMING SOON
    this.vajiCityText = this.game.add.bitmapText(
      this.game.width / 2 + spacing/2,
      centerY,
      'font1', 
      'VAJI CITY\nCOMING SOON', 
      20
    );
    this.vajiCityText.anchor.setTo(0.5, 0.5);
    this.vajiCityText.inputEnabled = false;  // Disable clicking
    this.vajiCityText.tint = 0x888888; // Always gray/disabled
    // Remove event listener - no clicking allowed

    // Set initial selection
    this.updateSelection();
  },

  selectCity: function(city) {
    console.log("Selecting city:", city);
    zombiegame.game.model.selectedCity = city;
    zombiegame.game.model.saveSelectedCity();
    this.updateSelection();
    console.log("City selected and saved:", zombiegame.game.model.selectedCity);
  },

  updateSelection: function() {
    // Always force original city selection - Vaji city disabled
    zombiegame.game.model.selectedCity = 'original';
    zombiegame.game.model.saveSelectedCity();
    
    // Reset all city text tints
    this.originalCityText.tint = 0x00FF00; // Always green (selected)
    this.vajiCityText.tint = 0x888888; // Always dim (disabled)
  },

  update: function() {
    // Remove keyboard shortcuts for Vaji city
    if (this.cursors.left.isDown || this.cursors.right.isDown) {
      this.selectCity('original'); // Always select original
    }
    if (this.cursors.up.isDown) {
      this.onContinue();
    }
  },

  onContinue: function() {
    this.game.state.start("CharacterSelect");
  },

  onBack: function() {
    this.game.state.start("Menu");
  }
}
