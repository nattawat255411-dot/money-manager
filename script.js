let currentUser = localStorage.getItem("currentUser");

let transactions = JSON.parse(
    localStorage.getItem("transactions_" + currentUser)
) || [];


// ====================
// LOGIN
// ====================

function register() {

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    if (username === "" || password === "") {
        alert("กรุณากรอกชื่อผู้ใช้และรหัสผ่าน");
        return;
    }

    localStorage.setItem("user_" + username, password);

    alert("สมัครสมาชิกสำเร็จ!");

    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
}


function login() {

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    const savedPassword =
        localStorage.getItem("user_" + username);

    if (savedPassword === password) {

        currentUser = username;

        localStorage.setItem(
            "currentUser",
            username
        );

        transactions = JSON.parse(
            localStorage.getItem(
                "transactions_" + username
            )
        ) || [];

        showDashboard();

    } else {

        document.getElementById("loginMessage").textContent =
            "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง";
    }
}


function logout() {

    localStorage.removeItem("currentUser");

    document.getElementById("dashboard").style.display =
        "none";

    document.getElementById("loginPage").style.display =
        "flex";
}


// ====================
// DASHBOARD
// ====================

function showDashboard() {

    document.getElementById("loginPage").style.display =
        "none";

    document.getElementById("dashboard").style.display =
        "block";

    document.getElementById("welcomeUser").textContent =
        "สวัสดี " + currentUser;

    const today = new Date();

    const month =
        today.getFullYear() +
        "-" +
        String(today.getMonth() + 1).padStart(2, "0");

    document.getElementById("monthSelect").value =
        month;

    document.getElementById("date").value =
        today.toISOString().split("T")[0];

    updateDashboard();
}


// ====================
// ADD TRANSACTION
// ====================

function addTransaction() {

    const detail =
        document.getElementById("detail").value;

    const amount =
        Number(document.getElementById("amount").value);

    const type =
        document.getElementById("type").value;

    const date =
        document.getElementById("date").value;

    if (
        detail === "" ||
        amount <= 0 ||
        date === ""
    ) {
        alert("กรุณากรอกข้อมูลให้ครบ");
        return;
    }

    const transaction = {

        id: Date.now(),

        detail: detail,

        amount: amount,

        type: type,

        date: date
    };

    transactions.push(transaction);

    saveData();

    document.getElementById("detail").value = "";
    document.getElementById("amount").value = "";

    updateDashboard();
}


// ====================
// DELETE
// ====================

function deleteTransaction(id) {

    transactions =
        transactions.filter(
            item => item.id !== id
        );

    saveData();

    updateDashboard();
}


// ====================
// SAVE
// ====================

function saveData() {

    localStorage.setItem(
        "transactions_" + currentUser,
        JSON.stringify(transactions)
    );
}


// ====================
// CALCULATE
// ====================

function updateDashboard() {

    const selectedMonth =
        document.getElementById("monthSelect").value;

    let monthlyIncome = 0;
    let monthlyExpense = 0;

    let totalIncome = 0;
    let totalExpense = 0;


    transactions.forEach(item => {

        if (item.type === "income") {
            totalIncome += item.amount;
        }

        if (item.type === "expense") {
            totalExpense += item.amount;
        }


        if (item.date.startsWith(selectedMonth)) {

            if (item.type === "income") {
                monthlyIncome += item.amount;
            }

            if (item.type === "expense") {
                monthlyExpense += item.amount;
            }
        }
    });


    const balance =
        totalIncome - totalExpense;


    document.getElementById("balance").textContent =
        balance.toLocaleString() + " บาท";

    document.getElementById("monthlyIncome").textContent =
        monthlyIncome.toLocaleString() + " บาท";

    document.getElementById("monthlyExpense").textContent =
        monthlyExpense.toLocaleString() + " บาท";


    showTransactions(selectedMonth);
}


// ====================
// SHOW HISTORY
// ====================

function showTransactions(month) {

    const list =
        document.getElementById("list");

    list.innerHTML = "";

    const filtered =
        transactions.filter(
            item => item.date.startsWith(month)
        );


    if (filtered.length === 0) {

        list.innerHTML =
            "<p>ยังไม่มีรายการในเดือนนี้</p>";

        return;
    }


    filtered.reverse().forEach(item => {

        const div =
            document.createElement("div");

        div.className = "transaction";


        const sign =
            item.type === "income"
                ? "+"
                : "-";


        const icon =
            item.type === "income"
                ? "💰"
                : "💸";


        const color =
            item.type === "income"
                ? "income"
                : "expense";


        div.innerHTML = `

            <div>

                <strong>
                    ${icon} ${item.detail}
                </strong>

                <br>

                <small>
                    ${item.date}
                </small>

            </div>

            <div class="${color}">

                ${sign}${item.amount.toLocaleString()} บาท

                <button
                    class="delete-btn"
                    onclick="deleteTransaction(${item.id})">
                    ลบ
                </button>

            </div>
        `;


        list.appendChild(div);
    });
}


// ====================
// AUTO LOGIN
// ====================

if (currentUser) {

    transactions = JSON.parse(
        localStorage.getItem(
            "transactions_" + currentUser
        )
    ) || [];

    showDashboard();
}