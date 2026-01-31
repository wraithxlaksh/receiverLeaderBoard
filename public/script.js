const socket = new WebSocket("ws://localhost:8080");
const tableBody = document.getElementById("leaderboard-body");
const statusText = document.querySelector(".status");

socket.onopen = () => {
  statusText.textContent = "Connected 🔗 Waiting for data...";
};

socket.onmessage = (event) => {
  const leaderboard = JSON.parse(event.data);
  renderLeaderboard(leaderboard);
  statusText.textContent = "Updated just now ⚡";
};

socket.onclose = () => {
  statusText.textContent = "Disconnected ❌";
};

function renderLeaderboard(data) {
  tableBody.innerHTML = "";

  // Sort by points descending
  data.sort((a, b) => b.points - a.points);

  data.forEach((team, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${team.team}</td>
      <td>${team.kills}</td>
      <td>${team.pos_points}</td>
      <td>${team.total_points}</td>
      
    `;
    tableBody.appendChild(row);
  });
}
