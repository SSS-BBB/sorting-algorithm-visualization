import { useContext, useRef, useLayoutEffect } from "react";
import styles from "./ArrayBar.module.css";
import { ChangeToEditArrayContext } from "../../../Contexts.jsx";

// if animation duration is less than its minimum, 
// bar moving animation will not be played
const minAnimationDuration = 80;
function ArrayBar({ arrayInfo, 
    showHover = true, algorithm = null, 
    visualizeProperty = null, onEditArrayClicked = null,
    animationDuration = 120 }) {

    // context variables
    const changeToEditArray = useContext(ChangeToEditArrayContext);

    // ref variables
    const barNodes = useRef(new Map());
    const prevPositions = useRef(new Map());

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

    function printMap(map) {
        for (const [key, value] of map.entries()) {
            console.log(`${key}: ${value}`);
        }
    }



    const maximumHeight = 100; // %

    const { maxVal } = getMinMaxValue();

    function getBarStyle(element) {
        const barStyle = {
            height: `${(element.value / maxVal) * maximumHeight}%`
        };

        if (!visualizeProperty || !visualizeProperty[element.key]) {
            return barStyle;
        }

        const barBackgroundColor = visualizeProperty[element.key].backgroundColor;
        if (barBackgroundColor) {
            barStyle.backgroundColor = barBackgroundColor;
        }

        const barColor = visualizeProperty[element.key].color;
        if (barColor) {
            barStyle.color = barColor;
        }

        return barStyle;
    }

    // list items
    const elementBar = arrayInfo.normalizedArray.map((element, index) =>
        <li className={styles["bar-container"]} key={element.key}>
            <div
                ref={node => {
                    barNodes.current.set(element.key, node);

                    return () => {
                        barNodes.current.delete(element.key);
                    };
                }}
                style={getBarStyle(element)}
                className={styles["element-bar"]}>
                {arrayInfo.showNumber ? element.value : ""}
            </div>

            {arrayInfo.showIndex ? index : ""}

        </li>
    );

    // do move animation when this component is re-rendered
    useLayoutEffect(() => {

        // prevPositions clean up
        const currentKeys = new Set(
            arrayInfo.normalizedArray.map(element => element.key)
        );

        for (const key of prevPositions.current.keys()) {
            if (!currentKeys.has(key)) {
                prevPositions.current.delete(key);
            }
        }

        if (barNodes.current.size == 0) {
            // first time rendering the component. can't animate the move
            return;
        }

        if (animationDuration < minAnimationDuration) {
            return;
        }

        // move animation logic
        arrayInfo.normalizedArray.forEach((element) => {
            const bar = barNodes.current.get(element.key);
            if (!bar) return;
            const barBound = bar.getBoundingClientRect();
            const barCurrentPosition = {
                left: barBound.left, top: barBound.top
            };

            // get prev position and check if it exists
            const barPrevPosition = prevPositions.current.get(element.key);
            if (barPrevPosition) {
                // calculate the amount to move
                const deltaX = barPrevPosition.left - barCurrentPosition.left;

                if (deltaX !== 0) {
                    // finish previous animation before doing new animation
                    bar.getAnimations().forEach(animation => animation.finish());

                    // do move animation
                    bar.animate([
                        {
                            transform: `translateX(${deltaX}px)`
                        },
                        {
                            transform: "translateX(0)"
                        }
                    ], {
                        duration: animationDuration,
                        easing: "ease-in-out"
                    });
                }
            }

            // store current position to prevPosition to use it for the next swap
            prevPositions.current.set(element.key, barCurrentPosition);

        });
    }, [arrayInfo.normalizedArray, animationDuration]);

    const containerClassName = `${styles["array-bar"]} ${showHover ? styles["show-hover"] : ""}`;

    function handleClick() {
        if (showHover && algorithm) {
            if (onEditArrayClicked) {
                onEditArrayClicked();
            }

            // Change to edit array page
            changeToEditArray(algorithm, arrayInfo);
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