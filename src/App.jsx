import { useState } from "react";
import AlgorithmSelection from "./pages/algorithm_selection/AlgorithmSelection.jsx"
import SingleVisualization from "./pages/single_visualization/SingleVisualization.jsx"
import DataEdit from "./pages/data_edit/DataEdit.jsx"
import AlgorithmComparison from "./pages/algorithm_comparison/AlgorithmComparison.jsx"
import Page from "./Enums.js"
import algorithms from "./data/algorithms.json";
import randomArrayElement from "./logics/Utils.js";
import "./App.css"

function Header({ headerTitle, prevPages = [], onBackClick }) {

  return (
    <div className="header">
      {prevPages.length > 0 ? <button className="back" onClick={onBackClick}>←</button> : <></>}
      <h2>{headerTitle}</h2>
    </div>
  );
}

function App() {
  const [currentPage, setCurrentPage] = useState(Page.ALGORITHM_SELECTION);
  const [headerTitles, setHeaderTitles] = useState(["Sorting Algorithm Visualization"]);
  const [prevPages, setPrevPages] = useState([]);

  // Single Visualization
  const [selectedSingleAlgo, setSelectedSingleAlgo] = useState(algorithms[0]);

  // const array = [40, 30, 20, 35, 32, 59, 46, 48, 50, 68, 79];
  const array = randomArrayElement(10, 10, 50);
  const minElement = Math.min(...array);
  if (minElement <= 0) {
    console.log("Cannot have element less than or equal to 0 in an array.");
    return (<></>);
  }

  const maxElement = Math.max(...array);

  // add key to each element and convert each element to be from 0 to 1 proportional to its value
  const normalizedArrayTemp = [];
  array.map((element, index) => {
    const normalizedElement = {};
    normalizedElement.key = index;
    normalizedElement.value = element;
    normalizedElement.normalizedValue = element / maxElement;
    normalizedArrayTemp.push(normalizedElement);
  });
  const normalizedArray = normalizedArrayTemp;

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

  return (
    <div>
      <Header headerTitle={headerTitles[headerTitles.length - 1]} prevPages={prevPages} onBackClick={handleBackClick} />

      {currentPage === Page.ALGORITHM_SELECTION &&
        <AlgorithmSelection onAlgorithmSelect={handleAlgorithmSelect} />
      }
      {currentPage === Page.SINGLE_VISUALIZATION &&
        <SingleVisualization
          normalizedArray={normalizedArray}
          worstTimeComplexity={selectedSingleAlgo.timeComplexity.worstCase}
          avgTimeComplexity={selectedSingleAlgo.timeComplexity.averageCase}
          bestTimeComplexity={selectedSingleAlgo.timeComplexity.bestCase}
          source={selectedSingleAlgo.source}
        />
      }
      {currentPage === Page.DATA_EDIT && <DataEdit normalizedArrayToEdit={normalizedArray} />}
      {currentPage === Page.ALGORITHM_COMPARISON && <AlgorithmComparison normalizedArray={normalizedArray} />}
    </div>
  );
}

export default App