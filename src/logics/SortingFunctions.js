function calculateTotalWork(workCounts) {
    let totalWork = 0;
    Object.values(workCounts).forEach(count => {
        totalWork += count;
    });
    workCounts["Total work"] = totalWork;
}

function swap(array, pos1, pos2) {
    const temp = array[pos1];
    array[pos1] = array[pos2];
    array[pos2] = temp;
}

function instantBubbleSort(normalizedArray) {
    const sortedArray = normalizedArray;

    // work count object
    const workCount = {
        Comparison: 0,
        Swap: 0
    }

    // start sorting!
    const startTime = Date.now();
    const loopCountLimit = 1000;
    let hasSwapped = false;
    let loopCount = 0;
    do {
        hasSwapped = false;
        for (let i = 1; i < sortedArray.length; i++) {
            workCount["Comparison"]++;
            if (sortedArray[i - 1].value > sortedArray[i].value) {
                swap(sortedArray, i - 1, i);
                workCount["Swap"]++;
                hasSwapped = true;
            }
        }
        loopCount++;
    }
    while (hasSwapped || loopCount > loopCountLimit);
    const endTime = Date.now();
    const elapsedTime = endTime - startTime;

    if (loopCount > loopCountLimit) {
        console.log("Loop count has exceeded the limit. the array might not be sorted.");
    }

    calculateTotalWork(workCount);
    return { sortedArray, workCount, elapsedTime };
}

function getInstantSortingFunctionFromID(algorithmID) {
    let sortingFunction = null;
    switch (algorithmID) {
        case "bubble-sort":
            sortingFunction = instantBubbleSort;
            break;
    }

    return sortingFunction;
}

export { getInstantSortingFunctionFromID }