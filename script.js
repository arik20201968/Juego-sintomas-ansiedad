document.addEventListener('DOMContentLoaded', () => {

    // --- ELEMENTOS DEL DOM ---
    const themeSwitcher = document.getElementById('theme-switcher');
    const gameSections = document.querySelectorAll('.game-section');
    const nextGameBtn = document.getElementById('next-game-btn');
    const gameDataEl = document.getElementById('game-data');

    // --- VERIFICACIÓN DE ELEMENTOS ---
    if (!themeSwitcher || !nextGameBtn || gameSections.length === 0 || !gameDataEl) {
        console.error("Error: No se encontraron uno o más elementos del DOM. Revisa los IDs en tu HTML.");
        alert("Error: La aplicación no pudo cargarse correctamente.");
        return; // Detiene la ejecución si falta algo
    }

    // --- DATOS DEL JUEGO ---
    const gameData = JSON.parse(gameDataEl.textContent);

    // --- ESTADO DEL JUEGO ---
    let currentTheme = 'light'; // Valor por defecto
    try {
        // Intenta obtener el tema guardado de forma segura
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'light' || savedTheme === 'dark') {
            currentTheme = savedTheme;
        }
    } catch (e) {
        console.warn("No se pudo acceder a localStorage. El tema no se guardará entre sesiones.");
    }

    let currentGameIndex = 0;
    let gameStates = [
        { progress: 0, total: gameData.game1.options.length, completed: false },
        { progress: 0, total: gameData.game2.symptoms.length, completed: false },
        { progress: 0, total: gameData.game3.questions.length, completed: false }
    ];

    // --- FUNCIÓN DE INICIALIZACIÓN ---
    function init() {
        setupTheme();
        setupGame(currentGameIndex);
        addEventListeners();
    }

    // --- LÓGICA DE TEMA (MÁS SEGURA) ---
    function setupTheme() {
        document.body.classList.remove('dark-theme'); // Limpia por si acaso
        if (currentTheme === 'dark') {
            document.body.classList.add('dark-theme');
        }
        themeSwitcher.textContent = currentTheme === 'dark' ? '☀️' : '🌙';
    }

    function toggleTheme() {
        currentTheme = (currentTheme === 'light') ? 'dark' : 'light';
        try {
            // Intenta guardar el tema de forma segura
            localStorage.setItem('theme', currentTheme);
        } catch (e) {
            console.warn("No se pudo guardar el tema en localStorage.");
        }
        setupTheme();
    }

    // --- LÓGICA DE NAVEGACIÓN ENTRE JUEGOS ---
    function showGame(index) {
        currentGameIndex = index;
        gameSections.forEach((section, i) => {
            section.classList.toggle('active', i === index);
        });

        // Actualizar botones de navegación
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach((btn, i) => {
            btn.classList.toggle('active', i === index);
        });

        nextGameBtn.classList.add('hidden');
        setupGame(currentGameIndex);
    }

    function nextGame() {
        if (currentGameIndex < gameSections.length - 1) {
            showGame(currentGameIndex + 1);
        }
    }

    // --- CONFIGURACIÓN GENERAL DE JUEGOS ---
    function setupGame(index) {
        // Reiniciar el estado del juego si es necesario
        if (!gameStates[index].initialized) {
            gameStates[index].progress = 0;
            gameStates[index].completed = false;
            gameStates[index].initialized = true;

            // Actualizar barra de progreso
            document.getElementById(`progress-bar-${index + 1}`).style.width = '0%';
        }

        switch (index) {
            case 0: initGame1(); break;
            case 1: initGame2(); break;
            case 2: initGame3(); break;
        }
    }

    // --- LÓGICA DE PROGRESO Y FINALIZACIÓN ---
    function updateProgress(gameIndex) {
        const state = gameStates[gameIndex];
        state.progress++;
        const percentage = (state.progress / state.total) * 100;
        document.getElementById(`progress-bar-${gameIndex + 1}`).style.width = `${percentage}%`;

        if (state.progress === state.total) {
            state.completed = true;
            setTimeout(() => {
                if (currentGameIndex < gameSections.length - 1) {
                    nextGameBtn.textContent = "Siguiente Juego";
                    nextGameBtn.onclick = nextGame;
                    nextGameBtn.classList.remove('hidden');
                } else {
                    nextGameBtn.textContent = "Reiniciar";
                    nextGameBtn.onclick = () => location.reload();
                    nextGameBtn.classList.remove('hidden');
                    alert("¡Felicidades! Has completado todos los juegos.");
                }
            }, 500);
        }
    }

    // --- LÓGICA DEL JUEGO 1: COMPLETAR LA FRASE ---
    function initGame1() {
        const optionsContainer = document.getElementById('options-container-1');
        const dropZones = document.querySelectorAll('#game-1 .drop-zone');

        const shuffledOptions = shuffleArray([...gameData.game1.options]);
        optionsContainer.innerHTML = '';
        shuffledOptions.forEach(opt => {
            optionsContainer.innerHTML += `<div class="draggable-item" draggable="true" id="${opt.id}">${opt.text}</div>`;
        });

        const draggables = document.querySelectorAll('#game-1 .draggable-item');

        draggables.forEach(draggable => {
            draggable.addEventListener('dragstart', () => draggable.classList.add('dragging'));
            draggable.addEventListener('dragend', () => draggable.classList.remove('dragging'));
        });

        dropZones.forEach(zone => {
            zone.addEventListener('dragover', e => {
                e.preventDefault();
                if (!zone.classList.contains('correct')) zone.classList.add('drag-over');
            });
            zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
            zone.addEventListener('drop', e => {
                e.preventDefault();
                zone.classList.remove('drag-over');
                const draggedId = document.querySelector('.dragging').id;

                if (zone.dataset.correctId === draggedId) {
                    const draggedElement = document.getElementById(draggedId);
                    draggedElement.classList.remove('dragging');
                    draggedElement.setAttribute('draggable', 'false');
                    zone.appendChild(draggedElement);
                    zone.classList.add('correct');
                    updateProgress(0);
                }
            });
        });
    }

    // --- LÓGICA DEL JUEGO 2: CLASIFICAR SÍNTOMAS ---
    function initGame2() {
        const listContainer = document.getElementById('symptoms-list-container');
        const dropZones = document.querySelectorAll('#game-2 .drop-zone-column');

        const shuffledSymptoms = shuffleArray([...gameData.game2.symptoms]);
        listContainer.innerHTML = '';
        shuffledSymptoms.forEach((symptom, index) => {
            listContainer.innerHTML += `<div class="draggable-item" draggable="true" id="symptom-${index}" data-category="${symptom.category}">${symptom.text}</div>`;
        });

        const draggables = document.querySelectorAll('#game-2 .draggable-item');

        draggables.forEach(draggable => {
            draggable.addEventListener('dragstart', () => draggable.classList.add('dragging'));
            draggable.addEventListener('dragend', () => draggable.classList.remove('dragging'));
        });

        dropZones.forEach(zone => {
            zone.addEventListener('dragover', e => {
                e.preventDefault();
                zone.classList.add('drag-over');
            });
            zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
            zone.addEventListener('drop', e => {
                e.preventDefault();
                zone.classList.remove('drag-over');
                const draggedElement = document.querySelector('.dragging');

                if (draggedElement.dataset.category === zone.dataset.category) {
                    draggedElement.classList.remove('dragging');
                    draggedElement.setAttribute('draggable', 'false');
                    zone.appendChild(draggedElement);
                    updateProgress(1);
                }
            });
        });
    }

    // --- LÓGICA DEL JUEGO 3: CUESTIONARIO ---
    function initGame3() {
        const quizContainer = document.getElementById('quiz-container');
        quizContainer.innerHTML = '';
        const shuffledQuestions = shuffleArray([...gameData.game3.questions]);

        shuffledQuestions.forEach((q, index) => {
            const questionBlock = document.createElement('div');
            questionBlock.className = 'question-block';
            questionBlock.id = `question-${index}`;

            const shuffledOptions = shuffleArray([...q.options]);
            let optionsHTML = shuffledOptions.map(opt =>
                `<button class="option-btn" data-answer="${q.answer}">${opt}</button>`
            ).join('');

            questionBlock.innerHTML = `<p>${q.question}</p><div class="options-grid">${optionsHTML}</div>`;
            quizContainer.appendChild(questionBlock);
        });

        document.querySelectorAll('#game-3 .option-btn').forEach(btn => {
            btn.addEventListener('click', handleQuizAnswer);
        });
    }

    function handleQuizAnswer(e) {
        const selectedBtn = e.target;
        const correctAnswer = selectedBtn.dataset.answer;
        const selectedAnswer = selectedBtn.textContent;

        if (selectedAnswer === correctAnswer) {
            const questionBlock = selectedBtn.closest('.question-block');
            questionBlock.style.maxHeight = `${questionBlock.offsetHeight}px`;
            requestAnimationFrame(() => {
                questionBlock.classList.add('disappearing');
            });

            questionBlock.addEventListener('transitionend', () => questionBlock.remove(), { once: true });

            updateProgress(2);
        } else {
            selectedBtn.classList.add('incorrect');
            setTimeout(() => selectedBtn.classList.remove('incorrect'), 500);
        }
    }

    // --- FUNCIÓN UTILITARIA PARA ALEATORIZAR ARRAYS ---
    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    // --- REGISTRO DE EVENT LISTENERS ---
    function addEventListeners() {
        themeSwitcher.addEventListener('click', toggleTheme);

        // Event listeners para navegación de juegos
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const gameIndex = parseInt(btn.dataset.game);
                showGame(gameIndex);
            });
        });
    }

    // --- INICIAR LA APLICACIÓN ---
    init();
});