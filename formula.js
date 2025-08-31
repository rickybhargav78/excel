for(let i=0;i<rows;i++){
    for(let j=0;j<cols;j++){
       let cell = document.querySelector(`.cell[rid="${i}"][cid="${j}"]`);
        cell.addEventListener("blur",(e)=>{
            let address = addressBar.value;
            let [activeCell, cellProp] = activecell(address);
            let enteredData = activeCell.innerText;

            if(enteredData === cellProp.value) return;
            
            cellProp.value=enteredData;
            //if data is modified remove P-c relation,formula
            removeChildFromParent(cellProp.formula);
            cellProp.formula="";
            updateChildrenCells(address);
        })  

    }
}

let formulaBar=document.querySelector(".formula-bar");
formulaBar.addEventListener("keydown",async(e)=>{
    let inputFormula=formulaBar.value;
    if(e.key==="Enter" && inputFormula){   
        

        let address=addressBar.value;
        let [cell,cellProp]=activecell(address);

        //if change in the formula ,break old P-C relation,evalute new formula ,add new p-c relation

        if(inputFormula!==cellProp.formula){
            removeChildFromParent(cellProp.formula);
        }
        addChildToGraphComponent(inputFormula,address);
        //check formula cyclic or not then formula evaluate
        let cyclicResponse=isGraphCyclic(graphComponentMatrix);
        if(cyclicResponse){
            // alert("Your formula is cycic");
            let response=confirm("Your formula is Cyclic. Do you want  to trace your path?");
            while(response){
                //keep on tracking color until user is satiesfied
                 await isGraphCyclicTracePath(graphComponentMatrix,cyclicResponse);
                response=confirm("Your ormula is Cyclic. Do you want  to trace your path?");
            }
            removeChildFromGraphComponent(inputFormula,address);
            return;
        }
          let evaluatedValue=evaluateFormula(inputFormula);

          ///to update UI and cellProp in DB
         setCellUIAndCellProp(evaluatedValue,inputFormula,address);
         addChildToParent(inputFormula);
         console.log(sheetDB);
         updateChildrenCells(address);

    }
})


function addChildToGraphComponent(formula,childAddress){
    let [crid,ccid]=decodeRIDCIDFromAddress(childAddress);
    let encodedFormula=formula.split(" ");
    for(let i=0;i<encodedFormula.length;i++){
        let activeValue=encodedFormula[i].charCodeAt(0);
        if(activeValue>=65 && activeValue<=90){
           let [prid,pcid] = decodeRIDCIDFromAddress(encodedFormula[i]);
           //B1: A1 + 10
           //rid-. i,cid ->j
           graphComponentMatrix[prid][pcid].push([crid,ccid]);
        } 
    }
   
}

function removeChildFromGraphComponent(formula,childAddress){
    let [crid,ccid]=decodeRIDCIDFromAddress(childAddress);
    let encodedFormula=formula.split(" ");

    for(let i=0;i<encodedFormula.length;i++){
        let activeValue=encodedFormula[i].charCodeAt(0);
        if(activeValue>=65 && activeValue<=90){
           let [prid,pcid] = decodeRIDCIDFromAddress(encodedFormula[i]);

           graphComponentMatrix[prid][pcid].pop();
        } 
    }
}

function updateChildrenCells(parentAddress){
    let [parentcell, parentcellProp] = activecell(parentAddress);
    let children=parentcellProp.children;

    for(let i=0;i<children.length;i++){
        let childAddress=children[i];
        let [childCell,childCellProp]=activecell(childAddress);
        let childFormula=childCellProp.formula;

        let evaluatedValue=evaluateFormula(childFormula);
        setCellUIAndCellProp(evaluatedValue,childFormula,childAddress);
        updateChildrenCells(childAddress);
    }

    
}

function addChildToParent(formula){
    let childAddress=addressBar.value;
    let encodedFormula=formula.split(" ");
    for(let i=0;i<encodedFormula.length;i++){
        let activeValue=encodedFormula[i].charCodeAt(0);
        if(activeValue>=65 && activeValue<=90){
            let [parentcell,parentcellProp]=activecell(encodedFormula[i]);
            parentcellProp.children.push(childAddress);
        } 
    }
}

function removeChildFromParent(formula){
    let childAddress=addressBar.value;
    let encodedFormula=formula.split(" ");
    for(let i=0;i<encodedFormula.length;i++){
        let activeValue=encodedFormula[i].charCodeAt(0);
        if(activeValue>=65 && activeValue<=90){
            let [parentcell,parentcellProp]=activecell(encodedFormula[i]);
            let idx=parentcellProp.children.indexOf(childAddress);
            parentcellProp.children.splice(idx,1);
        } 
    }
}

function evaluateFormula(formula){
    let encodedFormula=formula.split(" ");
    console.log(encodedFormula);
    for(let i=0;i<encodedFormula.length;i++){
        let activeValue=encodedFormula[i].charCodeAt(0);
        // console.log(activeValue);
        if(activeValue>=65 && activeValue<=90){
            // console.log(activeValue);
            let [cell,cellProp]=activecell(encodedFormula[i]);
            encodedFormula[i]=cellProp.value;
        } 
    }
    let decodedFormula=encodedFormula.join(" "); 
    console.log(decodedFormula);
    return eval(decodedFormula);
}

function setCellUIAndCellProp(evaluatedValue,formula,address){
    let [cell, cellProp] = activecell(address);
   //UI update
    cell.innerText = evaluatedValue;
    // DB update
    cellProp.value = evaluatedValue;
    cellProp.formula = formula;
}