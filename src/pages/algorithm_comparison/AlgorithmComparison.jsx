import { useState, useContext, useRef } from "react";
import ArrayBar from "../components/array_bar/ArrayBar.jsx";
import styles from "./AlgorithmComparison.module.css";
import { ChangeToEditArrayContext } from "../../Contexts.jsx";
import { getInstantSortingFunctionFromID, getStepSortingFunctionFromID, initCheckStepProgress, checkSortStep } from "../../logics/SortingFunctions.js";
import { delayTime } from "../../logics/Utils.js";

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
    onAddToEditIndex, onAddAlgoClicked }) {
    // state variables
    const [compareInfoList, setCompareInfoList] = useState(getCompareInfoList(defaultArrayInfoList, algorithmList));
    const [isInstantSort, setIsInstantSort] = useState(true);
    const [workingOn, setWorkingOn] = useState(null);
    const [isAscending, setIsAscending] = useState(true);

    // ref variables
    const selectedAlgoIndexes = useRef([compareInfoList.map((_, i) => i)]); // algorithms that is selected to visualize/do something, by default it would be all algorithms 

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
        }
        setCompareInfoList(resetCompareList);
    }

    function isSelectedFinished() {
        for (const selectedIndex of selectedAlgoIndexes.current) {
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

    // instant sort
    function startInstantSort() {
        if (workingOn) {
            return;
        }

        // start sorting
        setWorkingOn("sort");

        const sortedCompareInfoList = [...compareInfoList];
        for (let i = 0; i < compareInfoList.length; i++) {
            const algorithm = compareInfoList[i].algorithm;
            const instantSortingFunction = getInstantSortingFunctionFromID(algorithm.id);
            if (!instantSortingFunction) {
                console.error(`Missing ${algorithm.name} instant sorting function. Unable to do instant sorting.`);
                continue;
            }

            const sortingArrayInfo = {...compareInfoList[i].arrayInfo};
            const { sortedArray, workCount } = instantSortingFunction(sortingArrayInfo.normalizedArray);
            sortingArrayInfo.normalizedArray = sortedArray;
            sortedCompareInfoList[i].arrayInfo = sortingArrayInfo;
            sortedCompareInfoList[i].workCount = workCount;
        }
        setCompareInfoList(sortedCompareInfoList);

        // finsihed sorting
        sortingFinished();
    }

    async function sortingFinished() {
        // delay before check sorting
        await delayTime(300); 

        // check sort after finsihed sorting
        setWorkingOn(null);
        handleCheckSort();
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
    }

    function handleOrderTypeSelected(event) {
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

        const loopCountLimit = 250;
        let loopCount = 0;

        const delay = 150;
        const finsihedDelay = 400;

        while (!allDone && loopCount <= loopCountLimit) {
            await delayTime(delay);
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

    const compareItems = compareInfoList.map((element, index) =>
        <li key={element.key} className={styles["compare-item"]}>
            <ArrayBar
                arrayInfo={element.arrayInfo}
                algorithm={element.algorithm}
                visualizeProperty={element.visualizeProperty}
                onEditArrayClicked={() => handleEditArrayClicked([index])} />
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
                <input type="number" min={0} />
                <h5>ms</h5>
            </div>

            <div className={styles["button-container"]}>
                <button className={styles["start-button"]} onClick={handleStart}>Start</button>
                <button className={styles["pause-button"]}>Pause</button>
                <button className={styles["reset-button"]}>Reset</button>
                <button className={styles["next-step-button"]}>Next Step</button>
                <button className={styles["check-sort-button"]} onClick={handleCheckSort}>Check Sort</button>
            </div>

            <button className={styles["save-all-button"]}>Save All</button>

        </div>
    );
}

export default AlgorithmComparison