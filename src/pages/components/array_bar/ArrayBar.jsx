import { useContext } from "react";
import styles from "./ArrayBar.module.css";
import { ChangeToEditArrayContext } from "../../../App.jsx";

function ArrayBar({ normalizedArray,
    showNumber = true, showIndex = true, showHover = true,
    algorithm = null }) {
    
    const changeToEditArray = useContext(ChangeToEditArrayContext);

    const maximumHeight = 100; // %

    const elementBar = normalizedArray.map((element, index) =>
        <li className={styles["bar-container"]} key={element.key}>
            <div
                style={{ height: `${element.normalizedValue * maximumHeight}%` }}
                className={styles["element-bar"]}>
                {showNumber ? element.value : ""}
            </div>

            {showIndex ? index : ""}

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