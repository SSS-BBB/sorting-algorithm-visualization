function randomArrayElement(n, a, b) {
    if (n <= 0) {
        console.log("Number of element can't be less than or equal to 0");
        return [];
    }

    const minElement = Math.min(a, b);
    const maxElement = Math.max(a, b);

    if (minElement <= 0) {
        console.log("Can't have element less than or equal to 0");
        return [];
    }

    const array = [];
    for (let _ = 0; _ < n; _++) {
        const randomNumber = Math.floor(Math.random() * (maxElement - minElement + 1)) + minElement;
        array.push(randomNumber);
    }

    return array;
}

export default randomArrayElement;

function getRandomizedArrayInfo(defaultShowNumberStatus, defaultShowIndexStatus, n, a, b, decimalDigits) {
    // array info structure
    const arrayInfo = {
        highestKey: -1,
        showNumber: defaultShowNumberStatus,
        showIndex: defaultShowIndexStatus,
        normalizedArray: []
    };

    // condition check
    if (n <= 0) {
        console.log("Number of element can't be less than or equal to 0");
        return arrayInfo;
    }

    const minElement = Math.min(a, b);
    const maxElement = Math.max(a, b);

    if (minElement <= 0) {
        console.log("Can't have element less than or equal to 0");
        return arrayInfo;
    }

    // start randomize proccess
    for (let i = 0; i < n; i++) {
        const randomNumber = roundToDecimal(Math.random() * (maxElement - minElement) + minElement, decimalDigits);
        arrayInfo.normalizedArray.push({
            key: i, value: randomNumber, valueToCompare: randomNumber
        });
        arrayInfo.highestKey = i;
    }

    return arrayInfo;
}

export { getRandomizedArrayInfo };

function roundToDecimal(num, decimal) {
    /*
    const powerOfTen = Math.pow(10, decimal); // 10 to the power of decimal degits
    let roundedNum = num * powerOfTen;
    roundedNum = Math.round(roundedNum);
    roundedNum = roundedNum * (1 / powerOfTen);
    */

    // make sure it's a number
    const toRoundNum = Number(num);
    return Number(toRoundNum.toFixed(decimal));
}

export { roundToDecimal }

function delayTime(msDelay = 200) {
    return new Promise((resolve) => {
        setTimeout(resolve, msDelay);
    });
}

export { delayTime }

function getNormalizedArrayKey(normalizedArray) {
    return new Set(
        normalizedArray.map(element => element.key)
    );
}

export { getNormalizedArrayKey }

function clamp(min, prefer, max) {
    return Math.max(min, Math.min(max, prefer));
}

export { clamp }