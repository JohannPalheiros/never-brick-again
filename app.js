// Probability Calculation Functions

function combination(n, k) {
    if (k > n || k < 0) return 0;
    if (k === 0 || k === n) return 1;

    k = Math.min(k, n - k);
    let result = 1;
    for (let i = 0; i < k; i++) {
        result = result * (n - i) / (i + 1);
    }
    return result;
}

function calculateOneCardComboProbability(deckSize, oneCardCombo, handSize) {
    if (oneCardCombo === 0) return 0.0;
    const nonCombo = deckSize - oneCardCombo;
    const probNoCombo = combination(nonCombo, handSize) / combination(deckSize, handSize);
    return (1 - probNoCombo) * 100;
}

function calculateTwoCardComboProbability(deckSize, twoCardCombo, handSize) {
    if (twoCardCombo === 0) return 0.0;
    if (twoCardCombo < 2 || handSize < 2) return 0.0;

    // For 2-card combo: the input represents total cards across all combo pairs
    // Example: 6 cards = 3x Card A + 3x Card B (one 2-card combo pair)
    // We need P(at least 1 of A AND at least 1 of B)

    // Assume equal distribution: split twoCardCombo evenly into two groups
    // This models the most common case: running equal copies of both cards in the combo
    const cardsPerPiece = twoCardCombo / 2;

    // P(at least 1 from group A)
    const nonA = deckSize - cardsPerPiece;
    const probNoA = combination(nonA, handSize) / combination(deckSize, handSize);
    const probAtLeastOneA = 1 - probNoA;

    // P(at least 1 from group B)
    const nonB = deckSize - cardsPerPiece;
    const probNoB = combination(nonB, handSize) / combination(deckSize, handSize);
    const probAtLeastOneB = 1 - probNoB;

    // P(at least 1 A AND at least 1 B)
    // Use inclusion-exclusion: P(A and B) = 1 - P(no A or no B) = 1 - [P(no A) + P(no B) - P(no A and no B)]

    // P(no A and no B) = P(drawing handSize cards from the remaining deck without A or B)
    const nonAorB = deckSize - twoCardCombo;
    const probNoAandNoB = combination(nonAorB, handSize) / combination(deckSize, handSize);

    // P(no A or no B) using inclusion-exclusion
    const probNoAorNoB = probNoA + probNoB - probNoAandNoB;

    // P(at least 1 A AND at least 1 B)
    const probBothPieces = 1 - probNoAorNoB;

    return probBothPieces * 100;
}

function calculateAnyComboPlayable(deckSize, oneCardCombo, twoCardCombo, handSize) {
    // Probability of having at least one 1-card combo OR at least two 2-card combo pieces
    const prob1Card = calculateOneCardComboProbability(deckSize, oneCardCombo, handSize) / 100;
    const prob2Card = calculateTwoCardComboProbability(deckSize, twoCardCombo, handSize) / 100;

    // Using inclusion-exclusion principle
    // P(A or B) = P(A) + P(B) - P(A and B)
    const probBoth = calculateBothCombosProbability(deckSize, oneCardCombo, twoCardCombo, handSize) / 100;

    return (prob1Card + prob2Card - probBoth) * 100;
}

function calculateBothCombosProbability(deckSize, oneCardCombo, twoCardCombo, handSize) {
    // Probability of having both at least one 1-card combo AND at least one complete 2-card combo pair
    if (oneCardCombo === 0 || twoCardCombo < 2 || handSize < 3) return 0.0;

    // P(1-card AND 2-card) = P(1-card) * P(2-card | 1-card drawn)
    // This is approximate but more accurate than the previous implementation

    const prob1Card = calculateOneCardComboProbability(deckSize, oneCardCombo, handSize) / 100;
    const prob2Card = calculateTwoCardComboProbability(deckSize, twoCardCombo, handSize) / 100;

    // For independent-ish events (assuming the overlap is small)
    // P(A and B) ≈ P(A) * P(B)
    return (prob1Card * prob2Card) * 100;
}

function calculateBoardBreakerProbability(deckSize, boardBreakers, handSize) {
    if (boardBreakers === 0) return 0.0;

    const nonBoardBreakers = deckSize - boardBreakers;
    const probNoBoardBreakers = combination(nonBoardBreakers, handSize) / combination(deckSize, handSize);
    return (1 - probNoBoardBreakers) * 100;
}

function calculateBrickProbability(deckSize, oneCardCombo, twoCardCombo, brickCards, handSize) {
    if (brickCards === 0) return 0.0;

    // A "brick" probability here means: drawing at least 1 brick card
    // This is useful to show how often you see bricks in your opening hand
    // NOTE: This is different from "brick rate" which is the chance of not starting your engine

    const nonBricks = deckSize - brickCards;
    const probNoBricks = combination(nonBricks, handSize) / combination(deckSize, handSize);
    return (1 - probNoBricks) * 100;
}

function calculateHandtrapProbability(deckSize, handtraps, handSize) {
    if (handtraps === 0) return 0.0;

    const nonHandtraps = deckSize - handtraps;
    const probNoHandtraps = combination(nonHandtraps, handSize) / combination(deckSize, handSize);
    return (1 - probNoHandtraps) * 100;
}

function calculateComboExtenderProbability(deckSize, oneCardCombo, twoCardCombo, extenders, handSize) {
    if (extenders === 0) return 0.0;

    // P(Playable Combo AND at least 1 Extender)
    // Use approximation: P(A and B) ≈ P(A) * P(B) when events are mostly independent

    const probPlayableCombo = calculateAnyComboPlayable(deckSize, oneCardCombo, twoCardCombo, handSize) / 100;
    const probExtender = calculateHandtrapProbability(deckSize, extenders, handSize) / 100; // Same calculation: at least 1

    // For a more accurate calculation, we'd need to account for the fact that
    // drawing extenders reduces slots for combos, but this approximation is reasonable
    return (probPlayableCombo * probExtender) * 100;
}

// Grade Functions (0-10 scale)

function getGoingFirstGrade(anyComboProb, brickProb, comboExtenderProb, handtrapProb) {
    // Going first: combos are essential, extenders help recovery, handtraps provide backup
    // Scoring system designed so 85%+ combo rate with minimal bricks = ~9-10 grade

    // Base score from combo probability (0-70 points)
    // 85%+ combo = 59.5+ points, 90%+ = 63+ points
    let comboScore = anyComboProb * 0.70;

    // Bonus for having extenders (0-20 points)
    let extenderScore = comboExtenderProb * 0.20;

    // Small bonus for handtraps (0-10 points)
    let handtrapScore = handtrapProb * 0.10;

    // Penalty for bricks (up to -20 points)
    // 10% brick rate = -2 points, 30% = -6 points
    let brickPenalty = brickProb * 0.20;

    let totalScore = comboScore + extenderScore + handtrapScore - brickPenalty;

    // Convert to 0-10 scale
    let grade = totalScore / 10;

    // Clamp between 0 and 10
    return Math.max(0, Math.min(10, grade)).toFixed(1);
}

function getGoingSecondGrade(handtrapProb, boardBreakerProb, anyComboProb, brickProb, comboExtenderProb) {
    // Going second: need to break boards and still combo, handtraps less critical
    // Scoring designed so good going-second deck = ~8-10 grade

    // Board breakers are critical (0-35 points)
    // 60%+ board breakers = 21+ points, 80%+ = 28+ points
    let boardBreakerScore = boardBreakerProb * 0.35;

    // Combo probability still important (0-30 points)
    let comboScore = anyComboProb * 0.30;

    // Extenders help play through disruption (0-20 points)
    let extenderScore = comboExtenderProb * 0.20;

    // Handtraps less critical but still useful (0-15 points)
    let handtrapScore = handtrapProb * 0.15;

    // Brick penalty reduced (6 cards helps)
    let brickPenalty = brickProb * 0.10;

    let totalScore = boardBreakerScore + comboScore + extenderScore + handtrapScore - brickPenalty;

    // Convert to 0-10 scale
    let grade = totalScore / 10;

    // Clamp between 0 and 10
    return Math.max(0, Math.min(10, grade)).toFixed(1);
}

function getConsistencyAnalysis(anyComboProb) {
    if (anyComboProb < 30) {
        return "Deck muito inconsistente. Precisa de mais combos urgentemente.";
    } else if (anyComboProb < 50) {
        return "Inconsistente. Considere adicionar 3-6 cartas de combo a mais.";
    } else if (anyComboProb < 70) {
        return "Razoavelmente consistente. Funciona na maioria dos jogos.";
    } else if (anyComboProb < 85) {
        return "Deck consistente. Boa probabilidade de abrir jogável.";
    } else {
        return "Extremamente consistente. Quase sempre abre com combo.";
    }
}

// Chart Functions

function createIndividualChart(elementId, title, probability, count, color) {
    if (count === 0) {
        document.getElementById(elementId).style.display = 'none';
        return;
    }

    const element = document.getElementById(elementId);
    element.style.display = 'block';

    // Check if Plotly is available
    if (typeof Plotly === 'undefined') {
        element.innerHTML = '<div style="padding: 2rem; text-align: center; color: #ef4444;">Erro ao carregar gráficos. Verifique sua conexão com a internet.</div>';
        return;
    }

    try {
        const categories = ['0', '1', '2', '3+'];
        const probabilities = calculateDistribution(probability, count);

        const data = [{
            x: categories,
            y: probabilities,
            type: 'bar',
            text: probabilities.map(v => `${v.toFixed(1)}%`),
            textposition: 'auto',
            marker: { color: color }
        }];

        const layout = {
            title: {
                text: `${title} (${count} cartas)`,
                font: { size: 14 }
            },
            xaxis: { title: 'Quantidade na Mão' },
            yaxis: { title: '%', range: [0, 100] },
            paper_bgcolor: '#0f172a',
            plot_bgcolor: '#0f172a',
            font: { color: '#e2e8f0' },
            height: 300,
            margin: { l: 50, r: 20, t: 40, b: 50 }
        };

        Plotly.newPlot(elementId, data, layout, {responsive: true, displayModeBar: false});
    } catch (error) {
        console.error('Error creating chart:', error);
        element.innerHTML = '<div style="padding: 2rem; text-align: center; color: #ef4444;">Erro ao criar gráfico.</div>';
    }
}

function calculateDistribution(totalProb, count) {
    // Simplified distribution for display purposes
    // This gives a rough approximation of 0, 1, 2, 3+ cards in hand
    const probNone = 100 - totalProb;
    const probOne = totalProb * 0.4;
    const probTwo = totalProb * 0.35;
    const probThreePlus = totalProb * 0.25;

    return [probNone, probOne, probTwo, probThreePlus];
}

function createDeckCompositionChart(deckSize, oneCardCombo, twoCardCombo, brickCards, handtraps, extenders, boardBreakers) {
    const element = document.getElementById('compositionChart');

    // Check if Plotly is available
    if (typeof Plotly === 'undefined') {
        element.innerHTML = '<div style="padding: 2rem; text-align: center; color: #ef4444;">Erro ao carregar gráficos. Verifique sua conexão com a internet.</div>';
        return;
    }

    try {
        const engineCards = oneCardCombo + twoCardCombo + extenders;
        const otherCards = deckSize - oneCardCombo - twoCardCombo - brickCards - handtraps - extenders - boardBreakers;

        const labels = [];
        const values = [];
        const colors = [];

        if (oneCardCombo > 0) {
            labels.push(`1-Card Combo (${oneCardCombo})`);
            values.push(oneCardCombo);
            colors.push('#3b82f6');
        }

        if (twoCardCombo > 0) {
            labels.push(`2-Card Combo (${twoCardCombo})`);
            values.push(twoCardCombo);
            colors.push('#6366f1');
        }

        if (extenders > 0) {
            labels.push(`Extenders (${extenders})`);
            values.push(extenders);
            colors.push('#8b5cf6');
        }

        if (handtraps > 0) {
            labels.push(`Handtraps (${handtraps})`);
            values.push(handtraps);
            colors.push('#f59e0b');
        }

        if (boardBreakers > 0) {
            labels.push(`Board Breakers (${boardBreakers})`);
            values.push(boardBreakers);
            colors.push('#10b981');
        }

        if (brickCards > 0) {
            labels.push(`Bricks (${brickCards})`);
            values.push(brickCards);
            colors.push('#ef4444');
        }

        if (otherCards > 0) {
            labels.push(`Outras (${otherCards})`);
            values.push(otherCards);
            colors.push('#6b7280');
        }

        const data = [{
            labels: labels,
            values: values,
            type: 'pie',
            marker: {
                colors: colors
            },
            textinfo: 'label+percent',
            textposition: 'auto'
        }];

        const layout = {
            title: 'Composição do Deck',
            paper_bgcolor: '#0f172a',
            plot_bgcolor: '#0f172a',
            font: { color: '#e2e8f0' },
            height: 400
        };

        Plotly.newPlot('compositionChart', data, layout, {responsive: true});
    } catch (error) {
        console.error('Error creating composition chart:', error);
        element.innerHTML = '<div style="padding: 2rem; text-align: center; color: #ef4444;">Erro ao criar gráfico.</div>';
    }
}

// UI Update Functions

function updateMetric(elementId, value) {
    const element = document.getElementById(elementId);
    element.textContent = `${value.toFixed(1)}%`;
}

function calculateAndUpdate() {
    // Get input values and treat empty/NaN as 0
    const deckSize = parseInt(document.getElementById('deckSize').value) || 40;
    const oneCardCombo = parseInt(document.getElementById('oneCardCombo').value) || 0;
    const twoCardComboPairs = parseInt(document.getElementById('twoCardCombo').value) || 0;
    const brickCards = parseInt(document.getElementById('brickCards').value) || 0;
    const handtraps = parseInt(document.getElementById('handtraps').value) || 0;
    const extenders = parseInt(document.getElementById('extenders').value) || 0;
    const boardBreakers = parseInt(document.getElementById('boardBreakers').value) || 0;
    const goingFirst = document.querySelector('input[name="turnOrder"]:checked').value === 'first';
    const handSize = goingFirst ? 5 : 6;

    // 2-Card Combo pairs means we need 2 cards per pair
    const twoCardComboCards = twoCardComboPairs * 2;

    const errorDiv = document.getElementById('validationError');
    errorDiv.style.display = 'none';
    document.querySelector('.content-row').style.display = 'grid';
    document.querySelector('.tips-section').style.display = 'block';

    // Calculate probabilities (using actual card counts)
    const oneCardProb = calculateOneCardComboProbability(deckSize, oneCardCombo, handSize);
    const twoCardProb = calculateTwoCardComboProbability(deckSize, twoCardComboCards, handSize);
    const anyComboProb = calculateAnyComboPlayable(deckSize, oneCardCombo, twoCardComboCards, handSize);
    const brickProb = calculateBrickProbability(deckSize, oneCardCombo, twoCardComboCards, brickCards, handSize);
    const handtrapProb = calculateHandtrapProbability(deckSize, handtraps, handSize);
    const comboExtenderProb = calculateComboExtenderProbability(deckSize, oneCardCombo, twoCardComboCards, extenders, handSize);
    const boardBreakerProb = calculateBoardBreakerProbability(deckSize, boardBreakers, handSize);

    // Check for invalid probabilities
    const allProbs = [
        {name: '1-Card Combo', value: oneCardProb},
        {name: '2-Card Combo', value: twoCardProb},
        {name: 'Qualquer Combo', value: anyComboProb},
        {name: 'Brick', value: brickProb},
        {name: 'Handtrap', value: handtrapProb},
        {name: 'Combo + Extender', value: comboExtenderProb},
        {name: 'Board Breaker', value: boardBreakerProb}
    ];

    const invalidProbs = allProbs.filter(p => p.value > 100 || p.value < 0);
    if (invalidProbs.length > 0) {
        const warnings = invalidProbs.map(p => {
            if (p.value > 100) return `${p.name}: ${p.value.toFixed(1)}% (acima de 100%)`;
            return `${p.name}: ${p.value.toFixed(1)}% (abaixo de 0%)`;
        });

        errorDiv.innerHTML = `
            <div style="max-width: 800px; margin: 0 auto;">
                <strong style="font-size: 1.3rem;">⚠️ Valores de probabilidade inválidos detectados!</strong><br><br>
                <strong>Problema:</strong> Alguns cálculos resultaram em probabilidades fora do intervalo válido (0-100%).<br><br>
                <strong>Valores inválidos:</strong><br>
                ${warnings.join('<br>')}
                <br><br><em style="font-size: 0.95rem; color: #fcd34d;">Verifique suas entradas. Isso geralmente indica que você especificou mais cartas de um tipo do que o tamanho do deck permite.</em>
            </div>
        `;
        errorDiv.style.display = 'block';
    }

    // Update primary metrics
    updateMetric('oneCardProb', oneCardProb);
    updateMetric('twoCardProb', twoCardProb);
    updateMetric('anyComboProb', anyComboProb);

    // Update additional metrics
    const additionalSection = document.getElementById('additionalMetrics');
    const showAdditional = brickCards > 0 || handtraps > 0 || extenders > 0 || boardBreakers > 0;
    additionalSection.style.display = showAdditional ? 'block' : 'none';

    if (brickCards > 0) {
        document.getElementById('brickMetric').style.display = 'block';
        updateMetric('brickProb', brickProb);
    } else {
        document.getElementById('brickMetric').style.display = 'none';
    }

    if (handtraps > 0) {
        document.getElementById('handtrapMetric').style.display = 'block';
        updateMetric('handtrapProb', handtrapProb);
    } else {
        document.getElementById('handtrapMetric').style.display = 'none';
    }

    if (extenders > 0) {
        document.getElementById('extenderMetric').style.display = 'block';
        updateMetric('extenderProb', comboExtenderProb);
    } else {
        document.getElementById('extenderMetric').style.display = 'none';
    }

    if (boardBreakers > 0) {
        document.getElementById('boardBreakerMetric').style.display = 'block';
        updateMetric('boardBreakerProb', boardBreakerProb);
    } else {
        document.getElementById('boardBreakerMetric').style.display = 'none';
    }

    // Update derived metrics
    const brickRate = 100 - anyComboProb;

    document.getElementById('brickRate').textContent = `${brickRate.toFixed(1)}%`;

    // Update grades (0-10 scale)
    const firstGrade = getGoingFirstGrade(anyComboProb, brickProb, comboExtenderProb, handtrapProb);
    const secondGrade = getGoingSecondGrade(handtrapProb, boardBreakerProb, anyComboProb, brickProb, comboExtenderProb);

    document.getElementById('firstGrade').textContent = firstGrade;
    document.getElementById('secondGrade').textContent = secondGrade;

    // Update consistency analysis
    document.getElementById('consistencyAnalysis').textContent = getConsistencyAnalysis(anyComboProb);

    // Create individual charts for each card type
    createIndividualChart('oneCardChart', '1-Card Combo', oneCardProb, oneCardCombo, '#3b82f6');
    createIndividualChart('twoCardChart', '2-Card Combo', twoCardProb, twoCardComboCards, '#6366f1');
    createIndividualChart('brickChart', 'Bricks', brickProb, brickCards, '#ef4444');
    createIndividualChart('handtrapChart', 'Handtraps', handtrapProb, handtraps, '#f59e0b');
    createIndividualChart('extenderChart', 'Extenders', comboExtenderProb, extenders, '#06b6d4');
    createIndividualChart('boardBreakerChart', 'Board Breakers', boardBreakerProb, boardBreakers, '#10b981');

    // Update deck composition chart
    createDeckCompositionChart(deckSize, oneCardCombo, twoCardComboCards, brickCards, handtraps, extenders, boardBreakers);
}

// Input Validation and Clamping

function clampInput(input, min, max) {
    let value = parseInt(input.value);

    // Handle empty or NaN values
    if (isNaN(value) || input.value === '') {
        input.value = '';
        return;
    }

    // Clamp to valid range
    if (value < min) {
        input.value = min;
        input.style.borderColor = '#ef4444'; // Red border for invalid
        setTimeout(() => { input.style.borderColor = ''; }, 1000);
    } else if (value > max) {
        input.value = max;
        input.style.borderColor = '#ef4444'; // Red border for invalid
        setTimeout(() => { input.style.borderColor = ''; }, 1000);
    }
}

// Event Listeners

document.addEventListener('DOMContentLoaded', function() {
    // Deck size slider
    const deckSizeSlider = document.getElementById('deckSize');
    const deckSizeValue = document.getElementById('deckSizeValue');

    deckSizeSlider.addEventListener('input', function() {
        deckSizeValue.textContent = this.value;
        calculateAndUpdate();
    });

    // Number inputs with validation
    const numberInputs = [
        { id: 'oneCardCombo', min: 0, max: 60 },
        { id: 'twoCardCombo', min: 0, max: 30 },
        { id: 'brickCards', min: 0, max: 60 },
        { id: 'handtraps', min: 0, max: 60 },
        { id: 'extenders', min: 0, max: 60 },
        { id: 'boardBreakers', min: 0, max: 60 }
    ];

    numberInputs.forEach(config => {
        const input = document.getElementById(config.id);

        // Validate on input
        input.addEventListener('input', function() {
            calculateAndUpdate();
        });

        // Clamp on blur (when user leaves the field)
        input.addEventListener('blur', function() {
            clampInput(this, config.min, config.max);
            calculateAndUpdate();
        });

        // Prevent invalid characters
        input.addEventListener('keypress', function(e) {
            // Only allow numbers
            if (e.key && !/[0-9]/.test(e.key) && e.key !== 'Backspace' && e.key !== 'Delete' && e.key !== 'Tab') {
                e.preventDefault();
            }
        });
    });

    // Radio buttons
    document.querySelectorAll('input[name="turnOrder"]').forEach(radio => {
        radio.addEventListener('change', calculateAndUpdate);
    });

    // Initial calculation
    calculateAndUpdate();
});
