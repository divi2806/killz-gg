# 🧟‍♂️ Zombie Hunter - Blockchain Game

A thrilling 2D zombie survival game built with Phaser.js and integrated with blockchain technology. Players fight zombies, earn $KILZ tokens, and compete on the global leaderboard.

## 🎮 Demo

*Demo link will be added soon*

## ✨ Features

### 🎯 Core Gameplay
- **Endless Survival**: Fight waves of zombies in an endless runner format
- **Character Selection**: Choose your character before starting the game
- **Dynamic Combat**: Jump and shoot to survive zombie attacks
- **Progressive Difficulty**: Zombies become faster and more challenging over time

### 💰 Blockchain Integration
- **$KILZ Token Rewards**: Earn 1 $KILZ token per zombie kill
- **Smart Contract**: All scores and kills recorded on blockchain
- **Leaderboard**: Global competition with highest scores per wallet
- **Wallet Integration**: Seamless MetaMask connection
- **Token Management**: Add $KILZ tokens to your wallet directly from the game

### 🏆 Competitive Features
- **Global Leaderboard**: Compete with players worldwide
- **Personal Statistics**: Track your performance and earnings
- **Weekly Rewards**: Top 10 players share a pool of 250 STTs
- **Best Score Tracking**: Monitor your progress over time

### 🎨 User Experience
- **Custom Cursor**: Immersive gaming experience with custom mouse cursor
- **Game Settings**: Music toggle and wallet management
- **Instructions**: Clear how-to-play guide
- **Responsive Design**: Optimized for various screen sizes

## 🛠️ Tech Stack

### Frontend
- **Phaser.js 2.6.2**: 2D game engine for rendering and game logic
- **HTML5 Canvas**: Game rendering and UI
- **CSS3**: Styling and custom cursor implementation
- **JavaScript ES6**: Game logic and Web3 integration

### Blockchain
- **Solidity**: Smart contract development
- **Ethers.js**: Web3 library for blockchain interaction
- **MetaMask**: Wallet connection and transaction signing
- **ERC20**: Standard token implementation for $KILZ

### Smart Contracts
- **KilzGame.sol**: Main game contract handling scores, leaderboard, and token distribution
- **IERC20**: Interface for external $KILZ token contract
- **Ownable**: Access control for contract administration
- **ReentrancyGuard**: Security against reentrancy attacks

### Development Tools
- **LocalStorage**: Client-side data persistence
- **Version Management**: Automatic contract updates for deployed applications

## 🎮 How to Play

### Basic Controls
- **Movement**: Use UP arrow key or SPACE to jump
- **Higher Jump**: Hold SPACE for extended airtime
- **Combat**: Use RIGHT arrow key or click on the shoot area
- **Objective**: Survive and kill as many zombies as possible

### Getting Started
1. **Connect Wallet**: Click "Connect Wallet" and approve MetaMask connection
2. **Select Character**: Choose your preferred character from the selection screen
3. **Start Game**: Click "New Game" to begin your zombie hunting adventure
4. **Earn Tokens**: Each zombie kill earns you 1 $KILZ token
5. **Compete**: Your best score is automatically recorded on the blockchain

### Game Features
- **Score Tracking**: Your score increases with each zombie killed
- **Token Rewards**: $KILZ tokens are sent directly to your wallet
- **Leaderboard**: View global rankings and your position
- **Personal Stats**: Monitor your performance and earnings

## 🔗 Web3 Integration

### Smart Contract Features
- **Score Submission**: Game results recorded on blockchain
- **Token Distribution**: Automatic $KILZ token transfer based on kills
- **Leaderboard Management**: Decentralized score tracking
- **Player Data**: Persistent player statistics and earnings

### Wallet Features
- **MetaMask Integration**: Seamless wallet connection
- **Transaction Signing**: Secure score submission
- **Token Balance**: Real-time $KILZ balance display
- **Add Token**: One-click $KILZ token addition to MetaMask

### Contract Addresses (Base Sepolia Testnet)
- **Game Contract**: `0x37313Abb89d22c3E0F666BC64aa3992206ff6997`
- **$KILZ Token**: `0x5172280612020bA96605856289c3C3D9A035589E`

### Automatic Updates
- **Version Management**: Contract updates handled automatically
- **Configuration Sync**: New contract addresses and ABIs deployed seamlessly
- **User Experience**: No manual intervention required for updates

## 🚀 Getting Started

### Prerequisites
- Modern web browser with MetaMask extension
- MetaMask wallet with some ETH for gas fees (Base Sepolia testnet)
- Internet connection for blockchain interaction

### Installation
1. Clone the repository
2. Open `index.html` in your web browser
3. Connect your MetaMask wallet
4. Start playing!

### Development Setup
1. Install dependencies (if any)
2. Deploy smart contracts to your preferred network
3. Update contract addresses in `src/js/web3-init.js`
4. Test the game functionality

## 📊 Game Statistics

Track your performance with detailed statistics:
- **Total Games Played**: Number of completed game sessions
- **Best Score**: Your highest recorded score
- **Total Kills**: Cumulative zombies eliminated
- **Average Score**: Mean score across all games
- **Success Rate**: Percentage of games with kills
- **$KILZ Balance**: Current token holdings
- **Total $KILZ Earned**: Lifetime token earnings

## 🏆 Competition

### Weekly Rewards
- **Prize Pool**: 250 STTs shared among top 10 players
- **Ranking**: Based on highest score per wallet address
- **Fair Play**: One entry per wallet address

### Leaderboard Features
- **Global Rankings**: See where you stand worldwide
- **Personal Rank**: Your current position on the leaderboard
- **Score History**: Track your improvement over time

## 🔧 Technical Details

### Game Engine
- **Phaser.js**: Handles game rendering, physics, and state management
- **Asset Management**: Efficient loading of sprites, sounds, and fonts
- **State System**: Organized game flow with dedicated states for each screen

### Blockchain Integration
- **Web3 Provider**: MetaMask integration for transaction signing
- **Contract Interaction**: Direct calls to smart contract functions
- **Event Handling**: Real-time updates from blockchain events
- **Error Handling**: Graceful fallbacks for network issues

### Security Features
- **Input Validation**: Client-side validation before blockchain submission
- **Transaction Confirmation**: User approval for all blockchain interactions
- **Error Recovery**: Retry mechanisms for failed transactions
- **Data Integrity**: Score validation to prevent invalid submissions

## 🤝 Contributing

Contributions are welcome! Please feel free to submit pull requests or open issues for bugs and feature requests.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.



---

**Ready to hunt some zombies and earn $KILZ? Connect your wallet and start playing! 🧟‍♂️💀**
