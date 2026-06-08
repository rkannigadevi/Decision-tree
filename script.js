/**
 * Decision Tree Learning - ID3 vs CART
 * Educational Implementation for Undergraduate Students
 */

// --- 1. Dataset ---
const dataset = [
    { Outlook: 'Sunny', Temp: 'Hot', Humidity: 'High', Windy: 'Weak', Play: 'No' },
    { Outlook: 'Sunny', Temp: 'Hot', Humidity: 'High', Windy: 'Strong', Play: 'No' },
    { Outlook: 'Overcast', Temp: 'Hot', Humidity: 'High', Windy: 'Weak', Play: 'Yes' },
    { Outlook: 'Rain', Temp: 'Mild', Humidity: 'High', Windy: 'Weak', Play: 'Yes' },
    { Outlook: 'Rain', Temp: 'Cool', Humidity: 'Normal', Windy: 'Weak', Play: 'Yes' },
    { Outlook: 'Rain', Temp: 'Cool', Humidity: 'Normal', Windy: 'Strong', Play: 'No' },
    { Outlook: 'Overcast', Temp: 'Cool', Humidity: 'Normal', Windy: 'Strong', Play: 'Yes' },
    { Outlook: 'Sunny', Temp: 'Mild', Humidity: 'High', Windy: 'Weak', Play: 'No' },
    { Outlook: 'Sunny', Temp: 'Cool', Humidity: 'Normal', Windy: 'Weak', Play: 'Yes' },
    { Outlook: 'Rain', Temp: 'Mild', Humidity: 'Normal', Windy: 'Weak', Play: 'Yes' },
    { Outlook: 'Sunny', Temp: 'Mild', Humidity: 'Normal', Windy: 'Strong', Play: 'Yes' },
    { Outlook: 'Overcast', Temp: 'Mild', Humidity: 'High', Windy: 'Strong', Play: 'Yes' },
    { Outlook: 'Overcast', Temp: 'Hot', Humidity: 'Normal', Windy: 'Weak', Play: 'Yes' },
    { Outlook: 'Rain', Temp: 'Mild', Humidity: 'High', Windy: 'Strong', Play: 'No' }
];

const attributes = ['Outlook', 'Temp', 'Humidity', 'Windy'];
const target = 'Play';

// --- 2. Math Utility Functions ---

/**
 * Entropy(S) = -sum(pi * log2(pi))
 */
function calculateEntropy(data) {
    if (data.length === 0) return 0;
    const counts = {};
    data.forEach(row => counts[row[target]] = (counts[row[target]] || 0) + 1);

    let entropy = 0;
    for (let key in counts) {
        let p = counts[key] / data.length;
        entropy -= p * Math.log2(p);
    }
    return entropy;
}

/**
 * Gini(S) = 1 - sum(pi^2)
 */
function calculateGini(data) {
    if (data.length === 0) return 0;
    const counts = {};
    data.forEach(row => counts[row[target]] = (counts[row[target]] || 0) + 1);

    let sumSquares = 0;
    for (let key in counts) {
        let p = counts[key] / data.length;
        sumSquares += p * p;
    }
    return 1 - sumSquares;
}

// --- 3. UI State & Elements ---
const algoSelect = document.getElementById('algo-select');
const runBtn = document.getElementById('run-btn');
const logsContainer = document.getElementById('calculation-logs');
const formulaDisplay = document.getElementById('formula-display');
const datasetContainer = document.getElementById('dataset-container');
const svg = document.getElementById('tree-svg');

let logs = [];

function addLog(step, detail, calc = "") {
    logs.push(`<div class="log-entry">
        <span class="log-step">${step}</span>
        <div class="log-detail">${detail}</div>
        ${calc ? `<div class="log-calc">${calc}</div>` : ''}
    </div>`);
}

// --- 4. Algorithm Implementations ---

function buildTree(data, availableAttrs, depth, mode) {
    // Check if todos are same
    const distinctTargets = [...new Set(data.map(r => r[target]))];
    if (distinctTargets.length === 1) {
        return { type: 'leaf', value: distinctTargets[0], size: data.length };
    }
    if (availableAttrs.length === 0) {
        // Return majority vote
        const counts = {};
        data.forEach(r => counts[r[target]] = (counts[r[target]] || 0) + 1);
        const majority = Object.entries(counts).reduce((a, b) => a[1] > b[1] ? a : b)[0];
        return { type: 'leaf', value: majority, size: data.length };
    }

    let bestAttr = null;
    let bestMetricValue = -Infinity;
    let splitDetails = [];

    if (mode === 'ID3') {
        const parentEntropy = calculateEntropy(data);
        addLog(`Level ${depth} Split`, `Parent Entropy: ${parentEntropy.toFixed(4)}`);

        availableAttrs.forEach(attr => {
            const values = [...new Set(data.map(r => r[attr]))];
            let weightedEntropy = 0;
            let detailStr = "";

            values.forEach(val => {
                const subset = data.filter(r => r[attr] === val);
                const e = calculateEntropy(subset);
                weightedEntropy += (subset.length / data.length) * e;
                detailStr += `| ${val}: e=${e.toFixed(3)} (n=${subset.length}) `;
            });

            const ig = parentEntropy - weightedEntropy;
            addLog(`Metric: ${attr}`, `Information Gain: ${ig.toFixed(4)}`, detailStr);

            if (ig > bestMetricValue) {
                bestMetricValue = ig;
                bestAttr = attr;
            }
        });
    } else {
        // CART - Gini split (Simplified categorical multi-way split for visual consistency, 
        // though strictly CART is binary, we will implement categorical group split for education)
        const parentGini = calculateGini(data);
        addLog(`Level ${depth} Split`, `Parent Gini: ${parentGini.toFixed(4)}`);
        bestMetricValue = Infinity;

        availableAttrs.forEach(attr => {
            const values = [...new Set(data.map(r => r[attr]))];
            let weightedGini = 0;
            let detailStr = "";

            values.forEach(val => {
                const subset = data.filter(r => r[attr] === val);
                const g = calculateGini(subset);
                weightedGini += (subset.length / data.length) * g;
                detailStr += `| ${val}: Gini=${g.toFixed(3)} (n=${subset.length}) `;
            });

            addLog(`Metric: ${attr}`, `Weighted Gini: ${weightedGini.toFixed(4)}`, detailStr);

            if (weightedGini < bestMetricValue) {
                bestMetricValue = weightedGini;
                bestAttr = attr;
            }
        });
    }

    addLog(`Decision`, `Splitting on <span class="log-highlight">${bestAttr}</span>`);

    const node = {
        type: 'node',
        attribute: bestAttr,
        metric: mode === 'ID3' ? 'IG' : 'Gini',
        metricVal: bestMetricValue.toFixed(3),
        children: {}
    };

    const remainingAttrs = availableAttrs.filter(a => a !== bestAttr);
    const splitValues = [...new Set(data.map(r => r[bestAttr]))];

    splitValues.forEach(val => {
        const subset = data.filter(r => r[bestAttr] === val);
        node.children[val] = buildTree(subset, remainingAttrs, depth + 1, mode);
    });

    return node;
}

// --- 5. Visualization (D3-like simplified SVG) ---

function drawTree(root) {
    svg.innerHTML = '';

    // Initial constants for spacing
    const levelHeight = 120; // Increased for better vertical space
    const initialLevelWidth = 1000; // Increased for wider trees

    // Simple tree layout calculation
    function layout(node, x, y, levelWidth, depth) {
        node.x = x;
        node.y = y;

        if (node.type === 'node') {
            const childrenKeys = Object.keys(node.children);
            const numChildren = childrenKeys.length;
            const step = levelWidth / numChildren;
            childrenKeys.forEach((key, i) => {
                // Calculate horizontal position with centering
                const childX = x - (levelWidth / 2) + (step * i) + (step / 2);
                const childY = y + levelHeight;
                node.children[key].branch = key;
                layout(node.children[key], childX, childY, step, depth + 1);
            });
        }
    }

    // Run layout
    layout(root, 500, 60, initialLevelWidth, 0);

    // Bounding Box Calculation for dynamic SVG sizing
    let minX = 500, maxX = 500, minY = 60, maxY = 60;
    function calculateBounds(node) {
        minX = Math.min(minX, node.x - 60); // node width padding
        maxX = Math.max(maxX, node.x + 60);
        minY = Math.min(minY, node.y - 40);
        maxY = Math.max(maxY, node.y + 100); // include metric labels
        if (node.children) {
            Object.values(node.children).forEach(calculateBounds);
        }
    }
    calculateBounds(root);

    // Set SVG viewBox to encapsulate the entire tree
    const svgWidth = maxX - minX;
    const svgHeight = maxY - minY;
    svg.setAttribute("viewBox", `${minX} ${minY} ${svgWidth} ${svgHeight}`);

    // Ensure the SVG takes up reasonable space
    svg.style.minHeight = Math.max(400, svgHeight) + "px";

    // Render Function
    function render(node) {
        if (node.type === 'node') {
            Object.values(node.children).forEach(child => {
                // Connection Lines
                const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
                line.setAttribute("x1", node.x);
                line.setAttribute("y1", node.y);
                line.setAttribute("x2", child.x);
                line.setAttribute("y2", child.y);
                line.setAttribute("class", "link");
                svg.appendChild(line);

                // Branch Labels
                const textBg = document.createElementNS("http://www.w3.org/2000/svg", "rect");
                const labelX = (node.x + child.x) / 2;
                const labelY = (node.y + child.y) / 2 - 8;

                const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
                label.setAttribute("x", labelX);
                label.setAttribute("y", labelY);
                label.setAttribute("text-anchor", "middle");
                label.style.fontSize = "11px";
                label.style.fontWeight = "600";
                label.style.fill = "#555";
                label.textContent = child.branch;

                // Add tiny background to labels for readability over lines
                svg.appendChild(label);

                render(child);
            });
        }

        const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
        g.setAttribute("class", "node");

        // Node Box
        const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        rect.setAttribute("x", node.x - 45);
        rect.setAttribute("y", node.y - 20);
        rect.setAttribute("width", 90);
        rect.setAttribute("height", 40);
        rect.setAttribute("rx", 6);
        rect.style.fill = node.type === 'leaf' ? '#e8f5e9' : '#fff';
        rect.style.stroke = node.type === 'leaf' ? '#2e7d32' : '#4a90e2';
        rect.style.strokeWidth = "2px";
        g.appendChild(rect);

        // Node Text
        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("x", node.x);
        text.setAttribute("y", node.y);
        text.setAttribute("text-anchor", "middle");
        text.setAttribute("dominant-baseline", "middle");
        text.style.fontWeight = "600";
        text.style.fontSize = "12px";
        text.textContent = node.type === 'leaf' ? node.value : node.attribute;
        g.appendChild(text);

        // Sub-text for metrics
        if (node.type === 'node') {
            const metricText = document.createElementNS("http://www.w3.org/2000/svg", "text");
            metricText.setAttribute("x", node.x);
            metricText.setAttribute("y", node.y + 35);
            metricText.setAttribute("text-anchor", "middle");
            metricText.style.fontSize = "10px";
            metricText.style.fill = "#7f8c8d";
            metricText.textContent = `${node.metric}: ${node.metricVal}`;
            g.appendChild(metricText);
        }

        svg.appendChild(g);
    }

    render(root);
}

// --- 6. Orchestration ---

function updateFormulas() {
    const mode = algoSelect.value;
    if (mode === 'ID3') {
        formulaDisplay.innerHTML = `
            <strong>Entropy(S)</strong> = - ∑ p<sub>i</sub> log<sub>2</sub> p<sub>i</sub><br>
            <strong>Gain(S, A)</strong> = Entropy(S) - ∑ (|S<sub>v</sub>| / |S|) Entropy(S<sub>v</sub>)
        `;
    } else {
        formulaDisplay.innerHTML = `
            <strong>Gini(S)</strong> = 1 - ∑ p<sub>i</sub><sup>2</sup><br>
            <strong>Gini Split</strong> = ∑ (|S<sub>v</sub>| / |S|) Gini(S<sub>v</sub>)
        `;
    }
}

function renderDataset() {
    let html = `<table><thead><tr>`;
    Object.keys(dataset[0]).forEach(key => html += `<th>${key}</th>`);
    html += `</tr></thead><tbody>`;
    dataset.forEach(row => {
        html += `<tr>`;
        Object.values(row).forEach(val => html += `<td>${val}</td>`);
        html += `</tr>`;
    });
    html += `</tbody></table>`;
    datasetContainer.innerHTML = html;
}

function run() {
    logs = [];
    const mode = algoSelect.value;
    addLog("Initialization", `Starting ${mode} construction with ${dataset.length} samples.`);

    const tree = buildTree(dataset, attributes, 0, mode);

    logsContainer.innerHTML = logs.join('');
    drawTree(tree);

    // Calculate Accuracy (Simple: training error)
    function classify(row, node) {
        if (node.type === 'leaf') return node.value;
        const val = row[node.attribute];
        if (node.children[val]) return classify(row, node.children[val]);
        // Default if unknown branch
        return "N/A";
    }

    let correct = 0;
    dataset.forEach(row => {
        if (classify(row, tree) === row[target]) correct++;
    });
    const acc = (correct / dataset.length) * 100;
    document.getElementById('accuracy-badge').textContent = `Final Accuracy: ${acc.toFixed(1)}%`;
}

// Event Listeners
algoSelect.addEventListener('change', updateFormulas);
runBtn.addEventListener('click', run);

// Initial State
renderDataset();
updateFormulas();
