function colorPromise() {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve();
        }, 1000);
    });
}

async function isGraphCyclicTracePath(graphComponentMatrix, cyclicResponse) {
    let [srow, scol] = cyclicResponse;
    let visited = [];
    let dfsVisited = [];

    for (let i = 0; i < rows; i++) {
        let visitedRow = [];
        let dfsVisitedRow = [];
        for (let j = 0; j < cols; j++) {
            visitedRow.push(false);
            dfsVisitedRow.push(false);
        }
        visited.push(visitedRow);
        dfsVisited.push(dfsVisitedRow);
    }

    let response = await dfsCyclicDetectionTracePath(
        graphComponentMatrix,
        srow,
        scol,
        visited,
        dfsVisited
    );

    return response;
}

async function dfsCyclicDetectionTracePath(graphComponentMatrix, srow, scol, visited, dfsVisited) {
    visited[srow][scol] = true;
    dfsVisited[srow][scol] = true;

    let cell = document.querySelector(`.cell[rid="${srow}"][cid="${scol}"]`);
    cell.style.backgroundColor = "lightblue";
    await colorPromise();

    for (let [rid, cid] of graphComponentMatrix[srow][scol]) {
        if (!visited[rid][cid]) {
            let response = await dfsCyclicDetectionTracePath(graphComponentMatrix, rid, cid, visited, dfsVisited);
            if (response) {
                let nextCell = document.querySelector(`.cell[rid="${rid}"][cid="${cid}"]`);
                nextCell.style.backgroundColor = "transparent";
                await colorPromise();
                return true;
            }
        } else if (visited[rid][cid] && dfsVisited[rid][cid]) {
            let cycleCell = document.querySelector(`.cell[rid="${rid}"][cid="${cid}"]`);
            cycleCell.style.backgroundColor = "lightsalmon";
            await colorPromise();
            cycleCell.style.backgroundColor = "transparent";
            await colorPromise();
            return true;
        }
    }

    dfsVisited[srow][scol] = false;
    return false;
}
