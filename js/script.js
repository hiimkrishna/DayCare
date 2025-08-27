// =========================
// Helper: AJAX with fetch()
// =========================
async function postData(url, data) {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(data),
    });
    return await response.json();
  } catch (error) {
    console.error("Fetch error:", error);
    return { status: "error", message: "Server error" };
  }
}

// =========================
// Child Admission Form
// =========================
const childForm = document.getElementById("childForm");
if (childForm) {
  childForm.dataset.mode = "add"; // default mode
  childForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(this).entries());
    data.action = this.dataset.mode === "update" ? "update" : "add";

    const res = await postData("php/child_crud.php", data);
    const alertBox = document.getElementById("child-alert");

    if (res.status === "success") {
      alertBox.innerHTML = `<div class="alert alert-success">${res.message}</div>`;
      this.reset();
      this.dataset.mode = "add"; // reset to add mode
      if (document.getElementById("child_id")) {
        document.getElementById("child_id").remove();
      }
    } else {
      alertBox.innerHTML = `<div class="alert alert-error">${res.message}</div>`;
    }
    setTimeout(() => (alertBox.innerHTML = ""), 3000);
  });
}

// =========================
// Staff Admission Form
// =========================
const staffForm = document.getElementById("staffForm");
if (staffForm) {
  staffForm.dataset.mode = "add"; // default mode
  staffForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(this).entries());
    data.action = this.dataset.mode === "update" ? "update" : "add";

    const res = await postData("php/staff_crud.php", data);
    const alertBox = document.getElementById("staff-alert");

    if (res.status === "success") {
      alertBox.innerHTML = `<div class="alert alert-success">${res.message}</div>`;
      this.reset();
      this.dataset.mode = "add"; // reset to add mode
      if (document.getElementById("staff_id")) {
        document.getElementById("staff_id").remove();
      }
    } else {
      alertBox.innerHTML = `<div class="alert alert-error">${res.message}</div>`;
    }
    setTimeout(() => (alertBox.innerHTML = ""), 3000);
  });
}

// =========================
// Records Page
// =========================
const recordsDisplay = document.getElementById("records-display");
let currentType = null;

// Show records for children or staff
async function showRecords(type) {
  currentType = type;
  const url = type === "children" ? "php/child_crud.php" : "php/staff_crud.php";

  const res = await postData(url, { action: "get" });
  renderTable(type, res);
}

// Render records in a table
function renderTable(type, data) {
  if (!data || data.length === 0) {
    recordsDisplay.innerHTML = `<div class="no-records">No ${type} records found</div>`;
    return;
  }

  let table =
    `<table><thead><tr>` +
    Object.keys(data[0])
      .map((key) => `<th>${key}</th>`)
      .join("") +
    `<th>Actions</th></tr></thead><tbody>`;

  data.forEach((row) => {
    const idField = type === "children" ? "child_id" : "staff_id";
    table += `<tr>` +
      Object.values(row).map((val) => `<td>${val}</td>`).join("") +
      `<td>
        <button class="btn-primary" onclick="editRecord('${type}', ${row[idField]})">Edit</button>
        <button class="btn-danger" onclick="deleteRecord('${type}', ${row[idField]})">Delete</button>
      </td></tr>`;
  });

  table += `</tbody></table>`;
  recordsDisplay.innerHTML = table;
}

// Delete record
async function deleteRecord(type, id) {
  if (!confirm("Are you sure you want to delete this record?")) return;

  const url = type === "children" ? "php/child_crud.php" : "php/staff_crud.php";
  const res = await postData(url, {
    action: "delete",
    [type === "children" ? "child_id" : "staff_id"]: id,
  });

  if (res.status === "success") {
    alert(res.message);
    showRecords(type); // refresh after delete
  } else {
    alert("Error: " + res.message);
  }
}

// Edit record (populate form with existing data)
async function editRecord(type, id) {
  const url = type === "children" ? "php/child_crud.php" : "php/staff_crud.php";
  const res = await postData(url, { action: "get" });

  // find record by ID
  const record = res.find(item => item[type === "children" ? "child_id" : "staff_id"] == id);
  if (!record) {
    alert("Record not found");
    return;
  }

  // Populate the correct form
  if (type === "children" && childForm) {
    document.getElementById("full_name").value = record.full_name;
    document.getElementById("age").value = record.age;
    document.getElementById("gender").value = record.gender;
    document.getElementById("dob").value = record.dob;
    document.getElementById("parent_name").value = record.parent_name;
    document.getElementById("contact_number").value = record.contact_number;
    document.getElementById("address").value = record.address;
    document.getElementById("admission_date").value = record.admission_date;

    // hidden field for ID
    if (!document.getElementById("child_id")) {
      let hidden = document.createElement("input");
      hidden.type = "hidden";
      hidden.name = "child_id";
      hidden.id = "child_id";
      childForm.appendChild(hidden);
    }
    document.getElementById("child_id").value = record.child_id;

    childForm.dataset.mode = "update";
  }

  if (type === "staff" && staffForm) {
    document.getElementById("full_name").value = record.full_name;
    document.getElementById("position").value = record.position;
    document.getElementById("qualification").value = record.qualification;
    document.getElementById("contact_number").value = record.contact_number;
    document.getElementById("email").value = record.email;
    document.getElementById("address").value = record.address;
    document.getElementById("joining_date").value = record.joining_date;

    if (!document.getElementById("staff_id")) {
      let hidden = document.createElement("input");
      hidden.type = "hidden";
      hidden.name = "staff_id";
      hidden.id = "staff_id";
      staffForm.appendChild(hidden);
    }
    document.getElementById("staff_id").value = record.staff_id;

    staffForm.dataset.mode = "update";
  }

  alert("Now you can edit the form and submit to update!");
}

// =========================
// Search Records
// =========================
async function searchRecords() {
  const field = document.getElementById("search-field").value;
  const value = document.getElementById("search-value").value.trim();

  if (!currentType) {
    alert("Please select Children or Staff records first.");
    return;
  }

  const url = currentType === "children" ? "php/child_crud.php" : "php/staff_crud.php";
  const res = await postData(url, { action: "get" });

  let results = res.filter((item) =>
    String(item[field]).toLowerCase().includes(value.toLowerCase())
  );

  renderTable(currentType, results);
}

// Show all records again
async function showAllRecords() {
  if (currentType) showRecords(currentType);
}
