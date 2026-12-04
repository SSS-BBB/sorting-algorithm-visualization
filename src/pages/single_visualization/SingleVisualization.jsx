import { useState, useRef } from "react";
import ArrayBar from "../components/array_bar/ArrayBar.jsx";
import { getInstantSortingFunctionFromID, getStepSortingFunctionFromID, initCheckStepProgress, checkSortStep } from "../../logics/SortingFunctions.js";
import { delayTime } from "../../logics/Utils.js";
import "./SingleVisualization.css";

function SingleVisualization({ arrayInfo, algorithm, onArraySaved }) {
    const minSortingDelay = 100;

    // state variables
    const [sortingArrayInfo, setSortingArrayInfo] = useState(arrayInfo);
    const [isInstantSorting, setIsInstantSorting] = useState(false);
    const [workCounts, setWorkCounts] = useState({});
    const [sortingTime, setSortingTime] = useState(0);
    const [sortingDelay, setSortingDelay] = useState(minSortingDelay);
    const [isVisualizing, setIsVisualizing] = useState(false);
    const [visualizeProperty, setVisualizeProperty] = useState({});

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

    // check sorting
    async function startCheckSorting(arrayToCheck, delay = 150, finsihedDelay = 500) {
        setIsVisualizing(true);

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
        setIsVisualizing(false);
    }

    // delay sorting
    async function startDelaySorting() {
        if (sortingDelay < minSortingDelay) {
            console.error(`Sorting Delay cannot be less than ${minSortingDelay}`);
            return;
        }

        // initialize
        setIsVisualizing(true);
        sortingStepProgress.current = initSortingStepProgress();
        sortingArrayRef.current = sortingArrayInfo.normalizedArray;
        setSortingTime(0);

        while (!sortingStepProgress.current.sortingFinished) {
            const { updatedArray, visualizeProperty } = stepSortingFunction(sortingArrayRef.current, sortingStepProgress.current);
            setWorkCounts(sortingStepProgress.current.workCount);
            setSortingArrayInfo({ ...sortingArrayInfo, normalizedArray: updatedArray });
            sortingArrayRef.current = updatedArray;
            setVisualizeProperty(visualizeProperty);
            await delayTime(sortingDelay);
        }

        handleSortingFinished(sortingArrayRef.current, sortingStepProgress.current.startTime);
        sortingStepProgress.current = null;

        // when sorting finished handleSortingFinished will starts check sorting which will set isVisualizing to false after checking is finished
    }

    // handler functions
    function handleStart() {
        if (isVisualizing) {
            return;
        }

        if (isInstantSorting) {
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
        if (isVisualizing) {
            return;
        }

        startCheckSorting(sortingArrayInfo.normalizedArray);
    }

    async function handleSortingFinished(finishedSortedArray, startTime = null) {
        setIsVisualizing(true);
        setVisualizeProperty({});
        // calculate time
        if (startTime) {
            setSortingTime(Date.now() - startTime);
        }
        await delayTime(400); // delay before check sorting
        startCheckSorting(finishedSortedArray);
    }

    function handleNextStep() {
        if (isVisualizing) {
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
        const delayInput = Number(event.target.value);
        if (delayInput < minSortingDelay) {
            // TODO: (Optional) tell user that sorting delay time cannot be less than or equals to minimum sorting delay.
            return;
        }
        setSortingDelay(delayInput);
    }

    return (
        <div className="single-visualization">
            <div className="single-visualize-bar-container">
                <ArrayBar
                    arrayInfo={sortingArrayInfo}
                    algorithm={algorithm}
                    showHover={!isVisualizing}
                    visualizeProperty={visualizeProperty}
                    animationDuration={sortingDelay*0.8} />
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
                    <select name="order-type">
                        <option value="ascending">Ascending</option>
                        <option value="descending">Descending</option>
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
                    <button className="pause-button">Pause</button>
                    <button className="reset-button">Reset</button>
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
                    <button className="compare-mode-button">Compare mode</button>
                    <button
                        className="save-array-button"
                        onClick={() => onArraySaved(sortingArrayInfo)}
                    >
                        Save Array
                    </button>
                </div>

            </div>
        </div>
    );
}

export default SingleVisualization