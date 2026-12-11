const BOARD_SIZE = 9;
const WIN_SCORE = 150;
const POINTS_PER_HIT = 10;
const REDIRECT_DELAY_MS = 5000;

// OJO: los nombres de los archivos están cruzados:
// "tom.png" es el dibujo de Jerry y "jerry_1.png" es el dibujo de Tom.
const JERRY_IMG = "./Images/tom.png";
const TOM_IMG = "./Images/jerry_1.png";

// Velocidad: cada acierto reduce el tiempo que tarda en moverse cada personaje.
const JERRY_START_MS = 1000;
const JERRY_MIN_MS = 500;
const TOM_START_MS = 1250;
const TOM_MIN_MS = 650;
const SPEEDUP_PER_HIT_MS = 35;

// Cantidad de Toms en el tablero según el score (más Toms = más difícil).
// score >= 0 -> 2 Toms, score >= 50 -> 3 Toms, score >= 100 -> 4 Toms
const TOM_LEVELS = [
    { minScore: 100, count: 4 },
    { minScore: 50, count: 3 },
    { minScore: 0, count: 2 }
];

class Game {
    constructor() {
        this.currJerryTile = null;
        this.tomTiles = [];
        this.score = 0;
        this.gameOver = false;
        this.jerryTimeout = null;
        this.tomTimeout = null;
    }

    setGame() {
        const board = document.getElementById("board");
        for (let i = 0; i < BOARD_SIZE; i++) {
            const tile = document.createElement("div");
            tile.id = i.toString();
            // pointerdown responde en cuanto se presiona (click espera a soltar el botón),
            // así el acierto coincide con lo que el jugador ve en pantalla.
            tile.addEventListener("pointerdown", this.selectTile.bind(this));
            board.appendChild(tile);
        }
        this.updateScore();
        this.jerryLoop();
        this.tomLoop();
    }

    // Se usa setTimeout encadenado (en vez de setInterval) para que
    // cada ciclo pueda usar una velocidad nueva según el score.
    jerryLoop() {
        if (this.gameOver) {
            return;
        }
        this.setJerry();
        this.jerryTimeout = setTimeout(this.jerryLoop.bind(this), this.getJerryDelay());
    }

    tomLoop() {
        if (this.gameOver) {
            return;
        }
        this.setToms();
        this.tomTimeout = setTimeout(this.tomLoop.bind(this), this.getTomDelay());
    }

    getHits() {
        return this.score / POINTS_PER_HIT;
    }

    getJerryDelay() {
        return Math.max(JERRY_MIN_MS, JERRY_START_MS - this.getHits() * SPEEDUP_PER_HIT_MS);
    }

    getTomDelay() {
        return Math.max(TOM_MIN_MS, TOM_START_MS - this.getHits() * SPEEDUP_PER_HIT_MS);
    }

    getTomCount() {
        return TOM_LEVELS.find((level) => this.score >= level.minScore).count;
    }

    // Devuelve una casilla aleatoria que no esté en la lista de ocupadas.
    getRandomFreeTile(occupiedTiles) {
        const freeTiles = Array.from(document.querySelectorAll("#board div"))
            .filter((tile) => !occupiedTiles.includes(tile));
        return freeTiles[Math.floor(Math.random() * freeTiles.length)];
    }

    clearTile(tile) {
        if (tile) {
            tile.innerHTML = "";
        }
    }

    createImage(src, alt) {
        const img = document.createElement("img");
        img.src = src;
        img.alt = alt;
        return img;
    }

    // JERRY (suma puntos)
    setJerry() {
        this.clearTile(this.currJerryTile);
        this.currJerryTile = this.getRandomFreeTile(this.tomTiles);
        this.currJerryTile.appendChild(this.createImage(JERRY_IMG, "Jerry"));
    }

    // TOM (si lo golpeas pierdes)
    setToms() {
        this.tomTiles.forEach((tile) => this.clearTile(tile));
        this.tomTiles = [];

        const count = this.getTomCount();
        for (let i = 0; i < count; i++) {
            const occupied = this.tomTiles.concat(this.currJerryTile ? [this.currJerryTile] : []);
            const tile = this.getRandomFreeTile(occupied);
            tile.appendChild(this.createImage(TOM_IMG, "Tom"));
            this.tomTiles.push(tile);
        }
    }

    selectTile(event) {
        if (this.gameOver) {
            return;
        }
        // currentTarget es siempre el div de la casilla, aunque el clic caiga sobre la imagen.
        const tile = event.currentTarget;

        if (tile === this.currJerryTile) {
            this.score += POINTS_PER_HIT;
            // Quitamos a Jerry para que no se pueda golpear varias veces el mismo.
            this.clearTile(this.currJerryTile);
            this.currJerryTile = null;
            this.updateScore();

            if (this.score >= WIN_SCORE) {
                this.endGame("YOU WIN: " + this.score, "./Images/tom_magnifico.gif");
            }
        } else if (this.tomTiles.includes(tile)) {
            this.endGame("GAME OVER: " + this.score, "./Images/jerry_splash.gif");
        }
    }

    updateScore() {
        document.getElementById("score").innerText = "SCORE: " + this.score + " / " + WIN_SCORE;
    }

    endGame(message, backgroundImage) {
        this.gameOver = true;
        clearTimeout(this.jerryTimeout);
        clearTimeout(this.tomTimeout);

        document.getElementById("score").innerText = message;

        const board = document.getElementById("board");
        board.querySelectorAll("div").forEach(function (div) {
            div.innerHTML = "";
            div.style.backgroundImage = "none";
        });
        board.style.backgroundImage = "url('" + backgroundImage + "')";

        setTimeout(function () {
            window.location.href = "index.html";
        }, REDIRECT_DELAY_MS);
    }
}

window.onload = function () {
    const game = new Game();
    game.setGame();
};
