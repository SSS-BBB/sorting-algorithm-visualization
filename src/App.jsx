import { useState } from "react";
import AlgorithmSelection from "./pages/algorithm_selection/AlgorithmSelection.jsx"
import SingleVisualization from "./pages/single_visualization/SingleVisualization.jsx"
import DataEdit from "./pages/data_edit/DataEdit.jsx"
import AlgorithmComparison from "./pages/algorithm_comparison/AlgorithmComparison.jsx"
import Page from "./Enums.js"
import algorithms from "./data/algorithms.json";
import { getRandomizedArrayInfo } from "./logics/Utils.js";
import { ChangeToEditArrayContext } from "./Contexts.jsx";
import "./App.css"

// Array Initialize
const arrayInfo = getRandomizedArrayInfo(true, true, 10, 10, 50);

// default array in algorithm comparison page
const defaultCompareArrayInfo = getRandomizedArrayInfo(false, false, 10, 10, 50);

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
  const [headerTitles, setHeaderTitles] = useState(["Sorting Algorithm Visualization", "Selection sort"]);
  const [prevPages, setPrevPages] = useState([Page.ALGORITHM_SELECTION]);

  // Single Visualization state variables
  const [selectedSingleAlgo, setSelectedSingleAlgo] = useState(algorithms[2]);
  const [singleArrayInfo, setSingleArrayInfo] = useState(arrayInfo);

  // Data Edit state variables
  const [toEditArrayInfo, setToEditArrayInfo] = useState(arrayInfo);

  // Alogirthm Comparison state variables
  const [algorithmList, setAlgorithmList] = useState([]);
  const [arrayInfoList, setArrayInfoList] = useState([]);
  const [toEditIndexes, setToEditIndexes] = useState([]);

  function onDataEditSave(editedArrayInfo) {
    if (prevPages[prevPages.length - 1] === Page.SINGLE_VISUALIZATION && editedArrayInfo) {
      setSingleArrayInfo(editedArrayInfo);
      handleBackClick();
    }

    else if (prevPages[prevPages.length - 1] === Page.ALGORITHM_COMPARISON && toEditIndexes.length > 0) {
      // save array for some/all algorithms
      const editedArrayInfoList = [...arrayInfoList];
      for (const index of toEditIndexes) {
        if (index < 0 || index >= arrayInfoList.length) continue;
        editedArrayInfoList[index] = editedArrayInfo;
      }
      setArrayInfoList(editedArrayInfoList);
      setToEditIndexes([]); // clear to edit indexes
      handleBackClick();
    }
  }

  function addHeaderAndPrevPage(header, prevPage) {
    setHeaderTitles([...headerTitles, header]);
    setPrevPages([...prevPages, prevPage]);
  }

  function addNewAlgorithmList(algorithm) {
    // add new algorithm for comparison page
    setAlgorithmList([...algorithmList, algorithm]);
    
    // also add new array info for the new algorithm
    if (arrayInfoList.length === 0) {
      // add default array if array info list is empty
      setArrayInfoList([...arrayInfoList, defaultCompareArrayInfo]);
    }
    else {
      // add new array the same as the last array in array info list
      setArrayInfoList([...arrayInfoList, arrayInfoList[arrayInfoList.length - 1]]);
    }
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
    if (prevPages[prevPages.length - 1] === Page.ALGORITHM_COMPARISON) {
      // add new algorithm
      addNewAlgorithmList(algorithm);
      // change to comparison page
      addHeaderAndPrevPage("Algorithm Comparison", Page.ALGORITHM_SELECTION);
      setCurrentPage(Page.ALGORITHM_COMPARISON);
    }
    else {
      setCurrentPage(Page.SINGLE_VISUALIZATION);
      addHeaderAndPrevPage(algorithm.name, Page.ALGORITHM_SELECTION);
      setSelectedSingleAlgo(algorithm);
    }
  }

  function changeToEditArrayPage(algorithm, selectedArrayInfo = null) {
    if (currentPage === Page.SINGLE_VISUALIZATION) {
      setToEditArrayInfo(singleArrayInfo);
    }
    else if (currentPage === Page.ALGORITHM_COMPARISON && selectedArrayInfo) {
      setToEditArrayInfo(selectedArrayInfo);
    }
    const algorithmName = algorithm ? "for " + algorithm.name : "";
    addHeaderAndPrevPage(`Data Edit ${algorithmName}`, currentPage);
    setCurrentPage(Page.DATA_EDIT);
  }

  // Single visualization function
  function handleSortingArraySaved(savedArray) {
    setSingleArrayInfo({ ...savedArray });
  }

  function handleCompareMode(algorithm, arrayInfo) {
    // made array info not show index and number
    const compareArrayInfo = {...arrayInfo, showIndex: false, showNumber: false};

    // add new algorithm and array to comparison page
    setAlgorithmList([...algorithmList, algorithm]);
    setArrayInfoList([...arrayInfoList, compareArrayInfo]);

    // change to comparison page
    addHeaderAndPrevPage("Algorithm Comparison", currentPage);
    setCurrentPage(Page.ALGORITHM_COMPARISON);
  }

  // Algorithm comparison function
  function handleAddToEditIndex(indexes) {
    setToEditIndexes([...toEditIndexes, ...indexes]);
  }

  function handleSaveAll(toSaveArrayInfoList) {
    setArrayInfoList(toSaveArrayInfoList);
  }

  function handleAddAlgoClicked() {
    // change to algorithm selection page to select algorithm to add
    addHeaderAndPrevPage("Select Algorithm", Page.ALGORITHM_COMPARISON);
    setCurrentPage(Page.ALGORITHM_SELECTION);
  }


  return (
    <div>
      <Header headerTitle={headerTitles[headerTitles.length - 1]} prevPages={prevPages} onBackClick={handleBackClick} />

      <ChangeToEditArrayContext.Provider value={changeToEditArrayPage}>
        {currentPage === Page.ALGORITHM_SELECTION &&
          <AlgorithmSelection onAlgorithmSelect={handleAlgorithmSelect} />
        }
        {currentPage === Page.SINGLE_VISUALIZATION &&
          <SingleVisualization
            arrayInfo={singleArrayInfo}
            algorithm={selectedSingleAlgo}
            onArraySaved={handleSortingArraySaved}
            onComparisonMode={handleCompareMode}
          />
        }
        {currentPage === Page.DATA_EDIT &&
          <DataEdit
            arrayInfoToEdit={toEditArrayInfo}
            onDataEditSave={onDataEditSave}
            toEditIndexes={toEditIndexes} />}
        {currentPage === Page.ALGORITHM_COMPARISON &&
          <AlgorithmComparison
            arrayInfo={arrayInfo}
            algorithmList={algorithmList}
            defaultArrayInfoList={arrayInfoList}
            onAddToEditIndex={handleAddToEditIndex}
            onAddAlgoClicked={handleAddAlgoClicked}
            onSaveAll={handleSaveAll} />
        }
      </ChangeToEditArrayContext.Provider>
    </div>
  );
}

export default App