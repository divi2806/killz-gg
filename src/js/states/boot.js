var zombiegame = zombiegame || {};

zombiegame.boot = function(game) {};

zombiegame.boot.prototype = {

  preload: function() {
    this.game.load.image("loading", "assets/images/loading.png");
  },

  create: function() {
    this.scale.scaleMode = Phaser.ScaleManager.SHOW_ALL;
    this.scale.pageAlignHorizontally = true;
    this.scale.pageAlignVertically = true;
    
    // Add the PhaserInput plugin
    this.game.add.plugin(PhaserInput.Plugin);
    
    this.game.state.start("Preload");
  }
}
