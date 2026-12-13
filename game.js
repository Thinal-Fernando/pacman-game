const canvas = document.getElementById("canvas");
const canvasContext = canvas.getContext("2d"); //creating a 2d rendering contex

const pacmanAnimation = document.getElementById('animations')
const ghostAnimation = document.getElementById('ghosts')

let createRect = (x, y, width, height, color) => {
    canvasContext.fillStyle = color
    canvasContext.fillRect(x, y, width, height)
}
const STATE_START = 0
const STATE_PLAYING = 1
const STATE_OVER = 2
let gameState = STATE_START
let oneBlockSize = 20
let wallColor = '#342DCA'
let wallInnerColor = 'black'
let foodColour = "#FEB897"
let wallSpaceWidth = oneBlockSize / 1.6
let wallOffset = (oneBlockSize - wallSpaceWidth) / 2
let score = 0;
let pacman = null
let ghosts = []
let ghostCount = 4
let startingLives = 3
let lives = startingLives
let count = 0
//A ghost that has not moved for this many frames is considered as stuck on a wall
let stuckFrameLimit = 5
//Frames an escaping ghost keeps its chosen direction. Enough to clear one whole cell - so that BFS can start from a new position
let escapeFrameCount = 10

const direction_up = 3
const direction_down = 1
const direction_left = 2
const direction_right = 4



let ghostImageLocations = [
    { x: 0, y: 0 },
    { x: 176, y: 0 },
    { x: 0, y: 121 },
    { x: 176, y: 121 },
]

const initialMap = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1],
    [1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1],
    [1, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 1],
    [1, 1, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 1, 1],
    [0, 0, 0, 0, 1, 2, 1, 2, 2, 2, 2, 2, 2, 2, 1, 2, 1, 0, 0, 0, 0],
    [1, 1, 1, 1, 1, 2, 1, 2, 1, 1, 2, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1],
    [2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2],
    [1, 1, 1, 1, 1, 2, 1, 2, 1, 2, 2, 2, 1, 2, 1, 2, 1, 1, 1, 1, 1],
    [0, 0, 0, 0, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 0, 0, 0, 0],
    [0, 0, 0, 0, 1, 2, 1, 2, 2, 2, 2, 2, 2, 2, 1, 2, 1, 0, 0, 0, 0],
    [1, 1, 1, 1, 1, 2, 2, 2, 1, 1, 1, 1, 1, 2, 2, 2, 1, 1, 1, 1, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1],
    [1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1],
    [1, 1, 2, 2, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 2, 2, 1, 1],
    [1, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 1],
    [1, 2, 1, 1, 1, 1, 1, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1, 1, 1, 2, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

//The board Pacman eats from. Always a fresh copy, so a restart gets all its food back.
let cloneMap = (source) => source.map((row) => row.slice())
let map = cloneMap(initialMap)

//The board is narrower than the canvas, so we need to shift it right to centre it.
let mapOffsetX = (canvas.width - initialMap[0].length * oneBlockSize) / 2

let randomCornersForGhosts = [
    { x: 1 * oneBlockSize, y: 1 * oneBlockSize },
    { x: 1 * oneBlockSize, y: (map.length - 2) * oneBlockSize },
    { x: (map[0].length - 2) * oneBlockSize, y: oneBlockSize },
    { x: (map[0].length - 2) * oneBlockSize, y: (map.length - 2) * oneBlockSize, },
];


let gameLoop = () => {
    draw()
    count++
    if (gameState === STATE_PLAYING) {
        update()
    }
}

let update = () => {
    pacman.process()
    pacman.eat()
    for (let i = 0; i < ghosts.length; i++) {
        ghosts[i].process()
    }
    if (pacman.checkGhostCollision()) {
        loseLife()
    }
}

//Losing one life just repositions everyone. Losing the last one ends the game.
let loseLife = () => {
    lives--
    if (lives <= 0) {
        lives = 0
        gameOver()
        return
    }
    createNewPacman()
    createGhosts()
}

let gameOver = () => {
    gameState = STATE_OVER
}

//Clears every trace of the finished game so the next one starts clean.
let startGame = () => {
    score = 0
    lives = startingLives
    map = cloneMap(initialMap)
    createNewPacman()
    createGhosts()
    gameState = STATE_PLAYING
}

let drawGameOver = () => {
    createRect(0, 0, canvas.width, canvas.height, "rgba(0, 0, 0, 0.75)")
    canvasContext.font = "40px VT323";
    canvasContext.fillStyle = "white";
    canvasContext.textAlign = "center";
    canvasContext.fillText("Game Over!", canvas.width / 2, 210)
    if (Math.floor(count / 20) % 2 === 0) {
        canvasContext.fillText("Press Space To Restart", canvas.width / 2, 245)
    }
}

let drawFood = () => {
    for (let i = 0; i < map.length; i++) {
        for (let j = 0; j < map[0].length; j++) {
            if (map[i][j] == 2) {
                createRect(j * oneBlockSize + oneBlockSize / 3, i * oneBlockSize + oneBlockSize / 3, oneBlockSize / 3, oneBlockSize / 3, foodColour)
            }
        }
    }
}

let drawScore = () => {
    canvasContext.font = "40px VT323";
    canvasContext.fillStyle = "white";
    canvasContext.textAlign = "left";
    canvasContext.fillText("Score: " + score, 10, 495);
};

let drawLives = () => {
    let iconSpacing = oneBlockSize + 8;
    let livesX = 320;
    let livesY = 470;

    for (let i = 0; i < lives; i++) {
        canvasContext.drawImage(
            pacmanAnimation,
            2 * oneBlockSize,
            0,
            oneBlockSize,
            oneBlockSize,
            livesX + i * iconSpacing,
            livesY,
            oneBlockSize,
            oneBlockSize
        );
    }
};

let drawGhosts = () => {
    for (let i = 0; i < ghosts.length; i++) {
        ghosts[i].draw();
    }
}


let draw = () => {
    createRect(0, 0, canvas.width, canvas.height, wallInnerColor)
    if (gameState === STATE_START) {
        let img = document.getElementById("startImage")
        let imgWidth = 300
        let imgHeight = 300
        let x = (canvas.width - imgWidth) / 2
        let y = (canvas.height - imgHeight) / 2 - 40
        canvasContext.drawImage(img, x, y, imgWidth, imgHeight)

        canvasContext.font = "40px VT323";
        canvasContext.fillStyle = "white";
        canvasContext.textAlign = "center";
        if (Math.floor(count / 20) % 2 === 0) {
            canvasContext.fillText("Press Space to Start", canvas.width / 2, y + imgHeight)
        }
        return

    }
    canvasContext.save()
    canvasContext.translate(mapOffsetX, 0)
    drawWalls()
    drawFood()
    pacman.draw()
    drawScore()
    drawGhosts()
    drawLives()
    canvasContext.restore()
    if (gameState === STATE_OVER) {
        drawGameOver()
    }
}

let drawWalls = () => {
    for (let i = 0; i < map.length; i++) {
        for (let j = 0; j < map[0].length; j++) {
            if (map[i][j] === 1) { //Drawing a wall at (i,j) if the map cell is 1
                createRect(j * oneBlockSize, i * oneBlockSize, oneBlockSize, oneBlockSize, wallColor);

                if (j > 0 && map[i][j - 1] === 1) {   //drawing a box if the block to the left is also a wall
                    createRect(j * oneBlockSize, i * oneBlockSize + wallOffset, wallSpaceWidth + wallOffset, wallSpaceWidth, wallInnerColor);

                }
                if (j < map[0].length - 1 && map[i][j + 1] === 1) {  //drawing a box if the block to the right is also a wall
                    createRect(j * oneBlockSize + wallOffset, i * oneBlockSize + wallOffset, wallSpaceWidth + wallOffset, wallSpaceWidth, wallInnerColor);

                }
                if (i > 0 && map[i - 1][j] === 1) {   //drawing a box if the block on top is also a wall
                    createRect(j * oneBlockSize + wallOffset, i * oneBlockSize, wallSpaceWidth, wallSpaceWidth + wallOffset, wallInnerColor);

                }
                if (i < map.length - 1 && map[i + 1][j] === 1) {    //drawing a box if the block bellow is also a wall
                    createRect(j * oneBlockSize + wallOffset, i * oneBlockSize + wallOffset, wallSpaceWidth, wallSpaceWidth + wallOffset, wallInnerColor);

                }
            }
        }

    }
}

let createNewPacman = () => {
    if (pacman) {
        pacman.destroy()
    }
    pacman = new Pacman(oneBlockSize, oneBlockSize, oneBlockSize, oneBlockSize, oneBlockSize / 5);
}

let createGhosts = () => {
    ghosts.forEach((ghost) => ghost.destroy());
    ghosts = [];
    for (let i = 0; i < ghostCount; i++) {
        let startX = 9 * oneBlockSize
        let startY = 10 * oneBlockSize
        if (i % 2 === 1) {
            startX += oneBlockSize
            startY += oneBlockSize
        }
        let ghostSpeed = pacman.speed / 2

        let newGhost = new Ghost(
            startX,
            startY,
            oneBlockSize,
            oneBlockSize,
            ghostSpeed,
            ghostImageLocations[i % ghostImageLocations.length].x,
            ghostImageLocations[i % ghostImageLocations.length].y,
            124,
            116,
            6 + i

        )
        ghosts.push(newGhost)
    }
};


createNewPacman()
createGhosts()
gameLoop()

//One loop drives the whole game for the page's lifetime. gameState decides what it does.
let gameInterval = setInterval(gameLoop, 30)

window.addEventListener("keydown", (event) => {
    let key = event.key

    setTimeout(() => {
        if (key === "ArrowLeft" || key === "a") {
            pacman.nextDirection = direction_left;

        } else if (key === "ArrowUp" || key === "w") {

            pacman.nextDirection = direction_up;
        } else if (key == "ArrowRight" || key === "d") {
            pacman.nextDirection = direction_right;
        } else if (key === "ArrowDown" || key === "s") {
            pacman.nextDirection = direction_down;
        } else if (key === " ") {
            if (gameState !== STATE_PLAYING) {
                startGame()
            }
        }

    }, 1)
})