// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract KilzGame is Ownable, ReentrancyGuard {
    
    // Official Kilz token contract
    IERC20 public kilzToken;
    
    // Token details for reference
    string private constant TOKEN_NAME = "Kilz Coin";
    string private constant TOKEN_SYMBOL = "KILZ";
    uint8 private constant DECIMALS = 18;
    
    // Player data
    struct PlayerData {
        uint256 bestScore;
        uint256 totalGames;
        uint256 lastPlayed;
        uint256 totalKilzEarned;
    }
    
    // Individual game record
    struct GameRecord {
        address player;
        uint256 score;
        uint256 kills;
        uint256 buildingsCrossed;
        uint256 timestamp;
        uint256 kilzEarned;
        bool exists;
    }
    
    // Leaderboard entry
    struct LeaderboardEntry {
        address player;
        uint256 score;
        uint256 timestamp;
    }
    
    // Mappings
    mapping(address => PlayerData) public players;
    mapping(address => GameRecord[]) public playerGames;  // All games for each player
    
    // Leaderboard
    LeaderboardEntry[] public leaderboard;
    uint256 public constant MAX_LEADERBOARD_SIZE = 100;
    
    // Events
    event GameRecorded(address indexed player, uint256 score, uint256 kills, uint256 buildingsCrossed, uint256 timestamp, uint256 kilzEarned);
    event LeaderboardUpdated(address indexed player, uint256 score, uint256 position);
    event KilzEarned(address indexed player, uint256 kills, uint256 kilzEarned);
    
    constructor(address _kilzTokenAddress) Ownable(msg.sender) {
        require(_kilzTokenAddress != address(0), "Invalid token address");
        kilzToken = IERC20(_kilzTokenAddress);
        
        // Initialize leaderboard with empty entries
        for (uint256 i = 0; i < MAX_LEADERBOARD_SIZE; i++) {
            leaderboard.push(LeaderboardEntry(address(0), 0, 0));
        }
    }
    
    // Submit game record (every game) and claim Kilz coins
    function submitGameRecord(uint256 score, uint256 kills, uint256 buildingsCrossed) external nonReentrant {
        require(score > 0, "Score must be greater than 0");
        // Note: kills and buildingsCrossed can be 0, so no need to check >= 0
        
        PlayerData storage player = players[msg.sender];
        player.totalGames++;
        player.lastPlayed = block.timestamp;
        
        // Calculate Kilz coins earned (1 kill = 1 Kilz coin)
        uint256 kilzEarned = kills;
        player.totalKilzEarned += kilzEarned;
        
        // Transfer Kilz coins from contract to player (if any kills)
        if (kilzEarned > 0) {
            uint256 tokenAmount = kilzEarned * 10**DECIMALS;
            uint256 contractBalance = kilzToken.balanceOf(address(this));
            require(contractBalance >= tokenAmount, "Insufficient contract balance");
            require(kilzToken.transfer(msg.sender, tokenAmount), "Kilz transfer failed");
            emit KilzEarned(msg.sender, kills, kilzEarned);
        }
        
        // Create and store game record
        GameRecord memory newGame = GameRecord({
            player: msg.sender,
            score: score,
            kills: kills,
            buildingsCrossed: buildingsCrossed,
            timestamp: block.timestamp,
            kilzEarned: kilzEarned,
            exists: true
        });
        
        playerGames[msg.sender].push(newGame);
        
        // Update best score if higher
        if (score > player.bestScore) {
            player.bestScore = score;
            updateLeaderboard(msg.sender, score);
        }
        
        emit GameRecorded(msg.sender, score, kills, buildingsCrossed, block.timestamp, kilzEarned);
    }
    
    // Get player's Kilz balance from official token contract
    function getKilzBalance(address player) external view returns (uint256) {
        return kilzToken.balanceOf(player);
    }
    
    // Get player's total Kilz earned through the game
    function getTotalKilzEarned(address player) external view returns (uint256) {
        return players[player].totalKilzEarned;
    }
    
    // Get contract's Kilz balance (for checking reward pool)
    function getContractKilzBalance() external view returns (uint256) {
        return kilzToken.balanceOf(address(this));
    }
    
    // Update leaderboard (internal function)
    function updateLeaderboard(address player, uint256 score) internal {
        // Find position to insert
        uint256 insertPosition = MAX_LEADERBOARD_SIZE;
        
        for (uint256 i = 0; i < MAX_LEADERBOARD_SIZE; i++) {
            if (score > leaderboard[i].score) {
                insertPosition = i;
                break;
            }
        }
        
        // If score qualifies for leaderboard
        if (insertPosition < MAX_LEADERBOARD_SIZE) {
            // Shift down existing entries
            for (uint256 i = MAX_LEADERBOARD_SIZE - 1; i > insertPosition; i--) {
                leaderboard[i] = leaderboard[i - 1];
            }
            
            // Insert new entry
            leaderboard[insertPosition] = LeaderboardEntry(player, score, block.timestamp);
            
            emit LeaderboardUpdated(player, score, insertPosition);
        }
    }
    
    // Get player's best score
    function getBestScore(address player) external view returns (uint256) {
        return players[player].bestScore;
    }
    
    // Get complete player data
    function getPlayerData(address player) external view returns (
        uint256 bestScore,
        uint256 totalGames,
        uint256 lastPlayed,
        uint256 totalKilzEarned
    ) {
        PlayerData memory data = players[player];
        return (data.bestScore, data.totalGames, data.lastPlayed, data.totalKilzEarned);
    }
    
    // Get all games for a player
    function getPlayerGames(address player) external view returns (GameRecord[] memory) {
        return playerGames[player];
    }
    
    // Get player's game count
    function getPlayerGameCount(address player) external view returns (uint256) {
        return playerGames[player].length;
    }
    
    // Get specific game record
    function getPlayerGame(address player, uint256 gameIndex) external view returns (GameRecord memory) {
        require(gameIndex < playerGames[player].length, "Game index out of range");
        return playerGames[player][gameIndex];
    }
    
    // Get leaderboard (all entries)
    function getLeaderboard() external view returns (LeaderboardEntry[] memory) {
        return leaderboard;
    }
    
    // Get top N leaderboard entries
    function getTopPlayers(uint256 count) external view returns (LeaderboardEntry[] memory) {
        require(count > 0 && count <= MAX_LEADERBOARD_SIZE, "Invalid count");
        
        LeaderboardEntry[] memory topPlayers = new LeaderboardEntry[](count);
        for (uint256 i = 0; i < count; i++) {
            topPlayers[i] = leaderboard[i];
        }
        return topPlayers;
    }
    
    // Get player's leaderboard position (returns MAX_LEADERBOARD_SIZE if not on board)
    function getPlayerLeaderboardPosition(address player) external view returns (uint256) {
        for (uint256 i = 0; i < MAX_LEADERBOARD_SIZE; i++) {
            if (leaderboard[i].player == player) {
                return i;
            }
        }
        return MAX_LEADERBOARD_SIZE; // Not on leaderboard
    }
    
    // Emergency function to withdraw any ETH sent to contract (owner only)
    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No ETH balance to withdraw");
        
        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "ETH withdrawal failed");
    }
    
    // Function to allow contract to receive Kilz tokens
    // Owner or anyone can send tokens to fund the reward pool
    function fundRewardPool(uint256 amount) external {
        require(amount > 0, "Amount must be greater than 0");
        require(kilzToken.transferFrom(msg.sender, address(this), amount), "Token transfer failed");
    }
    
    // Emergency function to withdraw Kilz tokens (owner only)
    function withdrawKilzTokens(uint256 amount) external onlyOwner {
        uint256 contractBalance = kilzToken.balanceOf(address(this));
        require(contractBalance >= amount, "Insufficient contract balance");
        require(kilzToken.transfer(owner(), amount), "Kilz withdrawal failed");
    }
    
    // Emergency function to withdraw all Kilz tokens (owner only)
    function withdrawAllKilzTokens() external onlyOwner {
        uint256 contractBalance = kilzToken.balanceOf(address(this));
        require(contractBalance > 0, "No Kilz tokens to withdraw");
        require(kilzToken.transfer(owner(), contractBalance), "Kilz withdrawal failed");
    }
    
    // Update Kilz token address (owner only) - in case token needs to be updated
    function updateKilzToken(address newKilzTokenAddress) external onlyOwner {
        require(newKilzTokenAddress != address(0), "Invalid token address");
        kilzToken = IERC20(newKilzTokenAddress);
    }
    
    // Get token info
    function getTokenInfo() external pure returns (string memory name, string memory symbol, uint8 decimals) {
        return (TOKEN_NAME, TOKEN_SYMBOL, DECIMALS);
    }
}