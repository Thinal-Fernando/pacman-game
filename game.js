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
const STATE_WON = 3
let gameState = STATE_START

//What the numbers in a map mean.
const emptyCell = 0
const wallCell = 1
const foodCell = 2

//Where createGhosts puts the ghosts. The generator keeps this block open.
const ghostHouseCol = 9
const ghostHouseRow = 10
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
let level = 1
let pelletsRemaining = 0
//How long the level complete banner shows before the next maze loads.
let levelBannerFrames = 50
let levelBannerEndsAt = 0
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

let countPellets = (board) => board.reduce(
    (total, row) => total + row.filter((cell) => cell === foodCell).length, 0
)

let loadMap = (board) => {
    map = board
    pelletsRemaining = countPellets(board)
}

//The board is narrower than the canvas, so we need to shift it right to centre it.
let mapOffsetX = (canvas.width - initialMap[0].length * oneBlockSize) / 2
let boardWidth = initialMap[0].length * oneBlockSize
let boardHeight = initialMap.length * oneBlockSize

//The strip under the board is all the room the HUD gets, so everything in it is
//laid out from measured text widths. Nothing may spill upwards onto the board.
let hudFontSizes = [26, 22, 18, 15]
let hudFont = hudFontSizes[0] + "px VT323"
let hudBaseline = boardHeight + 32
let hudGap = 14
let livesIconSpacing = oneBlockSize + 4
//Space is reserved for a full set of lives so the level text never shifts as lives are lost.
let livesAreaWidth = startingLives * livesIconSpacing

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
    } else if (gameState === STATE_WON && count >= levelBannerEndsAt) {
        nextLevel()
    }
}

let update = () => {
    pacman.process()
    pacman.eat()
    if (pelletsRemaining <= 0) {
        winLevel()
        return
    }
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

let winLevel = () => {
    gameState = STATE_WON
    levelBannerEndsAt = count + levelBannerFrames
}

//Every level after the hand made first one is randomly generated.
let nextLevel = () => {
    level++
    loadMap(generateMap(initialMap.length, initialMap[0].length))
    createNewPacman()
    createGhosts()
    gameState = STATE_PLAYING
}

//Clears every trace of the finished game so the next one starts clean.
let startGame = () => {
    score = 0
    lives = startingLives
    level = 1
    loadMap(cloneMap(initialMap))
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

let drawLevelComplete = () => {
    createRect(0, 0, canvas.width, canvas.height, "rgba(0, 0, 0, 0.75)")
    canvasContext.font = "40px VT323";
    canvasContext.fillStyle = "white";
    canvasContext.textAlign = "center";
    canvasContext.fillText("Level " + level + " Complete!", canvas.width / 2, 210)
    canvasContext.fillText("Get Ready...", canvas.width / 2, 245)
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

//Picks the largest HUD size whose text still fits beside the lives icons. Measuring
//instead of assuming means the text can never grow into the icons or onto the board,
//whatever the font's real character width turns out to be.
let fitHudFont = () => {
    let available = boardWidth - livesAreaWidth - hudGap * 2
    for (let size of hudFontSizes) {
        canvasContext.font = size + "px VT323"
        let needed = canvasContext.measureText("Score: " + score).width +
            canvasContext.measureText("Level: " + level).width
        if (needed <= available) {
            return size + "px VT323"
        }
    }
    return hudFontSizes[hudFontSizes.length - 1] + "px VT323"
}

let drawScore = () => {
    canvasContext.font = hudFont;
    canvasContext.fillStyle = "white";
    canvasContext.textAlign = "left";
    canvasContext.fillText("Score: " + score, 0, hudBaseline);
};

let drawLevel = () => {
    canvasContext.font = hudFont;
    canvasContext.fillStyle = "white";
    canvasContext.textAlign = "right";
    canvasContext.fillText("Level: " + level, boardWidth - livesAreaWidth - hudGap, hudBaseline);
};

let drawLives = () => {
    let iconSpacing = livesIconSpacing;
    let livesX = boardWidth - lives * iconSpacing;
    let livesY = boardHeight + 12;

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
    hudFont = fitHudFont()
    canvasContext.save()
    canvasContext.translate(mapOffsetX, 0)
    drawWalls()
    drawFood()
    pacman.draw()
    drawScore()
    drawLevel()
    drawGhosts()
    drawLives()
    canvasContext.restore()
    if (gameState === STATE_OVER) {
        drawGameOver()
    }
    if (gameState === STATE_WON) {
        drawLevelComplete()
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


loadMap(map)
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
            if (gameState === STATE_WON) {
                nextLevel()
            } else if (gameState !== STATE_PLAYING) {
                startGame()
            }
        }

    }, 1)
})