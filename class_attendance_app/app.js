'use strict';

const INITIAL_STUDENTS = [
  ["26PCS801", "Kaviya B"],
  ["26PCS802", "Sophiya Nasrath K"],
  ["26PCS803", "Joshini Ziona B"],
  ["26PCS804", "V. Villciya"],
  ["26PCS805", "Kruthika R"],
  ["26PCS806", "Yuvaranjani J"],
  ["26PCS807", "A. Prabha Nancy"],
  ["26PCS808", "Arockia Menstin Roch N"],
  ["26PCS809", "Jeswin"],
  ["26PCS810", "Tharanshini P"],
  ["26PCS811", "Praveen Kumar S"],
  ["26PCS812", "Thulasimani V"],
  ["26PCS813", "Jocasta S"],
  ["26PCS814", "Umesh"],
  ["26PCS815", "Priyadharshini G"],
  ["26PCS816", "Keerthana S"],
  ["26PCS817", "Sharulatha R"],
  ["26PCS818", "Basiliyo Santhosh P"],
  ["26PCS820", "Kishore Christ"],
  ["26PCS821", "Kevin Peter S"],
  ["26PCS822", "Santhiya S"],
  ["26PCS823", "Kanishka S"],
  ["26PCS825", "Praveen"],
  ["26PCS826", "Harris Imman H"],
  ["26PCS827", "Aishwarya V"],
  ["26PCS828", "Giridharan KS"],
  ["26PCS830", "Abinaya P"],
  ["26PCS831", "Praveen Albert J"],
  ["26PCS832", "Jancy Reena Mary D"],
  ["26PCS833", "Rashmika VR"],
  ["26PCS834", "Yogavarshini N"],
  ["26PCS835", "Manish"],
  ["26PCS836", "Periyakkal M"],
  ["26PCS839", "Yuvaraj Vinothkumar D"],
  ["26PCS840", "Kanchana A"],
  ["26PCS842", "Kifaya"],
  ["26PCS843", "Prakash"],
  ["26PCS845", "Vignesh"],
  ["26PCS847", "Jenisha"],
  ["26PCS848", "Jerinrose"],
  ["26PCS849", "Thoufiqua"]
];

const STORAGE_KEY = "msc_cs_a_attendance_v1";
let state = loadState();
let currentDate = localDateString(new Date());
let currentRecord = null;
let toastTimer = null;

const $ = (id) => document.getElementById(id);
const els = {
  date: $("attendanceDate"), total: $("totalCount"), present: $("presentCount"),
  absent: $("absentCount"), rows: $("studentRows"), empty: $("emptyState"),
  search: $("searchInput"), filter: $("filterSelect"), absenteeNames: $("absenteeNames"),
  absenteePill: $("absenteePill"), dateHint: $("dateHint"), history: $("historyList"),
  savedDates: $("savedDatesCount"), manageArea: $("manageArea"),
  manageList: $("manageStudentList"), saveStatus: $("saveStatus")
};

function localDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.students) && parsed.attendance && typeof parsed.attendance === "object") {
        // Migrate data created by the earlier V26PCS version.
        parsed.students.forEach((student) => {
          if (typeof student.regNo === "string") student.regNo = student.regNo.replace(/^V(?=26PCS8)/i, "");
        });
        Object.values(parsed.attendance).forEach((record) => {
          if (record && Array.isArray(record.students)) {
            record.students.forEach((student) => {
              if (typeof student.regNo === "string") student.regNo = student.regNo.replace(/^V(?=26PCS8)/i, "");
            });
          }
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        return parsed;
      }
    }
  } catch (error) {
    console.error("Could not read saved attendance:", error);
  }
  return {
    version: 1,
    students: INITIAL_STUDENTS.map(([regNo, name]) => ({ regNo, name })),
    attendance: {}
  };
}
function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    els.saveStatus.textContent = "All changes saved";
  } catch (error) {
    els.saveStatus.textContent = "Could not save";
    alert("Browser storage is full or unavailable. Export a JSON backup and check browser storage.");
    console.error(error);
  }
}
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}
function getRecord(date) {
  if (!state.attendance[date]) {
    state.attendance[date] = {
      date,
      students: state.students.map((student) => ({ ...student, status: "Present" }))
    };
    persist();
  }
  return state.attendance[date];
}
function setCurrentDate(date) {
  if (!date) return;
  const alreadySaved = Boolean(state.attendance[date]);
  currentDate = date;
  currentRecord = getRecord(date);
  els.date.value = date;
  els.dateHint.textContent = alreadySaved ? "Saved attendance · You can edit this date" : "New date · Everyone is marked present by default";
  render();
}
function render() {
  if (!currentRecord) return;
  renderStats();
  renderStudents();
  renderAbsentees();
  renderHistory();
  renderManageList();
}
function renderStats() {
  const list = currentRecord.students;
  const present = list.filter((s) => s.status === "Present").length;
  const absent = list.length - present;
  els.total.textContent = list.length;
  els.present.textContent = present;
  els.absent.textContent = absent;
  els.absenteePill.textContent = `${absent} absent`;
  $("listDescription").textContent = `${list.length} students · Change the status using the dropdown`;
}
function renderStudents() {
  const query = els.search.value.trim().toLowerCase();
  const filter = els.filter.value;
  const filtered = currentRecord.students.filter((student) => {
    const matchesText = `${student.regNo} ${student.name}`.toLowerCase().includes(query);
    const matchesStatus = filter === "all" || student.status.toLowerCase() === filter;
    return matchesText && matchesStatus;
  });
  els.rows.innerHTML = filtered.map((student) => {
    const index = currentRecord.students.indexOf(student) + 1;
    const statusClass = student.status === "Absent" ? "absent" : "present";
    return `<tr>
      <td class="regno">${index}</td>
      <td class="regno">${escapeHtml(student.regNo)}</td>
      <td class="student-name">${escapeHtml(student.name)}</td>
      <td><select class="status-select ${statusClass}" data-reg="${escapeHtml(student.regNo)}" aria-label="Attendance status for ${escapeHtml(student.name)}">
        <option value="Present" ${student.status === "Present" ? "selected" : ""}>Present</option>
        <option value="Absent" ${student.status === "Absent" ? "selected" : ""}>Absent</option>
      </select></td>
    </tr>`;
  }).join("");
  els.empty.hidden = filtered.length !== 0;
}
function renderAbsentees() {
  const absent = currentRecord.students.filter((s) => s.status === "Absent");
  els.absenteeNames.innerHTML = absent.length
    ? absent.map((s) => `<span class="absentee-chip">${escapeHtml(s.regNo)} · ${escapeHtml(s.name)}</span>`).join("")
    : '<span class="muted">No absentees.</span>';
}
function renderHistory() {
  const dates = Object.keys(state.attendance).sort((a, b) => b.localeCompare(a));
  els.savedDates.textContent = `${dates.length} record${dates.length === 1 ? "" : "s"}`;
  if (!dates.length) {
    els.history.innerHTML = '<p class="muted">No attendance records saved yet.</p>';
    return;
  }
  els.history.innerHTML = dates.map((date) => {
    const record = state.attendance[date];
    const absent = record.students.filter((s) => s.status === "Absent").length;
    const active = date === currentDate ? "active" : "";
    return `<button type="button" class="history-item ${active}" data-date="${date}">
      <strong>${formatDate(date)}</strong><span>${record.students.length} students · ${absent} absent</span>
    </button>`;
  }).join("");
}
function renderManageList() {
  els.manageList.innerHTML = state.students.map((student) => `
    <div class="manage-row">
      <div>
        <strong>${escapeHtml(student.name)}</strong>
        <small>${escapeHtml(student.regNo)} · D.No ${escapeHtml(student.regNo.slice(6))}</small>
      </div>
      <div class="manage-actions">
        <button type="button" class="edit-btn" data-edit="${escapeHtml(student.regNo)}">Edit D.No</button>
        <button type="button" class="remove-btn" data-remove="${escapeHtml(student.regNo)}">Remove</button>
      </div>
    </div>`).join("");
}
function formatDate(dateString) {
  const [y, m, d] = dateString.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}
function updateStatus(regNo, status) {
  const student = currentRecord.students.find((s) => s.regNo === regNo);
  if (!student) return;
  student.status = status;
  persist();
  render();
}
function markAllPresent() {
  currentRecord.students.forEach((student) => student.status = "Present");
  persist();
  render();
  showToast("Everyone marked present");
}
function addStudent(event) {
  event.preventDefault();
  const rawDno = $("newDno").value.trim();
  const name = $("newStudentName").value.trim();

  if (!/^\d{1,2}$/.test(rawDno) || !name) {
    alert("Enter a D.No between 1 and 99, and the student's name.");
    return;
  }

  const dno = rawDno.padStart(2, "0");
  const regNo = `26PCS8${dno}`;

  if (state.students.some((student) => student.regNo === regNo)) {
    alert("This D.No is already assigned.");
    return;
  }

  state.students.push({ regNo, name });
  state.students.sort((a, b) => a.regNo.localeCompare(b.regNo, undefined, { numeric: true }));
  persist();
  $("addStudentForm").reset();
  renderManageList();
  showToast("Student added to the class list");
}

function editDno(oldRegNo) {
  const student = state.students.find((item) => item.regNo === oldRegNo);
  if (!student) return;

  const entered = prompt(`Enter the new D.No for ${student.name}:`, oldRegNo.slice(6));
  if (entered === null) return;

  const rawDno = entered.trim();
  if (!/^\d{1,2}$/.test(rawDno)) {
    alert("D.No must be a number between 1 and 99.");
    return;
  }

  const dno = rawDno.padStart(2, "0");
  const newRegNo = `26PCS8${dno}`;

  if (state.students.some((item) => item.regNo === newRegNo && item.regNo !== oldRegNo)) {
    alert("This D.No is already assigned to another student.");
    return;
  }

  student.regNo = newRegNo;

  // Keep previous attendance reports consistent with the edited register number.
  Object.values(state.attendance).forEach((record) => {
    if (!record || !Array.isArray(record.students)) return;
    record.students.forEach((savedStudent) => {
      if (savedStudent.regNo === oldRegNo) savedStudent.regNo = newRegNo;
    });
  });

  state.students.sort((a, b) => a.regNo.localeCompare(b.regNo, undefined, { numeric: true }));
  persist();
  render();
  showToast("D.No updated successfully");
}
function removeStudent(regNo) {
  const student = state.students.find((s) => s.regNo === regNo);
  if (!student) return;
  if (!confirm(`Remove ${student.name} (${student.regNo}) from the current class list?\n\nSaved attendance records will remain unchanged.`)) return;
  state.students = state.students.filter((s) => s.regNo !== regNo);
  persist();
  renderManageList();
  showToast("Student removed from the class list");
}
function downloadBackup() {
  const backup = {
    app: "M.Sc. CS A Attendance",
    exportedAt: new Date().toISOString(),
    version: 1,
    students: state.students,
    attendance: state.attendance
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `attendance-backup-${localDateString(new Date())}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("JSON backup exported");
}
function restoreBackup(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!Array.isArray(data.students) || !data.attendance || typeof data.attendance !== "object") {
        throw new Error("This file is not a valid attendance backup.");
      }
      const validStudents = data.students.every((s) => s && typeof s.regNo === "string" && typeof s.name === "string");
      if (!validStudents) throw new Error("The student data in this backup is invalid.");
      if (!confirm("Import this backup and replace the attendance data currently saved in this browser? Export your current data first if you need to keep it.")) return;
      state = { version: 1, students: data.students, attendance: data.attendance };
      persist();
      setCurrentDate(currentDate);
      showToast("Backup restored successfully");
    } catch (error) {
      alert(`Could not import backup: ${error.message}`);
    } finally {
      $("restoreInput").value = "";
    }
  };
  reader.readAsText(file);
}
function getExportDates() {
  return Object.keys(state.attendance)
    .filter((date) => date <= currentDate && state.attendance[date] && Array.isArray(state.attendance[date].students))
    .sort((a, b) => a.localeCompare(b));
}

function downloadPdf() {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    alert("PDF library could not load. Check your internet connection and reload the app.");
    return;
  }

  const dates = getExportDates();
  if (!dates.length) {
    alert("There are no saved attendance records on or before the selected date.");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;
  const bottom = 278;
  let y = 17;

  const ensureSpace = (height = 8) => {
    if (y + height > bottom) {
      doc.addPage();
      y = 18;
    }
  };
  const sectionTitle = (title, color = [23, 35, 55]) => {
    ensureSpace(14);
    doc.setFillColor(...color);
    doc.roundedRect(margin, y - 5, pageWidth - margin * 2, 9, 1.5, 1.5, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text(title, margin + 3, y + 1);
    doc.setTextColor(30, 42, 59);
    y += 11;
  };
  const drawListRows = (students, emptyMessage) => {
    if (!students.length) {
      ensureSpace(8);
      doc.setFont("helvetica", "italic");
      doc.setFontSize(9);
      doc.text(emptyMessage, margin + 2, y);
      y += 8;
      return;
    }
    students.forEach((student, index) => {
      ensureSpace(8);
      if (index % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y - 4, pageWidth - margin * 2, 7, "F");
      }
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.text(String(index + 1), margin + 2, y);
      doc.text(String(student.regNo || ""), margin + 13, y);
      doc.text(doc.splitTextToSize(String(student.name || ""), 112)[0], margin + 65, y);
      y += 7;
    });
    y += 3;
  };
  const drawDailyReport = (date, record, isFirst) => {
    if (!isFirst) doc.addPage();
    y = 17;
    const students = [...record.students].sort((a, b) =>
      String(a.regNo).localeCompare(String(b.regNo), undefined, { numeric: true })
    );
    const present = students.filter((s) => s.status === "Present");
    const absent = students.filter((s) => s.status === "Absent");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(17);
    doc.setTextColor(23, 35, 55);
    doc.text("CLASS ATTENDANCE REPORT", margin, y);
    y += 7;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("M.Sc. Computer Science – Section A", margin, y);
    y += 6;
    doc.text(`Attendance date: ${formatDate(date)}`, margin, y);
    y += 9;

    doc.setFillColor(241, 245, 250);
    doc.roundedRect(margin, y - 5, pageWidth - margin * 2, 17, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(30, 42, 59);
    doc.text(`Total students: ${students.length}`, margin + 4, y + 1);
    doc.setTextColor(22, 121, 76);
    doc.text(`Present: ${present.length}`, margin + 65, y + 1);
    doc.setTextColor(185, 55, 68);
    doc.text(`Absent: ${absent.length}`, margin + 112, y + 1);
    doc.setTextColor(30, 42, 59);
    doc.text(`Attendance: ${students.length ? ((present.length / students.length) * 100).toFixed(1) : "0.0"}%`, margin + 4, y + 8);
    y += 21;

    sectionTitle("COMPLETE ATTENDANCE REGISTER");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text("#", margin + 2, y);
    doc.text("REGISTER NUMBER", margin + 13, y);
    doc.text("STUDENT NAME", margin + 65, y);
    doc.text("STATUS", pageWidth - margin - 25, y);
    y += 6;
    students.forEach((student, index) => {
      ensureSpace(8);
      if (index % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y - 4, pageWidth - margin * 2, 7, "F");
      }
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(30, 42, 59);
      doc.text(String(index + 1), margin + 2, y);
      doc.text(String(student.regNo || ""), margin + 13, y);
      doc.text(doc.splitTextToSize(String(student.name || ""), 105)[0], margin + 65, y);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(student.status === "Present" ? 22 : 185, student.status === "Present" ? 121 : 55, student.status === "Present" ? 76 : 68);
      doc.text(String(student.status || "Absent").toUpperCase(), pageWidth - margin - 25, y);
      y += 7;
    });
    y += 5;

    sectionTitle(`PRESENT STUDENTS (${present.length})`, [22, 121, 76]);
    drawListRows(present, "No present students recorded.");
    sectionTitle(`ABSENT STUDENTS (${absent.length})`, [185, 55, 68]);
    drawListRows(absent, "No absentees recorded.");

    ensureSpace(30);
    y += 10;
    doc.setDrawColor(130, 140, 152);
    doc.line(margin + 4, y + 8, margin + 67, y + 8);
    doc.line(pageWidth - margin - 67, y + 8, pageWidth - margin - 4, y + 8);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(90, 100, 115);
    doc.text("Class Representative", margin + 35, y + 13, { align: "center" });
    doc.text("Faculty In-charge", pageWidth - margin - 35, y + 13, { align: "center" });
  };

  dates.forEach((date, index) => drawDailyReport(date, state.attendance[date], index === 0));

  const pageCount = doc.internal.getNumberOfPages();
  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(130, 140, 152);
    doc.text("M.Sc. CS A Attendance · Cumulative report", margin, 290);
    doc.text(`Page ${page} of ${pageCount}`, pageWidth - margin, 290, { align: "right" });
  }

  doc.save(`attendance-cumulative-through-${currentDate}.pdf`);
  showToast(`${dates.length} daily attendance report(s) exported to PDF`);
}

function downloadExcel() {
  if (!window.XLSX) {
    alert("Excel library could not load. Check your internet connection and reload the app.");
    return;
  }

  const dates = getExportDates();
  if (!dates.length) {
    alert("There are no saved attendance records on or before the selected date.");
    return;
  }

  const XLSX = window.XLSX;
  const workbook = XLSX.utils.book_new();
  const thinBorder = {
    top: { style: "thin", color: { rgb: "D9E1EA" } },
    bottom: { style: "thin", color: { rgb: "D9E1EA" } },
    left: { style: "thin", color: { rgb: "D9E1EA" } },
    right: { style: "thin", color: { rgb: "D9E1EA" } }
  };

  dates.forEach((date) => {
    const students = [...state.attendance[date].students].sort((a, b) =>
      String(a.regNo).localeCompare(String(b.regNo), undefined, { numeric: true })
    );
    const absent = students.filter((student) => student.status === "Absent");
    const present = students.filter((student) => student.status === "Present");
    const rows = [
      ["Attendance Date:", formatDate(date)],
      [],
      ["Absent D.No", "Absent Name", "Present Name", "Present D.No"]
    ];

    const count = Math.max(absent.length, present.length);
    for (let i = 0; i < count; i++) {
      const a = absent[i];
      const p = present[i];
      rows.push([
        a ? String(a.regNo).slice(6).padStart(2, "0") : "",
        a ? a.name : "",
        p ? p.name : "",
        p ? String(p.regNo).slice(6).padStart(2, "0") : ""
      ]);
    }
    rows.push([]);
    rows.push(["Metric", "Count"]);
    rows.push(["Total Students", students.length]);
    rows.push(["Total Absentees", absent.length]);
    rows.push(["Total Present", present.length]);

    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws["!cols"] = [{ wch: 15 }, { wch: 30 }, { wch: 30 }, { wch: 15 }];
    ws["!freeze"] = { xSplit: 0, ySplit: 3, topLeftCell: "A4", activePane: "bottomLeft", state: "frozen" };
    ws["!autofilter"] = { ref: `A3:D${Math.max(3, count + 3)}` };

    const styleCell = (address, style) => {
      if (ws[address]) ws[address].s = style;
    };
    const titleStyle = {
      font: { bold: true, color: { rgb: "FFFFFF" }, sz: 12 },
      fill: { fgColor: { rgb: "172337" } },
      alignment: { vertical: "center" },
      border: thinBorder
    };
    const headerStyle = {
      font: { bold: true, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: "315FBD" } },
      alignment: { horizontal: "center", vertical: "center", wrapText: true },
      border: thinBorder
    };
    const bodyStyle = {
      font: { color: { rgb: "26364E" } },
      alignment: { vertical: "center" },
      border: thinBorder
    };
    const summaryStyle = {
      font: { bold: true, color: { rgb: "172337" } },
      fill: { fgColor: { rgb: "EDF3FF" } },
      border: thinBorder
    };

    ["A1", "B1"].forEach((cell) => styleCell(cell, titleStyle));
    ["A3", "B3", "C3", "D3"].forEach((cell) => styleCell(cell, headerStyle));
    for (let row = 4; row < 4 + count; row++) {
      ["A", "B", "C", "D"].forEach((col) => styleCell(`${col}${row}`, bodyStyle));
      ["A", "D"].forEach((col) => {
        const cell = ws[`${col}${row}`];
        if (cell && cell.v !== "") {
          cell.t = "s";
          cell.s = { ...bodyStyle, alignment: { horizontal: "center", vertical: "center" }, numFmt: "00" };
        }
      });
    }
    const summaryHeaderRow = count + 5;
    ["A" + summaryHeaderRow, "B" + summaryHeaderRow].forEach((cell) => styleCell(cell, headerStyle));
    for (let row = summaryHeaderRow + 1; row <= summaryHeaderRow + 3; row++) {
      styleCell(`A${row}`, summaryStyle);
      styleCell(`B${row}`, { ...bodyStyle, alignment: { horizontal: "center", vertical: "center" } });
    }
    ws["!rows"] = [{ hpt: 24 }, { hpt: 8 }, { hpt: 22 }];

    const sheetName = date.replace(/-/g, "");
    XLSX.utils.book_append_sheet(workbook, ws, sheetName);
  });

  XLSX.writeFile(workbook, `attendance-cumulative-through-${currentDate}.xlsx`);
  showToast(`${dates.length} attendance date(s) exported to Excel`);
}

// Events
els.date.addEventListener("change", () => setCurrentDate(els.date.value));
els.rows.addEventListener("change", (event) => {
  if (event.target.matches(".status-select")) updateStatus(event.target.dataset.reg, event.target.value);
});
els.search.addEventListener("input", renderStudents);
els.filter.addEventListener("change", renderStudents);
$("markAllPresentBtn").addEventListener("click", markAllPresent);
$("downloadPdfBtn").addEventListener("click", downloadPdf);
$("downloadExcelBtn").addEventListener("click", downloadExcel);
$("backupBtn").addEventListener("click", downloadBackup);
$("restoreBtn").addEventListener("click", () => $("restoreInput").click());
$("restoreInput").addEventListener("change", (event) => restoreBackup(event.target.files[0]));
$("toggleManageBtn").addEventListener("click", () => {
  els.manageArea.hidden = !els.manageArea.hidden;
  $("toggleManageBtn").textContent = els.manageArea.hidden ? "Add / remove" : "Close";
});
$("addStudentForm").addEventListener("submit", addStudent);
els.manageList.addEventListener("click", (event) => {
  const editButton = event.target.closest("[data-edit]");
  if (editButton) {
    editDno(editButton.dataset.edit);
    return;
  }
  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) removeStudent(removeButton.dataset.remove);
});
els.history.addEventListener("click", (event) => {
  const button = event.target.closest("[data-date]");
  if (button) setCurrentDate(button.dataset.date);
});

// Start app
els.date.value = currentDate;
currentRecord = getRecord(currentDate);
render();
