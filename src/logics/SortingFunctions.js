function calculateTotalWork(workCounts) {
    let totalWork = 0;
    Object.values(workCounts).forEach(count => {
        totalWork += count;
    });
    workCounts["Total work"] = totalWork;
}

function getTotalWorkCount(workCounts) {
    // calculate total work count without updating
    let totalWork = 0;
    Object.values(workCounts).forEach(count => {
        totalWork += count;
    });
    return totalWork;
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
    if (normalizedArray[currentIndex].valueToCompare >= normalizedArray[currentIndex - 1].valueToCompare) {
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
            if (sortedArray[i - 1].valueToCompare > sortedArray[i].valueToCompare) {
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

function instantInsertionSort(normalizedArray) {
    const sortedArray = [...normalizedArray];

    // work count
    const workCount = {
        Comparison: 0,
        Swap: 0
    }

    // insertion sort
    const startTime = Date.now();
    for (let i = 1; i < sortedArray.length; i++) {
        for (let j = i; j > 0; j--) {
            workCount.Comparison++;
            if (sortedArray[j - 1].valueToCompare > sortedArray[j].valueToCompare) {
                swap(sortedArray, j - 1, j);
                workCount.Swap++;
            }
            else {
                break;
            }
        }
    }
    const endTime = Date.now();
    const elapsedTime = endTime - startTime;

    calculateTotalWork(workCount);
    return { sortedArray, workCount, elapsedTime };
}

function instantSelectionSort(normalizedArray) {
    // find the minimum element of unsorted sub list and add it to the last element of sorted sub list
    const sortedArray = [...normalizedArray];

    // work count
    const workCount = {
        Comparison: 0,
        Swap: 0
    }

    // selection sort
    const startTime = Date.now();
    for (let i = 0; i < sortedArray.length - 1; i++) {
        let minIndex = i;
        for (let j = minIndex + 1; j < sortedArray.length; j++) {
            // find minimum from unsorted sub list
            workCount.Comparison++;
            if (sortedArray[j].valueToCompare < sortedArray[minIndex].valueToCompare) {
                minIndex = j;
            }
        }

        // swap if minIndex is not the same
        if (minIndex !== i) {
            workCount.Swap++;
            swap(sortedArray, i, minIndex);
        }
    }
    const endTime = Date.now();
    const elapsedTime = endTime - startTime;

    calculateTotalWork(workCount);
    return { sortedArray, workCount, elapsedTime };
}

function instantMergeSort(normalizedArray) {
    // merge sorted sublist
    const toSortArray = [...normalizedArray];

    // work count
    const workCount = {
        Comparison: 0,
        Write: 0
    }

    const startTime = Date.now();
    const sortedArray = mergeSortRecursive(toSortArray, workCount);
    const endTime = Date.now();

    const elapsedTime = endTime - startTime;
    calculateTotalWork(workCount);
    return { sortedArray, workCount, elapsedTime };
}

// merge sort recursion for instant merge sort
function mergeSortRecursive(array, workCount) {
    // Base case is when the array's length is 1
    const size = array.length;
    if (size <= 1) {
        return array;
    }

    // copy orginal array to left and right array
    let leftArray = [];
    let rightArray = [];
    const middleIndex = size / 2;
    for (let i = 0; i < size; i++) {
        if (i < middleIndex) {
            leftArray.push(array[i]);
        }
        else {
            rightArray.push(array[i]);
        }
        workCount.Write++;
    }

    leftArray = mergeSortRecursive(leftArray, workCount);
    rightArray = mergeSortRecursive(rightArray, workCount);
    return mergeTwoArray(leftArray, rightArray, workCount);
}

function mergeTwoArray(leftArray, rightArray, workCount) {
    // merge and sort from two sorted array
    const sortedArray = [];
    let leftIndex = 0;
    let rightIndex = 0;
    while (leftIndex < leftArray.length && rightIndex < rightArray.length) {
        if (leftArray[leftIndex].valueToCompare <= rightArray[rightIndex].valueToCompare) {
            sortedArray.push(leftArray[leftIndex]);
            leftIndex++;
        }
        else {
            sortedArray.push(rightArray[rightIndex]);
            rightIndex++;
        }
        workCount.Comparison++;
        workCount.Write++;
    }

    // either left or right array is empty
    // add the rest of the elements from either left or right array to sorted array
    while (leftIndex < leftArray.length) {
        sortedArray.push(leftArray[leftIndex]);
        leftIndex++;
        workCount.Write++;
    }

    while (rightIndex < rightArray.length) {
        sortedArray.push(rightArray[rightIndex]);
        rightIndex++;
        workCount.Write++;
    }

    return sortedArray;
}

function getInstantSortingFunctionFromID(algorithmID) {
    let sortingFunction = null;
    switch (algorithmID) {
        case "bubble-sort":
            sortingFunction = instantBubbleSort;
            break;
        case "insertion-sort":
            sortingFunction = instantInsertionSort;
            break;
        case "selection-sort":
            sortingFunction = instantSelectionSort;
            break;
        case "merge-sort":
            sortingFunction = instantMergeSort;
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
    visualizeProperty[updatedArray[currentIndex - 1].key].backgroundColor = compareBackgroundColor;
    visualizeProperty[updatedArray[currentIndex - 1].key].color = compareColor;
    visualizeProperty[updatedArray[currentIndex].key].backgroundColor = compareBackgroundColor;
    visualizeProperty[updatedArray[currentIndex].key].color = compareColor;

    if (stepProgress.currentStep === "compare") {
        updateWorkCount(stepProgress, "Comparison", stepProgress.workCount["Comparison"] + 1);
        if (updatedArray[currentIndex - 1].valueToCompare > updatedArray[currentIndex].valueToCompare) {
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
            // done sorting
            stepProgress.sortingFinished = true;
            const totalWork = getTotalWorkCount(stepProgress.workCount);
            updateWorkCount(stepProgress, "Total", totalWork);
        }
    }

    return { updatedArray, visualizeProperty };
}

function initInsertionSortStepProgress() {
    const initIndex = 1;
    return {
        startTime: Date.now(),
        currentIndex: initIndex,
        lastPartialSortedIndex: 0,
        currentStep: "compare", // compare, swap
        hasSwapped: false,
        sortingFinished: false,
        workCount: {
            Comparison: 0,
            Swap: 0
        }
    };
}

function insertionSortStep(normalizedArray, stepProgress) {
    const updatedArray = [...normalizedArray];
    const visualizeProperty = initVisualizeProperty(updatedArray);

    // check
    if (!stepProgress) {
        console.log("Unable to proceed insertion sort step without step progress.");
        return { updatedArray, visualizeProperty };
    }

    if (stepProgress.sortingFinished) {
        return { updatedArray, visualizeProperty };
    }

    const currentIndex = stepProgress.currentIndex;
    if (currentIndex < 0 || currentIndex > normalizedArray.length - 1) {
        console.log("Current index is out of array's bound. Unable to proceed insertion sort step.");
        return { updatedArray, visualizeProperty };
    }

    const lastPartialSortedIndex = stepProgress.lastPartialSortedIndex
    if (lastPartialSortedIndex < 0 || lastPartialSortedIndex > normalizedArray.length - 1) {
        console.log("Last partial sorted index is out of array's bound. Unable to proceed insertion sort step.");
        return { updatedArray, visualizeProperty };
    }

    // color
    const compareBackgroundColor = "var(--secondary-color)";
    const compareColor = "var(--secondary-font-color)";
    const partialBackgroundColor = "greenyellow";
    const partialColor = "black";

    // insertion sort step
    // change color for elements that are in partial sorted array
    for (let i = 0; i <= lastPartialSortedIndex; i++) {
        const elementKey = updatedArray[i].key;
        visualizeProperty[elementKey].backgroundColor = partialBackgroundColor;
        visualizeProperty[elementKey].color = partialColor;
    }

    if (stepProgress.currentStep === "compare") {
        // update visualize property
        if (currentIndex > 0) {
            visualizeProperty[updatedArray[currentIndex - 1].key].backgroundColor = compareBackgroundColor;
            visualizeProperty[updatedArray[currentIndex - 1].key].color = compareColor;

            // update work count only when current index is not 0
            updateWorkCount(stepProgress, "Comparison", stepProgress.workCount["Comparison"] + 1);
        }
        visualizeProperty[updatedArray[currentIndex].key].backgroundColor = compareBackgroundColor;
        visualizeProperty[updatedArray[currentIndex].key].color = compareColor;

        // swap to the first element of the array
        // or current element is in the correct position in partial sorted array
        if (currentIndex === 0 || updatedArray[currentIndex - 1].valueToCompare <= updatedArray[currentIndex].valueToCompare) {
            // no need to swap, increase last partial sorted index and compare the next element that's not in partial sorted array
            stepProgress.lastPartialSortedIndex++;

            // new element has been added to partial sorted array
            stepProgress.currentIndex = stepProgress.lastPartialSortedIndex + 1;

            // check sorting finished
            if (stepProgress.currentIndex === updatedArray.length) {
                stepProgress.sortingFinished = true;
                const totalWork = getTotalWorkCount(stepProgress.workCount);
                updateWorkCount(stepProgress, "Total", totalWork);
            }
            else {
                stepProgress.currentStep = "compare";
            }
        }

        // compare current element to its previous element (current index - 1)
        else if (updatedArray[currentIndex - 1].valueToCompare > updatedArray[currentIndex].valueToCompare) {
            // need swap
            stepProgress.currentStep = "swap";
        }
    }

    else if (stepProgress.currentStep === "swap") {
        // swap current element with its previous element
        // currentIndex 0 is already checked in "compare" step
        visualizeProperty[updatedArray[currentIndex - 1].key].backgroundColor = compareBackgroundColor;
        visualizeProperty[updatedArray[currentIndex - 1].key].color = compareColor;
        visualizeProperty[updatedArray[currentIndex].key].backgroundColor = compareBackgroundColor;
        visualizeProperty[updatedArray[currentIndex].key].color = compareColor;
        swap(updatedArray, currentIndex - 1, currentIndex);
        updateWorkCount(stepProgress, "Swap", stepProgress.workCount["Swap"] + 1);
        stepProgress.currentIndex = currentIndex - 1;
        stepProgress.currentStep = "compare";
    }

    return { updatedArray, visualizeProperty };
}

function initSelectionSortStepProgress() {
    return {
        startTime: Date.now(),
        currentIndex: 1, // current index to compare to find min index
        minIndex: 0,
        lastPartialSortedIndex: -1,
        currentStep: "compare", // compare, swap
        sortingFinished: false,
        workCount: {
            Comparison: 0,
            Swap: 0
        }
    };
}

function selectionSortStep(normalizedArray, stepProgress) {
    const updatedArray = [...normalizedArray];
    const visualizeProperty = initVisualizeProperty(updatedArray);

    // check
    if (!stepProgress) {
        console.log("Unable to proceed selection sort step without step progress.");
        return { updatedArray, visualizeProperty };
    }

    if (stepProgress.sortingFinished) {
        return { updatedArray, visualizeProperty };
    }

    const currentIndex = stepProgress.currentIndex;
    if (currentIndex < 0 || currentIndex > normalizedArray.length - 1) {
        console.log("Current index is out of array's bound. Unable to proceed selection sort step.");
        return { updatedArray, visualizeProperty };
    }

    const lastPartialSortedIndex = stepProgress.lastPartialSortedIndex
    if (lastPartialSortedIndex < -1 || lastPartialSortedIndex >= normalizedArray.length - 1) {
        console.log("Last partial sorted index is out of array's bound. Unable to proceed selection sort step.");
        return { updatedArray, visualizeProperty };
    }

    // colors
    const minBackgroundColor = "blue";
    const sortedBackgroundColor = "greenyellow";
    const compareBackgroundColor = "var(--secondary-color)";

    const minColor = "white";
    const sortedColor = "black";
    const compareColor = "var(--secondary-font-color)";

    // show partial sorted list
    for (let i = 0; i <= lastPartialSortedIndex; i++) {
        const elementKey = updatedArray[i].key;
        visualizeProperty[elementKey].backgroundColor = sortedBackgroundColor;
        visualizeProperty[elementKey].color = sortedColor;
    }

    // show minimum element
    const minIndex = stepProgress.minIndex;
    visualizeProperty[updatedArray[minIndex].key].backgroundColor = minBackgroundColor;
    visualizeProperty[updatedArray[minIndex].key].color = minColor;

    if (stepProgress.currentStep === "compare") {
        visualizeProperty[updatedArray[currentIndex].key].backgroundColor = compareBackgroundColor;
        visualizeProperty[updatedArray[currentIndex].key].color = compareColor;

        stepProgress.workCount.Comparison++;
        if (updatedArray[currentIndex].valueToCompare < updatedArray[minIndex].valueToCompare) {
            stepProgress.minIndex = currentIndex;
        }

        stepProgress.currentIndex++;

        if (stepProgress.currentIndex >= updatedArray.length) {
            stepProgress.currentIndex = stepProgress.lastPartialSortedIndex + 1;
            stepProgress.currentStep = "swap";
        }
    }

    else if (stepProgress.currentStep === "swap") {
        stepProgress.lastPartialSortedIndex++;
        if (stepProgress.minIndex !== stepProgress.lastPartialSortedIndex) {
            stepProgress.workCount.Swap++;
            swap(updatedArray, stepProgress.lastPartialSortedIndex, stepProgress.minIndex);
        }

        if (stepProgress.lastPartialSortedIndex === updatedArray.length - 2) {
            // unsorted partial list has only 1 element left, so there's no need to do anymore sorting
            stepProgress.sortingFinished = true;
            const totalWork = getTotalWorkCount(stepProgress.workCount);
            updateWorkCount(stepProgress, "Total", totalWork);
        }
        else {
            stepProgress.minIndex = stepProgress.lastPartialSortedIndex + 1;
            stepProgress.currentIndex = stepProgress.minIndex + 1;
            stepProgress.currentStep = "compare";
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
        case "insertion-sort":
            stepSortingFunction = insertionSortStep;
            initSortingStepProgress = initInsertionSortStepProgress;
            break;
        case "selection-sort":
            stepSortingFunction = selectionSortStep;
            initSortingStepProgress = initSelectionSortStepProgress;
            break;
    }

    return { stepSortingFunction, initSortingStepProgress };
}

export { getStepSortingFunctionFromID }