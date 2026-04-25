let weights = JSON.parse(localStorage.getItem("weights")) || [];

let settings = JSON.parse(localStorage.getItem("settings")) || {
  start: 121,
  target: 95
};

let chart;

// navigation
function showSection(section){
  document.querySelectorAll(".sidebar li").forEach(li=>li.classList.remove("active"));
  event.target.classList.add("active");

  document.getElementById("dashboard").style.display = section==="dashboard"?"block":"none";
  document.getElementById("history").style.display = section==="history"?"block":"none";
  document.getElementById("settings").style.display = section==="settings"?"block":"none";

  if(section==="history") renderHistory();
}

// add weight
function addWeight(){
  let value = document.getElementById("weightInput").value;
  if(!value) return;

  weights.push({
    value: Number(value),
    date: new Date().toLocaleString()
  });

  localStorage.setItem("weights", JSON.stringify(weights));
  document.getElementById("weightInput").value = "";

  updateUI();
}

// update UI
function updateUI(){

  let current = weights.length ? weights[weights.length-1].value : 0;

  let lost = settings.start - current;
  let remaining = current - settings.target;

  document.getElementById("currentWeight").textContent = current;
  document.getElementById("startWeight").textContent = settings.start;
  document.getElementById("targetWeight").textContent = settings.target;

  document.getElementById("weightDiff").textContent = lost.toFixed(1);
  document.getElementById("lostWeight").textContent = remaining.toFixed(1);

  let progress = ((settings.start - current) / (settings.start - settings.target)) * 100;
  document.getElementById("progressBar").style.width =
    Math.max(0, Math.min(100, progress)) + "%";

  renderChart();
  calcDays();
}

// days
function calcDays(){
  if(weights.length < 2){
    document.getElementById("days").textContent = "---";
    return;
  }

  let first = weights[0].value;
  let last = weights[weights.length-1].value;

  let rate = (first - last) / (weights.length - 1);
  let remaining = last - settings.target;

  let days = Math.round(remaining / rate);

  document.getElementById("days").textContent =
    isFinite(days) && days > 0 ? days + " يوم" : "✔";
}

// history
function renderHistory(){
  let table = document.getElementById("historyTable");

  table.innerHTML = `
    <tr>
      <th>الوزن</th>
      <th>الفرق</th>
      <th>التاريخ</th>
      <th>حذف</th>
    </tr>
  `;

  weights.forEach((w,i)=>{
    let diff = i===0 ? null : w.value - weights[i-1].value;

    table.innerHTML += `
      <tr>
        <td>${w.value}</td>
        <td class="${diff<0?'green':'red'}">
          ${i===0 ? '-' : diff.toFixed(1)}
        </td>
        <td>${w.date}</td>
        <td><button onclick="deleteItem(${i})">🗑</button></td>
      </tr>
    `;
  });
}

// delete
function deleteItem(i){
  weights.splice(i,1);
  localStorage.setItem("weights", JSON.stringify(weights));
  renderHistory();
  updateUI();
}

// settings
function saveSettings(){
  settings.start = Number(document.getElementById("startInput").value);
  settings.target = Number(document.getElementById("targetInput").value);

  localStorage.setItem("settings", JSON.stringify(settings));
  updateUI();
}

// reset
function resetApp(){
  localStorage.clear();
  location.reload();
}

// chart
function renderChart(){
  const ctx = document.getElementById("chart");

  if(chart) chart.destroy();

  chart = new Chart(ctx,{
    type:"line",
    data:{
      labels: weights.map((_,i)=>i+1),
      datasets:[{
        data: weights.map(w=>w.value),
        borderColor:"#3b82f6",
        tension:0.4
      }]
    }
  });
}

// start
updateUI();