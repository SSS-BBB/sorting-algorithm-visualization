import { useContext } from "react";
import styles from "./ArrayBar.module.css";
import { ChangeToEditArrayContext } from "../../../Contexts.jsx";

function ArrayBar({ arrayInfo, showHover = true,
    algorithm = null }) {
    
    function getMinMaxValue() {
        const array = arrayInfo.normalizedArray;
        let minValue = array[0].value;
        let maxValue = array[0].value;

        for (let i = 0; i < array.length; i++) {
            if (array[i].value < minValue) {
                minValue = array[i].value;
            }
            if (array[i].value > maxValue) {
                maxValue = array[i].value;
            }
        }

        return { minVal: minValue, maxVal: maxValue }
    }

    const changeToEditArray = useContext(ChangeToEditArrayContext);

    const maximumHeight = 100; // %

    const { maxVal } = getMinMaxValue();

    const elementBar = arrayInfo.normalizedArray.map((element, index) =>
        <li className={styles["bar-container"]} key={element.key}>
            <div
                style={{ height: `${(element.value / maxVal) * maximumHeight}%` }}
                className={styles["element-bar"]}>
                {arrayInfo.showNumber ? element.value : ""}
            </div>

            {arrayInfo.showIndex ? index : ""}

        </li>
    )

    const containerClassName = `${styles["array-bar"]} ${showHover ? styles["show-hover"] : ""}`;

    function handleClick() {
        if (showHover && algorithm) {
            // Change to edit array page
            changeToEditArray(algorithm);
        }
    }

    return (
        <ul className={containerClassName} onClick={handleClick}>
            {elementBar}
            <button className={styles["edit-array-button"]}>
                Edit Array
            </button>
        </ul>
    );
}

export default ArrayBar