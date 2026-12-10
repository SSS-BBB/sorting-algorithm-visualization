import { useState } from "react";
import ArrayBar from "../components/array_bar/ArrayBar.jsx";
import algorithms from "../../data/algorithms.json";
import { getRandomizedArrayInfo, roundToDecimal } from "../../logics/Utils.js";
import "./DataEdit.css";

function DataEdit({ arrayInfoToEdit, onDataEditSave, toEditIndexes = null }) {

    const [arrayInfo, setArrayInfo] = useState(arrayInfoToEdit);
    const [toGenerateSize, setToGenerateSize] = useState(10);
    const [toGenerateMin, setToGenerateMin] = useState(10);
    const [toGenerateMax, setToGenerateMax] = useState(50);
    const [toGenerateDecimalDigit, setToGenerateDecimalDigit] = useState(0);

    function handleElementChange(event, index) {
        const newElementValue = event.target.value ? roundToDecimal(event.target.value, 2) : 1;
        if (newElementValue <= 0) {
            // TODO: (Optional) tell user that the value has to be more than 0
            return;
        }

        setArrayInfo({
            ...arrayInfo,
            normalizedArray: arrayInfo.normalizedArray.map((element, i) =>
                i === index ?
                    { ...element, value: newElementValue } :
                    { ...element }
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

        const valueToAdd = 10;

        setArrayInfo({
            ...arrayInfo,
            highestKey: newKey,
            normalizedArray: [...arrayInfo.normalizedArray, { key: newKey, value: valueToAdd }]
        });

        // setArray(a => [...a, { key: newKey, value: 10, normalizedValue: 10 / arrayInfo.maxValue }]);
    }

    function handleShowNumberStatusChanged(event) {
        const status = event.target.checked;
        setArrayInfo({ ...arrayInfo, showNumber: status });
    }

    function handleShowIndexStatusChanged(event) {
        const status = event.target.checked;
        setArrayInfo({ ...arrayInfo, showIndex: status });
    }

    function handleElementRemove(index) {
        if (arrayInfo.normalizedArray.length <= 1) {
            // TODO: (Optional) tell user that they can't remove an element when the array only has 1 element left
            return;
        }

        setArrayInfo({
            ...arrayInfo,
            normalizedArray: arrayInfo.normalizedArray.filter((_, i) => i !== index)
        });
    }

    function handleRandomGeneration() {
        if (toGenerateSize <= 0) {
            // TODO: (Optional) tell user that they can't have size less than or equal to 0
            return;
        }

        if (toGenerateMin <= 0 || toGenerateMax <= 0) {
            // TODO: (Optional) tell user that number less than or equals to 0 is not allowed
            return;
        }

        if (toGenerateDecimalDigit < 0 || toGenerateDecimalDigit > 2) {
            // TODO: (Optional) tell user that decimal digits cannot be less than 0 or equals to 2
            return;
        }

        setArrayInfo(getRandomizedArrayInfo(
            arrayInfo.showNumber, arrayInfo.showIndex,
            toGenerateSize, toGenerateMin, toGenerateMax, 
            toGenerateDecimalDigit)
        );
    }

    function handleSave() {
        if (onDataEditSave) {
            onDataEditSave(arrayInfo);
        }
    }

    const algorithmOptions = algorithms.map(algorithm =>
        <option key={algorithm.id} value={algorithm.id}>
            {algorithm.name}
        </option>
    );

    const arrayItems = arrayInfo.normalizedArray.map((element, index) =>
        <li key={element.key}>
            <span className="data-edit-index">{index}</span>
            <input name={`element-input-${element.key}`} type="number" min={1} className="data-edit-element" value={element.value} onChange={(e) => handleElementChange(e, index)} />
            <button className="data-edit-remove-button" onClick={() => handleElementRemove(index)} />
        </li>
    );

    return (
        <div className="data-edit">
            <div className="data-edit-bar-container">
                <ArrayBar arrayInfo={arrayInfo} showHover={false} />
            </div>
            <div className="data-edit-setting">

                <div className="data-edit-input-box">
                    <h5>Array Size (n) = {arrayInfo.normalizedArray.length}</h5>
                </div>

                <ul className="data-edit-array">
                    {arrayItems}
                </ul>

                <button className="data-edit-add-element" onClick={handleElementAdd}>
                    Add Element
                </button>

                <div className="data-edit-input-box center">
                    <div className="data-edit-input-box">
                        <input type="checkbox" onChange={(e) => handleShowNumberStatusChanged(e)} checked={arrayInfo.showNumber} />
                        <p>Show Number</p>
                    </div>
                    <div className="data-edit-input-box">
                        <input type="checkbox" onChange={(e) => handleShowIndexStatusChanged(e)} checked={arrayInfo.showIndex} />
                        <p>Show Index</p>
                    </div>
                </div>

                <div className="data-edit-num-setting">
                    <div className="data-edit-input-box">
                        <h5>Size</h5>
                        <input
                            name="array-size-input"
                            type="number"
                            className="data-edit-num-input"
                            value={toGenerateSize}
                            onChange={e => setToGenerateSize(parseInt(e.target.value))} />
                    </div>

                    <div className="data-edit-input-box">
                        <h5>Minimum</h5>
                        <input
                            name="array-minimum-input"
                            type="number"
                            className="data-edit-num-input"
                            value={toGenerateMin}
                            onChange={e => setToGenerateMin(Number(e.target.value))} />
                    </div>

                    <div className="data-edit-input-box">
                        <h5>Maximum</h5>
                        <input
                            name="array-maximum-input"
                            type="number"
                            className="data-edit-num-input"
                            value={toGenerateMax}
                            onChange={e => setToGenerateMax(Number(e.target.value))} />
                    </div>

                    <div className="data-edit-input-box">
                        <h5>Decimal Digits</h5>
                        <input
                            name="array-decimal-digits-input"
                            type="number"
                            className="data-edit-num-input"
                            value={toGenerateDecimalDigit}
                            onChange={e => setToGenerateDecimalDigit(parseInt(e.target.value))} />
                    </div>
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

                <div className="data-edit-gen-buttons">
                    <button className="data-edit-gen-random" onClick={handleRandomGeneration}>
                        Generate Randomly
                    </button>
                    <button className="data-edit-gen-best">Generate Best case</button>
                    <button className="data-edit-gen-worst">Generate Worst case</button>
                </div>

                <button className="data-edit-save" onClick={handleSave}>
                    Save
                </button>

            </div>
        </div>
    );
}

export default DataEdit