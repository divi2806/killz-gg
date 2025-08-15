var zombiegame = zombiegame || {};

zombiegame.Player = function(game) {

  this.game = game;

  this.isDead = false;

  // Get selected character type
  var selectedCharacter = zombiegame.game.model.selectedCharacter || 'original';
  var spriteKey = selectedCharacter === 'mc' ? 'mcRunning' : 'player';
  
  this.sprite = game.add.sprite(32, 100, spriteKey);
  game.physics.enable(this.sprite, Phaser.Physics.ARCADE);

  this.sprite.body.gravity.y = 950;
  this.jumpStrange = 450;
  this.isShooting = false;
  
  // Double jump support for MC character
  this.jumpCount = 0;
  this.maxJumps = selectedCharacter === 'mc' ? 2 : 1;

  this.sprite.body.setSize(this.sprite.width-3, this.sprite.height, 0, 0);

  // Set up animations based on character type
  if (selectedCharacter === 'mc') {
    this.setupMCAnimations();
  } else {
    this.setupOriginalAnimations();
  }

  this.sprite.animations.play('right');

  this.playShootOrRun = () => {
    if(this.sprite.body.touching.down) {
      this.sprite.animations.play('right');
    } else {
      this.sprite.animations.play('jump');
    }
  };

  this.jumpAnimation.onComplete.add(this.playShootOrRun);
  this.shootAnimation.onComplete.add(this.playShootOrRun);
  this.jumpShootAnimation.onComplete.add(this.playShootOrRun);
  this.reloadAnimation.onComplete.add(this.playShootOrRun);

  // Create weapon with different magazine sizes based on character
  this.weapon = new zombiegame.Weapon(game);
  
  // Set magazine size based on character
  if (selectedCharacter === 'mc') {
    // Rouge character - larger magazine (10 bullets)
    this.weapon.size = 10;
    this.weapon.remainingBullets = 10;
  } else {
    // Blaze character - smaller magazine (6 bullets)
    this.weapon.size = 6;
    this.weapon.remainingBullets = 6;
  }
  
  // Recreate the magazine bullets with new size
  this.weapon.magBullets.destroy();
  this.weapon.magBullets = game.add.group();
  for(var i=0; i<this.weapon.size; i++) {
    var bullet = this.weapon.magBullets.create(500+(20*i), 20, 'bullet2');
    game.physics.enable(bullet, Phaser.Physics.ARCADE);
    bullet.visible = true;
    bullet.alpha = 1;
    bullet.text = null;
    bullet.debug = false;
  }

  this.deadSound = this.game.add.audio('deadSound', 0.8);
}

// Setup animations for original character
zombiegame.Player.prototype.setupOriginalAnimations = function() {
  this.shootAnimation = this.sprite.animations.add(
    'shooting', [9, 10, 11, 12, 13, 14, 15, 16, 17], 21, false);

  this.runAnimation = this.sprite.animations.add(
    'right', [0, 1, 2, 3, 4, 5, 6, 7, 8], 20, true);

  this.jumpAnimation = this.sprite.animations.add(
    'jump', [18, 19, 20, 21], 10, false);

  this.jumpShootAnimation = this.sprite.animations.add(
    'jumpShoot', [22, 23, 24], 12, false);

  this.reloadAnimation = this.sprite.animations.add(
    'reload', range(18, 27), 12, false);
}

// Setup animations for MC character with correct sprite sheet dimensions
zombiegame.Player.prototype.setupMCAnimations = function() {
  // MC Running animations - 7 frames (0-6) from 266x35 sprite sheet
  this.runAnimation = this.sprite.animations.add(
    'right', [0, 1, 2, 3, 4, 5, 6], 15, true);
  
  // Use running frames for shooting animation
  this.shootAnimation = this.sprite.animations.add(
    'shooting', [0, 1, 2], 21, false);
  
  // Use first frame for jump (we'll switch to dodge sprite later)
  this.jumpAnimation = this.sprite.animations.add(
    'jump', [0], 10, false);
    
  this.jumpShootAnimation = this.sprite.animations.add(
    'jumpShoot', [0], 12, false);
    
  this.reloadAnimation = this.sprite.animations.add(
    'reload', [3, 4, 5, 6], 12, false);
}

zombiegame.Player.prototype.jump = function() {
  var selectedCharacter = zombiegame.game.model.selectedCharacter || 'original';
  
  // Allow jump if on ground (first jump) or if MC character has jumps remaining (double jump)
  var canJump = this.sprite.body.touching.down || 
                (selectedCharacter === 'mc' && this.jumpCount < this.maxJumps);
  
  if(canJump) {
    // Reset jump count when on ground
    if (this.sprite.body.touching.down) {
      this.jumpCount = 0;
    }
    
    this.jumpCount++;
    
    // Determine jump strength - second jump for MC is more powerful
    var jumpVelocity = this.jumpStrange;
    if (selectedCharacter === 'mc' && this.jumpCount === 2) {
      jumpVelocity = this.jumpStrange * 1.2; // 20% more powerful second jump
    }
    
    // For MC character, switch to dodge sprite sheet for jumping
    if (selectedCharacter === 'mc') {
      var self = this;
      this.sprite.loadTexture('mcDodge');
      
      // Create jump animation with dodge sprite (9 frames: 0-8)
      this.jumpAnimation = this.sprite.animations.add('jump', [0, 1, 2, 3, 4], 15, false);
      
      this.jumpAnimation.onComplete.add(function() {
        // Switch back to running sprite sheet when landing
        self.sprite.loadTexture('mcRunning');
        self.setupMCAnimations(); // Recreate running animations
        
        // Ensure the running animation starts immediately
        if (self.sprite.body.touching.down) {
          self.sprite.animations.play('right');
        }
      });
    }
    
    this.sprite.body.velocity.y = -jumpVelocity;
    this.sprite.animations.play('jump');
  }
}

zombiegame.Player.prototype.releaseJump = function() {
  if(this.sprite.body.velocity.y < 0) {
    this.sprite.body.velocity.y = 0;
  }
}

zombiegame.Player.prototype.shoot = function() {
    this.weapon.onShoot(this.sprite);
}

zombiegame.Player.prototype.update = function() {
  this.weapon.update();

  var selectedCharacter = zombiegame.game.model.selectedCharacter || 'original';
  
  // Reset jump count when player lands
  if (this.sprite.body.touching.down) {
    this.jumpCount = 0;
  }
  
  if(this.sprite.animations.currentAnim === this.jumpAnimation && this.sprite.body.touching.down) {
    this.sprite.animations.play('right');
  }
  
  // For MC character, ensure running animation continues when on ground
  if (selectedCharacter === 'mc' && this.sprite.body.touching.down) {
    // If no animation is playing or wrong texture, restart running
    if (!this.sprite.animations.currentAnim || 
        !this.sprite.animations.currentAnim.isPlaying ||
        this.sprite.key !== 'mcRunning') {
      
      // Make sure we're using the running texture
      if (this.sprite.key !== 'mcRunning') {
        this.sprite.loadTexture('mcRunning');
        this.setupMCAnimations();
      }
      
      // Start running animation
      this.sprite.animations.play('right');
    }
  }
}

zombiegame.Player.prototype.die = function() {
  this.isDead = true;
  this.sprite.kill();
  zombiegame.rungame.emitter.emit(this.sprite.x, this.sprite.y);
  this.sprite.visible = false;
  this.deadSound.play();
}
