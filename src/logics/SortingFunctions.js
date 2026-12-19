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
    const middleIndex = Math.floor(size / 2);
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

// Heap sort
function getHeapLeftChildIndex(index) {
    return 2 * index + 1;
}

function getHeapRightChildIndex(index) {
    return 2 * index + 2;
}

function getHeapParentIndex(index) {
    return Math.floor((index - 1) / 2);
}

function instantHeapsort(normalizedArray) {
    const sortedArray = [...normalizedArray];

    // work count
    const workCount = {
        Comparison: 0,
        Swap: 0
    }

    const startTime = Date.now();
    const length = sortedArray.length;

    // to create the heap start from the parent of the last element
    let startIndex = Math.floor(length / 2);
    let endIndex = length; // array is sorted from end index to the end of the array

    while (endIndex > 1) {
        if (startIndex > 0) {
            // create a heap from the array
            startIndex--;
        }
        else {
            // damage the heap
            endIndex--;
            swap(sortedArray, 0, endIndex);
            workCount.Swap++;
        }
        // sift down
        let rootIndex = startIndex;
        while (getHeapLeftChildIndex(rootIndex) < endIndex) {
            const leftIndex = getHeapLeftChildIndex(rootIndex);
            const rightIndex = getHeapRightChildIndex(rootIndex);
            let childMaxIndex = leftIndex;
            // get maximum of two children
            if (rightIndex < endIndex) {
                workCount.Comparison++;
                if (sortedArray[rightIndex].valueToCompare > sortedArray[childMaxIndex].valueToCompare) {
                    childMaxIndex = rightIndex;
                }
            }

            // check with root
            workCount.Comparison++;
            if (sortedArray[childMaxIndex].valueToCompare > sortedArray[rootIndex].valueToCompare) {
                swap(sortedArray, rootIndex, childMaxIndex);
                workCount.Swap++;
                rootIndex = childMaxIndex;
            }
            else {
                // don't need to go further down, assuming that the other parts of the array is already a heap.
                break;
            }
        }
    }

    const endTime = Date.now();
    const elapsedTime = endTime - startTime;
    calculateTotalWork(workCount);
    return { sortedArray, workCount, elapsedTime };
}

// Quick sort
function instantQuickSort(normalizedArray) {
    const sortedArray = [...normalizedArray];

    // work count
    const workCount = {
        Comparison: 0,
        Swap: 0
    }

    const startTime = Date.now();
    quickSortRecursive(sortedArray, 0, sortedArray.length - 1, workCount);
    const endTime = Date.now();
    const elapsedTime = endTime - startTime;
    calculateTotalWork(workCount);
    return { sortedArray, workCount, elapsedTime };
}

function quickSortRecursive(array, lowerBound, higherBound, workCount) {
    if (lowerBound >= higherBound || lowerBound < 0) {
        return;
    }

    // get pivot index after partition
    const pivotIndex = partition(array, lowerBound, higherBound, workCount);

    quickSortRecursive(array, lowerBound, pivotIndex - 1, workCount);
    quickSortRecursive(array, pivotIndex + 1, higherBound, workCount);
}

function partition(array, lowerBound, higherBound, workCount) {
    // divide arrays into two sub list
    // the first sub list is the list that all elements are less than or equal to pivot
    // the second is the list that all elements are greater than pivot
    const pivot = array[higherBound].valueToCompare; // choose last element to be the pivot

    let pivotIndex = lowerBound;

    // first element to 1 element before the last element
    for (let i = lowerBound; i < higherBound; i++) {
        workCount.Comparison++;
        if (array[i].valueToCompare <= pivot) {
            // make sure that all elements before pivot index are less than or equal to pivot
            swap(array, pivotIndex, i);
            pivotIndex++;
            workCount.Swap++;
        }
    }

    // make the pivot be at the pivot index
    swap(array, pivotIndex, higherBound);
    workCount.Swap++;
    return pivotIndex;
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
        case "heap-sort":
            sortingFunction = instantHeapsort;
            break;
        case "quick-sort":
            sortingFunction = instantQuickSort;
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

function initMergeSortStepProgress() {
    return {
        startTime: Date.now(),
        currentIndex: 0,
        sortingFinished: false,
        currentNode: null, // point to node array
        mergeLeftRight: false,
        leftIndex: 0,
        rightIndex: 0,
        addToCurrent: null,
        workCount: {
            Comparison: 0,
            Write: 0
        }
    };
}

function mergeSortStep(normalizedArray, stepProgress) {
    const updatedArray = [...normalizedArray];
    const visualizeProperty = initVisualizeProperty(updatedArray);

    // check
    if (!stepProgress) {
        console.log("Unable to proceed merge sort step without step progress.");
        return { updatedArray, visualizeProperty };
    }

    if (stepProgress.sortingFinished) {
        return { updatedArray, visualizeProperty };
    }

    let currentIndex = stepProgress.currentIndex;
    if (currentIndex < 0 || currentIndex > normalizedArray.length - 1) {
        console.log("Current index is out of array's bound. Unable to proceed merge sort step.");
        return { updatedArray, visualizeProperty };
    }

    // init node array if its array does not exist
    if (!stepProgress.currentNode) {
        if (updatedArray.length <= 1) {
            // bro why would you sort this array
            // there is only 1 element, so it's already sorted.
            stepProgress.sortingFinished = true;
            return { updatedArray, visualizeProperty };
        }

        // node array has array which is its array, left and right node array which are its children node which are also nodeArray
        stepProgress.currentNode = {
            array: updatedArray,
            startIndex: 0, endIndex: updatedArray.length - 1,
            left: null, right: null,
            isSorted: false,
            parentNode: null
        }
    }

    if (stepProgress.currentNode.isSorted) {
        // root node
        if (!stepProgress.currentNode.parentNode) {
            // sorting finished
            stepProgress.sortingFinished = true;
            const totalWork = getTotalWorkCount(stepProgress.workCount);
            updateWorkCount(stepProgress, "Total", totalWork);
            return { updatedArray, visualizeProperty };
        }

        // if current node is sorted, jump back to its parent
        stepProgress.currentNode = stepProgress.currentNode.parentNode;
        stepProgress.currentIndex = 0;
        currentIndex = stepProgress.currentIndex;

        if (!stepProgress.currentNode.right.isSorted) {
            // right node has not been sorted, sort this node before merge them together
            stepProgress.currentNode = stepProgress.currentNode.right;
        }

        else if (!stepProgress.currentNode.left.isSorted) {
            // left node has not been sorted, sort this node before merge them together
            stepProgress.currentNode = stepProgress.currentNode.left;
        }

        else {
            // both nodes are sorted, merge these two to current node
            stepProgress.currentNode.array = [];
            stepProgress.mergeLeftRight = true;
            stepProgress.leftIndex = 0;
            stepProgress.rightIndex = 0;
        }
    }

    // init left and right node array from current node if not exist
    if (!stepProgress.currentNode.left) {
        stepProgress.currentNode.left = {
            array: [],
            left: null, right: null,
            isSorted: false,
            parentNode: stepProgress.currentNode
        };
    }
    if (!stepProgress.currentNode.right) {
        stepProgress.currentNode.right = {
            array: [],
            left: null, right: null,
            isSorted: false,
            parentNode: stepProgress.currentNode
        };
    }

    // colors
    const leftBackgroundColor = "blue";
    const rightBackgroundColor = "orange";
    const leftColor = "white";
    const rightColor = "black";

    const compareBackgroundColor = "var(--secondary-color)";
    const compareColor = "var(--secondary-font-color)";
    const addBackgroundColor = "greenyellow";
    const addColor = "black";

    // debug colors
    // const currentLeftBackgroundColor = "red";
    // const currentLeftColor = "white";
    // const currentRightBackgroundColor = "yellow";
    // const currentRightColor = "black";

    const currentArray = stepProgress.currentNode.array;
    const leftArray = stepProgress.currentNode.left.array;
    const rightArray = stepProgress.currentNode.right.array;
    const currentLength = currentArray.length;
    const currentMiddle = Math.floor(currentLength / 2);

    if (!stepProgress.mergeLeftRight) {
        // add new element to left or right
        if (currentIndex < currentMiddle) {
            leftArray.push(currentArray[currentIndex]);
        }
        else {
            rightArray.push(currentArray[currentIndex]);
        }
        stepProgress.workCount.Write++;
        stepProgress.currentIndex++;

        if (stepProgress.currentIndex === currentLength) {
            // add start and end index to left and right node
            stepProgress.currentNode.left.startIndex = stepProgress.currentNode.startIndex;
            stepProgress.currentNode.left.endIndex = stepProgress.currentNode.startIndex + currentMiddle - 1;
            stepProgress.currentNode.right.startIndex = stepProgress.currentNode.startIndex + currentMiddle;
            stepProgress.currentNode.right.endIndex = stepProgress.currentNode.endIndex;

            // if length is 1 then it's sorted
            if (leftArray.length === 1) {
                stepProgress.currentNode.left.isSorted = true;
            }
            if (rightArray.length === 1) {
                stepProgress.currentNode.right.isSorted = true;
            }

            // change current node to the left
            stepProgress.currentNode = stepProgress.currentNode.left;
            stepProgress.currentIndex = 0;
        }
    }

    // visualize left and right arrays
    for (let i = 0; i < leftArray.length; i++) {
        visualizeProperty[leftArray[i].key].backgroundColor = leftBackgroundColor;
        visualizeProperty[leftArray[i].key].color = leftColor;
    }
    for (let i = 0; i < rightArray.length; i++) {
        visualizeProperty[rightArray[i].key].backgroundColor = rightBackgroundColor;
        visualizeProperty[rightArray[i].key].color = rightColor;
    }

    if (stepProgress.mergeLeftRight) {
        // merge two sorted array from left and right to current node
        if (stepProgress.addToCurrent) {
            visualizeProperty[stepProgress.addToCurrent.key].backgroundColor = addBackgroundColor;
            visualizeProperty[stepProgress.addToCurrent.key].color = addColor;
            currentArray.push(stepProgress.addToCurrent);
            stepProgress.addToCurrent = null;
            stepProgress.workCount.Write++;
        }

        else {
            if (stepProgress.leftIndex >= leftArray.length) {
                // left is empty, but right might not be
                if (stepProgress.rightIndex < rightArray.length) {
                    visualizeProperty[rightArray[stepProgress.rightIndex].key].backgroundColor = addBackgroundColor;
                    visualizeProperty[rightArray[stepProgress.rightIndex].key].color = addColor;
                    currentArray.push(rightArray[stepProgress.rightIndex]);
                    stepProgress.rightIndex++;
                    stepProgress.workCount.Write++;
                }
                else {
                    updateNodeToArray(stepProgress.currentNode, updatedArray);
                    stepProgress.currentNode.isSorted = true;
                    stepProgress.mergeLeftRight = false;
                }

            }

            else if (stepProgress.rightIndex >= rightArray.length) {
                // right is empty, but left might not be
                if (stepProgress.leftIndex < leftArray.length) {
                    visualizeProperty[leftArray[stepProgress.leftIndex].key].backgroundColor = addBackgroundColor;
                    visualizeProperty[leftArray[stepProgress.leftIndex].key].color = addColor;
                    currentArray.push(leftArray[stepProgress.leftIndex]);
                    stepProgress.leftIndex++;
                    stepProgress.workCount.Write++;
                }
                else {
                    updateNodeToArray(stepProgress.currentNode, updatedArray);
                    stepProgress.currentNode.isSorted = true;
                    stepProgress.mergeLeftRight = false;
                }
            }

            else {
                // both left and right is not empty. add new element to current node
                visualizeProperty[leftArray[stepProgress.leftIndex].key].backgroundColor = compareBackgroundColor;
                visualizeProperty[leftArray[stepProgress.leftIndex].key].color = compareColor;
                visualizeProperty[rightArray[stepProgress.rightIndex].key].backgroundColor = compareBackgroundColor;
                visualizeProperty[rightArray[stepProgress.rightIndex].key].color = compareColor;
                if (leftArray[stepProgress.leftIndex].valueToCompare <= rightArray[stepProgress.rightIndex].valueToCompare) {
                    stepProgress.addToCurrent = leftArray[stepProgress.leftIndex];
                    stepProgress.leftIndex++;
                }
                else {
                    stepProgress.addToCurrent = rightArray[stepProgress.rightIndex];
                    stepProgress.rightIndex++;
                }
                stepProgress.workCount.Comparison++;
            }
        }
    }

    // debug current node
    // const currentStartIndex = stepProgress.currentNode.startIndex;
    // const currentEndIndex = stepProgress.currentNode.endIndex;
    // visualizeProperty[updatedArray[currentStartIndex].key].backgroundColor = currentLeftBackgroundColor;
    // visualizeProperty[updatedArray[currentStartIndex].key].color = currentLeftColor;
    // visualizeProperty[updatedArray[currentEndIndex].key].backgroundColor = currentRightBackgroundColor;
    // visualizeProperty[updatedArray[currentEndIndex].key].color = currentRightColor;

    return { updatedArray, visualizeProperty };
}

function updateNodeToArray(node, arrayToUpdate) {
    let j = 0;
    for (let i = node.startIndex; i <= node.endIndex; i++) {
        arrayToUpdate[i] = node.array[j];
        j++;
    }
}

function initHeapSortStepProgress() {
    return {
        startTime: Date.now(),
        startIndex: 0,
        endIndex: 0,
        rootIndex: 0,
        maxChildIndex: 0,
        isInitialized: false,
        currentStep: "start_heapify",
        workCount: {
            Comparison: 0,
            Swap: 0
        }
    };
}

function heapSortStep(normalizedArray, stepProgress) {
    const updatedArray = [...normalizedArray];
    const visualizeProperty = initVisualizeProperty(updatedArray);
    const length = updatedArray.length;

    // check
    if (!stepProgress) {
        console.log("Unable to proceed heap sort step without step progress.");
        return { updatedArray, visualizeProperty };
    }

    if (!stepProgress.isInitialized) {
        // initialize step progress
        stepProgress.startIndex = Math.floor(length / 2);
        stepProgress.endIndex = length;
        stepProgress.isInitialized = true;
    }

    // colors
    const rootBackgroundColor = "blue";
    const rootColor = "white";
    const compareBackgroundColor = "var(--secondary-color)";
    const compareColor = "var(--secondary-font-color)";
    const swapBackgroundColor = "purple";
    const swapColor = "white";
    const extractedBackgroundColor = "greenyellow";
    const extractedColor = "black";

    // visualize extracted heap
    for (let i = stepProgress.endIndex; i < length; i++) {
        visualizeProperty[updatedArray[i].key].backgroundColor = extractedBackgroundColor;
        visualizeProperty[updatedArray[i].key].color = extractedColor;
    }

    let nextStep;
    if (stepProgress.currentStep === "start_heapify") {
        stepProgress.startIndex = stepProgress.startIndex - 1;
        stepProgress.rootIndex = stepProgress.startIndex;
        stepProgress.currentStep = "start_siftdown";
    }

    if (stepProgress.currentStep === "heap_extraction") {
        stepProgress.endIndex = stepProgress.endIndex - 1;
        if (stepProgress.endIndex <= 0) {
            // finished sorting
            stepProgress.sortingFinished = true;
            const totalWork = getTotalWorkCount(stepProgress.workCount);
            updateWorkCount(stepProgress, "Total", totalWork);
            return { updatedArray, visualizeProperty };
        }

        stepProgress.currentStep = "swap_root_end";
    }

    if (stepProgress.currentStep === "start_siftdown") {
        stepProgress.maxChildIndex = getHeapLeftChildIndex(stepProgress.rootIndex);
        if (stepProgress.maxChildIndex < stepProgress.endIndex) {
            stepProgress.currentStep = "compare_children";
        }
        else {
            nextStep = finishSiftDown(stepProgress);
        }
    }

    // visualize root
    visualizeProperty[updatedArray[stepProgress.rootIndex].key].backgroundColor = rootBackgroundColor;
    visualizeProperty[updatedArray[stepProgress.rootIndex].key].color = rootColor;

    // sift down
    if (stepProgress.currentStep === "compare_children") {
        const leftIndex = stepProgress.maxChildIndex;
        const rightIndex = stepProgress.maxChildIndex + 1;
        if (rightIndex < stepProgress.endIndex) {
            // compare left and right to get max child index
            visualizeProperty[updatedArray[leftIndex].key].backgroundColor = compareBackgroundColor;
            visualizeProperty[updatedArray[leftIndex].key].color = compareColor;
            visualizeProperty[updatedArray[rightIndex].key].backgroundColor = compareBackgroundColor;
            visualizeProperty[updatedArray[rightIndex].key].color = compareColor;
            stepProgress.workCount.Comparison++;
            if (updatedArray[leftIndex].valueToCompare < updatedArray[rightIndex].valueToCompare) {
                stepProgress.maxChildIndex = rightIndex;
            }
            nextStep = "compare_root";
        }
        else {
            stepProgress.currentStep = "compare_root";
        }
    }

    if (stepProgress.currentStep === "compare_root") {
        const rootIndex = stepProgress.rootIndex;
        const childIndex = stepProgress.maxChildIndex;
        visualizeProperty[updatedArray[rootIndex].key].backgroundColor = compareBackgroundColor;
        visualizeProperty[updatedArray[rootIndex].key].color = compareColor;
        visualizeProperty[updatedArray[childIndex].key].backgroundColor = compareBackgroundColor;
        visualizeProperty[updatedArray[childIndex].key].color = compareColor;
        stepProgress.workCount.Comparison++;
        if (updatedArray[rootIndex].valueToCompare < updatedArray[childIndex].valueToCompare) {
            nextStep = "swap_root_child";
        }
        else {
            nextStep = finishSiftDown(stepProgress);
        }
    }

    if (stepProgress.currentStep === "swap_root_child") {
        const rootIndex = stepProgress.rootIndex;
        const childIndex = stepProgress.maxChildIndex;
        visualizeProperty[updatedArray[rootIndex].key].backgroundColor = swapBackgroundColor;
        visualizeProperty[updatedArray[rootIndex].key].color = swapColor;
        visualizeProperty[updatedArray[childIndex].key].backgroundColor = swapBackgroundColor;
        visualizeProperty[updatedArray[childIndex].key].color = swapColor;
        stepProgress.workCount.Swap++;

        swap(updatedArray, rootIndex, childIndex);
        stepProgress.rootIndex = childIndex;
        if (getHeapLeftChildIndex(stepProgress.rootIndex) < stepProgress.endIndex) {
            nextStep = "start_siftdown";
        }
        else {
            nextStep = finishSiftDown(stepProgress);
        }
    }

    if (stepProgress.currentStep === "swap_root_end") {
        const endIndex = stepProgress.endIndex;
        visualizeProperty[updatedArray[0].key].backgroundColor = swapBackgroundColor;
        visualizeProperty[updatedArray[0].key].color = swapColor;
        visualizeProperty[updatedArray[endIndex].key].backgroundColor = swapBackgroundColor;
        visualizeProperty[updatedArray[endIndex].key].color = swapColor;
        stepProgress.workCount.Swap++;

        swap(updatedArray, 0, endIndex);
        stepProgress.rootIndex = stepProgress.startIndex;
        nextStep = "start_siftdown";
    }

    // go to next step when finish all current steps
    if (nextStep) {
        stepProgress.currentStep = nextStep;
    }

    return { updatedArray, visualizeProperty };
}

function finishSiftDown(stepProgress) {
    // return next step
    if (stepProgress.startIndex > 0) {
        return "start_heapify";
    }

    return "heap_extraction";
}

function initQuickSortStepProgress() {
    return {
        startTime: Date.now(),
        currentIndex: 0,
        currentNode: null,
        isInitialized: false,
        doSwap: false,
        sortingFinished: false,
        pivot: 0,
        pivotIndex: 0,
        workCount: {
            Comparison: 0,
            Swap: 0
        }
    };
}

function quickSortStep(normalizedArray, stepProgress) {
    const updatedArray = [...normalizedArray];
    const visualizeProperty = initVisualizeProperty(updatedArray);

    // check
    if (!stepProgress) {
        console.log("Unable to proceed quick sort step without step progress.");
        return { updatedArray, visualizeProperty };
    }

    if (stepProgress.sortingFinished) {
        return { updatedArray, visualizeProperty };
    }

    if (stepProgress.currentIndex < 0 || stepProgress.currentIndex > normalizedArray.length - 1) {
        console.log("Current index is out of array's bound. Unable to proceed quick sort step.");
        return { updatedArray, visualizeProperty };
    }

    // first step
    if (!stepProgress.isInitialized) {
        // initialize current node for quick sort
        stepProgress.currentNode = createQuickSortNode(0, updatedArray.length - 1, null);
        initializeQuickSortPartition(updatedArray, stepProgress.currentNode, stepProgress);
        stepProgress.isInitialized = true;
    }

    // try to change to node that is not partitioned
    while (stepProgress.currentNode && stepProgress.currentNode.isPartitioned) {
        // it doesn't count as 1 step because there are no comparison or swap
        const leftNode = stepProgress.currentNode.leftNode;
        const rightNode = stepProgress.currentNode.rightNode;
        const parentNode = stepProgress.currentNode.parentNode;
        if (leftNode && !leftNode.isPartitioned) {
            stepProgress.currentNode = stepProgress.currentNode.leftNode;
            initializeQuickSortPartition(updatedArray, stepProgress.currentNode, stepProgress);
        }
        else if (rightNode && !rightNode.isPartitioned) {
            stepProgress.currentNode = stepProgress.currentNode.rightNode;
            initializeQuickSortPartition(updatedArray, stepProgress.currentNode, stepProgress);
        }
        else if (parentNode) {
            stepProgress.currentNode = stepProgress.currentNode.parentNode;
            initializeQuickSortPartition(updatedArray, stepProgress.currentNode, stepProgress);
        }
        else {
            // couldn't find non partitioned node which means every node has been partitioned
            stepProgress.sortingFinished = true;
            const totalWork = getTotalWorkCount(stepProgress.workCount);
            updateWorkCount(stepProgress, "Total", totalWork);
            return { updatedArray, visualizeProperty };
        }
    }
    const currentNode = stepProgress.currentNode;

    // colors
    const currentPartitionBackgroundColor = "wheat";
    const currentPartitionColor = "black";
    // const pivotBackgroundColor = "blue";
    // const pivotColor = "white";
    const pivotIndexBackgroundColor = "orange";
    const pivotIndexColor = "white";
    const compareBackgroundColor = "var(--secondary-color)";
    const compareColor = "var(--secondary-font-color)";
    const swapBackgroundColor = "purple";
    const swapColor = "white";

    // show partitions
    for (let i = currentNode.lowerIndex; i < currentNode.higherIndex; i++) {
        visualizeProperty[updatedArray[i].key].backgroundColor = currentPartitionBackgroundColor;
        visualizeProperty[updatedArray[i].key].color = currentPartitionColor;
    }

    // show pivot which is the last element
    visualizeProperty[updatedArray[currentNode.higherIndex].key].backgroundColor = compareBackgroundColor;
    visualizeProperty[updatedArray[currentNode.higherIndex].key].color = compareColor;

    // show pivot index
    visualizeProperty[updatedArray[stepProgress.pivotIndex].key].backgroundColor = pivotIndexBackgroundColor;
    visualizeProperty[updatedArray[stepProgress.pivotIndex].key].color = pivotIndexColor;

    // current node is not partitioned, do partition
    if (stepProgress.currentIndex < currentNode.higherIndex) {
        if (stepProgress.doSwap) {
            visualizeProperty[updatedArray[stepProgress.currentIndex].key].backgroundColor = swapBackgroundColor;
            visualizeProperty[updatedArray[stepProgress.currentIndex].key].color = swapColor;
            swap(updatedArray, stepProgress.currentIndex, stepProgress.pivotIndex);
            stepProgress.pivotIndex++;
            stepProgress.currentIndex++;
            stepProgress.workCount.Swap++;
            stepProgress.doSwap = false;
        }
        else {
            // compare
            visualizeProperty[updatedArray[stepProgress.currentIndex].key].backgroundColor = compareBackgroundColor;
            visualizeProperty[updatedArray[stepProgress.currentIndex].key].color = compareColor;
            if (updatedArray[stepProgress.currentIndex].valueToCompare <= stepProgress.pivot) {
                stepProgress.doSwap = true;
            }
            else {
                stepProgress.currentIndex++;
            }
            stepProgress.workCount.Comparison++;
        }
    }
    else {
        // finished partition
        stepProgress.workCount.Swap++;
        swap(updatedArray, stepProgress.pivotIndex, currentNode.higherIndex);
        const l = currentNode.lowerIndex;
        const h = currentNode.higherIndex;
        const p = stepProgress.pivotIndex;
        stepProgress.currentNode.leftNode = createQuickSortNode(l, p - 1, currentNode);
        stepProgress.currentNode.rightNode = createQuickSortNode(p + 1, h, currentNode);
        stepProgress.currentNode.isPartitioned = true;
    }

    return { updatedArray, visualizeProperty }
}

function createQuickSortNode(l, h, parent, partitioned = false, left = null, right = null) {
    const newNode = {
        lowerIndex: l, higherIndex: h,
        leftNode: left, rightNode: right, parentNode: parent,
        isPartitioned: partitioned
    };

    // check base case
    if (newNode.lowerIndex >= newNode.higherIndex || newNode.lowerIndex < 0) {
        newNode.isPartitioned = true;
    }

    return newNode;
}

function initializeQuickSortPartition(array, node, stepProgress) {
    stepProgress.pivot = array[node.higherIndex].valueToCompare;
    stepProgress.pivotIndex = node.lowerIndex;
    stepProgress.currentIndex = node.lowerIndex;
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
        case "merge-sort":
            stepSortingFunction = mergeSortStep;
            initSortingStepProgress = initMergeSortStepProgress;
            break;
        case "heap-sort":
            stepSortingFunction = heapSortStep;
            initSortingStepProgress = initHeapSortStepProgress;
            break;
        case "quick-sort":
            stepSortingFunction = quickSortStep;
            initSortingStepProgress = initQuickSortStepProgress;
            break;
    }

    return { stepSortingFunction, initSortingStepProgress };
}

export { getStepSortingFunctionFromID }