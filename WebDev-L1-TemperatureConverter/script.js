const form = document.getElementById("form");
const input = document.getElementById("value");
const unit = document.getElementById("unit");
const error = document.getElementById("error");
const scale = document.getElementById("scale");
const slider = document.getElementById("slider");
const mercury = document.getElementById("mercury");
const working = document.getElementById("working");

const outC = document.getElementById("c");
const outF = document.getElementById("f");
const outK = document.getElementById("k");

// Lowest and highest Celsius value on the thermometer
const MIN = -50;
const MAX = 110;

// Where a Celsius value sits on the thermometer (0% to 100%)
function position(celsius) {
  const percent = (celsius - MIN) / (MAX - MIN) * 100;
  return Math.min(100, Math.max(0, percent));
}

// Draw the three scales: °C, °F and K
for (let c = -40; c <= 100; c += 20) {
  const tick = document.createElement("div");
  tick.className = "tick";
  tick.style.bottom = position(c) + "%";
  tick.innerHTML =
    "<span>" + c + " –</span>" +
    "<span>" + Math.round(c * 9 / 5 + 32) + "</span>" +
    "<span>" + Math.round(c + 273.15) + "</span>";
  scale.appendChild(tick);
}

// Two decimal places, without showing "-0.00"
function fix(number) {
  const text = number.toFixed(2);
  return text === "-0.00" ? "0.00" : text;
}

function clearResults(note) {
  outC.textContent = "--";
  outF.textContent = "--";
  outK.textContent = "--";
  working.textContent = note;
  mercury.style.height = "0%";
}

function showError(message) {
  error.textContent = message;
  clearResults("Nothing to calculate yet.");
}

function convert() {
  const text = input.value.trim();
  const value = Number(text);

  if (text === "" || !Number.isFinite(value)) {
    showError("Please enter a valid number.");
    return;
  }

  // Step 1: change the input into Celsius
  let celsius;
  if (unit.value === "C") {
    celsius = value;
  } else if (unit.value === "F") {
    celsius = (value - 32) * 5 / 9;
  } else {
    celsius = value - 273.15;
  }

  // Nothing can be colder than absolute zero (small margin for rounding)
  if (celsius < -273.15 - 1e-9) {
    showError("Below absolute zero (-273.15 °C) is not possible.");
    return;
  }

  // Step 2: find the other units
  const fahrenheit = celsius * 9 / 5 + 32;
  const kelvin = celsius + 273.15;

  error.textContent = "";
  outC.textContent = fix(celsius) + " °C";
  outF.textContent = fix(fahrenheit) + " °F";
  outK.textContent = fix(kelvin) + " K";

  // Step 3: write out the calculation
  const v = value < 0 ? "(" + value + ")" : value;

  if (unit.value === "C") {
    working.textContent =
      `°F = ${v} × 9/5 + 32 = ${fix(fahrenheit)}\nK = ${v} + 273.15 = ${fix(kelvin)}`;
  } else if (unit.value === "F") {
    working.textContent =
      `°C = (${v} − 32) × 5/9 = ${fix(celsius)}\nK = ${fix(celsius)} + 273.15 = ${fix(kelvin)}`;
  } else {
    working.textContent =
      `°C = ${v} − 273.15 = ${fix(celsius)}\n°F = ${fix(celsius)} × 9/5 + 32 = ${fix(fahrenheit)}`;
  }

  // Step 4: move the mercury and the marker
  mercury.style.height = position(celsius) + "%";
  slider.value = celsius;
}

// Puts a Celsius value in the box and converts it
function useCelsius(value) {
  unit.value = "C";
  input.value = value;
  convert();
}

form.addEventListener("submit", function (event) {
  event.preventDefault(); // stop the page from reloading
  convert();
});

// Real-time validation while typing
input.addEventListener("input", function () {
  const text = input.value.trim();
  // The user may still be typing "-", "+" or "."
  const unfinished = ["", "-", "+", ".", "-."].includes(text);

  if (!unfinished && !Number.isFinite(Number(text))) {
    showError("Only numbers are allowed.");
  } else {
    error.textContent = "";
    clearResults("Press Convert to see the steps.");
  }
});

unit.addEventListener("change", function () {
  if (input.value.trim() !== "") convert();
});

slider.addEventListener("input", function () {
  useCelsius(Math.round(slider.value));
});

document.querySelectorAll("[data-c]").forEach(function (button) {
  button.addEventListener("click", function () {
    useCelsius(button.dataset.c);
  });
});

// Show room temperature when the page opens
useCelsius(25);