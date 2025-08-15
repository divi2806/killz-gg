var zombiegame = zombiegame || {};

zombiegame.leaderboardState = function(game) {};

zombiegame.leaderboardState.prototype = {

  preload: function() {
    this.game.time.advancedTiming = true;
    this.game.time.desiredFps = 35;
  },

  create: function() {
    console.log("🏆 Leaderboard state created!");
    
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
      'font1', '🏆 LEADERBOARD', 32
    );
    this.titleText.anchor.setTo(0.5, 0.5);
    this.titleText.tint = 0xFF6B35;

    // Prize pool information right below the title
    this.prizePoolText = this.game.add.bitmapText(
      this.game.width / 2,
      85,
      'font1', 'Weekly top 10 will share a pool of 250 STT', 14
    );
    this.prizePoolText.anchor.setTo(0.5, 0.5);
    this.prizePoolText.tint = 0xFFD700; // Gold color

    // Back button
    this.backText = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height - 50,
      'font1', 'BACK', 24
    );
    this.backText.anchor.setTo(0.5, 0.5);
    this.backText.tint = 0xFF6B35;
    this.backText.inputEnabled = true;
    this.backText.input.useHandCursor = true;
    this.backText.events.onInputDown.add(this.onBack, this);

    // Refresh button
    this.refreshText = this.game.add.bitmapText(
      this.game.width - 20,
      25,
      'font1', '🔄 REFRESH', 16
    );
    this.refreshText.anchor.setTo(1, 0);
    this.refreshText.tint = 0x00FF00;
    this.refreshText.inputEnabled = true;
    this.refreshText.input.useHandCursor = true;
    this.refreshText.events.onInputDown.add(this.onRefresh, this);



    // overlay for a better look
    this.game.add.sprite(-10, -10, 'overlay');

    // Load leaderboard data
    this.loadLeaderboard();
  },

  loadLeaderboard: async function() {
    try {
      // Show loading text
      this.loadingText = this.game.add.bitmapText(
        this.game.width / 2,
        this.game.height / 2,
        'font1', 'Loading leaderboard...', 16
      );
      this.loadingText.anchor.setTo(0.5, 0.5);
      this.loadingText.tint = 0xCCCCCC;

      // Refresh leaderboard data
      if (zombiegame.leaderboard) {
        await zombiegame.leaderboard.refreshLeaderboard();
      }

      // Remove loading text
      if (this.loadingText) {
        this.loadingText.destroy();
      }

      this.showLeaderboard();
    } catch (error) {
      console.error("Failed to load leaderboard:", error);
      if (this.loadingText) {
        this.loadingText.text = 'Failed to load leaderboard';
        this.loadingText.tint = 0xFF0000;
      }
    }
  },

  showLeaderboard: function() {
    const leaderboardData = zombiegame.leaderboard ? zombiegame.leaderboard.leaderboardData : [];
    
    if (leaderboardData.length === 0) {
      this.showNoDataMessage();
      return;
    }

    // Player's current rank
    if (zombiegame.leaderboard && zombiegame.leaderboard.playerRank) {
      this.playerRankText = this.game.add.bitmapText(
        this.game.width / 2,
        120,
        'font1', `Your Rank: #${zombiegame.leaderboard.playerRank}`, 18
      );
      this.playerRankText.anchor.setTo(0.5, 0.5);
      this.playerRankText.tint = 0x00FF00;
      this.playerRankText.fixedToCamera = true; // Ensure it stays on top
    }

    // Create leaderboard entries
    const startY = 180; // Moved down to give more space for rank
    const spacing = 35;
    const maxEntries = Math.min(15, leaderboardData.length); // Show max 15 entries

    // Create single table background
    this.createTableBackground(startY - 30, maxEntries, spacing);

    // Header
    this.createHeader(startY - 30);

    // Entries
    for (let i = 0; i < maxEntries; i++) {
      const entry = leaderboardData[i];
      const y = startY + (i * spacing);
      this.createLeaderboardEntry(entry, i + 1, y);
    }
  },

  createTableBackground: function(startY, maxEntries, spacing) {
    // Single table background for entire leaderboard
    const tableHeight = 30 + (maxEntries * spacing); // Header + entries
    const tableBg = this.game.add.graphics();
    tableBg.beginFill(0x222222, 1); // Fully opaque
    tableBg.lineStyle(2, 0x444444);
    tableBg.drawRoundedRect(50, startY - 15, this.game.width - 100, tableHeight, 5);
    tableBg.endFill();
    
    // Ensure the background is on top of any other elements
    tableBg.fixedToCamera = true;
  },

  createHeader: function(y) {
    // Header text only (background is now part of table)
    const rankHeader = this.game.add.bitmapText(80, y, 'font1', 'RANK', 14);
    rankHeader.tint = 0xFF6B35;
    rankHeader.fixedToCamera = true;
    
    const playerHeader = this.game.add.bitmapText(200, y, 'font1', 'PLAYER', 14);
    playerHeader.tint = 0xFF6B35;
    playerHeader.fixedToCamera = true;
    
    const scoreHeader = this.game.add.bitmapText(450, y, 'font1', 'SCORE', 14);
    scoreHeader.tint = 0xFF6B35;
    scoreHeader.fixedToCamera = true;
    
    const dateHeader = this.game.add.bitmapText(550, y, 'font1', 'DATE', 14);
    dateHeader.tint = 0xFF6B35;
    dateHeader.fixedToCamera = true;
  },

  createLeaderboardEntry: function(entry, rank, y) {
    // Rank
    const rankColor = rank <= 3 ? 0xFFD700 : 0xFFFFFF; // Gold for top 3
    const rankText = this.game.add.bitmapText(80, y, 'font1', `#${rank}`, 14);
    rankText.tint = rankColor;
    rankText.fixedToCamera = true;

    // Player address (shortened)
    const playerText = this.game.add.bitmapText(200, y, 'font1', 
      entry.address.substring(0, 6) + '...' + entry.address.substring(entry.address.length - 4), 14);
    playerText.tint = 0xCCCCCC;
    playerText.fixedToCamera = true;

    // Score
    const scoreText = this.game.add.bitmapText(450, y, 'font1', entry.score.toString(), 14);
    scoreText.tint = 0x00FF00;
    scoreText.fixedToCamera = true;

    // Date
    const date = new Date(entry.timestamp * 1000);
    const dateStr = date.toLocaleDateString();
    const dateText = this.game.add.bitmapText(550, y, 'font1', dateStr, 12);
    dateText.tint = 0x888888;
    dateText.fixedToCamera = true;
  },

  showNoDataMessage: function() {
    this.noDataText = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height / 2,
      'font1', 'No leaderboard data available\n\nPlay games to see scores here!', 16
    );
    this.noDataText.anchor.setTo(0.5, 0.5);
    this.noDataText.tint = 0xCCCCCC;
  },

  onBack: function() {
    this.game.state.start("Menu");
  },

  onRefresh: async function() {
    console.log("🔄 Manual leaderboard refresh requested");
    
    // Update refresh button text
    this.refreshText.text = '🔄 REFRESHING...';
    this.refreshText.tint = 0xFFFF00;
    
    try {
      if (zombiegame.leaderboard) {
        await zombiegame.leaderboard.refreshLeaderboard();
      }
      
      // Clear existing leaderboard
      this.clearLeaderboard();
      
      // Show updated leaderboard
      this.showLeaderboard();
      
      // Reset refresh button
      this.refreshText.text = '🔄 REFRESH';
      this.refreshText.tint = 0x00FF00;
      
    } catch (error) {
      console.error("Failed to refresh leaderboard:", error);
      this.refreshText.text = '🔄 FAILED';
      this.refreshText.tint = 0xFF0000;
      
      // Reset after 2 seconds
      setTimeout(() => {
        this.refreshText.text = '🔄 REFRESH';
        this.refreshText.tint = 0x00FF00;
      }, 2000);
    }
  },

  clearLeaderboard: function() {
    // Remove all leaderboard elements
    if (this.playerRankText) {
      this.playerRankText.destroy();
      this.playerRankText = null;
    }
    if (this.noDataText) {
      this.noDataText.destroy();
      this.noDataText = null;
    }
    
    // Clear all graphics objects (table backgrounds) - do this first
    const graphicsToRemove = [];
    this.game.world.children.forEach(child => {
      if (child instanceof Phaser.Graphics) {
        graphicsToRemove.push(child);
      }
    });
    graphicsToRemove.forEach(graphics => graphics.destroy());
    
    // Clear all bitmap text objects except UI elements
    const textToRemove = [];
    this.game.world.children.forEach(child => {
      if (child instanceof Phaser.BitmapText && 
          child !== this.titleText && 
          child !== this.backText && 
          child !== this.refreshText && 
          child !== this.loadingText) {
        textToRemove.push(child);
      }
    });
    textToRemove.forEach(text => text.destroy());
  },



  update: function() {
    zombiegame.world.rotate(this.clouds);
  }
};
