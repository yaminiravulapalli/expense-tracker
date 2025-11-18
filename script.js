// ---- Data & DOM ----
const themeSwitch = document.getElementById("themeSwitch");
const sidebar = document.getElementById("sidebar");
const collapseBtn = document.getElementById("collapseBtn");
const profileBtn = document.getElementById("profileBtn");
const profileMenu = document.getElementById("profileMenu");
const profileLabel = document.getElementById("profileLabel");
const profileAvatar = document.getElementById("profileAvatar");
const profileName = document.getElementById("profileName");
const pmName = document.getElementById("pmName");
const pmEmail = document.getElementById("pmEmail");
const authBackdrop = document.getElementById("authBackdrop");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const showSignup = document.getElementById("showSignup");
const showLogin = document.getElementById("showLogin");
const closeAuth = document.getElementById("closeAuth");
const txBackdrop = document.getElementById("txBackdrop");
const addTxBtn = document.getElementById("addTxBtn");
const closeTx = document.getElementById("closeTx");
const txForm = document.getElementById("txForm");
const transactionList = document.getElementById("transactionList");
const monthFilter = document.getElementById("monthFilter");
const catFilter = document.getElementById("catFilter");
const searchInput = document.getElementById("searchInput");

// Simple user state
let currentUser = null; // {name,email,avatar}

// Dummy transactions
let transactions = [
  { id: 1, name: "Groceries", amount: -1200, cat: "food", month: "jan" },
  { id: 2, name: "Uber Ride", amount: -350, cat: "travel", month: "feb" },
  { id: 3, name: "Electricity Bill", amount: -900, cat: "bills", month: "jan" },
  { id: 4, name: "Zara Shopping", amount: -2100, cat: "shopping", month: "mar" },
  { id: 5, name: "Salary", amount: 35000, cat: "income", month: "feb" },
];

// ---------------- Theme ----------------
themeSwitch.addEventListener("change", () => {
  document.body.classList.toggle("dark");
  // optional: persist
  localStorage.setItem("themeDark", document.body.classList.contains("dark"));
});
// load saved theme
if (localStorage.getItem("themeDark") === "true") {
  document.body.classList.add("dark");
  themeSwitch.checked = true;
}

// ---------------- Sidebar collapse ----------------
collapseBtn.addEventListener("click", () => {
  sidebar.classList.toggle("collapsed");
});

// ---------------- Profile menu ----------------
profileBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  profileMenu.classList.toggle("open");
});
document.addEventListener("click", (e) => {
  if (!profileMenu.contains(e.target) && !profileBtn.contains(e.target)) {
    profileMenu.classList.remove("open");
  }
});

// ---------------- Auth modal toggles ----------------
function openAuth(which = "login") {
  authBackdrop.classList.add("show");
  authBackdrop.setAttribute("aria-hidden", "false");
  if (which === "login") showAuthLogin();
  else showAuthSignup();
}

function closeAuthModal() {
  authBackdrop.classList.remove("show");
  authBackdrop.setAttribute("aria-hidden", "true");
}
closeAuth.addEventListener("click", closeAuthModal);
authBackdrop.addEventListener("click", (e) => {
  if (e.target === authBackdrop) closeAuthModal();
});

// toggle forms
showSignup.addEventListener("click", (e) => { e.preventDefault(); showAuthSignup(); });
showLogin.addEventListener("click", (e) => { e.preventDefault(); showAuthLogin(); });

function showAuthLogin() {
  loginForm.classList.add("active");
  signupForm.classList.remove("active");
}
function showAuthSignup() {
  signupForm.classList.add("active");
  loginForm.classList.remove("active");
}

// handle fake login/signup
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  const name = email.split("@")[0] || "User";
  currentUser = { name: capitalize(name), email, avatar: avatarFromName(name) };
  applyUser();
  closeAuthModal();
});
signupForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("signupName").value.trim() || "New User";
  const email = document.getElementById("signupEmail").value.trim() || "user@fintrack";
  currentUser = { name: capitalize(name), email, avatar: avatarFromName(name) };
  applyUser();
  closeAuthModal();
});

// quick helpers
function capitalize(s){ return s.charAt(0).toUpperCase()+s.slice(1); }
function avatarFromName(name){
  // create a simple data: URL colored circle with initials (fallback)
  const initials = name.slice(0,2).toUpperCase();
  // SVG data URL
  const bg = encodeURIComponent("#6a5af9");
  const fg = encodeURIComponent("#fff");
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><rect width='100%' height='100%' fill='${bg}' rx='12'/><text x='50%' y='55%' font-size='26' fill='${fg}' text-anchor='middle' font-family='Arial' dy='.3em'>${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${svg}`;
}

function applyUser(){
  if(currentUser){
    profileLabel.textContent = currentUser.name;
    profileAvatar.src = currentUser.avatar;
    profileName.textContent = currentUser.name;
    pmName.textContent = currentUser.name;
    pmEmail.textContent = currentUser.email;
    document.getElementById("avatarImg").src = currentUser.avatar;
    // change login button to show profile menu present
  } else {
    profileLabel.textContent = "Guest";
    profileAvatar.removeAttribute("src");
  }
}

// logout
document.getElementById("logoutBtn").addEventListener("click", () => {
  currentUser = null;
  applyUser();
  profileMenu.classList.remove("open");
});

// open auth by clicking guest profile
document.getElementById("profileCompact").addEventListener("click", () => {
  if(!currentUser) openAuth("login");
});

// open authentication by clicking profile label when Guest
document.getElementById("profileBtn").addEventListener("click", (e) => {
  if(!currentUser){
    // show auth if guest (the click also toggles menu; prefer auth)
    setTimeout(()=> openAuth("login"), 150);
  }
});

// ---------------- Add Transaction ----------------
addTxBtn.addEventListener("click", () => {
  txBackdrop.classList.add("show");
});
closeTx.addEventListener("click", () => txBackdrop.classList.remove("show"));
txBackdrop.addEventListener("click", (e) => {
  if (e.target === txBackdrop) txBackdrop.classList.remove("show");
});

txForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("txName").value.trim();
  const amount = Number(document.getElementById("txAmount").value);
  const cat = document.getElementById("txCat").value;
  const month = document.getElementById("txMonth").value;
  const id = (transactions.length ? transactions[transactions.length-1].id + 1 : 1);
  transactions.unshift({ id, name, amount, cat, month });
  renderList(transactions);
  updateSummary();
  // close and reset
  txBackdrop.classList.remove("show");
  txForm.reset();
});

// ---------------- Filters / Search ----------------
monthFilter.addEventListener("change", applyFilters);
catFilter.addEventListener("change", applyFilters);
searchInput.addEventListener("input", applyFilters);

function applyFilters(){
  const m = monthFilter.value;
  const c = catFilter.value;
  const q = searchInput.value.trim().toLowerCase();
  const filtered = transactions.filter(t => {
    const okM = (m === "all" || t.month === m);
    const okC = (c === "all" || t.cat === c);
    const okQ = t.name.toLowerCase().includes(q);
    return okM && okC && okQ;
  });
  renderList(filtered);
}

// ---------------- Render transactions ----------------
function renderList(list){
  transactionList.innerHTML = "";
  if(!list.length){
    transactionList.innerHTML = `<div class="transaction"><div class="tx-left"><div class="tx-title">No transactions found</div></div></div>`;
    return;
  }
  list.forEach(t => {
    const el = document.createElement("div");
    el.className = "transaction";
    const catIcon = catEmoji(t.cat);
    el.innerHTML = `
      <div class="tx-left">
        <div class="tx-cat">${catIcon}</div>
        <div>
          <div class="tx-title">${t.name}</div>
          <div class="tx-sub small">${capitalize(t.cat)} • ${t.month.toUpperCase()}</div>
        </div>
      </div>
      <div class="tx-right">
        <div class="tx-amount ${t.amount < 0 ? 'negative' : 'positive'}">${t.amount < 0 ? '−₹'+Math.abs(t.amount) : '+₹'+t.amount}</div>
      </div>
    `;
    transactionList.appendChild(el);
  });
}

function catEmoji(cat){
  switch(cat){
    case "food": return "🍔";
    case "travel": return "🚗";
    case "bills": return "💡";
    case "shopping": return "🛍️";
    case "income": return "💰";
    default: return "🔖";
  }
}

// ---------------- Summary update ----------------
function updateSummary(){
  const income = transactions.filter(t=>t.amount>0).reduce((s,t)=>s+t.amount,0);
  const expense = transactions.filter(t=>t.amount<0).reduce((s,t)=>s+Math.abs(t.amount),0);
  const saving = income - expense;
  document.getElementById("incomeVal").textContent = `₹ ${formatNumber(income)}`;
  document.getElementById("expenseVal").textContent = `₹ ${formatNumber(expense)}`;
  document.getElementById("savingVal").textContent = `₹ ${formatNumber(saving)}`;
}
function formatNumber(n){ return n.toLocaleString("en-IN"); }

// ---------------- Charts (Chart.js) ----------------
const monthlyData = [12000, 14000, 11000, 17000, 15000, 18000];
const categoryData = [5000, 3000, 2500, 2000];
const pieData = [45, 20, 15, 20];

const lineChart = new Chart(document.getElementById("lineChart"), {
  type: "line",
  data: {
    labels: ["Jan","Feb","Mar","Apr","May","Jun"],
    datasets: [{
      label: "Expenses",
      data: monthlyData,
      borderColor: getComputedStyle(document.documentElement).getPropertyValue('--accent-1') || "#6a5af9",
      borderWidth: 3, pointRadius:4, tension:0.35, fill:false
    }]
  },
  options:{ responsive:true, plugins:{legend:{display:false}}}
});

const barChart = new Chart(document.getElementById("barChart"), {
  type: "bar",
  data: {
    labels: ["Food","Travel","Bills","Shopping"],
    datasets:[{
      label:"Expense",
      data:categoryData,
      backgroundColor:["#6a5af9","#ff7ce3","#5ad9ff","#ffa857"]
    }]
  },
  options:{ responsive:true, plugins:{legend:{display:false}}}
});

const pieChart = new Chart(document.getElementById("pieChart"), {
  type:"pie",
  data:{
    labels:["Food","Travel","Bills","Shopping"],
    datasets:[{
      data:pieData,
      backgroundColor:["#6a5af9","#ff7ce3","#5ad9ff","#ffa857"]
    }]
  },
  options:{ responsive:true, plugins:{legend:{position:'bottom'}}}
});

// ---------------- Utilities ----------------
function capitalize(s){ return s.charAt(0).toUpperCase() + s.slice(1); }

// initial render
renderList(transactions);
updateSummary();
applyUser(); // show guest

// ---------------- Small extras: quick access to auth (for demo) ----------------
// If user is not logged in, open auth when clicking "Add Transaction"
addTxBtn.addEventListener("click", (e) => {
  if(!currentUser){
    // show auth first
    openAuth("login");
    // do not open tx modal (user will see add tx after signing in)
  } else {
    txBackdrop.classList.add("show");
  }
});

// ---------------- Accessibility: close menus with ESC ----------------
document.addEventListener("keydown", (e) => {
  if(e.key === "Escape"){
    authBackdrop.classList.remove("show");
    txBackdrop.classList.remove("show");
    profileMenu.classList.remove("open");
  }
});
