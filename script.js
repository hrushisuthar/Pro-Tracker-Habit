document.addEventListener("DOMContentLoaded", function () {

  // ===== CONFIG =====
  const tasks = [
    "Wake Early (7-AM)", "Collage - Study", "Exercise - Gym", "Coding Practice","No Junk Food - No Sugar",
    "No Anger - Self Control","No Masturbation", "Dinner", "Sleep Early (11-pm)",
  
  ];

  const table = document.getElementById("tracker");
  const monthSelect = document.getElementById("monthSelect");
  const yearSelect = document.getElementById("yearSelect");

  let chart;

  // ===== MONTHS =====
  const months = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December"
  ];

  months.forEach((m, i) => {
    const option = document.createElement("option");
    option.value = i;
    option.textContent = m;
    monthSelect.appendChild(option);
  });

  for (let y = 2024; y <= 2030; y++) {
    const option = document.createElement("option");
    option.value = y;
    option.textContent = y;
    yearSelect.appendChild(option);
  }

  // ===== DEFAULT CURRENT DATE =====
  const today = new Date();

  monthSelect.value = today.getMonth();
  yearSelect.value = today.getFullYear();

  monthSelect.addEventListener("change", createTable);
  yearSelect.addEventListener("change", createTable);

  // ===== PAGE SWITCH =====
  window.showPage = function(page) {
    document.querySelectorAll(".page").forEach(p => p.style.display = "none");
    document.getElementById(page + "Page").style.display = "block";
  };

  // ===== UTIL =====
  function getDaysInMonth(month, year) {
  return new Date(year, month + 1, 0).getDate();
  
}

  function key(day, task, month, year) {
    return `${year}-${month}-${day}-${task}`;
  }

  function load(day, task, month, year) {
    return localStorage.getItem(key(day, task, month, year)) === "true";
  }

  function save(day, task, val, month, year) {
    localStorage.setItem(key(day, task, month, year), val);
  }

  // ===== TABLE =====
  function createTable() {
    const month = parseInt(monthSelect.value);
    const year = parseInt(yearSelect.value);
    const days = getDaysInMonth(month, year);

    let header = "<tr><th>Task</th>";
    for (let d = 1; d <= days; d++) {
      header += `<th>${d}</th>`;
    }
    header += "</tr>";

    table.innerHTML = header;

    tasks.forEach(task => {
      let row = `<tr><td class="task">${task}</td>`;

      for (let d = 1; d <= days; d++) {
        const checked = load(d, task, month, year) ? "checked" : "";
        row += `
          <td>
            <input type="checkbox" ${checked}
            onchange="update(${d}, '${task}')">
          </td>
        `;
      }

      row += "</tr>";
      table.innerHTML += row;
      
    });

    calculateStats();
  }

  // ===== UPDATE =====
  window.update = function(day, task) {
    const month = parseInt(monthSelect.value);
    const year = parseInt(yearSelect.value);

    const current = load(day, task, month, year);
    save(day, task, !current, month, year);

    calculateStats();
  };

  // ===== GOAL =====
  window.saveGoal = function() {
    const goal = document.getElementById("goalInput").value;
    localStorage.setItem("goal", goal);
    loadGoal();
    calculateStats();
  };

  function loadGoal() {
    const goal = localStorage.getItem("goal") || 0;
    document.getElementById("goalDisplay").innerText = "Target: " + goal + "%";
  }

  // ===== STATS =====
  function calculateStats() {
    
    const month = parseInt(monthSelect.value);
    const year = parseInt(yearSelect.value);
    const days = getDaysInMonth(month, year);

    let total = 0, done = 0;

    for (let d = 1; d <= days; d++) {
      tasks.forEach(task => {
        total++;
        if (load(d, task, month, year)) done++;
      });
      
    
    }

    const monthly = Math.round((done / total) * 100) || 0;
    document.getElementById("monthly").innerText = monthly + "%";

    // 🔥 Goal effect
    const goal = localStorage.getItem("goal") || 0;
    const progress = goal > 0 ? Math.min((monthly / goal) * 100, 100) : 0;

    document.getElementById("goalBar").style.width = progress + "%";

    if (monthly >= goal && goal > 0) {
      document.getElementById("monthly").style.color = "#22c55e";
    } else {
      document.getElementById("monthly").style.color = "#ef4444";
    }

    // Weekly
    let wTotal = 0, wDone = 0;

    for (let d = days - 6; d <= days; d++) {
      if (d <= 0) continue;

      tasks.forEach(task => {
        wTotal++;
        if (load(d, task, month, year)) wDone++;
      });
    }

    const weekly = Math.round((wDone / wTotal) * 100) || 0;
    document.getElementById("weekly").innerText = weekly + "%";

    const improve = weekly - monthly;
    const el = document.getElementById("improve");
    el.innerText = improve + "%";
    el.className = improve >= 0 ? "good" : "bad";

    calculateStreak();
    drawChart();
  }

  // ===== STREAK =====
  function calculateStreak() {
    const month = parseInt(monthSelect.value);
    const year = parseInt(yearSelect.value);
    const days = getDaysInMonth(month, year);

    let currentStreak = 0;
    let bestStreak = 0;
    let streak = 0;

    for (let d = 1; d <= days; d++) {
      let allDone = true;

      for (let task of tasks) {
        if (!load(d, task, month, year)) {
          allDone = false;
          break;
        }
      }

      if (allDone) {
        streak++;
        bestStreak = Math.max(bestStreak, streak);
      } else {
        streak = 0;
      }

      if (d === days) currentStreak = streak;
    }

     document.getElementById("streak").innerText = 0;
     document.getElementById("bestStreak").innerText = 0;
     document.getElementById("streakDays").innerText = currentStreak;
     document.getElementById("bestDays").innerText = bestStreak; 
  }

  // ===== GRAPH =====
  function drawChart() {
  const canvas = document.getElementById("progressChart");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");

  const month = parseInt(monthSelect.value);
  const year = parseInt(yearSelect.value);
  const days = getDaysInMonth(month, year);

  let labels = [];
  let data = [];

  for (let d = 1; d <= days; d++) {
    let done = 0;

    tasks.forEach(task => {
      if (load(d, task, month, year)) done++;
    });

    labels.push(d);
    data.push(Math.round((done / tasks.length) * 100));
  }

  const goal = localStorage.getItem("goal") || 0;

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Daily Progress %",
          data: data,
          borderColor: "#38bdf8",
          borderWidth: 3,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: "#38bdf8",
          fill: false
        },
        {
          label: "Goal %",
          data: Array(labels.length).fill(goal),
          borderColor: "#22c55e",
          borderWidth: 2,
          borderDash: [5, 5],
          pointRadius: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: "white",
            font: { size: 16, weight: "bold" }
          }
        }
      },
      scales: {
        x: { ticks: { color: "white" } },
        y: { ticks: { color: "white" }, min: 0, max: 100 }
      }
    }
  });
}
  // ===== PROFILE NAME =====
function saveName() {
  const name = document.getElementById("nameInput").value;
  localStorage.setItem("username", name);
  loadName();
}

function loadName() {
  const name = localStorage.getItem("username") || "Hacker";
  document.getElementById("username").innerText = name;
}

// ===== PROFILE IMAGE =====
document.getElementById("avatarInput")?.addEventListener("change", function(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function() {
    localStorage.setItem("avatar", reader.result);
    loadAvatar();
  };
  reader.readAsDataURL(file);
});

function loadAvatar() {
  const img = localStorage.getItem("avatar");
  if (img) {
    document.querySelector(".avatar").innerHTML =
      `<img src="${img}" style="width:80px;height:80px;border-radius:50%;">`;
  }
}

// ===== BADGES =====
function updateBadges(monthly, bestStreak) {
  let badges = "";

  if (monthly >= 80) badges += "🏆 High Performer ";
  if (bestStreak >= 5) badges += "🔥 Consistent ";
  if (bestStreak >= 10) badges += "💪 Discipline Master ";

  document.getElementById("badges").innerText = badges || "No badges yet";
}

  // ===== INIT =====
  createTable();
  loadGoal();
  loadAvatar();

});

window.addEventListener("load", () => {
  const loader = document.getElementById("loader");

  setTimeout(() => {
    loader.style.display = "none";
  }, 800); // delay for smooth effect
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js")
    .then(() => console.log("SW Registered"))
    .catch(err => console.log("SW Error", err));
}

let deferredPrompt;

const installBtn = document.getElementById("installBtn");

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;

  installBtn.style.display = "inline-block";
});

installBtn.addEventListener("click", async () => {
  if (!deferredPrompt) return;

  deferredPrompt.prompt();

  const { outcome } = await deferredPrompt.userChoice;

  console.log("User choice:", outcome);

  deferredPrompt = null;
  installBtn.style.display = "none";
});