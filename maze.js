//Builds a random, fully connected maze the same size as the hand made map.
//Corridors are carved on the odd numbered rows and columns, which keeps every
//corridor one cell wide with a solid wall between neighbours.
let generateMap = (rows, cols) => {
    let generated = []
    for (let i = 0; i < rows; i++) {
        generated.push(new Array(cols).fill(wallCell)
        )
    }

    let onLattice = (c, r) => c >= 1 && c <= cols - 2 && r >= 1 && r <= rows - 2 && c % 2 === 1 && r % 2 === 1
    let visited = {}
    let visitKey = (c, r) => c + "," + r

    //Depth first carving. Every cell it reaches is reachable from the start, so
    //the finished maze is always solvable.
    let stack = [[1, 1]]
    visited[visitKey(1, 1)] = true
    generated[1][1] = foodCell

    while (stack.length > 0) {
        let [c, r] = stack[stack.length - 1]
        let unvisited = [[c, r - 2], [c, r + 2], [c - 2, r], [c + 2, r]].filter(
            ([nc, nr]) => onLattice(nc, nr) && !visited[visitKey(nc, nr)]
        )

        if (unvisited.length === 0) {
            stack.pop()
            continue
        }

        let [nc, nr] = unvisited[Math.floor(Math.random() * unvisited.length)]
        generated[(r + nr) / 2][(c + nc) / 2] = foodCell
        generated[nr][nc] = foodCell
        visited[visitKey(nc, nr)] = true
        stack.push([nc, nr])
    }

    braidDeadEnds(generated, rows, cols, onLattice)
    clearGhostHouse(generated)
    return generated
}

//Plain carving leaves dead ends, which are miserable to be chased into. Opening one
//extra wall at each dead end turns them into loops. It only ever removes walls, so
//the maze stays connected.
let braidDeadEnds = (generated, rows, cols, onLattice) => {
    for (let r = 1; r <= rows - 2; r += 2) {
        for (let c = 1; c <= cols - 2; c += 2) {
            let exits = [[c, r - 1], [c, r + 1], [c - 1, r], [c + 1, r]].filter(
                ([wc, wr]) => generated[wr][wc] !== wallCell
            )
            if (exits.length > 1) {
                continue
            }

            let closed = [
                { target: [c, r - 2], wall: [c, r - 1] },
                { target: [c, r + 2], wall: [c, r + 1] },
                { target: [c - 2, r], wall: [c - 1, r] },
                { target: [c + 2, r], wall: [c + 1, r] },
            ].filter(
                (option) => onLattice(option.target[0], option.target[1]) &&
                    generated[option.wall[1]][option.wall[0]] === wallCell
            )
            if (closed.length === 0) {
                continue
            }

            let opened = closed[Math.floor(Math.random() * closed.length)]
            generated[opened.wall[1]][opened.wall[0]] = foodCell
        }
    }
}

//The ghosts spawn in a 2x2 block, so it has to be open. It is left foodless so
//Pacman never has to walk into the ghosts to finish a level. The block touches
//lattice cell (9, 11), which is always carved, so it joins the rest of the maze.
let clearGhostHouse = (generated) => {
    for (let r = ghostHouseRow; r <= ghostHouseRow + 1; r++) {
        for (let c = ghostHouseCol; c <= ghostHouseCol + 1; c++) {
            generated[r][c] = emptyCell
        }
    }
}
