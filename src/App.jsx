
import React, { useState } from 'react';
import './App.css';
import AlphabetGame from './components/AlphabetGame';
import WordCategories from './components/WordCategories';



function App() {
  const [currentPage, setCurrentPage] = useState("alphabet"); // "alphabet" or "words"

  return (
    <div className="App">
      <header className="App-header flex justify-center p-4 bg-gray-800 text-white shadow-lg">
        <nav className="space-x-4">
          <button
            className={`px-6 py-3 rounded-full text-lg font-semibold transition-all duration-300
              ${currentPage === "alphabet" ? "bg-blue-500 hover:bg-blue-600" : "bg-gray-600 hover:bg-gray-700"}`}
            onClick={() => setCurrentPage("alphabet")}
          >
            Alphabet Game
          </button>
          <button
            className={`px-6 py-3 rounded-full text-lg font-semibold transition-all duration-300
              ${currentPage === "words" ? "bg-blue-500 hover:bg-blue-600" : "bg-gray-600 hover:bg-gray-700"}`}
            onClick={() => setCurrentPage("words")}
          >
            Word Categories
          </button>
        </nav>
      </header>

      <main className="flex-grow">
        {currentPage === "alphabet" && <AlphabetGame />}
        {currentPage === "words" && <WordCategories />}
      </main>
    </div>
  );
}

export default App;

