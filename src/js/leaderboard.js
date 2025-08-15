// Leaderboard Manager for Kilz Game
var zombiegame = zombiegame || {};

// Initialize leaderboard object first
zombiegame.leaderboard = {
    leaderboardData: [],
    playerRank: null,
    isInitialized: false,
    
    // Initialize leaderboard
    async init() {
        if (!zombiegame.web3.isConnected) {
            console.log("Web3 not connected, using local leaderboard");
            this.loadLocalLeaderboard();
            return;
        }
        
        try {
            await this.refreshLeaderboard();
            this.isInitialized = true;
            console.log("Leaderboard initialized");
        } catch (error) {
            console.error("Failed to initialize leaderboard:", error);
            this.loadLocalLeaderboard();
        }
    },
    
    // Refresh leaderboard from blockchain
    async refreshLeaderboard() {
        if (!zombiegame.web3.isConnected || !zombiegame.web3.contract) {
            return;
        }
        
        try {
            const data = await zombiegame.web3.getLeaderboard();
            
            // Filter out zero addresses and group by wallet address to get only highest score per wallet
            const walletScores = {};
            
            data.forEach(entry => {
                if (entry.address !== '0x0000000000000000000000000000000000000000') {
                    const address = entry.address.toLowerCase();
                    if (!walletScores[address] || entry.score > walletScores[address].score) {
                        walletScores[address] = entry;
                    }
                }
            });
            
            // Convert back to array and sort by score (descending)
            this.leaderboardData = Object.values(walletScores).sort((a, b) => b.score - a.score);
            
            console.log(`📊 Leaderboard filtered: ${data.length} entries → ${this.leaderboardData.length} unique wallets`);
            
            await this.updatePlayerRank();
        } catch (error) {
            console.error("Failed to refresh leaderboard:", error);
        }
    },
    
    // Update player's rank
    async updatePlayerRank() {
        if (!zombiegame.web3.isConnected) {
            return;
        }
        
        try {
            const address = await zombiegame.web3.getWalletAddress();
            const playerScore = await zombiegame.web3.getBestScore();
            
            if (playerScore > 0) {
                this.playerRank = this.calculateRank(playerScore);
            }
        } catch (error) {
            console.error("Failed to update player rank:", error);
        }
    },
    
    // Calculate rank for a score
    calculateRank(score) {
        let rank = 1;
        for (const entry of this.leaderboardData) {
            if (entry.score > score) {
                rank++;
            }
        }
        return rank;
    },
    
    // Submit score to blockchain
    async submitScore(score) {
        if (!zombiegame.web3.isConnected || !zombiegame.web3.contract) {
            // Fallback to local storage
            this.submitLocalScore(score);
            return false;
        }
        
        try {
            const success = await zombiegame.web3.submitScore(score);
            if (success) {
                await this.refreshLeaderboard();
                return true;
            }
        } catch (error) {
            console.error("Failed to submit score to blockchain:", error);
            // Fallback to local storage
            this.submitLocalScore(score);
        }
        
        return false;
    },
    
    // Submit score to local storage (fallback)
    submitLocalScore(score) {
        const localScores = JSON.parse(localStorage.getItem('kilz_scores') || '[]');
        const playerAddress = zombiegame.web3.getWalletAddress() || 'anonymous';
        
        // Add new score
        localScores.push({
            address: playerAddress,
            score: score,
            timestamp: Date.now()
        });
        
        // Group by wallet address to get only highest score per wallet
        const walletScores = {};
        localScores.forEach(entry => {
            const address = entry.address.toLowerCase();
            if (!walletScores[address] || entry.score > walletScores[address].score) {
                walletScores[address] = entry;
            }
        });
        
        // Convert back to array, sort by score (descending), and keep only top 100
        const topScores = Object.values(walletScores)
            .sort((a, b) => b.score - a.score)
            .slice(0, 100);
        
        localStorage.setItem('kilz_scores', JSON.stringify(topScores));
        this.leaderboardData = topScores;
        
        console.log("Score saved locally (unique wallets only)");
    },
    
    // Load local leaderboard
    loadLocalLeaderboard() {
        const localScores = JSON.parse(localStorage.getItem('kilz_scores') || '[]');
        
        // Group by wallet address to get only highest score per wallet
        const walletScores = {};
        localScores.forEach(entry => {
            const address = entry.address.toLowerCase();
            if (!walletScores[address] || entry.score > walletScores[address].score) {
                walletScores[address] = entry;
            }
        });
        
        // Convert back to array and sort by score (descending)
        this.leaderboardData = Object.values(walletScores).sort((a, b) => b.score - a.score);
    },
    
    // Get top scores
    getTopScores(limit = 10) {
        return this.leaderboardData.slice(0, limit);
    },
    
    // Get player's best score
    async getPlayerBestScore() {
        if (zombiegame.web3.isConnected) {
            try {
                return await zombiegame.web3.getBestScore();
            } catch (error) {
                console.error("Failed to get player best score:", error);
            }
        }
        
        // Fallback to local storage
        const localScores = JSON.parse(localStorage.getItem('kilz_scores') || '[]');
        const playerAddress = zombiegame.web3.getWalletAddress() || 'anonymous';
        const playerScores = localScores.filter(entry => entry.address === playerAddress);
        
        if (playerScores.length > 0) {
            return Math.max(...playerScores.map(entry => entry.score));
        }
        
        return 0;
    },
    
    // Get player's game history
    async getPlayerGameHistory() {
        if (zombiegame.web3.isConnected) {
            try {
                return await zombiegame.web3.getPlayerGames();
            } catch (error) {
                console.error("Failed to get player game history:", error);
            }
        }
        
        return [];
    },
    
    // Format address for display
    formatAddress(address) {
        if (!address || address === 'anonymous') {
            return 'Anonymous';
        }
        return `${address.substring(0, 6)}...${address.substring(38)}`;
    },
    
    // Format score with commas
    formatScore(score) {
        return score.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    },
    
    // Format timestamp
    formatTimestamp(timestamp) {
        const date = new Date(timestamp * 1000);
        return date.toLocaleDateString();
    },
    
    // Create leaderboard UI

    
    // Show leaderboard
    show() {
        // Use the new Phaser-based leaderboard state
        if (zombiegame.game && zombiegame.game.state) {
            zombiegame.game.state.start("Leaderboard");
        }
    },
    
        // Show my stats
    async showMyStats() {
        console.log("📊 Showing My Stats...");
        
        // Create a new game state for My Stats
        if (zombiegame.game && zombiegame.game.state) {
            zombiegame.game.state.start("MyStats");
        }
    },
    
    // Auto-refresh leaderboard
    startAutoRefresh(interval = 30000) { // 30 seconds
        this.autoRefreshInterval = setInterval(async () => {
            if (zombiegame.web3.isConnected) {
                await this.refreshLeaderboard();
            }
        }, interval);
    },
    
    // Stop auto-refresh
    stopAutoRefresh() {
        if (this.autoRefreshInterval) {
            clearInterval(this.autoRefreshInterval);
            this.autoRefreshInterval = null;
        }
    }
};

// Score Manager class for compatibility with existing game code
zombiegame.leaderboard.ScoreManager = function() {
    this.currentScore = 0;
    this.bestScore = 0;
    this._lastscore = 0;
    this.blinkspeed = 1000;
    this.increaseRate = 0.01;
    this.scoreImproved = false;
    this.globalScore = null;
    this.zombieKills = 0; // Track zombie kills
    this.loadBestScore();
    
    // Sync with blockchain best score after a short delay to ensure Web3 is ready
    setTimeout(() => {
        this.syncWithBlockchain();
    }, 2000); // Increased delay to ensure Web3 is fully ready
};

zombiegame.leaderboard.ScoreManager.prototype = {
    getScore: function() {
        return parseInt(this.currentScore);
    },
    
    setScore: function(score) {
        this.currentScore = score;
        if (score > this.bestScore) {
            this.bestScore = score;
            this.saveBestScore();
        }
    },
    
    addScore: function(points) {
        this.currentScore += points;
        if (this.currentScore > this.bestScore) {
            this.bestScore = this.currentScore;
            this.saveBestScore();
        }
    },
    
    addZombieKillBonus: function() {
        // Add 10 points for each zombie kill
        this.currentScore += 10;
        this.zombieKills += 1; // Increment kill counter
        if (this.currentScore > this.bestScore) {
            this.bestScore = this.currentScore;
            this.saveBestScore();
        }
    },
    
    resetScore: function() {
        this.currentScore = 0;
        this.zombieKills = 0; // Reset kill counter
    },
    
    getBestScore: function() {
        return parseInt(this.bestScore);
    },
    
    getBest: function() {
        return parseInt(this.bestScore);
    },
    
    // Get best score directly from leaderboard for current wallet
    getBestFromLeaderboard: function() {
        if (zombiegame.web3 && zombiegame.web3.isConnected && zombiegame.leaderboard && zombiegame.leaderboard.leaderboardData) {
            try {
                const address = zombiegame.web3.getWalletAddress();
                if (address) {
                    const walletAddress = address.toLowerCase();
                    for (const entry of zombiegame.leaderboard.leaderboardData) {
                        if (entry.address.toLowerCase() === walletAddress) {
                            console.log("🏆 Found best score in leaderboard:", entry.score);
                            return entry.score;
                        }
                    }
                }
            } catch (error) {
                console.log("Error getting best score from leaderboard:", error);
            }
        }
        return this.bestScore; // Fallback to local best score
    },
    
    getBestAsync: async function() {
        // Try to get best score from leaderboard first
        if (zombiegame.web3 && zombiegame.web3.isConnected) {
            try {
                // Get current wallet address
                const address = await zombiegame.web3.getWalletAddress();
                
                // Find this wallet's best score from leaderboard data
                const walletAddress = address.toLowerCase();
                let bestScoreFromLeaderboard = 0;
                
                if (zombiegame.leaderboard && zombiegame.leaderboard.leaderboardData) {
                    for (const entry of zombiegame.leaderboard.leaderboardData) {
                        if (entry.address.toLowerCase() === walletAddress) {
                            bestScoreFromLeaderboard = entry.score;
                            break;
                        }
                    }
                }
                
                // If not found in leaderboard, try blockchain directly
                if (bestScoreFromLeaderboard === 0) {
                    const blockchainScore = await zombiegame.web3.getBestScore();
                    bestScoreFromLeaderboard = blockchainScore;
                }
                
                console.log("🔗 Best score from leaderboard/blockchain:", bestScoreFromLeaderboard, "Local best score:", this.bestScore);
                
                if (bestScoreFromLeaderboard > this.bestScore) {
                    console.log("📈 Updating local best score from leaderboard");
                    this.bestScore = bestScoreFromLeaderboard;
                    this.saveBestScore();
                } else if (this.bestScore > bestScoreFromLeaderboard) {
                    console.log("📈 Local score is higher than leaderboard, keeping local");
                }
            } catch (error) {
                console.log("Failed to get leaderboard score, using local:", error);
            }
        }
        return parseInt(this.bestScore);
    },
    
    syncWithBlockchain: async function() {
        console.log("🔄 Syncing best score with leaderboard...");
        if (zombiegame.web3 && zombiegame.web3.isConnected) {
            try {
                // Get current wallet address
                const address = await zombiegame.web3.getWalletAddress();
                console.log("🔍 Looking for best score for wallet:", address);
                
                // Find this wallet's best score from leaderboard data
                const walletAddress = address.toLowerCase();
                let bestScoreFromLeaderboard = 0;
                
                if (zombiegame.leaderboard && zombiegame.leaderboard.leaderboardData) {
                    for (const entry of zombiegame.leaderboard.leaderboardData) {
                        if (entry.address.toLowerCase() === walletAddress) {
                            bestScoreFromLeaderboard = entry.score;
                            console.log("🏆 Found best score in leaderboard:", bestScoreFromLeaderboard);
                            break;
                        }
                    }
                }
                
                // If not found in leaderboard, try blockchain directly
                if (bestScoreFromLeaderboard === 0) {
                    console.log("🔍 Not found in leaderboard, checking blockchain directly...");
                    const blockchainScore = await zombiegame.web3.getBestScore();
                    bestScoreFromLeaderboard = blockchainScore;
                }
                
                console.log("🔗 Best score from leaderboard/blockchain:", bestScoreFromLeaderboard, "Current local best:", this.bestScore);
                
                if (bestScoreFromLeaderboard > this.bestScore) {
                    console.log("📈 Updating local best score from leaderboard:", bestScoreFromLeaderboard);
                    this.bestScore = bestScoreFromLeaderboard;
                    this.saveBestScore();
                } else if (this.bestScore > bestScoreFromLeaderboard) {
                    console.log("📈 Local score is higher, keeping local best:", this.bestScore);
                } else {
                    console.log("✅ Best scores are in sync");
                }
            } catch (error) {
                console.log("❌ Failed to sync with leaderboard, using local score:", error);
            }
        } else {
            console.log("⚠️ Web3 not connected, using local best score");
        }
    },
    
    update: function() {
        // Score increases by small amount per frame (representing buildings crossed)
        this.currentScore += 0.01;
        if (this.currentScore > this.bestScore) {
            this.bestScore = this.currentScore;
            this.saveBestScore();
        }
    },
    
    reset: function() {
        this._lastscore = this.currentScore;
        this.scoreImproved = false;
        this.currentScore = 0;
    },
    
    saveScore: async function() {
        if (this.currentScore > this.bestScore) {
            this.bestScore = this.currentScore;
            this.saveBestScore();
            
            // Try to save to blockchain if Web3 is available
            if (zombiegame.web3 && zombiegame.web3.isConnected) {
                try {
                    await zombiegame.web3.submitScore(this.currentScore);
                    console.log("Score saved to blockchain!");
                } catch (error) {
                    console.log("Blockchain save failed, using local storage only");
                }
            }
        }
    },
    
    sendScore: async function() {
        // Try blockchain first, fallback to local
        await this.saveScore();
    },
    
    loadBestScore: function() {
        const saved = localStorage.getItem('kilz_best_score');
        if (saved) {
            this.bestScore = parseInt(saved);
        }
    },
    
    saveBestScore: function() {
        localStorage.setItem('kilz_best_score', this.bestScore.toString());
    }
};
