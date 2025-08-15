var zombiegame = zombiegame || {};

zombiegame.gameover = function(game) {};

zombiegame.gameover.prototype = {

  preload: function() {
    this.game.time.advancedTiming = true;
    this.game.time.desiredFps = 35;
  },

  create: function() {
    console.log("🎮 GameOver state created!");
    console.log("🔍 Checking game model:", {
      score: !!zombiegame.game.model.score,
      currentScore: zombiegame.game.model.score?.getScore(),
      zombieKills: zombiegame.game.model.score?.zombieKills
    });
    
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
    
    // Show Game Over title immediately
    this.gameOverText = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height / 2 - 80,
      'font1', zombiegame.language.values.gameOver, 48);
    this.gameOverText.anchor.setTo(0.5, 0.5);
    this.gameOverText.tint = 0xFF0000; // Red color

    // Show score display immediately
    this.scoreText = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height / 2 - 20,
      'font1',
      zombiegame.language.values.score + ': ' + zombiegame.game.model.score.getScore(),
      20
    );
    this.scoreText.anchor.setTo(0.5, 0.5);

    // Check if there's a saved game state
    this.hasSavedGame = localStorage.getItem('zombiehunter.savedgame') !== null;
    console.log("Has saved game:", this.hasSavedGame);

    // Initialize menu options and selection
    this.menuOptions = [];
    this.selectedOption = 0;

    // Don't create menu buttons yet - wait for blockchain recording to complete
    this.menuButtonsCreated = false;
    
    // Initialize retry counter
    this.retryCount = 0;

    // Directly trigger blockchain recording when game ends
    this.recordGameDirectly();



    // overlay for a better look
    this.game.add.sprite(-10, -10, 'overlay');

    this.cursors = this.game.input.keyboard.createCursorKeys();
    this.enterKey = this.game.input.keyboard.addKey(Phaser.Keyboard.ENTER);
    this.spaceKey = this.game.input.keyboard.addKey(Phaser.Keyboard.SPACEBAR);
    
    // Add keyboard shortcut for recording (R key)
    this.recordKey = this.game.input.keyboard.addKey(Phaser.Keyboard.R);
    this.retryKey = this.game.input.keyboard.addKey(Phaser.Keyboard.R);
    this.skipKey = this.game.input.keyboard.addKey(Phaser.Keyboard.S);
    
    // Add key press tracking to prevent rapid firing
    this.upKey = this.game.input.keyboard.addKey(Phaser.Keyboard.UP);
    this.downKey = this.game.input.keyboard.addKey(Phaser.Keyboard.DOWN);
    
    // Initialize selection
    this.updateSelection();
    
    console.log("GameOver state setup complete!");
  },

  updateSelection: function() {
    // Reset all options to normal color
    for (var i = 0; i < this.menuOptions.length; i++) {
      this.menuOptions[i].tint = 0xFFFFFF; // White
    }
    
    // Highlight selected option
    if (this.menuOptions[this.selectedOption]) {
      this.menuOptions[this.selectedOption].tint = 0x00FF00; // Green highlight
    }
  },

  update: function() {
    zombiegame.world.rotate(this.clouds);

    // Keyboard navigation - use justDown for single key presses
    if (this.upKey.justDown) {
      this.selectedOption = (this.selectedOption - 1 + this.menuOptions.length) % this.menuOptions.length;
      this.updateSelection();
    }
    
    if (this.downKey.justDown) {
      this.selectedOption = (this.selectedOption + 1) % this.menuOptions.length;
      this.updateSelection();
    }
    
    // Execute selected option
    if (this.enterKey.justDown || this.spaceKey.justDown) {
      this.executeSelectedOption();
    }
    
    // Record game with R key
    if (this.recordKey.justDown) {
      this.recordGameDirectly();
    }
    
    // Retry recording with R key (when retry button is visible)
    if (this.retryKey.justDown && this.retryBtn) {
      this.onRetryClick();
    }
    
    // Skip recording with S key (when skip button is visible)
    if (this.skipKey && this.skipKey.justDown && this.skipBtn) {
      this.onSkipRecording();
    }
  },

  executeSelectedOption: function() {
    if (this.selectedOption === 0) {
      this.onNewGame();
    } else if (this.selectedOption === 1) {
      if (this.hasSavedGame) {
        this.onResume();
      } else {
        this.onHome();
      }
    } else if (this.selectedOption === 2) {
      this.onHome();
    }
  },

  onNewGame: function() {
    // Clear any saved game
    localStorage.removeItem('zombiehunter.savedgame');
    
    // Reset score
    zombiegame.game.model.score.reset();
    
    // Clear resume flag
    zombiegame.game.model.isResuming = false;
    
    // Start new game
    this.game.state.start("Game");
  },

  onResume: function() {
    // Set the resume flag
    zombiegame.game.model.isResuming = true;
    
    // Start game (it will load saved state automatically)
    this.game.state.start("Game");
  },

  onHome: function() {
    // Clear any saved game
    localStorage.removeItem('zombiehunter.savedgame');
    
    // Reset score
    zombiegame.game.model.score.reset();
    
    // Clear resume flag
    zombiegame.game.model.isResuming = false;
    
    // Go back to main menu
    this.game.state.start("Menu");
  },

  // Hover effects for game over buttons
  onNewGameHover: function() {
    this.newGameText.tint = 0x00FF00; // Green
    this.newGameText.scale.setTo(1.1, 1.1); // Slightly larger
  },

  onNewGameOut: function() {
    this.newGameText.tint = 0xFFFFFF; // White
    this.newGameText.scale.setTo(1.0, 1.0); // Normal size
  },



  onHomeHover: function() {
    this.homeText.tint = 0x00FF00; // Green
    this.homeText.scale.setTo(1.1, 1.1); // Slightly larger
  },

  onHomeOut: function() {
    this.homeText.tint = 0xFFFFFF; // White
    this.homeText.scale.setTo(1.0, 1.0); // Normal size
  },



  recordGameDirectly: async function() {
    console.log("🎮 Directly recording game on blockchain...");
    const currentScore = zombiegame.game.model.score.getScore();
    const kills = zombiegame.game.model.score.zombieKills || 0;
    const buildingsCrossed = Math.floor(currentScore / 0.01);
    
    console.log("📊 Game stats:", { currentScore, kills });
    
    // Show game stats while recording
               this.gameStats = this.game.add.bitmapText(
               this.game.width / 2,
               this.game.height / 2 + 60,
               'font1',
               `Score: ${currentScore} | Kills: ${kills} | $KILZ: +${kills}`,
               16
           );
    this.gameStats.anchor.setTo(0.5, 0.5);
    this.gameStats.tint = 0xFFFFFF;
    this.gameStats.fixedToCamera = true;
    
    // Show recording status on screen
    this.recordingStatus = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height / 2 + 100,
      'font1', 'Recording game on blockchain...', 20
    );
    this.recordingStatus.anchor.setTo(0.5, 0.5);
    this.recordingStatus.tint = 0x00FF00;
    this.recordingStatus.fixedToCamera = true;
    
    try {
      if (zombiegame.web3 && zombiegame.web3.isConnected) {
        // Check if score is valid for blockchain submission
        if (currentScore <= 0) {
          console.log("❌ Score is 0, cannot record to blockchain");
          this.recordingStatus.text = 'Score too low to record. Play better!';
          this.recordingStatus.tint = 0xFFAA00;
          
          // Show menu buttons after 3 seconds for low score
          setTimeout(() => {
            console.log("🧹 Cleaning up UI after low score...");
            if (this.recordingStatus) {
              this.recordingStatus.destroy();
              this.recordingStatus = null;
            }
            if (this.gameStats) {
              this.gameStats.destroy();
              this.gameStats = null;
            }
            // Show the menu buttons for low score
            this.createMenuButtons();
          }, 3000);
          return;
        }
        
        console.log("🔗 Triggering MetaMask transaction...");
        const success = await zombiegame.web3.submitGameRecord(currentScore, kills, buildingsCrossed);
        
        if (success) {
          console.log("✅ Game recorded successfully!");
          this.recordingStatus.text = 'Game recorded successfully! 🎉';
          this.recordingStatus.tint = 0x00FF00;
          
          // Remove status and stats after 3 seconds, then show menu buttons
          setTimeout(() => {
            console.log("🧹 Cleaning up UI after successful recording...");
            if (this.recordingStatus) {
              this.recordingStatus.destroy();
              this.recordingStatus = null;
            }
            if (this.gameStats) {
              this.gameStats.destroy();
              this.gameStats = null;
            }
            // Clean up retry and skip buttons on success
            if (this.retryBtn) {
              this.retryBtn.destroy();
              this.retryBtn = null;
              console.log("✅ Retry button cleaned up");
            }
            if (this.retryText) {
              this.retryText.destroy();
              this.retryText = null;
            }
            if (this.skipBtn) {
              this.skipBtn.destroy();
              this.skipBtn = null;
              console.log("✅ Skip button cleaned up");
            }
            if (this.skipText) {
              this.skipText.destroy();
              this.skipText = null;
            }
            // Show the menu buttons after recording is complete
            this.createMenuButtons();
          }, 3000);
        } else {
          console.log("❌ Failed to record game");
          this.recordingStatus.text = 'Failed to record game. Try again.';
          this.recordingStatus.tint = 0xFF0000;
          
          // Show retry button only - menu buttons will appear after successful recording
          this.showRetryButton();
        }
      } else {
        console.log("❌ Wallet not connected");
        this.recordingStatus.text = 'Wallet not connected. Connect wallet first.';
        this.recordingStatus.tint = 0xFF0000;
        
        // Show retry button only - menu buttons will appear after successful recording
        this.showRetryButton();
      }
    } catch (error) {
      console.error("❌ Error recording game:", error);
      this.recordingStatus.text = 'Error recording game. Try again.';
      this.recordingStatus.tint = 0xFF0000;
      
      // Show retry button only - menu buttons will appear after successful recording
      this.showRetryButton();
    }
  },
  
  showRetryButton: function() {
    console.log("🔄 Showing retry button only...");
    
    // Clean up any existing retry button first
    if (this.retryBtn) {
      this.retryBtn.destroy();
      this.retryBtn = null;
    }
    if (this.retryText) {
      this.retryText.destroy();
      this.retryText = null;
    }
    
    // Clean up any existing skip button
    if (this.skipBtn) {
      this.skipBtn.destroy();
      this.skipBtn = null;
    }
    if (this.skipText) {
      this.skipText.destroy();
      this.skipText = null;
    }
    
    // Clean up recording status and game stats after a short delay
    setTimeout(() => {
      if (this.recordingStatus) {
        this.recordingStatus.destroy();
        this.recordingStatus = null;
      }
      if (this.gameStats) {
        this.gameStats.destroy();
        this.gameStats = null;
      }
    }, 2000); // Keep error message visible for 2 seconds
    
    // Create new retry button
    this.retryBtn = this.game.add.graphics();
    this.retryBtn.beginFill(0xFF6B35);
    this.retryBtn.lineStyle(2, 0xFFFFFF);
    this.retryBtn.drawRoundedRect(this.game.width / 2 - 60, this.game.height / 2 + 120, 120, 40, 5);
    this.retryBtn.endFill();
    this.retryBtn.inputEnabled = true;
    this.retryBtn.events.onInputDown.add(this.onRetryClick, this);
    this.retryBtn.fixedToCamera = true;
    
    this.retryText = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height / 2 + 140,
      'font1', 'RETRY', 16
    );
    this.retryText.anchor.setTo(0.5, 0.5);
    this.retryText.tint = 0xFFFFFF;
    this.retryText.fixedToCamera = true;
    
    // Show skip button after 3 retry attempts
    if (this.retryCount >= 3) {
      console.log("⚠️ Multiple retries detected, showing skip option");
      
      // Create skip button
      this.skipBtn = this.game.add.graphics();
      this.skipBtn.beginFill(0x666666);
      this.skipBtn.lineStyle(2, 0xFFFFFF);
      this.skipBtn.drawRoundedRect(this.game.width / 2 - 60, this.game.height / 2 + 180, 120, 40, 5);
      this.skipBtn.endFill();
      this.skipBtn.inputEnabled = true;
      this.skipBtn.events.onInputDown.add(this.onSkipRecording, this);
      this.skipBtn.fixedToCamera = true;
      
      this.skipText = this.game.add.bitmapText(
        this.game.width / 2,
        this.game.height / 2 + 200,
        'font1', 'SKIP', 16
      );
      this.skipText.anchor.setTo(0.5, 0.5);
      this.skipText.tint = 0xFFFFFF;
      this.skipText.fixedToCamera = true;
    }
    
    console.log("✅ Retry button created successfully");
    
    // DO NOT show menu buttons during error/retry - only show after successful transaction
  },
  
  createMenuButtons: function() {
    if (this.menuButtonsCreated) return; // Don't create twice
    
    this.menuButtonsCreated = true;
    
    console.log("🎮 Creating menu buttons...");
    
    // New Game button - positioned to appear over Game Over text
    this.newGameText = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height / 2 + 40,
      'font1', 
      zombiegame.language.values.newGame, 
      24
    );
    this.newGameText.anchor.setTo(0.5, 0.5);
    this.newGameText.inputEnabled = true;
    this.newGameText.input.useHandCursor = true;
    this.newGameText.events.onInputDown.add(this.onNewGame, this);
    this.newGameText.events.onInputOver.add(this.onNewGameHover, this);
    this.newGameText.events.onInputOut.add(this.onNewGameOut, this);
    this.newGameText.fixedToCamera = true; // Ensure it stays on top
    this.menuOptions.push(this.newGameText);



    // Home button
    this.homeText = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height / 2 + 80,
      'font1', 
      zombiegame.language.values.home, 
      24
    );
    this.homeText.anchor.setTo(0.5, 0.5);
    this.homeText.inputEnabled = true;
    this.homeText.input.useHandCursor = true;
    this.homeText.events.onInputDown.add(this.onHome, this);
    this.homeText.events.onInputOver.add(this.onHomeHover, this);
    this.homeText.events.onInputOut.add(this.onHomeOut, this);
    this.homeText.fixedToCamera = true; // Ensure it stays on top
    this.menuOptions.push(this.homeText);
    
    // Bring all menu buttons to the front
    this.game.world.bringToTop(this.newGameText);
    this.game.world.bringToTop(this.homeText);
    
    // Set initial selection
    this.updateSelection();
    
    console.log("✅ Menu buttons created successfully!");
  },
  
  showGameRecordPopup: function() {
    console.log("🎮 Creating game record popup...");
    const currentScore = zombiegame.game.model.score.getScore();
    const kills = zombiegame.game.model.score.zombieKills || 0;
    const buildingsCrossed = Math.floor(currentScore / 0.01); // Convert score to buildings crossed
    
    console.log("📊 Game stats:", { currentScore, kills });
    
    // Create popup overlay with high z-index
    this.popupOverlay = this.game.add.graphics();
    this.popupOverlay.beginFill(0x000000, 0.8);
    this.popupOverlay.drawRect(0, 0, this.game.width, this.game.height);
    this.popupOverlay.endFill();
    this.popupOverlay.fixedToCamera = true;
    
    // Create popup background with high z-index
    this.popupBg = this.game.add.graphics();
    this.popupBg.beginFill(0x333333);
    this.popupBg.lineStyle(2, 0x00FF00);
    this.popupBg.drawRoundedRect(this.game.width/2 - 200, this.game.height/2 - 150, 400, 300, 10);
    this.popupBg.endFill();
    this.popupBg.fixedToCamera = true;
    
    // Popup title
    this.popupTitle = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height / 2 - 120,
      'font1', 'RECORD GAME ON BLOCKCHAIN', 20
    );
    this.popupTitle.anchor.setTo(0.5, 0.5);
    this.popupTitle.tint = 0x00FF00;
    this.popupTitle.fixedToCamera = true;
    
    // Game stats
    this.statsText = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height / 2 - 80,
      'font1', 
      `Score: ${currentScore}\nKills: ${kills}`, 
      16
    );
    this.statsText.anchor.setTo(0.5, 0.5);
    this.statsText.fixedToCamera = true;
    
    // Record button only - no skip option
    // Make the record button larger and centered
    this.recordBtn = this.game.add.graphics();
    this.recordBtn.beginFill(0x00FF00);
    this.recordBtn.lineStyle(2, 0xFFFFFF);
    this.recordBtn.drawRoundedRect(this.game.width / 2 - 100, this.game.height / 2 - 30, 200, 40, 5);
    this.recordBtn.endFill();
    this.recordBtn.inputEnabled = true;
    this.recordBtn.events.onInputDown.add(this.recordGameOnBlockchain, this);
    this.recordBtn.fixedToCamera = true;
    
    this.recordText = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height / 2 - 20,
      'font1', 'RECORD GAME ON BLOCKCHAIN', 16
    );
    this.recordText.anchor.setTo(0.5, 0.5);
    this.recordText.tint = 0x000000;
    this.recordText.fixedToCamera = true;
    
    // Status text
    this.statusText = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height / 2 + 40,
      'font1', 'RECORDING REQUIRED - Click or press R to save on blockchain', 14
    );
    this.statusText.anchor.setTo(0.5, 0.5);
    this.statusText.tint = 0xFFFF00;
    this.statusText.fixedToCamera = true;
    
    console.log("✅ Game record popup created successfully!");
    console.log("🔍 Popup elements:", {
      overlay: !!this.popupOverlay,
      background: !!this.popupBg,
      title: !!this.popupTitle,
      stats: !!this.statsText,
      recordBtn: !!this.recordBtn,
      recordText: !!this.recordText,
      status: !!this.statusText
    });
    
    // Ensure popup is on top of everything using proper Phaser methods
    this.game.world.bringToTop(this.popupOverlay);
    this.game.world.bringToTop(this.popupBg);
    this.game.world.bringToTop(this.popupTitle);
    this.game.world.bringToTop(this.statsText);
    this.game.world.bringToTop(this.recordBtn);
    this.game.world.bringToTop(this.recordText);
    this.game.world.bringToTop(this.statusText);
  },
  
  recordGameOnBlockchain: async function() {
    console.log("🎯 Record button clicked!");
    const currentScore = zombiegame.game.model.score.getScore();
    const kills = zombiegame.game.model.score.zombieKills || 0;
    const buildingsCrossed = Math.floor(currentScore / 0.01);
    
    console.log("📝 Recording game:", { currentScore, kills });
    
    // Disable button to prevent multiple clicks
    this.recordBtn.inputEnabled = false;
    this.recordBtn.tint = 0x666666;
    
    this.statusText.text = 'Recording game on blockchain...';
    this.statusText.tint = 0x00FF00;
    
    try {
      if (zombiegame.web3 && zombiegame.web3.isConnected) {
        const success = await zombiegame.web3.submitGameRecord(currentScore, kills, buildingsCrossed);
        if (success) {
          this.statusText.text = 'Game recorded successfully! 🎉';
          this.statusText.tint = 0x00FF00;
          setTimeout(() => {
            this.hidePopup();
          }, 2000);
        } else {
          this.statusText.text = 'Failed to record game. Try again.';
          this.statusText.tint = 0xFF0000;
          // Re-enable button on failure
          this.recordBtn.inputEnabled = true;
          this.recordBtn.tint = 0xFFFFFF;
      }
    } else {
        this.statusText.text = 'Wallet not connected. Connect wallet first.';
        this.statusText.tint = 0xFF0000;
        // Re-enable button on failure
        this.recordBtn.inputEnabled = true;
        this.recordBtn.tint = 0xFFFFFF;
      }
    } catch (error) {
      console.error("Error recording game:", error);
      this.statusText.text = 'Error recording game. Try again.';
      this.statusText.tint = 0xFF0000;
      // Re-enable button on failure
      this.recordBtn.inputEnabled = true;
      this.recordBtn.tint = 0xFFFFFF;
    }
  },
  

  
  onRetryClick: function() {
    console.log("🔄 Retry button clicked!");
    
    // Increment retry counter
    this.retryCount++;
    console.log(`🔄 Retry attempt #${this.retryCount}`);
    
    // Clean up any existing recording status immediately
    if (this.recordingStatus) {
      this.recordingStatus.destroy();
      this.recordingStatus = null;
    }
    if (this.gameStats) {
      this.gameStats.destroy();
      this.gameStats = null;
    }
    
    // Reset menu buttons flag so they can be created after successful recording
    this.menuButtonsCreated = false;
    
    // Try recording again - showRetryButton() will handle retry button cleanup/recreation
    this.recordGameDirectly();
  },
  
  onSkipRecording: function() {
    console.log("⏭️ Skip recording clicked!");
    
    // Clean up all recording-related UI
    if (this.recordingStatus) {
      this.recordingStatus.destroy();
      this.recordingStatus = null;
    }
    if (this.gameStats) {
      this.gameStats.destroy();
      this.gameStats = null;
    }
    if (this.retryBtn) {
      this.retryBtn.destroy();
      this.retryBtn = null;
    }
    if (this.retryText) {
      this.retryText.destroy();
      this.retryText = null;
    }
    if (this.skipBtn) {
      this.skipBtn.destroy();
      this.skipBtn = null;
    }
    if (this.skipText) {
      this.skipText.destroy();
      this.skipText = null;
    }
    
    // Show menu buttons immediately
    this.createMenuButtons();
  },
  
  hidePopup: function() {
    console.log("🗑️ Hiding popup...");
    if (this.popupOverlay) this.popupOverlay.destroy();
    if (this.popupBg) this.popupBg.destroy();
    if (this.popupTitle) this.popupTitle.destroy();
    if (this.statsText) this.statsText.destroy();
    if (this.recordBtn) this.recordBtn.destroy();
    if (this.recordText) this.recordText.destroy();
    if (this.statusText) this.statusText.destroy();
    if (this.recordingStatus) this.recordingStatus.destroy();
    if (this.gameStats) this.gameStats.destroy();
    if (this.retryBtn) this.retryBtn.destroy();
    if (this.retryText) this.retryText.destroy();
    console.log("✅ Popup hidden");
  }
};
