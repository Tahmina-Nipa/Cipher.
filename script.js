const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

let currentCipher = "mono";

const cipherInfo = {
  mono: {
    title: "MONOALPHABETIC CIPHER",
    type: "SUBSTITUTION",
    description: "Replaces each plaintext letter with a fixed substitute letter.",
    key: "QWERTYUIOPASDFGHJKLZXCVBNM",
    keyLabel: "SUBSTITUTION ALPHABET",
    keyHelp: "Enter 26 unique letters. Example: QWERTYUIOPASDFGHJKLZXCVBNM"
  },

  playfair: {
    title: "PLAYFAIR CIPHER",
    type: "DIGRAPH SUBSTITUTION",
    description: "Encrypts letters in pairs using a 5×5 key square.",
    key: "MONARCHY",
    keyLabel: "KEYWORD",
    keyHelp: "Example: MONARCHY. I and J are treated as the same letter."
  },

  hill: {
    title: "HILL CIPHER",
    type: "MATRIX CIPHER",
    description: "Encrypts letter pairs using a 2×2 matrix and modulo 26 arithmetic.",
    key: "3,3,2,5",
    keyLabel: "2×2 MATRIX KEY",
    keyHelp: "Enter four numbers separated by commas. Example: 3,3,2,5"
  }
};

/* =========================
   PAGE LOAD
========================= */

window.addEventListener("DOMContentLoaded", function () {
  const introPage = document.getElementById("introPage");

  if (introPage) {
    introPage.classList.add("active-page");
  }

  const firstCipherBtn = document.querySelector(".cipher-btn");

  if (firstCipherBtn) {
    selectCipher("mono", firstCipherBtn);
  }

  const encryptBtn = document.getElementById("encryptBtn");

  if (encryptBtn) {
    encryptBtn.classList.add("active-mode");
  }
});

/* =========================
   PAGE NAVIGATION
========================= */

function showPage(pageId, btn) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active-page");
  });

  const selectedPage = document.getElementById(pageId);

  if (selectedPage) {
    selectedPage.classList.add("active-page");
  }

  document.querySelectorAll(".nav-btn").forEach(button => {
    button.classList.remove("active");
  });

  if (btn) {
    btn.classList.add("active");
  }
}

function showPageById(pageId) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active-page");
  });

  const selectedPage = document.getElementById(pageId);

  if (selectedPage) {
    selectedPage.classList.add("active-page");
  }

  document.querySelectorAll(".nav-btn").forEach(button => {
    button.classList.remove("active");
  });

  const playgroundBtn = document.querySelectorAll(".nav-btn")[1];

  if (playgroundBtn) {
    playgroundBtn.classList.add("active");
  }
}

/* =========================
   CIPHER SELECTION
========================= */

function selectCipher(cipherName, btn) {
  currentCipher = cipherName;

  document.querySelectorAll(".cipher-btn").forEach(button => {
    button.classList.remove("active-cipher");
  });

  if (btn) {
    btn.classList.add("active-cipher");
  }

  const info = cipherInfo[cipherName];

  document.getElementById("cipherTitle").textContent = info.title;
  document.getElementById("cipherType").textContent = info.type;
  document.getElementById("cipherDescription").textContent = info.description;
  document.getElementById("keyInput").value = info.key;
  document.getElementById("keyLabel").textContent = info.keyLabel;
  document.getElementById("keyHelp").textContent = info.keyHelp;

  runCipher();
}

function setMode(modeValue) {
  document.getElementById("mode").value = modeValue;

  document.getElementById("encryptBtn").classList.remove("active-mode");
  document.getElementById("decryptBtn").classList.remove("active-mode");

  if (modeValue === "encrypt") {
    document.getElementById("encryptBtn").classList.add("active-mode");
  } else {
    document.getElementById("decryptBtn").classList.add("active-mode");
  }

  runCipher();
}

/* =========================
   MAIN RUN FUNCTION
========================= */

function runCipher() {
  const messageInput = document.getElementById("messageInput");
  const keyInput = document.getElementById("keyInput");
  const modeInput = document.getElementById("mode");
  const resultBox = document.getElementById("resultBox");

  if (!messageInput || !keyInput || !modeInput || !resultBox) {
    return;
  }

  const message = messageInput.value.toUpperCase();
  const key = keyInput.value.toUpperCase();
  const mode = modeInput.value;

  let result;

  try {
    if (currentCipher === "mono") {
      result = monoalphabeticCipher(message, key, mode);
    } else if (currentCipher === "playfair") {
      result = playfairCipher(message, key, mode);
    } else if (currentCipher === "hill") {
      result = hillCipher(message, key, mode);
    }

    resultBox.textContent = result.output;
    updateTrace(result.trace);

  } catch (error) {
    resultBox.textContent = "ERROR: " + error.message;
    updateTrace([]);
  }
}

function copyOutput() {
  const output = document.getElementById("resultBox").textContent;

  if (navigator.clipboard) {
    navigator.clipboard.writeText(output);
  } else {
    alert("Copy is not supported in this browser.");
  }
}

/* =========================
   HELPER FUNCTIONS
========================= */

function cleanText(text) {
  return text.toUpperCase().replace(/[^A-Z]/g, "");
}

function mod(n, m) {
  return ((n % m) + m) % m;
}

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);

  while (b !== 0) {
    let temp = b;
    b = a % b;
    a = temp;
  }

  return a;
}

function modInverse(number, modulus) {
  number = mod(number, modulus);

  for (let i = 1; i < modulus; i++) {
    if (mod(number * i, modulus) === 1) {
      return i;
    }
  }

  throw new Error("No modular inverse exists.");
}

function updateTrace(trace) {
  const table = document.getElementById("traceTable");

  if (!table) {
    return;
  }

  table.innerHTML = "";

  if (!trace || trace.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 4;
    cell.textContent = "No trace available.";

    row.appendChild(cell);
    table.appendChild(row);
    return;
  }

  trace.forEach(rowData => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${rowData.step}</td>
      <td>${rowData.input}</td>
      <td>${rowData.rule}</td>
      <td>${rowData.output}</td>
    `;

    table.appendChild(row);
  });
}

/* =========================
   MONOALPHABETIC CIPHER
========================= */

function monoalphabeticCipher(message, key, mode) {
  key = cleanText(key);

  if (key.length !== 26) {
    throw new Error("Monoalphabetic key must contain exactly 26 letters.");
  }

  if (new Set(key).size !== 26) {
    throw new Error("Monoalphabetic key must not contain repeated letters.");
  }

  let output = "";
  let trace = [];

  for (let i = 0; i < message.length; i++) {
    let char = message[i];

    if (!alphabet.includes(char)) {
      output += char;
      continue;
    }

    let resultChar;

    if (mode === "encrypt") {
      resultChar = key[alphabet.indexOf(char)];

      trace.push({
        step: trace.length + 1,
        input: char,
        rule: `${char} → ${resultChar}`,
        output: resultChar
      });

    } else {
      resultChar = alphabet[key.indexOf(char)];

      trace.push({
        step: trace.length + 1,
        input: char,
        rule: `${char} → ${resultChar}`,
        output: resultChar
      });
    }

    output += resultChar;
  }

  return { output, trace };
}

/* =========================
   PLAYFAIR CIPHER
========================= */

function createPlayfairSquare(key) {
  key = cleanText(key).replace(/J/g, "I");

  let used = "";
  let letters = "";

  for (let ch of key + "ABCDEFGHIKLMNOPQRSTUVWXYZ") {
    if (!used.includes(ch)) {
      used += ch;
      letters += ch;
    }
  }

  let square = [];

  for (let i = 0; i < 5; i++) {
    square.push(letters.slice(i * 5, i * 5 + 5).split(""));
  }

  return square;
}

function findPosition(square, char) {
  if (char === "J") {
    char = "I";
  }

  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (square[r][c] === char) {
        return { row: r, col: c };
      }
    }
  }

  throw new Error("Character not found in Playfair square.");
}

function preparePlayfairText(text) {
  text = cleanText(text).replace(/J/g, "I");

  let pairs = [];

  for (let i = 0; i < text.length; i++) {
    let a = text[i];
    let b = text[i + 1];

    if (!b) {
      pairs.push(a + "X");
    } else if (a === b) {
      pairs.push(a + "X");
    } else {
      pairs.push(a + b);
      i++;
    }
  }

  return pairs;
}

function playfairCipher(message, key, mode) {
  const square = createPlayfairSquare(key);

  let pairs = [];

  if (mode === "encrypt") {
    pairs = preparePlayfairText(message);
  } else {
    const text = cleanText(message).replace(/J/g, "I");

    if (text.length % 2 !== 0) {
      throw new Error("Playfair ciphertext must have an even number of letters.");
    }

    for (let i = 0; i < text.length; i += 2) {
      pairs.push(text[i] + text[i + 1]);
    }
  }

  let output = "";
  let trace = [];

  pairs.forEach((pair, index) => {
    let p1 = findPosition(square, pair[0]);
    let p2 = findPosition(square, pair[1]);

    let a, b, rule;

    if (p1.row === p2.row) {
      rule = "Same Row";

      if (mode === "encrypt") {
        a = square[p1.row][(p1.col + 1) % 5];
        b = square[p2.row][(p2.col + 1) % 5];
      } else {
        a = square[p1.row][mod(p1.col - 1, 5)];
        b = square[p2.row][mod(p2.col - 1, 5)];
      }

    } else if (p1.col === p2.col) {
      rule = "Same Column";

      if (mode === "encrypt") {
        a = square[(p1.row + 1) % 5][p1.col];
        b = square[(p2.row + 1) % 5][p2.col];
      } else {
        a = square[mod(p1.row - 1, 5)][p1.col];
        b = square[mod(p2.row - 1, 5)][p2.col];
      }

    } else {
      rule = "Rectangle Rule";

      a = square[p1.row][p2.col];
      b = square[p2.row][p1.col];
    }

    let out = a + b;

    output += out;

    trace.push({
      step: index + 1,
      input: pair,
      rule: rule,
      output: out
    });
  });

  return { output, trace };
}

/* =========================
   HILL CIPHER
========================= */

function parseHillKey(key) {
  let nums = key.split(",").map(x => parseInt(x.trim()));

  if (nums.length !== 4 || nums.some(isNaN)) {
    throw new Error("Use four numbers like 3,3,2,5");
  }

  return [
    [mod(nums[0], 26), mod(nums[1], 26)],
    [mod(nums[2], 26), mod(nums[3], 26)]
  ];
}

function validateHillKey(matrix) {
  const a = matrix[0][0];
  const b = matrix[0][1];
  const c = matrix[1][0];
  const d = matrix[1][1];

  const determinant = mod((a * d) - (b * c), 26);

  if (gcd(determinant, 26) !== 1) {
    throw new Error("Hill key is not valid for decryption. Determinant must be coprime with 26.");
  }

  return determinant;
}

function inverseHillMatrix(matrix) {
  const a = matrix[0][0];
  const b = matrix[0][1];
  const c = matrix[1][0];
  const d = matrix[1][1];

  const determinant = validateHillKey(matrix);
  const determinantInverse = modInverse(determinant, 26);

  return [
    [
      mod(determinantInverse * d, 26),
      mod(determinantInverse * -b, 26)
    ],
    [
      mod(determinantInverse * -c, 26),
      mod(determinantInverse * a, 26)
    ]
  ];
}

function hillCipher(message, key, mode) {
  let matrix = parseHillKey(key);

  validateHillKey(matrix);

  let text = cleanText(message);

  if (text.length === 0) {
    return {
      output: "",
      trace: []
    };
  }

  if (mode === "encrypt") {
    if (text.length % 2 !== 0) {
      text += "X";
    }
  } else {
    if (text.length % 2 !== 0) {
      throw new Error("Hill ciphertext must have an even number of letters.");
    }

    matrix = inverseHillMatrix(matrix);
  }

  let output = "";
  let trace = [];

  for (let i = 0; i < text.length; i += 2) {
    let a = alphabet.indexOf(text[i]);
    let b = alphabet.indexOf(text[i + 1]);

    let x = mod(matrix[0][0] * a + matrix[0][1] * b, 26);
    let y = mod(matrix[1][0] * a + matrix[1][1] * b, 26);

    let out = alphabet[x] + alphabet[y];

    output += out;

    trace.push({
      step: i / 2 + 1,
      input: text[i] + text[i + 1],
      rule: mode === "encrypt"
        ? "Matrix Multiplication mod 26"
        : "Inverse Matrix Multiplication mod 26",
      output: out
    });
  }

  return { output, trace };
}