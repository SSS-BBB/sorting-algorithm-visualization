function calculateTotalWork(workCounts) {
    let totalWork = 0;
    Object.values(workCounts).forEach(count => {
        totalWork += count;
    });
    workCounts["Total work"] = totalWork;
}

function initVisualizeProperty(normalizedArray) {
    const arrayKeys = new Set(
        normalizedArray.map(element => element.key)
    );

    const visualizeProperty = {};

    for (const elementKey of arrayKeys) {
        visualizeProperty[elementKey] = {};
    }

    return visualizeProperty;
}

function initCheckStepProgress(normalizedArray) {
    const barProperty = initVisualizeProperty(normalizedArray);
    barProperty[normalizedArray[0].key].backgroundColor = "greenyellow";

    const stepProgress = {
        currentIndex: 1,
        visualizeProperty: barProperty
    };

    return stepProgress;
}

function updateVisualizeProperty(stepProgress, elementKey, propertyName, value) {
    stepProgress.visualizeProperty = {
        ...stepProgress.visualizeProperty,
        [elementKey]: {
            ...stepProgress.visualizeProperty[elementKey],
            [propertyName]: value
        }
    };
}

function checkSortStep(normalizedArray, stepProgress) {
    // check sorting 1 step at a time to be able visualize each steps with delay
    // step progress contains the current index to check whether the array at current index and thex next index is sorted correctly
    // step progress also contains visualize property which will have element key as a key and color as a value
    const currentIndex = stepProgress.currentIndex;

    if (currentIndex <= 0 || currentIndex > normalizedArray.length - 1) {
        console.log("Step progress index is out of array's bound. Unable to proceed the next check step.");
        return;
    }

    let checkDone = false;
    if (normalizedArray[currentIndex].value >= normalizedArray[currentIndex - 1].value) {
        updateVisualizeProperty(stepProgress, normalizedArray[currentIndex].key, "backgroundColor", "greenyellow");
        if (currentIndex === normalizedArray.length - 1) {
            checkDone = true;
        }
    }
    else {
        updateVisualizeProperty(stepProgress, normalizedArray[currentIndex].key, "backgroundColor", "red");
        checkDone = true;
    }

    stepProgress.currentIndex++;

    return checkDone;
}

export { initCheckStepProgress, checkSortStep };

function swap(array, pos1, pos2) {
    const temp = array[pos1];
    array[pos1] = array[pos2];
    array[pos2] = temp;
}

function instantBubbleSort(normalizedArray) {
    const sortedArray = [...normalizedArray];

    // work count object
    const workCount = {
        Comparison: 0,
        Swap: 0
    }

    // start sorting!
    const startTime = Date.now();
    const loopCountLimit = 1000;
    let hasSwapped;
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
    while (hasSwapped && loopCount <= loopCountLimit);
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