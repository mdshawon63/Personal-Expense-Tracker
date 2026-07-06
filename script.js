
const expenseForm = document.getElementById("expenseForm");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const paymentMethodInput = document.getElementById("paymentMethod");
const submitBtn = document.getElementById("submitBtn");
const resetBtn = document.getElementById("resetBtn");
const errorMessage = document.getElementById("errorMessage");

const expenseTableBody = document.getElementById("expenseTableBody");
const emptyMessage = document.getElementById("emptyMessage");

const totalExpensesEl = document.getElementById("totalExpenses");
const totalTransactionsEl = document.getElementById("totalTransactions");
const highestExpenseEl = document.getElementById("highestExpense");
const lowestExpenseEl = document.getElementById("lowestExpense");
const averageExpenseEl = document.getElementById("averageExpense");

const exportCsvBtn = document.getElementById("exportCsvBtn");
const clearAllBtn = document.getElementById("clearAllBtn");

let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let editExpenseId = null;

function generateId() {
  return Date.now().toString();
}

function formatDate(dateString) {
  const date = new Date(dateString);
  if (isNaN(date)) return dateString;

  const day = String(date.getDate()).padStart(2, "0");
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const month = monthNames[date.getMonth()];
  const year = date.getFullYear();

  return `${day}-${month}-${year}`;
}

function saveToLocalStorage() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
}

function resetForm() {
  expenseForm.reset();
  editExpenseId = null;
  submitBtn.textContent = "Add Expense";
  errorMessage.textContent = "";
}

function validateForm(title, amount, category, date, paymentMethod) {
  if (!title || !amount || !category || !date || !paymentMethod) {
    return "All fields are required.";
  }

  if (Number(amount) <= 0 || isNaN(Number(amount))) {
    return "Amount must be a positive number.";
  }

  return "";
}

function handleExpenseSubmit(e) {
  e.preventDefault();

  const title = titleInput.value.trim();
  const amount = amountInput.value.trim();
  const category = categoryInput.value;
  const date = dateInput.value;
  const paymentMethod = paymentMethodInput.value;

  const validationError = validateForm(title, amount, category, date, paymentMethod);

  if (validationError) {
    errorMessage.textContent = validationError;
    return;
  }

  errorMessage.textContent = "";

  if (editExpenseId) {
    expenses = expenses.map((expense) => {
      if (expense.id === editExpenseId) {
        return {
          ...expense,
          title,
          amount: Number(amount),
          category,
          date,
          paymentMethod
        };
      }
      return expense;
    });

    submitBtn.textContent = "Add Expense";
    editExpenseId = null;
  } else {
    // Add new expense
    const newExpense = {
      id: generateId(),
      title,
      amount: Number(amount),
      category,
      date,
      paymentMethod
    };

    expenses.push(newExpense);
  }

  saveToLocalStorage();
  renderExpenses();
  updateSummary();
  resetForm();
}

function renderExpenses() {
  expenseTableBody.innerHTML = "";

  if (expenses.length === 0) {
    emptyMessage.style.display = "block";
    return;
  }

  emptyMessage.style.display = "none";

  expenses.forEach((expense, index) => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${expense.title}</td>
      <td>৳${expense.amount.toFixed(2)}</td>
      <td>${expense.category}</td>
      <td>${formatDate(expense.date)}</td>
      <td>${expense.paymentMethod}</td>
      <td>
        <button class="btn btn-edit" onclick="editExpense('${expense.id}')">Edit</button>
        <button class="btn btn-delete" onclick="deleteExpense('${expense.id}')">Delete</button>
      </td>
    `;

    expenseTableBody.appendChild(tr);
  });
}

function editExpense(id) {
  const expense = expenses.find((item) => item.id === id);
  if (!expense) return;

  titleInput.value = expense.title;
  amountInput.value = expense.amount;
  categoryInput.value = expense.category;
  dateInput.value = expense.date;
  paymentMethodInput.value = expense.paymentMethod;

  editExpenseId = id;
  submitBtn.textContent = "Update Expense";
  errorMessage.textContent = "";

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

function deleteExpense(id) {
  const confirmDelete = confirm("Are you sure you want to delete this expense?");
  if (!confirmDelete) return;

  expenses = expenses.filter((expense) => expense.id !== id);
  saveToLocalStorage();
  renderExpenses();
  updateSumm
  if (editExpenseId === id) {
    resetForm();
  }
}


function updateSummary() {
  if (expenses.length === 0) {
    totalExpensesEl.textContent = "৳0";
    totalTransactionsEl.textContent = "0";
    highestExpenseEl.textContent = "৳0";
    lowestExpenseEl.textContent = "৳0";
    averageExpenseEl.textContent = "৳0";
    return;
  }

  const amounts = expenses.map((expense) => expense.amount);
  const total = amounts.reduce((sum, amount) => sum + amount, 0);
  const highest = Math.max(...amounts);
  const lowest = Math.min(...amounts);
  const average = total / expenses.length;

  totalExpensesEl.textContent = `৳${total.toFixed(2)}`;
  totalTransactionsEl.textContent = expenses.length;
  highestExpenseEl.textContent = `৳${highest.toFixed(2)}`;
  lowestExpenseEl.textContent = `৳${lowest.toFixed(2)}`;
  averageExpenseEl.textContent = `৳${average.toFixed(2)}`;
}

function exportToCSV() {
  if (expenses.length === 0) {
    alert("No expenses to export.");
    return;
  }

  const headers = ["Title", "Amount", "Category", "Date", "Payment Method"];
  const rows = expenses.map((expense) => [
    expense.title,
    expense.amount,
    expense.category,
    expense.date,
    expense.paymentMethod
  ]);

  let csvContent = "data:text/csv;charset=utf-8,";
  csvContent += headers.join(",") + "\n";

  rows.forEach((row) => {
    csvContent += row.join(",") + "\n";
  });

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "expenses.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function clearAllExpenses() {
  if (expenses.length === 0) {
    alert("No expenses available to clear.");
    return;
  }

  const confirmClear = confirm("Are you sure you want to delete ALL expenses?");
  if (!confirmClear) return;

  expenses = [];
  saveToLocalStorage();
  renderExpenses();
  updateSummary();
  resetForm();
}


expenseForm.addEventListener("submit", handleExpenseSubmit);
resetBtn.addEventListener("click", resetForm);
exportCsvBtn.addEventListener("click", exportToCSV);
clearAllBtn.addEventListener("click", clearAllExpenses);

renderExpenses();
updateSummary();