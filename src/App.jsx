import { useState } from "react";
import AlgorithmSelection from "./pages/algorithm_selection/AlgorithmSelection.jsx"
import SingleVisualization from "./pages/single_visualization/SingleVisualization.jsx"
import DataEdit from "./pages/data_edit/DataEdit.jsx"
import AlgorithmComparison from "./pages/algorithm_comparison/AlgorithmComparison.jsx"
import Page from "./Enums.js"
import algorithms from "./data/algorithms.json";
import randomArrayElement, { delayTime, getRandomizedArrayInfo } from "./logics/Utils.js";
import { initCheckStepProgress, checkSortStep } from "./logics/SortingFunctions.js";
import { ChangeToEditArrayContext, VisualizePropertyContext } from "./Contexts.jsx";
import "./App.css"

// Array Initialize
/*
// const array = [40, 30, 20, 35, 32, 59, 46, 48, 50, 68, 79];
const array = randomArrayElement(10, 10, 50);

// add key to each element and convert each element to be from 0 to 1 proportional to its value
const arrayInfo = {};
arrayInfo.showNumber = true;
arrayInfo.showIndex = true;

const normalizedArrayTemp = [];
array.map((element, index) => {
  const normalizedElement = {};
  normalizedElement.key = index;
  normalizedElement.value = element;
  normalizedArrayTemp.push(normalizedElement);
  arrayInfo.highestKey = index;
});
arrayInfo.normalizedArray = normalizedArrayTemp;
*/

const arrayInfo = getRandomizedArrayInfo(true, true, 10, 10, 50);

function Header({ headerTitle, prevPages = [], onBackClick }) {

  return (
    <div className="header">
      {prevPages.length > 0 ? <button className="back" onClick={onBackClick}>←</button> : <></>}
      <h2>{headerTitle}</h2>
    </div>
  );
}

function App() {
  const [currentPage, setCurrentPage] = useState(Page.SINGLE_VISUALIZATION);
  const [headerTitles, setHeaderTitles] = useState(["Sorting Algorithm Visualization", "Bubble sort"]);
  const [prevPages, setPrevPages] = useState([Page.ALGORITHM_SELECTION]);
  const [isVisualizing, setIsVisualizing] = useState(false);
  const [visualizeProperty, setVisualizeProperty] = useState({});

  // Single Visualization state variables
  const [selectedSingleAlgo, setSelectedSingleAlgo] = useState(algorithms[0]);
  const [singleArrayInfo, setSingleArrayInfo] = useState(arrayInfo);

  // Data Edit state variables
  const [toEditArrayInfo, setToEditArrayInfo] = useState(arrayInfo);

  function onDataEditSave(editedArrayInfo) {
    if (prevPages[prevPages.length - 1] == Page.SINGLE_VISUALIZATION) {
      setSingleArrayInfo(editedArrayInfo);
      handleBackClick();
    }
  }

  function addHeaderAndPrevPage(header, prevPage) {
    setHeaderTitles([...headerTitles, header]);
    setPrevPages([...prevPages, prevPage]);
  }

  function handleBackClick() {
    if (prevPages.length == 0) {
      console.log("Back button is not supposed to be clickable when there's no previous pages.");
      return;
    }

    const prevPageIndex = prevPages.length - 1;
    setCurrentPage(prevPages[prevPageIndex]);
    setPrevPages(prevPages.slice(0, prevPageIndex));
    setHeaderTitles(headerTitles.slice(0, headerTitles.length - 1));
  }

  function handleAlgorithmSelect(algorithm) {
    setCurrentPage(Page.SINGLE_VISUALIZATION);
    addHeaderAndPrevPage(algorithm.name, Page.ALGORITHM_SELECTION);
    setSelectedSingleAlgo(algorithm);
  }

  function changeToEditArrayPage(algorithm) {
    if (currentPage == Page.SINGLE_VISUALIZATION) {
      setToEditArrayInfo(singleArrayInfo);
    }
    addHeaderAndPrevPage(`Data Edit for ${algorithm.name}`, currentPage);
    setCurrentPage(Page.DATA_EDIT);
  }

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

  function handleCheckSort(arrayToCheck) {
    if (isVisualizing) {
      return;
    }

    startCheckSorting(arrayToCheck);
  }

  // Single visualization function
  function handleSingleArrayUpdate(updatedNormalizedArray, barProperty = null) {
    setSingleArrayInfo({ ...singleArrayInfo, normalizedArray: updatedNormalizedArray });
    if (barProperty) {
      setVisualizeProperty(barProperty);
    }
  }

  async function handleSortingFinished(finishedSortedArray) {
    setIsVisualizing(true);
    await delayTime(400); // delay before check sorting
    startCheckSorting(finishedSortedArray);
  }

  return (
    <div>
      <Header headerTitle={headerTitles[headerTitles.length - 1]} prevPages={prevPages} onBackClick={handleBackClick} />

      <ChangeToEditArrayContext.Provider value={changeToEditArrayPage}>
        <VisualizePropertyContext.Provider value={visualizeProperty}>
          {currentPage === Page.ALGORITHM_SELECTION &&
            <AlgorithmSelection onAlgorithmSelect={handleAlgorithmSelect} />
          }
          {currentPage === Page.SINGLE_VISUALIZATION &&
            <SingleVisualization
              arrayInfo={singleArrayInfo}
              algorithm={selectedSingleAlgo}
              source={selectedSingleAlgo.source}
              onArrayUpdated={handleSingleArrayUpdate}
              onCheckSort={handleCheckSort}
              onSortFinished={handleSortingFinished}
              isVisualizing={isVisualizing}
            />
          }
          {currentPage === Page.DATA_EDIT && <DataEdit arrayInfoToEdit={toEditArrayInfo} onDataEditSave={onDataEditSave} />}
          {currentPage === Page.ALGORITHM_COMPARISON && <AlgorithmComparison arrayInfo={arrayInfo} />}
        </VisualizePropertyContext.Provider>
      </ChangeToEditArrayContext.Provider>
    </div>
  );
}

export default App