


var config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 300 },
            debug: false // Cambiar a true si quieres ver los límites de colisión
        }
    },
    scene: {
        preload: preload,
        create: create,
        update: update
    }
};

var player;
var stars;
var bombs;
var platforms;
var cursors;
var score = 0;
var gameOver = false;
var scoreText;

// Inicializa el juego
var game = new Phaser.Game(config);

// --- PRELOAD: Carga de Assets ---
function preload() {
    // Asegúrate de tener los archivos 'mombasa.png', 'platform.png', 'star.png', 'bomb.png', y 'soldadoodst.png'
    this.load.image('sky', 'mombasa.png');
    this.load.image('ground', 'platform.png');
    this.load.image('star', 'star.png');
    this.load.image('bomb', 'bomb.png');

    this.load.spritesheet('dude', 'halomono3.png', { 
        frameWidth: 55,
        frameHeight: 100
    });
}

// --- CREATE: Configuración Inicial ---
function create() {

    // 🌌 Fondo
    this.add.image(400, 300, 'sky');

    // 🧱 Plataformas (Grupo estático para objetos que no se mueven)
    platforms = this.physics.add.staticGroup();

    // Plataforma principal (el suelo)
    platforms.create(400, 568, 'ground').setScale(2).refreshBody();
    
    // Otras plataformas
    platforms.create(600, 400, 'ground');
    platforms.create(50, 250, 'ground');
    platforms.create(750, 220, 'ground');

    // 🧑 Jugador (ODST)
    player = this.physics.add.sprite(100, 450, 'dude');
    player.setBounce(0.2);
    player.setCollideWorldBounds(true);

    // 🚶‍♂️ Animaciones
    this.anims.create({
        key: 'left',
        frames: this.anims.generateFrameNumbers('dude', { start: 0, end: 1 }),
        frameRate: 10,
        repeat: -1
    });

    this.anims.create({
        key: 'turn',
        frames: [{ key: 'dude', frame: 2 }],
        frameRate: 20
    });

    this.anims.create({
        key: 'right',
        frames: this.anims.generateFrameNumbers('dude', { start: 3, end: 4 }),
        frameRate: 10,
        repeat: -1
    });

    // ⌨️ Controles
    cursors = this.input.keyboard.createCursorKeys();

    // ⭐ Estrellas (Grupo dinámico)
    stars = this.physics.add.group({
        key: 'star',
        repeat: 11, // Crea 11 más, para un total de 12 estrellas
        setXY: { x: 12, y: 0, stepX: 70 }
    });

    stars.children.iterate(function(child) {
        // Hace que cada estrella rebote
        child.setBounceY(Phaser.Math.FloatBetween(0.4, 0.8));
    });

    // 💣 Bombas (Grupo dinámico)
    bombs = this.physics.add.group();

    // 📊 Texto de Puntuación
    scoreText = this.add.text(16, 16, 'Score: 0', {
        fontSize: '32px',
        fill: '#fff'
    });

    
    this.physics.add.collider(player, platforms);
    this.physics.add.collider(stars, platforms);
    this.physics.add.collider(bombs, platforms);

    
    this.physics.add.overlap(player, stars, collectStar, null, this);
    

    this.physics.add.collider(player, bombs, hitBomb, null, this);
}

// --- UPDATE: Bucle de Juego ---
function update() {
    if (gameOver) return;

    
    if (cursors.left.isDown) {
        player.setVelocityX(-160);
        player.anims.play('left', true);
    }
    
    else if (cursors.right.isDown) {
        player.setVelocityX(160);
        player.anims.play('right', true);
    }
    
    else {
        player.setVelocityX(0);
        player.anims.play('turn');
    }

    // ⬆️ Salto
    if (cursors.up.isDown && player.body.touching.down) {
        player.setVelocityY(-330);
    }
}

// --- FUNCIONES DEL JUEGO ---

// Función para recoger una estrella
function collectStar(player, star) {
    star.disableBody(true, true); 

    score += 10;
    scoreText.setText('Score: ' + score);

    // Lógica para reaparecer estrellas y generar una bomba
    if (stars.countActive(true) === 0) {
        // Habilita todas las estrellas y las lanza desde arriba (CORREGIDO)
        stars.children.iterate(function(child) {
            child.enableBody(true, child.x, 0, true, true);
        });

        // 💣 Generar una bomba
        var x = (player.x < 400) ? Phaser.Math.Between(400, 800) : Phaser.Math.Between(0, 400);

        var bomb = bombs.create(x, 16, 'bomb');
        bomb.setBounce(1);
        bomb.setCollideWorldBounds(true);
        bomb.setVelocity(Phaser.Math.Between(-200, 200), 20);
        bomb.allowGravity = false; // La bomba no se ve afectada por la gravedad Y
    }
}

// Función para chocar con una bomba (Game Over)
function hitBomb(player, bomb) {
    this.physics.pause(); // Detiene el motor de física

    player.setTint(0xff0000); // Tinte rojo en el jugador
    player.anims.play('turn'); // Lo deja en el frame estático

    gameOver = true;

    // Muestra el mensaje de Game Over
    this.add.text(400, 300, 'GAME OVER', {
        fontSize: '64px',
        fill: '#ff0000'
    }).setOrigin(0.5);
}

