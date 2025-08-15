var zombiegame = zombiegame || {};

zombiegame.world = {

  /** Create the plain background */
  drawBackground: function() {
    this.bg = zombiegame.game.add.group();
    
    // Choose background based on selected city
    var selectedCity = zombiegame.game.model.selectedCity || 'original';
    var bgKey = 'bg'; // Default
    
    if (selectedCity === 'vaji') {
      // Try multiple ways to load Vaji City background
      if (zombiegame.game.cache.checkImageKey('vajiCityBg')) {
        bgKey = 'vajiCityBg';
      } else if (zombiegame.game.cache.checkImageKey('vajiCityBg2')) {
        bgKey = 'vajiCityBg2';
      } else {
        console.error("Vaji City background not found, using default");
        bgKey = 'bg';
      }
    }
    
    console.log("Drawing background for city:", selectedCity, "using key:", bgKey);
    
    this.bg.img = zombiegame.game.cache.getImage(bgKey);
    // create background with width of the screen
    for(var i = 0; i < zombiegame.game.width; i += this.bg.img.width) {
      this.bg.create(i, 0, bgKey);
    }
  },

  createZombiePool: function(poolsize) {
    var zombies = zombiegame.game.add.group();
    zombies.createMultiple(poolsize, 'zombie');
    return zombies;
  },

  spawnZombie: function(zombiePool, x, y, runSpeed) {

    var zombie = zombiePool.getFirstDead();
    if(zombie == null) {
      return;
    }

    zombiegame.game.physics.enable(zombie, Phaser.Physics.ARCADE);
    zombie.reset(x, y);

    // set up frames for animation
    zombie.animations.add('right', [0, 1, 2, 3, 4, 5], 5, true);
    zombie.animations.play('right');

    zombie.speed = getRandomInt(5, 15);
    zombie.direction = getRandomInt(-1, 0) === -1 ? -1 : 1;
    zombie.body.velocity.x = -runSpeed + (zombie.speed * zombie.direction);
    zombie.body.collideWorldBounds = false;
    zombie.body.gravity.y = 500;
    zombie.body.setSize((zombie.width / zombie.scale.x) -5, (zombie.height / zombie.scale.y), 3, 0);

    if(zombie.body.velocity.x <= -runSpeed) {
      zombie.anchor.setTo(.5, .5);
      zombie.scale.x = -1;
    }

    return zombie;
  },

  createClouds: function(speed) {
    // Skip clouds for Vaji City
    var selectedCity = zombiegame.game.model.selectedCity || 'original';
    if (selectedCity === 'vaji') {
      return zombiegame.game.add.group(); // Return empty group for Vaji City
    }
    
    var clouds = zombiegame.game.add.group();

    var positions = [
      [-300, 20],
      [10, 50],
      [350, 80],
      [600, 40]
    ];

    for(var i = 0; i < positions.length; i++) {
      var pos = positions[i];
      var cloud = clouds.create(pos[0], pos[1], 'cloud');
      zombiegame.game.physics.enable(cloud, Phaser.Physics.ARCADE);
      cloud.body.velocity.x = -speed;
    }

    return clouds;
  },

  rotate: function(group) {
    if(group) {
      group.children.forEach(element => {
        if(element.x + element.width <= 0) {
          element.x = zombiegame.game.width + (element.x + element.width);
        }
      });
    }
  },

  createCityBackground(speed) {
    var selectedCity = zombiegame.game.model.selectedCity || 'original';
    
    if (selectedCity === 'vaji') {
      return this.createVajiCityBackground(speed);
    } else {
      return this.createOriginalCityBackground(speed);
    }
  },

  createOriginalCityBackground(speed) {
    var cities = zombiegame.game.add.group();

    cities.create(0, 110, 'bgCity');
    cities.create(cities.children[0].width, 110, 'bgCity');
    cities.create(cities.children[0].width*2, 110, 'bgCity');
  
    cities.children.forEach(city => {
      zombiegame.game.physics.enable(city, Phaser.Physics.ARCADE);
      city.body.velocity.x = -speed; 
    });
    
    return cities;
  },

  createVajiCityBackground(speed) {
    // For Vaji City, we don't need a separate city background layer
    // The main background (vajiCityBg) will serve as the city background
    var cities = zombiegame.game.add.group();
    return cities; // Return empty group for consistency
  },

  updateSpeed: function(group, speed) {
    if(group) {
      group.children
        .filter(element => element.body)
        .forEach(element => element.body.velocity.x = -speed);
    }
  },

  checkZombieOutOfBounds(zombies) {
    if(zombies) {
      zombies.children
        .filter(zombie => zombie.body)
        .forEach(zombie => {
          if ((zombie.x + Math.abs(zombie.width) < -2*Math.abs(zombie.width) || zombie.y > zombiegame.game.height + zombie.height) && zombie.alive) {
            zombie.kill();
          }
        });
    }
  },

  updateZombiesSpeed: function(zombies, gamespeed) {
    if(zombies) {
      zombies.children
        .filter(zombie => zombie.body)
        .forEach(zombie => {
          zombie.body.velocity.x = -gamespeed + (zombie.speed * zombie.direction);
          if(zombie.body.velocity.x <= -gamespeed) {
            zombie.scale.x = -1;
          } else {
            zombie.scale.x = 1;
          }
        });
    }
  },

  rotateHouses: function(houseGroup) {
    if(houseGroup) {
      houseGroup.children.forEach((house, index) => {
        if(house.x + house.width < 0) {
          let previousHouse = houseGroup.children[index == 0 ? houseGroup.children.length-2 : index-1];

          house.x = zombiegame.game.width + getRandomInt(0, 50);
          house.y = previousHouse.y + (getRandomNegativeOrPositiveOne() * getRandomInt(0, 40));
          
          // CRITICAL FIX: Different Y constraints for different cities
          var selectedCity = zombiegame.game.model.selectedCity || 'original';
          if (selectedCity === 'vaji') {
            // For Vaji City: Allow buildings to be positioned higher to close gap
            house.y = constrain(house.y, 150, 250);  // 60px higher than original (210-300)
            console.log(`Vaji building rotated to Y=${house.y} (constraint: 150-250)`);
          } else {
            // Original city constraint
            house.y = constrain(house.y, 210, 300);
          }
        }
      });
    }
  },

  createHouse: function(x, y, key, houseGroup, speed = 0) {
    if(houseGroup === null || houseGroup === undefined) {
      houseGroup = zombiegame.game.add.group()
    }

    var house = houseGroup.create(x, y, key);
    zombiegame.game.physics.enable(house, Phaser.Physics.ARCADE);
    house.body.immovable = true;
    house.body.friction = new Phaser.Point(0, 0);
    house.body.velocity.x = -speed;
    
    // Keep original building width - allow gaps for zombies to fall through
    
    // FINAL FIX: Make Predio collision boxes MUCH SHORTER to eliminate gap completely
    if (key === 'predio1' || key === 'predio4') {
      // Cut off MORE of the bottom part so character lands much higher
      var shorterHeight = house.height - 100;  // Make collision 100px shorter (was 60px)
      house.body.setSize(house.width, shorterHeight, 0, 0);
      console.log(`${key}: Cut collision height by 100px - no more gap!`);
    }
    
    return houseGroup;
  },

  // Create houses based on selected city
  createCityHouses: function(speed = 0) {
    var selectedCity = zombiegame.game.model.selectedCity || 'original';
    
    console.log("=== CITY SELECTION DEBUG ===");
    console.log("Selected city:", selectedCity);
    console.log("About to create houses for:", selectedCity);
    
    if (selectedCity === 'vaji') {
      console.log("CALLING createVajiCityHouses");
      return this.createVajiCityHouses(speed);
    } else {
      console.log("CALLING createOriginalCityHouses");
      return this.createOriginalCityHouses(speed);
    }
  },

  createOriginalCityHouses: function(speed = 0) {
    console.log("=== CREATING ORIGINAL CITY HOUSES ===");
    var houses = this.createHouse(5, 260, 'h1', null, speed);
    this.createHouse(230, 290, 'h2', houses, speed);
    this.createHouse(400, 270, 'h1', houses, speed);
    this.createHouse(600, 220, 'h1', houses, speed);
    this.createHouse(800, 280, 'h2', houses, speed);
    console.log("=== ORIGINAL CITY HOUSES CREATED ===");
    return houses;
  },

  createVajiCityHouses: function(speed = 0) {
    console.log("=== CREATING VAJI CITY HOUSES ===");
    
    // TEST: Use h1/h2 buildings instead of Predio to test if gap issue is with Predio images
    console.log("Testing with h1/h2 buildings in Vaji City...");
    
    // USE EXACT SAME POSITIONS AND BUILDINGS AS ORIGINAL CITY
    var houses = this.createHouse(5, 260, 'h1', null, speed);
    this.createHouse(230, 290, 'h2', houses, speed);
    this.createHouse(400, 270, 'h1', houses, speed);
    this.createHouse(600, 220, 'h1', houses, speed);
    this.createHouse(800, 280, 'h2', houses, speed);
    
    console.log("=== VAJI CITY WITH H1/H2 BUILDINGS CREATED ===");
    return houses;
  }

};