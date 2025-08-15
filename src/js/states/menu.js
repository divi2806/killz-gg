var zombiegame = zombiegame || {};

zombiegame.menu = function(game) {};

zombiegame.menu.prototype = {
  preload: function() {
    this.game.time.advancedTiming = true;
    this.game.time.desiredFps = 35;
  },

  create: function() {
    // Show the background
    zombiegame.world.drawBackground();

    // Show the clouds
    this.clouds = zombiegame.world.createClouds(3);

    // Show the game logo
    this.logo = this.game.add.sprite(this.game.width / 2, (this.game.height / 2)-100, 'logo');
    this.logo.anchor.setTo(0.5, 0.5);
    this.logo.scale.setTo(0.3, 0.3); // Make logo 30% of original size (smaller)

    this.game.add.tween(this.logo)
      .from({alpha: 0.0}, 3500, Phaser.Easing.Bounce.Out, true, 250);

    zombiegame.world.createCityBackground(0);

    this.houses = zombiegame.world.createHouse(230, 290, 'h2');
    zombiegame.world.createHouse(230, 290, 'h2', this.houses);
    zombiegame.world.createHouse(5, 260, 'h1', this.houses);
    zombiegame.world.createHouse(400, 270, 'h1', this.houses);
    zombiegame.world.createHouse(600, 220, 'h1', this.houses);
    zombiegame.world.createHouse(900, 280, 'h2', this.houses);
    zombiegame.world.createHouse(1200, 240, 'h1', this.houses);
    
    // Score display removed - only shows during gameplay

    // Mobile-optimized start text (larger and more prominent)
    this.startText = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height / 2 + 20,
      'font1', 'TAP TO START', 40);
    this.startText.anchor.setTo(0.5, 0.5);
    this.startText.inputEnabled = true;
    this.startText.input.useHandCursor = true;
    this.startText.input.pixelPerfectClick = false;
    this.startText.events.onInputDown.add(this.onStartGame, this);

    this.game.add.tween(this.startText)
      .from({alpha: 0.0}, 3500, Phaser.Easing.Bounce.Out, true, 1000);

    this.cursors = this.game.input.keyboard.createCursorKeys();

    // Start button with overlay for a better look
    this.overlay = this.game.add.sprite(-10, -10, 'overlay');
    this.startBtn = this.game.add.button(-10, -10, 'overlay', this.onStartGame, this, 2, 1, 0);
    this.startBtn.visible = false;

    // Mobile-optimized Settings button (larger touch target)
    this.settingsText = this.game.add.bitmapText(this.game.width - 30, 100, 'font1', '⚙️ Settings', 20);
    this.settingsText.anchor.setTo(1, 0); // Right align
    this.settingsText.tint = 0x00BFFF; // Sky blue color
    this.settingsText.inputEnabled = true;
    this.settingsText.input.useHandCursor = true;
    this.settingsText.input.pixelPerfectClick = false; // Better for mobile
    this.settingsText.input.priorityID = 1; // Higher priority for mobile
    this.settingsText.events.onInputDown.add(this.onShowSettings, this);



    if(this.game.model.music === null) {
      this.game.model.music = this.game.add.audio('music', 0.7, true);

      if(this.game.model.isMusicEnabled) {
        this.game.model.music.play('', 10, 0.3, true);
      }
    }

    // Check wallet connection status
    if (!zombiegame.web3) {
      console.log("Web3 not initialized, redirecting to wallet connect");
      this.game.state.start("WalletConnect");
      return;
    }
    
    if (!zombiegame.web3.isConnected) {
      console.log("Wallet not connected, redirecting to wallet connect");
      this.game.state.start("WalletConnect");
      return;
    }

    this.setButtonsForStart();
    
    // Mobile-optimized Wallet address display
    this.walletAddressText = this.game.add.bitmapText(this.game.width - 30, 30, 'font1', 'Wallet: Not connected', 18);
    this.walletAddressText.anchor.setTo(1, 0); // Right align
    this.walletAddressText.tint = 0xFFFFFF; // White color for clarity

    // Mobile-optimized Disconnect button (larger touch target)
    this.disconnectText = this.game.add.bitmapText(this.game.width - 30, 55, 'font1', 'Disconnect', 18);
    this.disconnectText.anchor.setTo(1, 0); // Right align
    this.disconnectText.tint = 0xFF0000; // Red color
    this.disconnectText.inputEnabled = true;
    this.disconnectText.input.useHandCursor = true;
    this.disconnectText.input.pixelPerfectClick = false; // Better for mobile
    this.disconnectText.events.onInputDown.add(this.onDisconnectWallet, this);

    // Mobile-optimized My Stats button (larger)
    this.myStatsText = this.game.add.bitmapText(30, 30, 'font1', '📊 My Stats', 20);
    this.myStatsText.anchor.setTo(0, 0); // Left align
    this.myStatsText.tint = 0x00FFFF; // Cyan color
    this.myStatsText.inputEnabled = true;
    this.myStatsText.input.useHandCursor = true;
    this.myStatsText.input.pixelPerfectClick = false; // Better for mobile
    this.myStatsText.events.onInputDown.add(this.onShowMyStats, this);

    // Mobile-optimized Leaderboard button (larger)
    this.leaderboardText = this.game.add.bitmapText(30, 65, 'font1', '🏆 Leaderboard', 20);
    this.leaderboardText.anchor.setTo(0, 0); // Left align
    this.leaderboardText.tint = 0x00FF00; // Green color
    this.leaderboardText.inputEnabled = true;
    this.leaderboardText.input.useHandCursor = true;
    this.leaderboardText.input.pixelPerfectClick = false; // Better for mobile
    this.leaderboardText.events.onInputDown.add(this.onShowLeaderboard, this);

    // Mobile-optimized Instructions button (larger)
    this.howToPlayText = this.game.add.bitmapText(this.game.width - 30, 140, 'font1', '📖 Instructions', 20);
    this.howToPlayText.anchor.setTo(1, 0); // Right align
    this.howToPlayText.tint = 0xFFD700; // Gold color
    this.howToPlayText.inputEnabled = true;
    this.howToPlayText.input.useHandCursor = true;
    this.howToPlayText.input.pixelPerfectClick = false; // Better for mobile
    this.howToPlayText.events.onInputDown.add(this.onShowHowToPlay, this);



    // Update wallet display
    this.updateWalletDisplay().catch(error => {
      console.log("Error updating wallet display:", error);
    });
  },

  update: function() {
    // Score display removed - no blinking logic needed

    // Handle input field cursor blinking and text display
    if(this.inputActive && this.input) {
      if(this.game.time.now > this.cursorBlinkTime) {
        this.cursorVisible = !this.cursorVisible;
        this.cursorBlinkTime = this.game.time.now + 500;
      }
      
      var displayText = this.inputText;
      if(this.cursorVisible) {
        displayText += '|';
      } else {
        displayText += ' ';
      }
      this.input.text = displayText;
      
      // Update OK button state based on input length
      if(this.okButton) {
        if(this.inputText.length >= 3) {
          this.okButton.setFrames(0, 0, 0);
        } else {
          this.okButton.setFrames(1, 1, 1);
        }
      }
    }

    this.checkInput();

    zombiegame.world.rotate(this.clouds);
  },


  
  onMusicToggle: function() {
    zombiegame.game.model.isMusicEnabled = !zombiegame.game.model.isMusicEnabled;

    if(zombiegame.game.model.isMusicEnabled) {
      this.game.model.music.play('', 0, 0.3, true);
      localStorage.setItem('zombiehunter.music.state', true);
    } else {
      zombiegame.game.model.music.stop();
      localStorage.setItem('zombiehunter.music.state', false);
    }

    // Update settings display if it's open
    if (this.musicToggleText) {
      this.musicToggleText.text = '🎵 Music: ' + (this.game.model.isMusicEnabled ? 'ON' : 'OFF');
      this.musicToggleText.tint = this.game.model.isMusicEnabled ? 0x00FF00 : 0xFF0000;
    }
  },

  onStartGame: function() {
    this.game.state.start("CitySelect");
  },

  updateWalletDisplay: async function() {
    if (zombiegame.web3 && zombiegame.web3.isConnected) {
      try {
        const address = await zombiegame.web3.getWalletAddress();
        if (address) {
          this.walletAddressText.text = 'Wallet: ' + address.substring(0, 6) + '...' + address.substring(address.length - 4);
        } else {
          // Fallback: try to get address from signer directly
          if (zombiegame.web3.signer) {
            const signerAddress = await zombiegame.web3.signer.getAddress();
            this.walletAddressText.text = 'Wallet: ' + signerAddress.substring(0, 6) + '...' + signerAddress.substring(signerAddress.length - 4);
          } else {
            this.walletAddressText.text = 'Wallet: Connected';
          }
        }
        
        // Show blockchain features
        this.disconnectText.visible = true;
        this.leaderboardText.visible = true;
        this.myStatsText.visible = true;
        this.settingsText.visible = true;
        this.howToPlayText.visible = true;
      } catch (error) {
        console.log("Error getting wallet address:", error);
        this.walletAddressText.text = 'Wallet: Connected';
      this.disconnectText.visible = true;
        this.leaderboardText.visible = true;
      }
    } else {
      this.walletAddressText.text = 'Wallet: Not connected';
      
      // Hide blockchain features
      this.disconnectText.visible = false;
      this.leaderboardText.visible = false;
      this.myStatsText.visible = false;
      this.settingsText.visible = false;
      this.howToPlayText.visible = false;
    }
  },
  
  updateScoreDisplay: function() {
    // Score display removed - function no longer needed
  },



  onDisconnectWallet: function() {
    if (zombiegame.web3) {
      zombiegame.web3.isConnected = false;
      zombiegame.web3.wallet = null;
    }
    // Go back to wallet connect screen
    this.game.state.start("WalletConnect");
  },

  onShowLeaderboard: function() {
    if (zombiegame.leaderboard) {
      zombiegame.leaderboard.show();
    }
  },

  onShowHowToPlay: function() {
    this.game.state.start("Instructions");
  },
  
  onShowMyStats: function() {
    if (zombiegame.leaderboard) {
      zombiegame.leaderboard.showMyStats();
    }
  },

  onShowSettings: function() {
    this.showSettingsOverlay();
  },

  showSettingsOverlay: function() {
    // Create semi-transparent background
    this.settingsOverlay = this.game.add.graphics();
    this.settingsOverlay.beginFill(0x000000, 0.8);
    this.settingsOverlay.drawRect(0, 0, this.game.width, this.game.height);
    this.settingsOverlay.endFill();
    this.settingsOverlay.inputEnabled = true;
    this.settingsOverlay.events.onInputDown.add(this.onCloseSettings, this);

    // Settings panel (much smaller)
    this.settingsPanel = this.game.add.graphics();
    this.settingsPanel.beginFill(0x333333, 0.95);
    this.settingsPanel.lineStyle(2, 0xFFFFFF, 1);
    this.settingsPanel.drawRoundedRect(this.game.width/2 - 150, this.game.height/2 - 80, 300, 160, 10);
    this.settingsPanel.endFill();

    // Settings title
    this.settingsTitle = this.game.add.bitmapText(this.game.width/2, this.game.height/2 - 60, 'font1', '⚙️ Settings', 20);
    this.settingsTitle.anchor.setTo(0.5, 0.5);
    this.settingsTitle.tint = 0xFFFFFF;

    // Music toggle button
    this.musicToggleText = this.game.add.bitmapText(this.game.width/2, this.game.height/2 - 20, 'font1', '🎵 Music: ' + (this.game.model.isMusicEnabled ? 'ON' : 'OFF'), 16);
    this.musicToggleText.anchor.setTo(0.5, 0.5);
    this.musicToggleText.tint = this.game.model.isMusicEnabled ? 0x00FF00 : 0xFF0000;
    this.musicToggleText.inputEnabled = true;
    this.musicToggleText.input.useHandCursor = true;
    this.musicToggleText.events.onInputDown.add(this.onMusicToggle, this);

    // Add Kilz to Wallet button
    this.addKilzButton = this.game.add.bitmapText(this.game.width/2, this.game.height/2 + 15, 'font1', '💰 Add Kilz to Wallet', 16);
    this.addKilzButton.anchor.setTo(0.5, 0.5);
    this.addKilzButton.tint = 0xFFD700;
    this.addKilzButton.inputEnabled = true;
    this.addKilzButton.input.useHandCursor = true;
    this.addKilzButton.events.onInputDown.add(this.onAddKilzToWallet, this);

    // Close button
    this.closeSettingsText = this.game.add.bitmapText(this.game.width/2, this.game.height/2 + 50, 'font1', '❌ Close', 16);
    this.closeSettingsText.anchor.setTo(0.5, 0.5);
    this.closeSettingsText.tint = 0xFF0000;
    this.closeSettingsText.inputEnabled = true;
    this.closeSettingsText.input.useHandCursor = true;
    this.closeSettingsText.events.onInputDown.add(this.onCloseSettings, this);

    // Bring settings to front
    this.game.world.bringToTop(this.settingsOverlay);
    this.game.world.bringToTop(this.settingsPanel);
    this.game.world.bringToTop(this.settingsTitle);
    this.game.world.bringToTop(this.musicToggleText);
    this.game.world.bringToTop(this.addKilzButton);
    this.game.world.bringToTop(this.closeSettingsText);
  },

  onCloseSettings: function() {
    if (this.settingsOverlay) {
      this.settingsOverlay.destroy();
      this.settingsPanel.destroy();
      this.settingsTitle.destroy();
      this.musicToggleText.destroy();
      this.addKilzButton.destroy();
      this.closeSettingsText.destroy();
    }
  },



  onAddKilzToWallet: function() {
    // Kilz token contract address (Base Sepolia)
    const kilzTokenAddress = '0x5172280612020bA96605856289c3C3D9A035589E';
    
    // Token details
    const tokenDetails = {
      type: 'ERC20',
      options: {
        address: kilzTokenAddress,
        symbol: 'KILZ',
        decimals: 18,
        image: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0xFeC7e14dD10E248c60337442C4bddA2f5d54CBA9/logo.png'
      }
    };

    // Check if MetaMask is available
    if (typeof window.ethereum !== 'undefined') {
      try {
        // Request to add token to MetaMask
        window.ethereum.request({
          method: 'wallet_watchAsset',
          params: tokenDetails
        }).then((success) => {
          if (success) {
            console.log('Kilz token added to MetaMask successfully!');
            // Show success message
            this.showMessage('Kilz token added to wallet!', 0x00FF00);
          } else {
            console.log('Failed to add Kilz token to MetaMask');
            this.showMessage('Failed to add token', 0xFF0000);
          }
        }).catch((error) => {
          console.error('Error adding token to MetaMask:', error);
          this.showMessage('Error adding token', 0xFF0000);
        });
      } catch (error) {
        console.error('Error requesting token addition:', error);
        this.showMessage('Error adding token', 0xFF0000);
      }
    } else {
      console.log('MetaMask not detected');
      this.showMessage('MetaMask not found', 0xFF0000);
    }
  },

  showMessage: function(message, color) {
    // Create a temporary message display
    const messageText = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height / 2 + 100,
      'font1', message, 20
    );
    messageText.anchor.setTo(0.5, 0.5);
    messageText.tint = color;
    
    // Fade out after 3 seconds
    this.game.add.tween(messageText)
      .to({alpha: 0}, 3000, Phaser.Easing.Linear.None, true, 0)
      .onComplete.add(() => {
        messageText.destroy();
      });
  },
  




  checkInput: function() {
    // Mobile touch input handled by button events
    // No keyboard input needed for mobile-only game
  },

  setButtonsForStart() {
    this.startText.text = 'TAP TO START';
    this.startBtn.visible = true;
    this.overlay.visible = false;
    if(this.input)
      this.input.visible = false;
    
    this.inputActive = false;
    
    // No keyboard needed for mobile
  },

  createNameInput(animationTime, delay) {

    // Create a simple input field using bitmap text with cursor simulation
    this.inputText = '';
    this.cursorVisible = true;
    this.cursorBlinkTime = 0;
    
    this.input = this.game.add.bitmapText(
      (this.game.width/2) - 120/2, (this.game.height/2) + 45,
      'font1', '|', 32);

    this.okButton = this.game.add.button(
      (this.game.width/2) - 120/2 + 122, 
      (this.game.height/2) + 46, 
      'okButton', 
      this.onSavePlayername, this, 1, 1, 1);
    
    // Add keyboard input support
    this.game.input.keyboard.addCallbacks(this, this.onKeyDown, null, null);
    this.inputActive = true;

    this.game.add.tween(this.input)
      .from({alpha: 0.0}, animationTime, Phaser.Easing.In, true, delay);
    
    this.game.add.tween(this.okButton)
      .from({alpha: 0.0}, animationTime, Phaser.Easing.In, true, delay);
  },

  onKeyDown: function(event) {
    if (!this.inputActive) return;
    
    var keyCode = event.keyCode;
    
    // Handle backspace
    if (keyCode === 8) {
      if (this.inputText.length > 0) {
        this.inputText = this.inputText.substring(0, this.inputText.length - 1);
      }
      event.preventDefault();
    }
    // Handle regular letters and numbers
    else if ((keyCode >= 65 && keyCode <= 90) || // A-Z
             (keyCode >= 48 && keyCode <= 57) || // 0-9
             (keyCode >= 97 && keyCode <= 122)) { // a-z
      if (this.inputText.length < 6) {
        this.inputText += String.fromCharCode(keyCode).toLowerCase();
      }
      event.preventDefault();
    }
    // Handle enter key
    else if (keyCode === 13) {
      this.onSavePlayername();
      event.preventDefault();
    }
  }
}
