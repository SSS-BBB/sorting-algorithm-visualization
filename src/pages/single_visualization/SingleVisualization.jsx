import { useState, useRef } from "react";
import ArrayBar from "../components/array_bar/ArrayBar.jsx";
import { getInstantSortingFunctionFromID, getStepSortingFunctionFromID, initCheckStepProgress, checkSortStep } from "../../logics/SortingFunctions.js";
import { delayTime } from "../../logics/Utils.js";
import "./SingleVisualization.css";

function SingleVisualization({ arrayInfo, algorithm, onArrayUpdated }) {
    // state variables
    const [isInstantSorting, setIsInstantSorting] = useState(true);
    const [workCounts, setWorkCounts] = useState({});
    const [sortingTime, setSortingTime] = useState(0);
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

    // handler functions
    function handleStart() {
        if (isVisualizing) {
            return;
        }

        if (isInstantSorting) {
            const { sortedArray, workCount, elapsedTime } = instantSortingFunction(arrayInfo.normalizedArray);
            setWorkCounts(workCount);
            setSortingTime(elapsedTime);
            onArrayUpdated(sortedArray);
            handleSortingFinished(sortedArray);
        }
    }

    function handleCheckSort() {
        if (isVisualizing) {
            return;
        }

        startCheckSorting(arrayInfo.normalizedArray);
    }

    async function handleSortingFinished(finishedSortedArray) {
        setIsVisualizing(true);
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
        const { updatedArray, visualizeProperty } = stepSortingFunction(arrayInfo.normalizedArray, sortingStepProgress.current);
        setWorkCounts(sortingStepProgress.current.workCount);
        setSortingTime(0);
        onArrayUpdated(updatedArray);
        setVisualizeProperty(visualizeProperty);

        if (sortingStepProgress.current.sortingFinished) {
            handleSortingFinished(updatedArray);
            sortingStepProgress.current = null;
        }
    }

    return (
        <div className="single-visualization">
            <div className="single-visualize-bar-container">
                <ArrayBar
                    arrayInfo={arrayInfo}
                    algorithm={algorithm}
                    showHover={!isVisualizing}
                    visualizeProperty={visualizeProperty} />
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
                    <input name="delay-input" type="number" min="0" />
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
                <p>n = {arrayInfo.normalizedArray.length}</p>

                <h4 className="detail-heading">Work Count</h4>
                <ul className="single-work-count-container">
                    {workCountListItems}
                </ul>

                <h4 className="detail-heading">Time</h4>
                <p>{sortingTime} ms</p>

                <button className="compare-mode-button">Compare mode</button>

            </div>
        </div>
    );
}

export default SingleVisualization