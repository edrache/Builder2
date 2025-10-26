document.addEventListener('DOMContentLoaded', () => {
    const gameBoard = document.getElementById('game-board');
    const playerRack = document.getElementById('player-rack');
    const scoreDisplay = document.getElementById('score');
    const letterInput = document.getElementById('letter-input');
    const shootButton = document.getElementById('shoot-button');
    const submitWordButton = document.getElementById('submit-word-button');

    const boardSize = 15;
    const rackSize = 7;
    let score = 0;
    let playerLetters = [];
    let selectedTile = null;
    let dictionary = [];
    let currentTurnTiles = [];

    const letterDistribution = {
        'A': 9, 'B': 2, 'C': 2, 'D': 4, 'E': 12, 'F': 2, 'G': 3, 'H': 2, 'I': 9, 'J': 1, 'K': 1, 'L': 4, 'M': 2,
        'N': 6, 'O': 8, 'P': 2, 'Q': 1, 'R': 6, 'S': 4, 'T': 6, 'U': 4, 'V': 2, 'W': 2, 'X': 1, 'Y': 2, 'Z': 1
    };

    const letterValues = {
        'A': 1, 'B': 3, 'C': 3, 'D': 2, 'E': 1, 'F': 4, 'G': 2, 'H': 4, 'I': 1, 'J': 8, 'K': 5, 'L': 1, 'M': 3,
        'N': 1, 'O': 1, 'P': 3, 'Q': 10, 'R': 1, 'S': 1, 'T': 1, 'U': 1, 'V': 4, 'W': 4, 'X': 8, 'Y': 4, 'Z': 10
    };

    let letterBag = [];

    async function fetchDictionary() {
        try {
            const response = await fetch('dictionary.json');
            dictionary = await response.json();
        } catch (error) {
            console.error('Error fetching dictionary:', error);
        }
    }

    function initializeLetterBag() {
        for (const letter in letterDistribution) {
            for (let i = 0; i < letterDistribution[letter]; i++) {
                letterBag.push(letter);
            }
        }
        letterBag = shuffle(letterBag);
    }

    function shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    function drawLetters(count) {
        const drawnLetters = [];
        for (let i = 0; i < count; i++) {
            if (letterBag.length > 0) {
                drawnLetters.push(letterBag.pop());
            }
        }
        return drawnLetters;
    }

    function createBoard() {
        for (let i = 0; i < boardSize * boardSize; i++) {
            const tile = document.createElement('div');
            tile.classList.add('board-tile');
            tile.dataset.row = Math.floor(i / boardSize);
            tile.dataset.col = i % boardSize;
            tile.id = `tile-${Math.floor(i / boardSize)}-${i % boardSize}`;
            gameBoard.appendChild(tile);
        }
    }

    function displayPlayerLetters() {
        playerRack.innerHTML = '';
        playerLetters.forEach(letter => {
            const tile = document.createElement('div');
            tile.classList.add('letter-tile');
            tile.textContent = letter;
            playerRack.appendChild(tile);
        });
    }

    function selectBoardTile(e) {
        if (e.target.classList.contains('board-tile')) {
            if (selectedTile) {
                selectedTile.classList.remove('selected-board-tile');
            }
            selectedTile = e.target;
            selectedTile.classList.add('selected-board-tile');
        }
    }

    function shootLetter() {
        const letter = letterInput.value.toUpperCase();
        letterInput.value = '';

        if (letter.length !== 1 || !/[A-Z]/.test(letter)) {
            alert('Please enter a single letter.');
            return;
        }

        if (!selectedTile) {
            alert('Please select a tile on the board to place the letter.');
            return;
        }

        if (selectedTile.textContent !== '') {
            alert('This tile is already occupied.');
            return;
        }

        const letterIndex = playerLetters.indexOf(letter);
        if (letterIndex === -1) {
            alert('You do not have that letter.');
            return;
        }

        selectedTile.textContent = letter;
        selectedTile.classList.add('letter-tile');
        currentTurnTiles.push(selectedTile);
        playerLetters.splice(letterIndex, 1);
        const newLetters = drawLetters(1);
        playerLetters.push(...newLetters);
        displayPlayerLetters();

        if (selectedTile) {
            selectedTile.classList.remove('selected-board-tile');
            selectedTile = null;
        }
    }

    function getTile(row, col) {
        return document.getElementById(`tile-${row}-${col}`);
    }

    function submitWord() {
        if (currentTurnTiles.length === 0) {
            alert("You haven't placed any letters.");
            return;
        }

        const words = new Set();
        let totalScore = 0;

        currentTurnTiles.forEach(tile => {
            const row = parseInt(tile.dataset.row);
            const col = parseInt(tile.dataset.col);

            // Horizontal word
            let hWord = tile.textContent;
            let i = col - 1;
            while (i >= 0 && getTile(row, i).textContent) {
                hWord = getTile(row, i).textContent + hWord;
                i--;
            }
            i = col + 1;
            while (i < boardSize && getTile(row, i).textContent) {
                hWord += getTile(row, i).textContent;
                i++;
            }
            if (hWord.length > 1) words.add(hWord);

            // Vertical word
            let vWord = tile.textContent;
            i = row - 1;
            while (i >= 0 && getTile(i, col).textContent) {
                vWord = getTile(i, col).textContent + vWord;
                i--;
            }
            i = row + 1;
            while (i < boardSize && getTile(i, col).textContent) {
                vWord += getTile(i, col).textContent;
                i++;
            }
            if (vWord.length > 1) words.add(vWord);
        });

        let allWordsValid = true;
        words.forEach(word => {
            if (!dictionary.includes(word.toUpperCase())) {
                allWordsValid = false;
            }
        });

        if (allWordsValid && words.size > 0) {
            words.forEach(word => {
                let wordScore = 0;
                for (const letter of word) {
                    wordScore += letterValues[letter];
                }
                totalScore += wordScore;
            });
            score += totalScore;
            scoreDisplay.textContent = `Score: ${score}`;
            currentTurnTiles = [];
        } else {
            alert('Invalid word(s) formed.');
            currentTurnTiles.forEach(tile => {
                tile.textContent = '';
                tile.classList.remove('letter-tile');
            });
            playerLetters.push(...currentTurnTiles.map(t => t.textContent));
            currentTurnTiles = [];
            displayPlayerLetters();
        }
    }

    async function startGame() {
        await fetchDictionary();
        initializeLetterBag();
        createBoard();
        playerLetters = drawLetters(rackSize);
        displayPlayerLetters();
        gameBoard.addEventListener('click', selectBoardTile);
        shootButton.addEventListener('click', shootLetter);
        submitWordButton.addEventListener('click', submitWord);
    }

    startGame();
});