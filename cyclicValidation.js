//Storage
let collectedGraphComponent=[];
let graphComponentMatrix=[];

// for(let i=0;i<rows;i++){
//     let row=[];
//     for(let j=0;j<cols;j++){
//         row.push([]);
//     }
//     graphComponentMatrix.push(row);
// }
// collectedGraphComponent.push(graphComponentMatrix);

function isGraphCyclic(graphComponentMatrix){
    //dependency ->visited and dfs visited(2D array)
    let visited=[];
    let dfsVisited=[];

    for(let i=0;i<rows;i++){
        let visitedRow=[];
        let dfsVisitedRow=[];
        for(let j=0;j<cols;j++){
           visitedRow.push(false);
           dfsVisitedRow.push(false);
        }
        visited.push(visitedRow);
        dfsVisited.push(dfsVisitedRow);
        
    }
    for(let i=0;i<rows;i++){
            for(let j=0;j<cols;j++){
                if(!visited[i][j]){
                    let response =dfsCyclicDetection(graphComponentMatrix,i,j,visited,dfsVisited);
                    if(response) return  [i,j];
                }
            }
        }
        return null;
}
function dfsCyclicDetection(graphComponentMatrix, srow, scol,visited,dfsVisited){
    dfsVisited[srow][scol] = true;
    visited[srow][scol] = true;
    // find the child of row col index

    for ([rid,cid] of graphComponentMatrix[srow][scol]){
        if(!visited[rid][cid]){
           let response = dfsCyclicDetection(graphComponentMatrix,rid,cid,visited,dfsVisited);
           if(response) return true;
        }
        else if(visited[rid][cid]==true && dfsVisited[rid][cid]==true) return true;
    }
    dfsVisited[srow][scol] = false;
    return false;
}   