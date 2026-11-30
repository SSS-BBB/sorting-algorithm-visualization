import { useState } from "react";
import ArrayBar from "../components/array_bar/ArrayBar.jsx";
import algorithms from "../../data/algorithms.json";
import "./DataEdit.css";

function DataEdit({ arrayInfoToEdit }) {

    const [arrayInfo, setArrayInfo] = useState(arrayInfoToEdit);
    // const [array, setArray] = useState(arrayInfoToEdit.normalizedArray);

    function getMinMaxValue(value, changedIndex) {
        // get minimun and maximun value from array info and new value

        let minValue = value;
        let maxValue = value;

        const array = arrayInfo.normalizedArray;

        for (let i = 0; i < array.length; i++) {
            if (i === changedIndex) {
                continue;
            }

            if (array[i].value < minValue) {
                minValue = array[i].value;
            }
            if (array[i].value > maxValue) {
                maxValue = array[i].value;
            }
        }

        return { newMin: minValue, newMax: maxValue }
    }

    function handleElementChange(event, index) {
        const newElementValue = event.target.value ? parseInt(event.target.value) : 1;
        if (newElementValue <= 0) {
            // TODO: (Optional) tell user that the value has to be more than 0
            return;
        }

        const { newMin, newMax } = getMinMaxValue(newElementValue, index);

        setArrayInfo({
            ...arrayInfo, minValue: newMin, maxValue: newMax,
            normalizedArray: arrayInfo.normalizedArray.map((element, i) =>
                i === index ?
                    { ...element, value: newElementValue, normalizedValue: newElementValue / newMax } :
                    { ...element, normalizedValue: element.value / newMax }
            )
        });

        // setArray(a =>
        //     a.map((element, i) => 
        //         i === index ? 
        //             { ...element, value: newElementValue, normalizedValue: newElementValue / arrayInfo.maxValue } : 
        //             { ...element, normalizedValue: element.value / arrayInfo.maxValue }
        //     )
        // );
    }

    function handleElementAdd() {
        const newKey = arrayInfo.highestKey + 1;

        setArrayInfo({...arrayInfo,
            highestKey: newKey,
            normalizedArray: [...arrayInfo.normalizedArray, { key: newKey, value: 10, normalizedValue: 10 / arrayInfo.maxValue }]
        });

        // setArray(a => [...a, { key: newKey, value: 10, normalizedValue: 10 / arrayInfo.maxValue }]);
    }

    const algorithmOptions = algorithms.map(algorithm =>
        <option key={algorithm.id} value={algorithm.id}>
            {algorithm.name}
        </option>
    );

    const arrayItems = arrayInfo.normalizedArray.map((element, index) =>
        <li key={element.key}>
            <span className="data-edit-index">{index}</span>
            <input type="number" min={1} className="data-edit-element" value={element.value} onChange={(e) => handleElementChange(e, index)} />
            <button className="data-edit-remove-button" />
        </li>
    );

    return (
        <div className="data-edit">
            <div className="data-edit-bar-container">
                <ArrayBar arrayInfo={arrayInfo} showHover={false} />
            </div>
            <div className="data-edit-setting">

                <div className="data-edit-input-box">
                    <h5>Array Size (n) = 8</h5>
                </div>

                <ul className="data-edit-array">
                    {arrayItems}
                </ul>

                <button className="data-edit-add-element" onClick={handleElementAdd}>
                    Add Element
                </button>

                <div className="data-edit-input-box center">
                    <div className="data-edit-input-box">
                        <input type="checkbox" />
                        <p>Show Number</p>
                    </div>
                    <div className="data-edit-input-box">
                        <input type="checkbox" />
                        <p>Show Index</p>
                    </div>
                </div>

                <div className="data-edit-input-box">
                    <h5>Size</h5>
                    <input type="number" className="data-edit-size-input" />
                    <button className="data-edit-gen-random">
                        Generate Randomly
                    </button>
                </div>


                <div className="data-edit-algo-setting">
                    <div className="data-edit-input-box">
                        <h5>Algorithm</h5>
                        <select name="algorithm-name">
                            {algorithmOptions}
                        </select>
                    </div>
                    <div className="data-edit-input-box">
                        <h5>Order type</h5>
                        <select name="order-type">
                            <option value="ascending">Ascending</option>
                            <option value="descending">Descending</option>
                        </select>
                    </div>
                </div>

                <div className="data-edit-gen-best-and-worst">
                    <button className="data-edit-gen-best">Generate Best case</button>
                    <button className="data-edit-gen-worst">Generate Worst case</button>
                </div>

                <button className="data-edit-save">
                    Save
                </button>

            </div>
        </div>
    );
}

export default DataEdit