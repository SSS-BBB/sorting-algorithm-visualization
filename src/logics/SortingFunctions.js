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

function updateWorkCount(stepProgress, propertyName, value) {
    stepProgress.workCount = {
        ...stepProgress.workCount,
        [propertyName]: value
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

// Instant Sorts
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

// Step Sorts
// Doing 1 step of sorting to visualize the algorithm

function initBubbleSortStepProgress() {
    const initIndex = 1;
    return {
        startTime: Date.now(),
        currentIndex: initIndex,
        currentStep: "compare", // or swap
        hasSwapped: false,
        sortingFinished: false,
        workCount: {
            Comparison: 0,
            Swap: 0
        }
    };
}

function bubbleSortStep(normalizedArray, stepProgress) {
    const updatedArray = [...normalizedArray];
    const visualizeProperty = initVisualizeProperty(updatedArray);

    if (!stepProgress) {
        console.log("Unable to proceed bubble sort step without step progress.");
        return { updatedArray, visualizeProperty };
    }

    if (stepProgress.sortingFinished) {
        return { updatedArray, visualizeProperty };
    }

    const currentIndex = stepProgress.currentIndex;
    if (currentIndex < 1 || currentIndex > normalizedArray.length - 1) {
        console.log("Current index is out of array's bound. Unable to proceed bubble sort step.");
        return { updatedArray, visualizeProperty };
    }

    const compareBackgroundColor = "var(--secondary-color)";
    const compareColor = "var(--secondary-font-color)";

    // start bubble sort step
    updateWorkCount(stepProgress, "Comparison", stepProgress.workCount["Comparison"] + 1);
    visualizeProperty[updatedArray[currentIndex - 1].key].backgroundColor = compareBackgroundColor;
    visualizeProperty[updatedArray[currentIndex - 1].key].color = compareColor;
    visualizeProperty[updatedArray[currentIndex].key].backgroundColor = compareBackgroundColor;
    visualizeProperty[updatedArray[currentIndex].key].color = compareColor;
    
    if (stepProgress.currentStep === "compare") {
        if (updatedArray[currentIndex - 1].value > updatedArray[currentIndex].value) {
            stepProgress.currentStep = "swap";
        }
        else {
            stepProgress.currentIndex++;
        }
    }

    else if (stepProgress.currentStep === "swap") {
        // swap
        swap(updatedArray, currentIndex - 1, currentIndex);
        updateWorkCount(stepProgress, "Swap", stepProgress.workCount["Swap"] + 1);
        stepProgress.hasSwapped = true;
        stepProgress.currentIndex++;
        stepProgress.currentStep = "compare";
    }

    if (stepProgress.currentIndex === updatedArray.length) {
        if (stepProgress.hasSwapped) {
            stepProgress.currentIndex = 1;
            stepProgress.hasSwapped = false;
        }
        else {
            stepProgress.sortingFinished = true;
        }
    }

    return { updatedArray, visualizeProperty };
}

function getStepSortingFunctionFromID(algorithmID) {
    let stepSortingFunction = null;
    let initSortingStepProgress = null;
    switch (algorithmID) {
        case "bubble-sort":
            stepSortingFunction = bubbleSortStep;
            initSortingStepProgress = initBubbleSortStepProgress;
            break;
    }

    return { stepSortingFunction, initSortingStepProgress };
}

export { getStepSortingFunctionFromID }