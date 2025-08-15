var zombiegame = zombiegame || {};

zombiegame.Highscore = function() {

  this.score = 0;
  this._lastscore = 0;
  this.best = localStorage.getItem('zombiehunter.score.best');
  this.blinkspeed = 1000;
  this.increaseRate = 0.01;
  this.scoreImproved = false;
  this.globalScore = null;

  if(this.best === null) {
    this.best = 0;
  }

  this.saveScore = async function() {
    if(this.score > this.best) {
      this.best = this.score;
      localStorage.setItem('zombiehunter.score.best', this.best);
      
      // Try to save to blockchain if Web3 is available
      if (zombiegame.web3 && zombiegame.web3.isConnected) {
        try {
          await zombiegame.web3.submitScore(this.score);
          console.log("Score saved to blockchain!");
        } catch (error) {
          console.log("Blockchain save failed, using local storage only");
        }
      }
    }
    if(this.score > this._lastscore) {
      this.scoreImproved = true;
    }
  };

  this.getScore = function() {
    return(parseInt(this.score));
  };

  this.getBest = function() {
    // For now, just return local best score
    // Blockchain integration can be added later
    return(parseInt(this.best));
  };

  this.getBestAsync = async function() {
    // Try to get best score from blockchain first
    if (zombiegame.web3 && zombiegame.web3.isConnected) {
      try {
        const blockchainScore = await zombiegame.web3.getBestScore();
        if (blockchainScore > this.best) {
          this.best = blockchainScore;
          localStorage.setItem('zombiehunter.score.best', this.best);
        }
      } catch (error) {
        console.log("Failed to get blockchain score, using local");
      }
    }
    return(parseInt(this.best));
  };

  this.update = function() {
    this.score += this.increaseRate;
  };

  this.reset = function() {
    this._lastscore = this.score;
    this.scoreImproved = false;
    this.score = 0;
  };

  // Removed external server functionality
  this.getGlobalScoreRange = function(scoreIndex, numberOfItemsBefore, numberOfItemsAfter) {
    // Returns empty array since no external scores
    return [];
  };

  this.receiveTopScores = function(onSuccess) {
    // No external connection - just call success callback with empty data
    if(onSuccess) {
      onSuccess([]);
    }
  };

  this.sendScore = async function() {
    // Try blockchain first, fallback to local
    await this.saveScore();
  };
}
