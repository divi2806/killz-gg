var zombiegame = zombiegame || {};

zombiegame.walletConnect = function(game) {};

zombiegame.walletConnect.prototype = {
  preload: function() {
    this.game.time.advancedTiming = true;
    this.game.time.desiredFps = 35;
  },

  create: function() {
    // Set black background
    this.game.stage.backgroundColor = '#000000';

         // Title - make it bigger and wider
     this.titleText = this.game.add.bitmapText(
       this.game.width / 2 + 20, // Moved a little to the right
       this.game.height / 2 - 100,
       'font1', 'KILZ', 64); // Increased from 48 to 64
    this.titleText.anchor.setTo(0.5, 0.5);
    this.titleText.tint = 0xFFFFFF; // White color

    // Add wallet logo on the left side of KILZ title
    this.walletLogo = this.game.add.sprite(
       this.game.width / 2 - 90, // Moved a little more to the left
       this.game.height / 2 - 100, // Same height as KILZ title
       'logowallet'
     );
     this.walletLogo.anchor.setTo(0.5, 0.5);
     this.walletLogo.scale.setTo(0.12, 0.12); // Increased scale to fit KILZ text height

    // Subtitle
    this.subtitleText = this.game.add.bitmapText(
      this.game.width / 2,
       this.game.height / 2 - 30, // Moved down from -50 to -30
      'font1', 'Connect Your Wallet to Play', 18);
    this.subtitleText.anchor.setTo(0.5, 0.5);
    this.subtitleText.tint = 0xCCCCCC; // Light gray color

    // Connect wallet text button (no image, just colored text)
    this.connectText = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height / 2 + 50,
      'font1', 'Connect Wallet', 24);
    this.connectText.anchor.setTo(0.5, 0.5);
    this.connectText.tint = 0x00FF00; // Green color
    this.connectText.inputEnabled = true;
    this.connectText.input.useHandCursor = true;
    this.connectText.events.onInputDown.add(this.onConnectWallet, this);

    // Status text
    this.statusText = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height / 2 + 120,
      'font1', 'Ready to connect', 14);
    this.statusText.anchor.setTo(0.5, 0.5);
    this.statusText.tint = 0x888888; // Gray color

    // Check if MetaMask is available
    if (typeof window.ethereum !== 'undefined') {
      this.statusText.text = 'Ready to connect';
    } else {
      this.statusText.text = 'MetaMask not found. Please install MetaMask.';
    }
  },



  onConnectWallet: async function() {
    this.statusText.text = 'Connecting wallet...';
    this.connectText.inputEnabled = false;

    try {
      // Initialize web3 with Ethers.js
      const web3Init = await zombiegame.web3.init();
      if (!web3Init) {
        this.statusText.text = 'Failed to initialize Web3';
        this.connectText.inputEnabled = true;
        return;
      }

      // Connect wallet and switch to Somnia testnet
      const connected = await zombiegame.web3.connectWallet();
      if (connected) {
        console.log("Wallet connected successfully, preparing to load game...");
          this.statusText.text = 'Connected! Loading game...';
          
          // Show wallet address briefly
        const address = await zombiegame.web3.getWalletAddress();
        this.statusText.text = 'Connected: ' + address.substring(0, 6) + '...' + address.substring(38);
        
        // Double-check connection status
        if (!zombiegame.web3.isConnected) {
          console.error("Connection flag not set properly");
          this.statusText.text = 'Connection verification failed';
          this.connectText.inputEnabled = true;
          return;
        }
        
        // Initialize leaderboard only (no NFT manager needed)
        try {
          await zombiegame.leaderboard.init();
          console.log("Leaderboard initialized successfully");
        } catch (error) {
          console.log("Leaderboard initialization failed, continuing without blockchain features:", error);
        }
          
          // Wait a moment then go to menu
        console.log("Starting Menu state in 0.5 seconds...");
          this.game.time.events.add(500, () => {
          console.log("Transitioning to Menu state...");
            this.game.state.start("Menu");
          });
        } else {
        console.log("Wallet connection failed, but allowing game to continue...");
        this.statusText.text = 'Connection failed, but you can still play!';
        
        // Set a basic web3 object to prevent infinite redirects
        if (!zombiegame.web3) {
          zombiegame.web3 = { isConnected: false };
        }
        
        // Wait a moment then go to menu anyway
        this.game.time.events.add(1000, () => {
          console.log("Transitioning to Menu state (without wallet)...");
          this.game.state.start("Menu");
        });
      }
    } catch (error) {
      console.error('Wallet connection error:', error);
      this.statusText.text = 'Connection failed: ' + error.message;
      this.connectText.inputEnabled = true;
    }
  },

  update: function() {
    // No animations needed for simple black screen
  }
};
