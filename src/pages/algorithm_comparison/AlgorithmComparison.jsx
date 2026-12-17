import { useState, useContext, useRef } from "react";
import ArrayBar from "../components/array_bar/ArrayBar.jsx";
import styles from "./AlgorithmComparison.module.css";
import { ChangeToEditArrayContext } from "../../Contexts.jsx";
import { getInstantSortingFunctionFromID, getStepSortingFunctionFromID, initCheckStepProgress, checkSortStep } from "../../logics/SortingFunctions.js";
import { delayTime } from "../../logics/Utils.js";

const minSortingDelay = 1;
function getCompareInfoList(arrayInfoList, algorithmList) {
    // create compare info array which contains array info, algorithm, visualize property, and work count
    const compareInfoList = [];
    if (arrayInfoList.length !== algorithmList.length) {
        console.error("Array Info list and Algorithm list do not have the same size. Unable to create compare info list.");
        return [];
    }

    for (let i = 0; i < arrayInfoList.length; i++) {
        const compareInfo = {
            key: i,
            arrayInfo: arrayInfoList[i],
            algorithm: algorithmList[i],
            workCount: {},
            stepProgress: {},
            stepFinished: false,
            visualizeProperty: {}
        };
        compareInfoList.push(compareInfo);
    }
    return compareInfoList;
}

function getWorkCountListItem(workCount) {
    const workCountListItems = Object.entries(workCount).map(
        ([workName, count]) =>
            <li key={workName} className="single-work-count-item">
                {workName}: {count}
            </li>
    );

    return workCountListItems;
}

function AlgorithmComparison({
    defaultArrayInfoList, algorithmList,
    onAddToEditIndex, onAddAlgoClicked,
    onSaveAll }) {
    // state variables
    const [compareInfoList, setCompareInfoList] = useState(getCompareInfoList(defaultArrayInfoList, algorithmList));
    const [isInstantSort, setIsInstantSort] = useState(false);
    const [workingOn, setWorkingOn] = useState(null);
    const [isAscending, setIsAscending] = useState(true);
    const [sortingDelay, setSortingDelay] = useState(100);
    const [isPause, setIsPause] = useState(false);

    // ref variables
    const selectedAlgoIndexes = useRef(compareInfoList.map((_, i) => i)); // algorithms that is selected to visualize/do something, by default it would be all algorithms 
    const isPauseRef = useRef(isPause);
    const continueRef = useRef(null); // resolve in Promise
    const isResetRef = useRef(false);
    const sortingOneStepRef = useRef(null); // resolve to allow reset

    // context variables
    const changeToEditArray = useContext(ChangeToEditArrayContext);

    // helper functions
    function selectAllAlgo() {
        selectedAlgoIndexes.current = compareInfoList.map((_, i) => i);
    }

    function resetPropertiesForAllSelected() {
        const resetCompareList = [...compareInfoList];
        for (const selectedIndex of selectedAlgoIndexes.current) {
            if (selectedIndex < 0 || selectedIndex >= compareInfoList.length) {
                console.error(`Selected Index out of bound. Unable to reset property at ${selectedIndex}`);
                continue;
            }

            resetCompareList[selectedIndex].stepProgress = {};
            resetCompareList[selectedIndex].stepFinished = false;
            resetCompareList[selectedIndex].visualizeProperty = {};
            resetCompareList[selectedIndex].stepSortingFunction = null;
        }
        setCompareInfoList(resetCompareList);
    }

    function isSelectedFinished(indexList = null) {
        const indexes = indexList ? indexList : selectedAlgoIndexes.current;
        for (const selectedIndex of indexes) {
            if (selectedIndex < 0 || selectedIndex >= compareInfoList.length) {
                console.error(`Selected Index out of bound. Unable to check step finished at ${selectedIndex}`);
                continue;
            }

            if (!compareInfoList[selectedIndex].stepFinished) {
                return false;
            }
        }

        return true;
    }

    function updateValueToCompare(selectAscending) {
        const multiple = selectAscending ? 1 : -1;
        const updatedCompareInfoList = [...compareInfoList];
        for (let i = 0; i < updatedCompareInfoList.length; i++) {
            const currentArray = updatedCompareInfoList[i].arrayInfo.normalizedArray;
            for (let j = 0; j < currentArray.length; j++) {
                currentArray[j].valueToCompare = currentArray[j].value * multiple;
            }
            updatedCompareInfoList[i].arrayInfo.normalizedArray = currentArray;
        }
        setCompareInfoList(updatedCompareInfoList);
    }

    function initSort(sortedCompareInfoList, i) {
        const algorithm = sortedCompareInfoList[i].algorithm;
        const { stepSortingFunction, initSortingStepProgress } = getStepSortingFunctionFromID(algorithm.id);
        if (!stepSortingFunction || !initSortingStepProgress) {
            console.error(`Missing functions for ${algorithm.name}. Unable to do init sorting for this algorithm.`);
            return false;
        }

        sortedCompareInfoList[i].stepProgress = initSortingStepProgress();
        sortedCompareInfoList[i].stepSortingFunction = stepSortingFunction;

        // reset before start
        sortedCompareInfoList[i].workCount = {};
        sortedCompareInfoList[i].stepFinished = false;
        sortedCompareInfoList[i].visualizeProperty = {};
        return true;
    }

    function stepSort(sortedCompareInfoList, i) {
        if (!sortedCompareInfoList) {
            return;
        }

        if (i < 0 || i >= sortedCompareInfoList.length) {
            return;
        }

        if (!sortedCompareInfoList[i].stepSortingFunction) {
            return;
        }

        if (sortedCompareInfoList[i].stepFinished) {
            sortedCompareInfoList[i].visualizeProperty = {};
            return;
        }

        const stepSortingFunction = sortedCompareInfoList[i].stepSortingFunction;
        const array = sortedCompareInfoList[i].arrayInfo.normalizedArray;
        const sortingStepProgress = sortedCompareInfoList[i].stepProgress;
        const { updatedArray, visualizeProperty } = stepSortingFunction(array, sortingStepProgress);
        sortedCompareInfoList[i].workCount = { ...sortingStepProgress.workCount };
        sortedCompareInfoList[i].arrayInfo = { ...sortedCompareInfoList[i].arrayInfo, normalizedArray: updatedArray };
        sortedCompareInfoList[i].visualizeProperty = { ...visualizeProperty };
        sortedCompareInfoList[i].stepFinished = sortingStepProgress.sortingFinished;
    }

    function waitUntilContinue() {
        return new Promise(resolve => {
            continueRef.current = resolve;
        });
    }

    function waitSorting() {
        // wait for sorting to be allowed to reset
        return new Promise(resolve => {
            sortingOneStepRef.current = resolve;
        });
    }

    // instant sort
    function startInstantSort() {
        if (workingOn) {
            return;
        }

        // start sorting
        setWorkingOn("sort");
        selectAllAlgo();
        const sortedCompareInfoList = [...compareInfoList];
        for (const i of selectedAlgoIndexes.current) {
            if (i < 0 || i >= compareInfoList.length) {
                console.error(`Index out of bound. Unable to do instant sort at ${i}`);
                continue;
            }

            const algorithm = compareInfoList[i].algorithm;
            const instantSortingFunction = getInstantSortingFunctionFromID(algorithm.id);
            if (!instantSortingFunction) {
                console.error(`Missing ${algorithm.name} instant sorting function. Unable to do instant sorting.`);
                continue;
            }

            const sortingArrayInfo = { ...compareInfoList[i].arrayInfo };
            const { sortedArray, workCount } = instantSortingFunction(sortingArrayInfo.normalizedArray);
            sortingArrayInfo.normalizedArray = sortedArray;
            sortedCompareInfoList[i].arrayInfo = sortingArrayInfo;
            sortedCompareInfoList[i].workCount = workCount;
        }
        setCompareInfoList(sortedCompareInfoList);

        // finsihed sorting
        sortingFinished();
    }

    // delay sorting
    async function startDelaySorting() {
        // delay time between each steps to visualize the algorithms
        if (sortingDelay < minSortingDelay) {
            console.error(`Sorting Delay cannot be less than ${minSortingDelay}`);
            return;
        }

        if (!getStepSortingFunctionFromID) {
            console.error("Missing functions. Unable to start delay sorting.");
            return;
        }

        // reset before start
        setWorkingOn("sort");
        const sortedCompareInfoList = [...compareInfoList];
        const validIndexes = [];
        selectAllAlgo();

        // initialize variables
        for (const i of selectedAlgoIndexes.current) {
            if (i < 0 || i >= compareInfoList.length) {
                console.error(`Index out of bound. Unable to do delay sorting at ${i}`);
                continue;
            }

            if (initSort(sortedCompareInfoList, i)) {
                validIndexes.push(i);
            }
        }

        // start sorting
        let allDone = false;
        const loopCountLimit = Math.pow(getMaximumArraySize(), 3); // shouldn't take more than n^3 steps
        let loopCount = 0;
        while (!allDone && loopCount <= loopCountLimit) {
            if (isPauseRef.current) {
                await waitUntilContinue();
            }

            if (isResetRef.current && sortingOneStepRef.current) {
                sortingOneStepRef.current();
                sortingOneStepRef.current = null;
                return;
            }

            for (const i of validIndexes) {
                stepSort(sortedCompareInfoList, i);
            }

            allDone = isSelectedFinished(validIndexes);
            loopCount++;
            setCompareInfoList([...sortedCompareInfoList]);
            await delayTime(sortingDelay);
        }

        if (loopCount > loopCountLimit) {
            console.error("Loop count exceeds its limit. Something might went wrong, and the array might not be sorted.");
        }

        // finished
        resetPropertiesForAllSelected();
        sortingFinished();
    }

    async function sortingFinished() {
        // delay before check sorting
        await delayTime(300);

        // check sort after finsihed sorting
        setWorkingOn(null);
        handleCheckSort();
    }

    function getMaximumArraySize() {
        const arraySizeList = compareInfoList.map(element => element.arrayInfo.normalizedArray.length);
        return Math.max(...arraySizeList);
    }

    // handle functions
    function handleEditArrayClicked(toEditIndexes) {
        if (onAddToEditIndex) {
            onAddToEditIndex(toEditIndexes);
        }
    }

    function handleEditArrayForAll() {
        if (onAddToEditIndex) {
            onAddToEditIndex(
                defaultArrayInfoList.map((_, i) => i)
            );
        }
        changeToEditArray(null, compareInfoList[0].arrayInfo);
    }

    function handleAddAlgoClicked() {
        if (onAddAlgoClicked) {
            onAddAlgoClicked();
        }
    }

    function handleStart() {
        if (workingOn) {
            return;
        }

        if (isInstantSort) {
            startInstantSort();
        }
        else {
            startDelaySorting();
        }
    }

    function handleNextStep() {
        if (workingOn) {
            return;
        }

        if (!getStepSortingFunctionFromID) {
            console.error("Missing a function. Unable to do next step of sorting.");
            return;
        }

        if (!selectedAlgoIndexes.current) {
            selectAllAlgo();
        }

        const sortedCompareInfoList = [...compareInfoList];
        for (const i of selectedAlgoIndexes.current) {
            if (i < 0 || i >= compareInfoList.length) {
                console.error(`Index out of bound. Unable to do next step of sorting at ${i}`);
                continue;
            }
            if (!sortedCompareInfoList[i].stepSortingFunction) {
                initSort(sortedCompareInfoList, i);
            }

            // do step sorting
            stepSort(sortedCompareInfoList, i);

        }
        setCompareInfoList(sortedCompareInfoList);

        // check finished
        const allDone = isSelectedFinished();
        if (allDone) {
            resetPropertiesForAllSelected();
            sortingFinished();
        }
    }

    function handleOrderTypeSelected(event) {
        if (workingOn) {
            // TODO: (Optional) tell user that they can't change order type while visulaizing
            return;
        }

        const selectAscending = event.target.value === "true";
        setIsAscending(selectAscending);
        updateValueToCompare(selectAscending);
    }

    async function handleCheckSort() {
        if (!initCheckStepProgress || !checkSortStep) {
            console.error("Missing functions. Unable to start check sorting.");
            return;
        }

        if (workingOn) {
            return;
        }

        selectAllAlgo();
        setWorkingOn("check");
        let allDone = false;

        // initialize compare property
        const initCompareInfoList = [...compareInfoList];
        for (const selectedIndex of selectedAlgoIndexes.current) {
            if (selectedIndex < 0 || selectedIndex >= initCompareInfoList.length) {
                console.error(`Selected Index out of bound. Unable to init property at ${selectedIndex}`);
                continue;
            }
            // variables
            const arrayToCheck = compareInfoList[selectedIndex].arrayInfo.normalizedArray;
            const stepProgress = initCheckStepProgress(arrayToCheck);

            // update
            initCompareInfoList[selectedIndex].stepProgress = stepProgress;
            initCompareInfoList[selectedIndex].visualizeProperty = stepProgress.visualizeProperty;
        }
        setCompareInfoList(initCompareInfoList);

        const loopCountLimit = Math.pow(getMaximumArraySize(), 2);
        let loopCount = 0;
        const finsihedDelay = 400;

        while (!allDone && loopCount <= loopCountLimit) {
            await delayTime(sortingDelay);
            const updatedCompareInfoList = [...compareInfoList];
            for (const selectedIndex of selectedAlgoIndexes.current) {
                if (selectedIndex < 0 || selectedIndex >= updatedCompareInfoList.length) {
                    console.error(`Selected Index out of bound. Unable to check sort at ${selectedIndex}`);
                    continue;
                }

                // if check is already finsihed, do not check again
                if (compareInfoList[selectedIndex].stepFinished) {
                    continue;
                }

                // check
                const arrayToCheck = compareInfoList[selectedIndex].arrayInfo.normalizedArray;
                const stepProgress = { ...compareInfoList[selectedIndex].stepProgress };
                const checkDone = checkSortStep(arrayToCheck, stepProgress);

                // update
                updatedCompareInfoList[selectedIndex].stepProgress = stepProgress;
                updatedCompareInfoList[selectedIndex].visualizeProperty = stepProgress.visualizeProperty;
                updatedCompareInfoList[selectedIndex].stepFinished = checkDone;
            }
            setCompareInfoList(updatedCompareInfoList);
            allDone = isSelectedFinished();
            loopCount++;
        }

        if (loopCount > loopCountLimit) {
            console.error("Infinite loop while checking sort.");
        }

        await delayTime(finsihedDelay);
        resetPropertiesForAllSelected();
        setWorkingOn(null);
    }

    function handleDelaySortingChanged(event) {
        if (workingOn) {
            // TODO: (Optional) tell user not to adjust the delay while visualizing
            return;
        }

        const delayInput = Number(event.target.value);
        if (delayInput < minSortingDelay) {
            // TODO: (Optional) tell user that sorting delay time cannot be less than or equals to minimum sorting delay.
            return;
        }
        setSortingDelay(delayInput);
    }

    function handlePause() {
        if (workingOn !== "sort") {
            return;
        }

        isPauseRef.current = !isPauseRef.current;
        setIsPause(isPauseRef.current);

        if (!isPauseRef.current && continueRef.current) {
            // continue clicked
            continueRef.current();
            continueRef.current = null;
        }
    }

    async function handleReset() {
        if (workingOn && workingOn !== "sort") {
            return;
        }

        if (workingOn === "sort") {
            // wait for sorting to be ready to reset
            isResetRef.current = true;
            if (isPauseRef.current && continueRef.current) {
                // if sorting is paused, continue
                isPauseRef.current = false;
                continueRef.current();
                continueRef.current = null;
            }
            await waitSorting();
        }

        // reset
        setCompareInfoList(getCompareInfoList(defaultArrayInfoList, algorithmList));
        setWorkingOn(null);
        isPauseRef.current = false;
        setIsPause(false);
        isResetRef.current = false;
        isResetRef.current = false;
    }

    function handleSaveAll() {
        if (!onSaveAll) {
            console.error("On save all function is missing. Unable to save all array info.");
            return;
        }

        if (workingOn) {
            return;
        }

        // return array info from compare info
        const arrayInfoList = compareInfoList.map(element => element.arrayInfo);
        onSaveAll(arrayInfoList);
    }

    const compareItems = compareInfoList.map((element, index) =>
        <li key={element.key} className={styles["compare-item"]}>
            <ArrayBar
                arrayInfo={element.arrayInfo}
                algorithm={element.algorithm}
                visualizeProperty={element.visualizeProperty}
                onEditArrayClicked={() => handleEditArrayClicked([index])}
                showHover={!workingOn}
                animationDuration={sortingDelay * 0.8} />
            <div className={styles["compare-detail"]}>
                <h3>{element.algorithm.name}</h3>
                <p>n = {element.arrayInfo.normalizedArray.length}</p>
                <h4>Work Counts</h4>
                <ul className={styles["compare-work-count"]}>
                    {getWorkCountListItem(element.workCount)}
                </ul>
            </div>
        </li>
    );

    return (
        <div className={styles["algorithm-comparison"]}>
            <button
                className={styles["edit-all-button"]}
                onClick={handleEditArrayForAll}
            >
                Edit Array for all
            </button>

            <ul className={styles["compare-container"]}>
                {compareItems}
            </ul>

            <button
                className={styles["add-algo-button"]}
                onClick={handleAddAlgoClicked}
            >
                Add Algorithm
            </button>

            <div className={styles["footer"]}>
                <h3 className={styles["setting"]}>Setting</h3>

                <div className={styles["input-box"]}>
                    <input
                        type="checkbox"
                        checked={isInstantSort}
                        onChange={(e) => setIsInstantSort(e.target.checked)} />
                    <p>Instant sorting</p>
                </div>

                <div className={styles["input-box"]}>
                    <h5>Order type</h5>
                    <select
                        name="order-type"
                        value={isAscending}
                        onChange={handleOrderTypeSelected} >
                        <option value={true}>Ascending</option>
                        <option value={false}>Descending</option>
                    </select>
                </div>

                <div className={styles["input-box"]}>
                    <h5>Delay</h5>
                    <input
                        type="number"
                        min={0}
                        value={sortingDelay}
                        onChange={handleDelaySortingChanged}
                    />
                    <h5>ms</h5>
                </div>

                <div className={styles["button-container"]}>
                    <button className={styles["start-button"]} onClick={handleStart}>Start</button>
                    <button className={styles["pause-button"]} onClick={handlePause}>{isPause ? "Continue" : "Pause"}</button>
                    <button className={styles["reset-button"]} onClick={handleReset}>Reset</button>
                    <button className={styles["next-step-button"]} onClick={handleNextStep}>Next Step</button>
                    <button className={styles["check-sort-button"]} onClick={handleCheckSort}>Check Sort</button>
                </div>

                <button className={styles["save-all-button"]} onClick={handleSaveAll}>Save All Array</button>
            </div>


        </div>
    );
}

export default AlgorithmComparison