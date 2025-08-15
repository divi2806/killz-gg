// Web3 initialization for Base Sepolia testnet using Ethers.js and MetaMask
var zombiegame = zombiegame || {};

// Base Sepolia contract configuration - Production ready
const CONTRACT_VERSION = '3.0'; // Base Sepolia deployment

const CONTRACT_CONFIGS = {
    '3.0': {
        address: '0x37313Abb89d22c3E0F666BC64aa3992206ff6997', // Base Sepolia Game Contract
        abi: [
            {"inputs":[{"internalType":"address","name":"_kilzTokenAddress","type":"address"}],"stateMutability":"nonpayable","type":"constructor"},
            {"inputs":[{"internalType":"address","name":"owner","type":"address"}],"name":"OwnableInvalidOwner","type":"error"},
            {"inputs":[{"internalType":"address","name":"account","type":"address"}],"name":"OwnableUnauthorizedAccount","type":"error"},
            {"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"player","type":"address"},{"indexed":false,"internalType":"uint256","name":"score","type":"uint256"},{"indexed":false,"internalType":"uint256","name":"kills","type":"uint256"},{"indexed":false,"internalType":"uint256","name":"buildingsCrossed","type":"uint256"},{"indexed":false,"internalType":"uint256","name":"timestamp","type":"uint256"},{"indexed":false,"internalType":"uint256","name":"kilzEarned","type":"uint256"}],"name":"GameRecorded","type":"event"},
            {"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"player","type":"address"},{"indexed":false,"internalType":"uint256","name":"kills","type":"uint256"},{"indexed":false,"internalType":"uint256","name":"kilzEarned","type":"uint256"}],"name":"KilzEarned","type":"event"},
            {"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"player","type":"address"},{"indexed":false,"internalType":"uint256","name":"score","type":"uint256"},{"indexed":false,"internalType":"uint256","name":"position","type":"uint256"}],"name":"LeaderboardUpdated","type":"event"},
            {"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"previousOwner","type":"address"},{"indexed":true,"internalType":"address","name":"newOwner","type":"address"}],"name":"OwnershipTransferred","type":"event"},
            {"inputs":[],"name":"receiveKilzTokens","outputs":[],"stateMutability":"payable","type":"function"},
            {"inputs":[],"name":"renounceOwnership","outputs":[],"stateMutability":"nonpayable","type":"function"},
            {"inputs":[{"internalType":"uint256","name":"score","type":"uint256"},{"internalType":"uint256","name":"kills","type":"uint256"},{"internalType":"uint256","name":"buildingsCrossed","type":"uint256"}],"name":"submitGameRecord","outputs":[],"stateMutability":"nonpayable","type":"function"},
            {"inputs":[{"internalType":"address","name":"newOwner","type":"address"}],"name":"transferOwnership","outputs":[],"stateMutability":"nonpayable","type":"function"},
            {"inputs":[],"name":"withdraw","outputs":[],"stateMutability":"nonpayable","type":"function"},
            {"inputs":[],"name":"withdrawKilzTokens","outputs":[],"stateMutability":"nonpayable","type":"function"},
            {"inputs":[{"internalType":"address","name":"player","type":"address"}],"name":"getBestScore","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},
            {"inputs":[{"internalType":"address","name":"player","type":"address"}],"name":"getKilzBalance","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},
            {"inputs":[],"name":"getLeaderboard","outputs":[{"components":[{"internalType":"address","name":"player","type":"address"},{"internalType":"uint256","name":"score","type":"uint256"},{"internalType":"uint256","name":"timestamp","type":"uint256"}],"internalType":"struct KilzGame.LeaderboardEntry[]","name":"","type":"tuple[]"}],"stateMutability":"view","type":"function"},
            {"inputs":[{"internalType":"address","name":"player","type":"address"}],"name":"getPlayerData","outputs":[{"internalType":"uint256","name":"bestScore","type":"uint256"},{"internalType":"uint256","name":"totalGames","type":"uint256"},{"internalType":"uint256","name":"lastPlayed","type":"uint256"},{"internalType":"uint256","name":"totalKilzEarned","type":"uint256"}],"stateMutability":"view","type":"function"},
            {"inputs":[{"internalType":"address","name":"player","type":"address"}],"name":"getPlayerGameCount","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},
            {"inputs":[{"internalType":"address","name":"player","type":"address"}],"name":"getPlayerGames","outputs":[{"components":[{"internalType":"address","name":"player","type":"address"},{"internalType":"uint256","name":"score","type":"uint256"},{"internalType":"uint256","name":"kills","type":"uint256"},{"internalType":"uint256","name":"buildingsCrossed","type":"uint256"},{"internalType":"uint256","name":"timestamp","type":"uint256"},{"internalType":"uint256","name":"kilzEarned","type":"uint256"},{"internalType":"bool","name":"exists","type":"bool"}],"internalType":"struct KilzGame.GameRecord[]","name":"","type":"tuple[]"}],"stateMutability":"view","type":"function"},
            {"inputs":[{"internalType":"address","name":"player","type":"address"}],"name":"getTotalKilzEarned","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},
            {"inputs":[],"name":"kilzToken","outputs":[{"internalType":"contract IERC20","name":"","type":"address"}],"stateMutability":"view","type":"function"},
            {"inputs":[{"internalType":"uint256","name":"","type":"uint256"}],"name":"leaderboard","outputs":[{"internalType":"address","name":"player","type":"address"},{"internalType":"uint256","name":"score","type":"uint256"},{"internalType":"uint256","name":"timestamp","type":"uint256"}],"stateMutability":"view","type":"function"},
            {"inputs":[],"name":"MAX_LEADERBOARD_SIZE","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},
            {"inputs":[],"name":"owner","outputs":[{"internalType":"address","name":"","type":"address"}],"stateMutability":"view","type":"function"},
            {"inputs":[{"internalType":"address","name":"","type":"address"},{"internalType":"uint256","name":"","type":"uint256"}],"name":"playerGames","outputs":[{"internalType":"address","name":"player","type":"address"},{"internalType":"uint256","name":"score","type":"uint256"},{"internalType":"uint256","name":"kills","type":"uint256"},{"internalType":"uint256","name":"buildingsCrossed","type":"uint256"},{"internalType":"uint256","name":"timestamp","type":"uint256"},{"internalType":"uint256","name":"kilzEarned","type":"uint256"},{"internalType":"bool","name":"exists","type":"bool"}],"stateMutability":"view","type":"function"},
            {"inputs":[{"internalType":"address","name":"","type":"address"}],"name":"players","outputs":[{"internalType":"uint256","name":"bestScore","type":"uint256"},{"internalType":"uint256","name":"totalGames","type":"uint256"},{"internalType":"uint256","name":"lastPlayed","type":"uint256"},{"internalType":"uint256","name":"totalKilzEarned","type":"uint256"}],"stateMutability":"view","type":"function"}
        ]
    }
};

zombiegame.web3 = {
    provider: null,
    signer: null,
    contract: null,
    contractAddress: null,
    isConnected: false,
    networkId: 84532, // Base Sepolia testnet chain ID
    
    // Base Sepolia testnet configuration
    baseSepoliaConfig: {
        chainId: '0x14A34', // 84532 in hex
        chainName: 'Base Sepolia',
        nativeCurrency: {
            name: 'ETH',
            symbol: 'ETH',
            decimals: 18
        },
        rpcUrls: ['https://sepolia.base.org'],
        blockExplorerUrls: ['https://sepolia.basescan.org']
    },
    
    // Initialize contract configuration for Base Sepolia
    initContractConfiguration() {
        const storedVersion = localStorage.getItem('contract_version');
        
        // Always use Base Sepolia 3.0 contract
        if (storedVersion !== CONTRACT_VERSION) {
            console.log(`🔄 Initializing Base Sepolia contract v${CONTRACT_VERSION}`);
            
            const config = CONTRACT_CONFIGS[CONTRACT_VERSION];
            
            // Update localStorage with Base Sepolia configuration
            localStorage.setItem('contract_version', CONTRACT_VERSION);
            localStorage.setItem('kilz_contract_address', config.address);
            localStorage.setItem('kilz_contract_abi', JSON.stringify(config.abi));
            
            console.log(`✅ Base Sepolia contract configured`);
            console.log(`📋 Contract address: ${config.address}`);
            console.log(`🔧 ABI functions: ${config.abi.filter(item => item.type === 'function').map(f => f.name).join(', ')}`);
            
            return true;
        }
        
        return false;
    },
    
    // Initialize Ethers.js and MetaMask
    async init() {
        try {
            // Check if MetaMask is installed
            if (typeof window.ethereum === 'undefined') {
                console.error("MetaMask is not installed");
                this.updateStatus("Please install MetaMask to play");
                return false;
            }
            
            // Check if Ethers.js is loaded
            if (typeof ethers === 'undefined') {
                console.error("Ethers.js not loaded");
                return false;
            }
            
            // Connect to MetaMask
            this.provider = new ethers.providers.Web3Provider(window.ethereum);
            this.signer = this.provider.getSigner();
            
            console.log("Ethers.js initialized successfully");
            return true;
            
        } catch (error) {
            console.error("Web3 initialization failed:", error);
            return false;
        }
    },
    
    // Connect wallet and switch to Base Sepolia testnet
    async connectWallet() {
        try {
            if (!this.provider) {
                console.error("Provider not initialized");
                return false;
            }
            
            // Request account access
            await window.ethereum.request({ method: 'eth_requestAccounts' });
            
            // Check if we're on the correct network
            const network = await this.provider.getNetwork();
            console.log("Current network chainId:", network.chainId);
            console.log("Expected network chainId:", this.networkId);
            
            if (network.chainId !== this.networkId) {
                console.log("Network mismatch, switching to Base Sepolia testnet...");
                await this.switchToBaseSepolia();
                
                // Check network again after switch
                const newNetwork = await this.provider.getNetwork();
                console.log("Network after switch:", newNetwork.chainId);
            }
            
            this.isConnected = true;
            const address = await this.signer.getAddress();
            console.log("Wallet connected:", address);
            this.updateStatus(`Connected: ${address.substring(0, 6)}...${address.substring(38)}`);
            
            // Auto-load contract from storage
            console.log("✅ Wallet connected, now loading contract...");
            const contractLoaded = await this.loadContractFromStorage();
            
            if (contractLoaded) {
                console.log("✅ Contract loaded successfully after wallet connection");
                // Check if version was updated
                const currentVersion = localStorage.getItem('contract_version');
                if (currentVersion === CONTRACT_VERSION) {
                    console.log(`🎉 Using latest contract version: ${CONTRACT_VERSION}`);
                }
            } else {
                console.log("❌ Failed to load contract after wallet connection");
            }
            
            return true;
            
        } catch (error) {
            console.error("Wallet connection failed:", error);
            this.isConnected = false;
            this.updateStatus("Connection failed");
            return false;
        }
    },
    
    // Switch to Base Sepolia testnet
    async switchToBaseSepolia() {
        try {
            await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: this.baseSepoliaConfig.chainId }],
            });
            console.log("Switched to Base Sepolia testnet");
        } catch (switchError) {
            // If the network doesn't exist, add it
            if (switchError.code === 4902) {
                try {
                    await window.ethereum.request({
                        method: 'wallet_addEthereumChain',
                        params: [this.baseSepoliaConfig],
                    });
                    console.log("Added Base Sepolia testnet");
                } catch (addError) {
                    console.error("Failed to add Base Sepolia testnet:", addError);
                    throw addError;
                }
            } else {
                throw switchError;
            }
        }
    },
    
    // Initialize game contract
    async initContract(contractAddress, contractABI) {
        try {
            if (!this.signer) {
                console.error("❌ Signer not initialized");
                return false;
            }
            
            console.log("🔧 Initializing contract with:", {
                address: contractAddress,
                abiLength: contractABI.length,
                hasSubmitGameRecord: contractABI.some(item => item.name === 'submitGameRecord'),
                abiFunctions: contractABI.filter(item => item.type === 'function').map(f => f.name)
            });
            
            this.contractAddress = contractAddress;
            this.contract = new ethers.Contract(contractAddress, contractABI, this.signer);
            
            console.log("✅ Contract initialized:", contractAddress);
            console.log("🔍 Contract object functions:", Object.keys(this.contract.functions || {}));
            
            // Test if submitGameRecord exists
            if (this.contract.submitGameRecord) {
                console.log("✅ submitGameRecord function found!");
            } else {
                console.log("❌ submitGameRecord function NOT found!");
                console.log("Available functions:", Object.keys(this.contract.functions || {}));
            }
            
            return true;
        } catch (error) {
            console.error("❌ Contract initialization failed:", error);
            return false;
        }
    },
    
    // Auto-load contract from localStorage
    async loadContractFromStorage() {
        // Initialize Base Sepolia contract configuration
        const configUpdated = this.initContractConfiguration();
        
        const contractAddress = localStorage.getItem('kilz_contract_address');
        const contractABI = JSON.parse(localStorage.getItem('kilz_contract_abi') || '[]');
        
        console.log("🔍 Contract loading debug:", {
            configUpdated: configUpdated,
            address: contractAddress,
            abiLength: contractABI.length,
            hasSubmitGameRecord: contractABI.some(item => item.name === 'submitGameRecord')
        });
        
        if (contractAddress && contractABI.length > 0) {
            console.log("Loading contract from storage:", contractAddress);
            const success = await this.initContract(contractAddress, contractABI);
            
            if (success && this.contract) {
                console.log("✅ Contract loaded successfully");
                console.log("🔍 Available functions:", Object.keys(this.contract.functions || {}));
            } else {
                console.log("❌ Contract loading failed");
            }
            
            return success;
        }
        
        console.log("❌ No contract configuration found in localStorage");
        return false;
    },
    

    
    // Submit game record to blockchain (every game)
    async submitGameRecord(score, kills, buildingsCrossed) {
        console.log("🔍 submitGameRecord called with:", { score, kills, buildingsCrossed });
        console.log("🔍 Contract state:", {
            isConnected: this.isConnected,
            hasContract: !!this.contract,
            contractAddress: this.contractAddress,
            availableFunctions: this.contract ? Object.keys(this.contract.functions || {}) : []
        });
        
        if (!this.isConnected || !this.contract) {
            console.log("❌ Web3 not connected or contract not loaded");
            return false;
        }
        
        // Check if score is valid (must be greater than 0)
        if (score <= 0) {
            console.log("❌ Score must be greater than 0, cannot submit to blockchain");
            return false;
        }
        
        try {
            console.log("🔗 Calling contract.submitGameRecord...");
            const tx = await this.contract.submitGameRecord(score, kills, buildingsCrossed);
            console.log("📝 Transaction sent:", tx.hash);
            await tx.wait();
            console.log("✅ Game record submitted to blockchain:", tx.hash);
            return true;
        } catch (error) {
            console.error("❌ Failed to submit game record:", error);
            return false;
        }
    },
    
    // Get player's best score from blockchain
    async getBestScore() {
        if (!this.isConnected || !this.contract) {
            return 0;
        }
        
        try {
            const address = await this.signer.getAddress();
            const score = await this.contract.getBestScore(address);
            return score.toNumber();
        } catch (error) {
            console.error("Failed to get best score:", error);
            return 0;
        }
    },
    
    // Get all games for current player
    async getPlayerGames() {
        if (!this.isConnected || !this.contract) {
            return [];
        }
        
        try {
            const address = await this.signer.getAddress();
            const games = await this.contract.getPlayerGames(address);
            return games.map(game => ({
                score: game.score.toNumber(),
                kills: game.kills.toNumber(),
                buildingsCrossed: game.buildingsCrossed.toNumber(),
                timestamp: game.timestamp.toNumber(),
                kilzEarned: game.kilzEarned ? game.kilzEarned.toNumber() : 0,
                exists: game.exists
            }));
        } catch (error) {
            console.error("Failed to get player games:", error);
            return [];
        }
    },
    
    // Get leaderboard
    async getLeaderboard() {
        if (!this.isConnected || !this.contract) {
            return [];
        }
        
        try {
            const leaderboard = await this.contract.getLeaderboard();
            return leaderboard.map(entry => ({
                address: entry.player,
                score: entry.score.toNumber(),
                timestamp: entry.timestamp.toNumber()
            }));
        } catch (error) {
            console.error("Failed to get leaderboard:", error);
            return [];
        }
    },
    
    // Get player's Kilz coin balance from official token contract
    async getKilzBalance() {
        if (!this.isConnected) {
            return 0;
        }
        
        try {
            const kilzTokenContract = await this.getKilzTokenContract();
            if (!kilzTokenContract) {
                return 0;
            }
            
            const address = await this.signer.getAddress();
            const balance = await kilzTokenContract.balanceOf(address);
            const decimals = await kilzTokenContract.decimals();
            return parseFloat(ethers.utils.formatUnits(balance, decimals));
        } catch (error) {
            console.error("Failed to get Kilz balance:", error);
            return 0;
        }
    },
    
    // Get player's total Kilz earned
    async getTotalKilzEarned() {
        if (!this.isConnected || !this.contract) {
            return 0;
        }
        
        try {
            const address = await this.signer.getAddress();
            const totalEarned = await this.contract.getTotalKilzEarned(address);
            return totalEarned.toNumber();
        } catch (error) {
            console.error("Failed to get total Kilz earned:", error);
            return 0;
        }
    },
    
    // Get Kilz token contract instance
    async getKilzTokenContract() {
        if (!this.isConnected) {
            return null;
        }
        
        try {
            const kilzTokenAddress = '0x5172280612020bA96605856289c3C3D9A035589E'; // New Base Sepolia KILZ token address
            const kilzTokenABI = [
                {"inputs":[{"internalType":"address","name":"account","type":"address"}],"name":"balanceOf","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},
                {"inputs":[],"name":"decimals","outputs":[{"internalType":"uint8","name":"","type":"uint8"}],"stateMutability":"view","type":"function"},
                {"inputs":[],"name":"symbol","outputs":[{"internalType":"string","name":"","type":"string"}],"stateMutability":"view","type":"function"}
            ];
            
            return new ethers.Contract(kilzTokenAddress, kilzTokenABI, this.signer);
        } catch (error) {
            console.error("Failed to get Kilz token contract:", error);
            return null;
        }
    },
    

    
    // Listen for account changes
    setupEventListeners() {
        if (window.ethereum) {
            window.ethereum.on('accountsChanged', (accounts) => {
                if (accounts.length === 0) {
                    this.isConnected = false;
                    this.updateStatus("Wallet disconnected");
                } else {
                    this.connectWallet();
                }
            });
            
            window.ethereum.on('chainChanged', (chainId) => {
                if (parseInt(chainId, 16) !== this.networkId) {
                    this.updateStatus("Please switch to Base Sepolia testnet");
                }
            });
        }
    },
    
    // Update status display
    updateStatus(message) {
        const statusEl = document.getElementById('wallet-status');
        if (statusEl) {
            statusEl.textContent = message;
        }
        console.log("Web3 Status:", message);
    },
    
    // Get wallet address
    async getWalletAddress() {
        if (!this.signer) return null;
        try {
            return await this.signer.getAddress();
        } catch (error) {
            return null;
        }
    },
    
    // Check if wallet is connected
    async checkConnection() {
        if (!this.provider) return false;
        
        try {
            const accounts = await this.provider.listAccounts();
            return accounts.length > 0;
        } catch (error) {
            return false;
        }
    }
};

// Initialize event listeners when the script loads
document.addEventListener('DOMContentLoaded', () => {
    zombiegame.web3.setupEventListeners();
});
