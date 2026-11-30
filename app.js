
/* =====================================
   S.T.O.R.M. CONTROL
   VERSION 1.0
   SIMULATION MODE
===================================== */

// SIMULATED SENSOR DATA

let pressure = 1008.42;
let lowestPressure = pressure;
let temperature = 21.6;
let humidity = 68.4;
let battery = 8.1;

let logging = false;
let sampleRate = 1000;

let pressureHistory = [];
let temperatureHistory = [];
let humidityHistory = [];

// NAVIGATION

const navButtons = document.querySelectorAll(".nav-button");
const pages = document.querySelectorAll(".page");

navButtons.forEach(button => {
    button.addEventListener("click", () => {

        const target = button.dataset.page;

        navButtons.forEach(item => item.classList.remove("active"));
        pages.forEach(page => page.classList.remove("active"));

        button.classList.add("active");
        document.getElementById(target).classList.add("active");

        drawGraphs();
    });
});


// TELEMETRY SUB-TABS

const subButtons = document.querySelectorAll(".sub-button");
const subPages = document.querySelectorAll(".sub-page");

subButtons.forEach(button => {
    button.addEventListener("click", () => {

        const target = button.dataset.tab;

        subButtons.forEach(item => item.classList.remove("active"));
        subPages.forEach(page => page.classList.remove("active"));

        button.classList.add("active");
        document.getElementById(target).classList.add("active");

        drawGraphs();
    });
});


// UPDATE DASHBOARD

function updateDisplay() {

    document.getElementById("pressure").textContent = pressure.toFixed(2);
    document.getElementById("lowestPressure").textContent = lowestPressure.toFixed(2);

    document.getElementById("temperature").textContent = temperature.toFixed(1);
    document.getElementById("humidity").textContent = humidity.toFixed(1);

    document.getElementById("detailPressure").textContent = pressure.toFixed(2);
    document.getElementById("detailLowest").textContent = lowestPressure.toFixed(2);

    document.getElementById("detailTemperature").textContent = temperature.toFixed(1);
    document.getElementById("detailHumidity").textContent = humidity.toFixed(1);

    document.getElementById("battery").textContent = battery.toFixed(2);
    document.getElementById("detailBattery").textContent = battery.toFixed(2);

    const status = logging ? "RECORDING" : "STANDBY";

    document.getElementById("loggingStatus").textContent = status;
    document.getElementById("loggingStatus2").textContent = status;
}


// LOGGING CONTROLS

function startLogging() {
    logging = true;
    updateDisplay();
}

function stopLogging() {
    logging = false;
    updateDisplay();
}

document.getElementById("startLog").addEventListener("click", startLogging);
document.getElementById("stopLog").addEventListener("click", stopLogging);

document.getElementById("startLog2").addEventListener("click", startLogging);
document.getElementById("stopLog2").addEventListener("click", stopLogging);


// SAMPLE RATE

const sampleSelector = document.getElementById("sampleRate");

sampleSelector.addEventListener("change", () => {

    sampleRate = Number(sampleSelector.value);

    const hz = 1000 / sampleRate;

    document.getElementById("rateStatus").textContent = hz + " Hz";

    restartSimulation();
});


// SIMULATED SENSOR READINGS


function simulateSensors() {

    pressure += (Math.random() - 0.5) * 0.8;
    temperature += (Math.random() - 0.5) * 0.1;
    humidity += (Math.random() - 0.5) * 0.3;

    temperature = Math.max(0, Math.min(40, temperature));
    humidity = Math.max(0, Math.min(100, humidity));

    if (pressure < lowestPressure) {
        lowestPressure = pressure;
    }

    pressureHistory.push(pressure);
    temperatureHistory.push(temperature);
    humidityHistory.push(humidity);

    if (pressureHistory.length > 1200) {
        pressureHistory.shift();
        temperatureHistory.shift();
        humidityHistory.shift();
    }

    updateDisplay();
    drawGraphs();
}



// GRAPH DRAWING


function drawGraph(canvasId, data, label, unit, lineColor) {

    const canvas = document.getElementById(canvasId);

    if (!canvas) return;

    const container = canvas.parentElement;
    const width = Math.max(container.clientWidth - 16, 600);
    const height = canvas.clientHeight || 210;

    const ratio = window.devicePixelRatio || 1;

    canvas.style.width = width + "px";
    canvas.width = width * ratio;
    canvas.height = height * ratio;

    const ctx = canvas.getContext("2d");

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    ctx.fillStyle = "#0c100e";
    ctx.fillRect(0, 0, width, height);

    const left = 55;
    const right = width - 20;
    const top = 20;
    const bottom = height - 30;

    // GRID

    ctx.strokeStyle = "#30382f";
    ctx.lineWidth = 1;

    for (let i = 0; i <= 4; i++) {

        const y = top + (bottom - top) * i / 4;

        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(right, y);
        ctx.stroke();
    }

    // LABEL

    ctx.fillStyle = "#b9a832";
    ctx.font = "11px Consolas";
    ctx.fillText(label, 8, 13);

    if (data.length < 2) {

        ctx.fillStyle = "#929990";
        ctx.fillText("WAITING FOR DATA...", left, height / 2);

        return;
    }

    const min = Math.min(...data);
    const max = Math.max(...data);
    const padding = Math.max((max - min) * 0.15, 0.1);

    const lower = min - padding;
    const upper = max + padding;
    const range = upper - lower;

    // DATA LINE

    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2;

    ctx.beginPath();

    data.forEach((value, index) => {

        const x = left +
            (index / (data.length - 1)) * (right - left);

        const y = bottom -
            ((value - lower) / range) * (bottom - top);

        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });

    ctx.stroke();

    // CURRENT VALUE

    ctx.fillStyle = "#ffffff";
    ctx.fillText(
        data[data.length - 1].toFixed(2) + " " + unit,
        Math.max(left, right - 110),
        top + 12
    );
}


function drawGraphs() {

    drawGraph(
        "pressureGraph",
        pressureHistory,
        "PRESSURE (hPa)",
        "hPa",
        "#e5c51a"
    );

    drawGraph(
        "detailedPressureGraph",
        pressureHistory,
        "PRESSURE (hPa)",
        "hPa",
        "#e5c51a"
    );

    drawGraph(
        "temperatureGraph",
        temperatureHistory,
        "TEMPERATURE",
        "°C",
        "#e5a34b"
    );

    drawGraph(
        "humidityGraph",
        humidityHistory,
        "HUMIDITY",
        "%",
        "#67b9d0"
    );
}



// SIMULATION TIMER

let simulationTimer;

function restartSimulation() {

    clearInterval(simulationTimer);

    simulationTimer = setInterval(simulateSensors, sampleRate);
}


// INITIALIZE

updateDisplay();
restartSimulation();

window.addEventListener("resize", drawGraphs);

drawGraphs();
