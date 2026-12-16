import { useState, useRef, useEffect } from "react";
import ArrayBar from "../components/array_bar/ArrayBar.jsx";
import { getInstantSortingFunctionFromID, getStepSortingFunctionFromID, initCheckStepProgress, checkSortStep } from "../../logics/SortingFunctions.js";
import { delayTime } from "../../logics/Utils.js";
import "./SingleVisualization.css";

function SingleVisualization({
    arrayInfo, algorithm,
    onArraySaved, onComparisonMode }) {
    const minSortingDelay = 1;

    // state variables
    const [sortingArrayInfo, setSortingArrayInfo] = useState(arrayInfo);
    const [isInstantSorting, setIsInstantSorting] = useState(true);
    const [workCounts, setWorkCounts] = useState({});
    const [sortingTime, setSortingTime] = useState(0);
    const [sortingDelay, setSortingDelay] = useState(100);
    const [workingOn, setWorkingOn] = useState(null);
    const [visualizeProperty, setVisualizeProperty] = useState({});
    const [isPause, setIsPause] = useState(false);
    const [isAscending, setIsAscending] = useState(true);

    // list items
    const workCountListItems = Object.entries(workCounts).map(
        ([workName, count]) =>
            <li key={workName} className="single-work-count-item">
                {workName}: {count}
            </li>
    );

    // sorting
    const instantSortingFunction = getInstantSortingFunctionFromID(algorithm.id);
    const { stepSortingFunction, initSortingStepProgress } = getStepSortingFunctionFromID(algorithm.id);
    const sortingStepProgress = useRef(null);
    const sortingArrayRef = useRef(sortingArrayInfo.normalizedArray);
    const isPauseRef = useRef(isPause);
    const continueRef = useRef(null); // resolve in Promise
    const isResetRef = useRef(false);
    const sortingOneStepRef = useRef(null); // resolve to allow reset

    function updateValueToCompare(selectAscending) {
        // if ascending value to compare will be value multiplied by 1
        // if descending it will be multiplied by -1
        const multiple = selectAscending ? 1 : -1;
        const updatedArray = sortingArrayInfo.normalizedArray.map(element => ({
            ...element,
            valueToCompare: element.value * multiple
        }));
        setSortingArrayInfo({
            ...sortingArrayInfo,
            normalizedArray: updatedArray
        });
    }

    // check sorting
    async function startCheckSorting(arrayToCheck, delay = 150, finsihedDelay = 500) {
        if (!initCheckStepProgress || !checkSortStep) {
            console.error("Missing functions. Unable to start check sorting.");
            return;
        }

        setWorkingOn("check");

        let checkDone = false;
        const stepProgress = initCheckStepProgress(arrayToCheck);
        setVisualizeProperty(stepProgress.visualizeProperty);
        while (!checkDone) {
            await delayTime(delay);
            checkDone = checkSortStep(arrayToCheck, stepProgress);
            setVisualizeProperty(stepProgress.visualizeProperty);
        }

        await delayTime(finsihedDelay);
        setVisualizeProperty({});
        setWorkingOn(null);
    }

    // delay sorting
    async function startDelaySorting() {
        if (sortingDelay < minSortingDelay) {
            console.error(`Sorting Delay cannot be less than ${minSortingDelay}`);
            return;
        }

        if (!initSortingStepProgress || !stepSortingFunction) {
            console.error("Missing functions. Unable to start delay sorting.");
            return;
        }

        // initialize
        setWorkingOn("sort");
        sortingStepProgress.current = initSortingStepProgress();
        sortingArrayRef.current = sortingArrayInfo.normalizedArray;
        setSortingTime(0);

        while (!sortingStepProgress.current.sortingFinished) {

            if (isPauseRef.current) {
                await waitUntilContinue();
            }

            if (isResetRef.current && sortingOneStepRef.current) {
                sortingOneStepRef.current();
                sortingOneStepRef.current = null;
                return;
            }

            const { updatedArray, visualizeProperty } = stepSortingFunction(sortingArrayRef.current, sortingStepProgress.current);
            setWorkCounts(sortingStepProgress.current.workCount);
            setSortingArrayInfo({ ...sortingArrayInfo, normalizedArray: updatedArray });
            sortingArrayRef.current = updatedArray;
            setVisualizeProperty(visualizeProperty);
            await delayTime(sortingDelay);
        }

        handleSortingFinished(sortingArrayRef.current, sortingStepProgress.current.startTime);
        sortingStepProgress.current = null;

        // when sorting finished handleSortingFinished will starts check sorting which will set working on to null after checking is finished
    }

    // wait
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

    // handler functions
    function handleStart() {
        if (workingOn) {
            return;
        }

        if (isInstantSorting) {
            if (!instantSortingFunction) {
                console.error("Missing a function. Unable to do instant sorting.");
                return;
            }

            const { sortedArray, workCount, elapsedTime } = instantSortingFunction(sortingArrayInfo.normalizedArray);
            setWorkCounts(workCount);
            setSortingTime(elapsedTime);
            setSortingArrayInfo({ ...sortingArrayInfo, normalizedArray: sortedArray });
            handleSortingFinished(sortedArray);
        }

        if (!isInstantSorting && sortingDelay > 0) {
            startDelaySorting();
        }
    }

    function handleCheckSort() {
        if (workingOn) {
            return;
        }

        startCheckSorting(sortingArrayInfo.normalizedArray);
    }

    async function handleSortingFinished(finishedSortedArray, startTime = null) {
        setWorkingOn("check");
        setVisualizeProperty({});
        // calculate time
        if (startTime) {
            setSortingTime(Date.now() - startTime);
        }
        await delayTime(400); // delay before check sorting
        startCheckSorting(finishedSortedArray);
    }

    function handleNextStep() {
        if (workingOn) {
            return;
        }

        if (!initSortingStepProgress || !stepSortingFunction) {
            console.error("Missing functions. Unable to do next step of sorting.");
            return;
        }

        if (!sortingStepProgress.current) {
            sortingStepProgress.current = initSortingStepProgress();
        }
        const { updatedArray, visualizeProperty } = stepSortingFunction(sortingArrayInfo.normalizedArray, sortingStepProgress.current);
        setWorkCounts(sortingStepProgress.current.workCount);
        setSortingTime(0);
        setSortingArrayInfo({ ...sortingArrayInfo, normalizedArray: updatedArray });
        setVisualizeProperty(visualizeProperty);

        if (sortingStepProgress.current.sortingFinished) {
            handleSortingFinished(updatedArray);
            sortingStepProgress.current = null;
        }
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
        setSortingArrayInfo(arrayInfo);
        isPauseRef.current = false;
        setIsPause(false);
        sortingStepProgress.current = null;
        setWorkingOn(null);
        isResetRef.current = false;
        setWorkCounts({});
        setSortingTime(0);
        setVisualizeProperty({});
        isResetRef.current = false;
        setIsAscending(true);
    }

    function handleSave() {
        if (!onArraySaved) {
            console.error("Missing a function. Unable to save the array.");
            return;
        }

        if (workingOn) {
            return;
        }

        onArraySaved(sortingArrayInfo)
    }

    function handleOrderTypeSelected(event) {
        const selectAscending = event.target.value === "true";
        setIsAscending(selectAscending);

        updateValueToCompare(selectAscending);
    }

    function handleCompareMode() {
        if (!onComparisonMode) {
            console.error("Missing a function. Unable to go to compare mode.");
            return;
        }

        if (workingOn) {
            return;
        }

        onComparisonMode(algorithm, sortingArrayInfo);
    }

    return (
        <div className="single-visualization">
            <div className="single-visualize-bar-container">
                <ArrayBar
                    arrayInfo={sortingArrayInfo}
                    algorithm={algorithm}
                    showHover={!workingOn}
                    visualizeProperty={visualizeProperty}
                    animationDuration={sortingDelay * 0.8} />
            </div>
            <div className="details">
                <h3 className="detail-heading">Time Complexity</h3>
                <p>Worst case {algorithm.timeComplexity.worstCase}</p>
                <p>Average case {algorithm.timeComplexity.averageCase}</p>
                <p>Best case {algorithm.timeComplexity.bestCase}</p>

                <h3 className="detail-heading">Source</h3>
                <a href={algorithm.source} target="_blank">{algorithm.source}</a>

                <hr />

                <h3 className="detail-heading">Setting</h3>
                <div className="input-box">
                    <input
                        type="checkbox"
                        checked={isInstantSorting}
                        onChange={e => setIsInstantSorting(e.target.checked)} />
                    <p>Instant Sorting</p>
                </div>

                <div className="input-box">
                    <h5>Order Type</h5>
                    <select
                        name="order-type"
                        value={isAscending}
                        onChange={handleOrderTypeSelected} >
                        <option value={true}>Ascending</option>
                        <option value={false}>Descending</option>
                    </select>
                </div>

                <div className="input-box">
                    <h5>Delay</h5>
                    <input
                        name="delay-input"
                        type="number"
                        min="0"
                        value={sortingDelay}
                        onChange={handleDelaySortingChanged} />
                    <h5>ms</h5>
                </div>

                <div className="button-box">
                    <button className="start-button" onClick={handleStart}>Start</button>
                    <button className="pause-button" onClick={handlePause}>{isPause ? "Continue" : "Pause"}</button>
                    <button className="reset-button" onClick={handleReset}>Reset</button>
                    <button className="next-step-button" onClick={handleNextStep}>Next Step</button>
                    <button className="check-sort-button" onClick={handleCheckSort}>Check Sort</button>
                </div>

                <hr />

                <h3 className="detail-heading">Result</h3>
                <p>n = {sortingArrayInfo.normalizedArray.length}</p>

                <h4 className="detail-heading">Work Count</h4>
                <ul className="single-work-count-container">
                    {workCountListItems}
                </ul>

                <h4 className="detail-heading">Time</h4>
                <p>{sortingTime} ms</p>

                <div className="single-bottom-button">
                    <button className="compare-mode-button" onClick={handleCompareMode}>Compare mode</button>
                    <button
                        className="save-array-button"
                        onClick={handleSave}
                    >
                        Save Array
                    </button>
                </div>

            </div>
        </div>
    );
}

export default SingleVisualization