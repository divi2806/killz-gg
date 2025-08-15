var zombiegame = zombiegame || {};

zombiegame.mystats = function(game) {};

zombiegame.mystats.prototype = {

  preload: function() {
    this.game.time.advancedTiming = true;
    this.game.time.desiredFps = 35;
  },

  create: function() {
    console.log("📊 MyStats state created!");
    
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
      'font1', '📊 MY STATS', 32
    );
    this.titleText.anchor.setTo(0.5, 0.5);
    this.titleText.tint = 0xFF6B35;

    // Subtitle
    this.subtitleText = this.game.add.bitmapText(
      this.game.width / 2,
      90,
      'font1', 'Your Gaming Statistics', 16
    );
    this.subtitleText.anchor.setTo(0.5, 0.5);
    this.subtitleText.tint = 0xCCCCCC;

    // Back button
    this.backText = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height - 100,
      'font1', 'BACK', 24
    );
    this.backText.anchor.setTo(0.5, 0.5);
    this.backText.tint = 0xFF6B35;
    this.backText.inputEnabled = true;
    this.backText.input.useHandCursor = true;
    this.backText.events.onInputDown.add(this.onBack, this);



    // overlay for a better look
    this.game.add.sprite(-10, -10, 'overlay');

    // Show loading message first
    this.showLoadingMessage();

    // Load stats
    this.loadStats();
  },

  showLoadingMessage: function() {
    this.loadingText = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height / 2,
      'font1', 'Loading Stats...', 20
    );
    this.loadingText.anchor.setTo(0.5, 0.5);
    this.loadingText.tint = 0x00BFFF; // Sky blue color
  },

  loadStats: async function() {
    try {
      const gameHistory = await zombiegame.leaderboard.getPlayerGameHistory();
      
      // Remove loading message
      if (this.loadingText) {
        this.loadingText.destroy();
      }
      
      if (gameHistory.length === 0) {
        this.showNoStatsMessage();
      } else {
        this.showStats(gameHistory);
      }
    } catch (error) {
      console.error("Failed to load stats:", error);
      
      // Remove loading message
      if (this.loadingText) {
        this.loadingText.destroy();
      }
      
      this.showErrorMessage();
    }
  },

  showNoStatsMessage: function() {
    this.noStatsText = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height / 2,
      'font1', 'No games recorded yet\n\nPlay a game and record it\non the blockchain to see your stats!', 16
    );
    this.noStatsText.anchor.setTo(0.5, 0.5);
    this.noStatsText.tint = 0xCCCCCC;
  },

  showErrorMessage: function() {
    this.errorText = this.game.add.bitmapText(
      this.game.width / 2,
      this.game.height / 2,
      'font1', 'Failed to load stats\n\nPlease try again later', 16
    );
    this.errorText.anchor.setTo(0.5, 0.5);
    this.errorText.tint = 0xFF0000;
  },

  showStats: async function(gameHistory) {
    // Calculate stats
    const totalGames = gameHistory.length;
    const totalKills = gameHistory.reduce((sum, game) => sum + game.kills, 0);
    const bestScore = Math.max(...gameHistory.map(game => game.score));
    const averageScore = Math.round(gameHistory.reduce((sum, game) => sum + game.score, 0) / totalGames);
    const averageKills = Math.round((totalKills / totalGames) * 10) / 10;
    const successRate = Math.round((totalGames / (totalGames + 1)) * 100);

    // Get Kilz coin data
    let kilzBalance = 0;
    let totalKilzEarned = 0;
    
    if (zombiegame.web3 && zombiegame.web3.isConnected) {
      try {
        kilzBalance = await zombiegame.web3.getKilzBalance();
        totalKilzEarned = await zombiegame.web3.getTotalKilzEarned();
      } catch (error) {
        console.error("Failed to get Kilz data:", error);
      }
    }

    // Stats grid - 2x3 layout (added Kilz coins)
    const startY = 140;
    const spacing = 85; // Reduced from 90 to 85 for better fit
    
    // Row 1: Total Games, Total Kills
    this.createStatCard(200, startY, totalGames.toString(), 'TOTAL GAMES');
    this.createStatCard(600, startY, totalKills.toString(), 'TOTAL KILLS');
    
    // Row 2: Best Score, Average Score
    this.createStatCard(200, startY + spacing, bestScore.toString(), 'BEST SCORE');
    this.createStatCard(600, startY + spacing, averageScore.toString(), 'AVG SCORE');
    
    // Row 3: Kilz Balance, Total Kilz Earned
    this.createStatCard(200, startY + spacing * 2, kilzBalance.toString(), '$KILZ BALANCE');
    this.createStatCard(600, startY + spacing * 2, totalKilzEarned.toString(), 'TOTAL $KILZ EARNED');

    // Performance stats below the cards
    this.avgKillsText = this.game.add.bitmapText(
      this.game.width / 2,
      startY + spacing * 2 + 60, // Adjusted position
      'font1', `Average Kills per Game: ${averageKills}`, 16 // Reduced from 18 to 16
    );
    this.avgKillsText.anchor.setTo(0.5, 0.5);
    this.avgKillsText.tint = 0xFFFFFF; // White color for better clarity

    this.successRateText = this.game.add.bitmapText(
      this.game.width / 2,
      startY + spacing * 2 + 80, // Adjusted position
      'font1', `Success Rate: ${successRate}%`, 16 // Reduced from 18 to 16
    );
    this.successRateText.anchor.setTo(0.5, 0.5);
    this.successRateText.tint = 0xFFFFFF; // White color for better clarity
  },

  createStatCard: function(x, y, value, label) {
    // Card background (using graphics) - make it smaller
    const cardBg = this.game.add.graphics();
    cardBg.beginFill(0x333333);
    cardBg.lineStyle(2, 0x555555);
    cardBg.drawRoundedRect(x - 85, y - 32, 170, 64, 8); // Slightly smaller
    cardBg.endFill();

    // Value - smaller font size
    const valueText = this.game.add.bitmapText(x, y - 12, 'font1', value, 26); // Reduced from 28 to 26
    valueText.anchor.setTo(0.5, 0.5);
    valueText.tint = 0xFFFFFF; // White color for better clarity

    // Label - smaller font size
    const labelText = this.game.add.bitmapText(x, y + 18, 'font1', label, 13); // Reduced from 14 to 13
    labelText.anchor.setTo(0.5, 0.5);
    labelText.tint = 0xFFFFFF; // White color for better clarity
  },



  onBack: function() {
    this.game.state.start("Menu");
  },



  update: function() {
    zombiegame.world.rotate(this.clouds);
  }
};
