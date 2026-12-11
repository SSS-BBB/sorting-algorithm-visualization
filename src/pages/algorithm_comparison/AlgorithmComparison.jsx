import { useState, useContext } from "react";
import ArrayBar from "../components/array_bar/ArrayBar.jsx";
import styles from "./AlgorithmComparison.module.css";
import { ChangeToEditArrayContext } from "../../Contexts.jsx";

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

    // context variables
    const changeToEditArray = useContext(ChangeToEditArrayContext);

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

    const compareItems = compareInfoList.map((element, index) =>
        <li key={element.key} className={styles["compare-item"]}>
            <ArrayBar
                arrayInfo={element.arrayInfo}
                algorithm={element.algorithm}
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
                <input type="checkbox" />
                <p>Instant sorting</p>
            </div>

            <div className={styles["input-box"]}>
                <h5>Order type</h5>
                <select name="order-type">
                    <option value="ascending">Ascending</option>
                    <option value="descending">Descending</option>
                </select>
            </div>

            <div className={styles["input-box"]}>
                <h5>Delay</h5>
                <input type="number" min={0} />
                <h5>ms</h5>
            </div>

            <div className={styles["button-container"]}>
                <button className={styles["start-button"]}>Start</button>
                <button className={styles["pause-button"]}>Pause</button>
                <button className={styles["reset-button"]}>Reset</button>
                <button className={styles["next-step-button"]}>Next Step</button>
                <button className={styles["check-sort-button"]}>Check Sort</button>
            </div>

            <button className={styles["save-all-button"]}>Save All</button>

        </div>
    );
}

export default AlgorithmComparison