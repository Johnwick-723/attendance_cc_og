# Class Attendance Management App — V4
## M.Sc. Computer Science — Section A

### Run the application
1. Extract the ZIP file.
2. Open the `class_attendance_app` folder in VS Code.
3. Open `index.html` using Live Server or a modern browser.
4. Keep an internet connection available for the jsPDF and xlsx-js-style CDN libraries used by PDF and Excel export.

### Attendance features
- Includes the exact supplied 41-student roster.
- Register number format: `26PCS8XX`; D.No is the final two digits.
- Every newly opened attendance date starts with all current students marked Present.
- Mark individual students Present or Absent, search, filter, and view the absentee list.
- Open and edit previously saved attendance dates.
- Add and remove students.
- Edit D.No independently; the register number is updated across saved attendance records without changing attendance status.
- Prevent duplicate D.No assignments.
- Automatically save attendance and student data in browser localStorage.
- Export and restore JSON backups.

### Cumulative PDF export
When a date is selected and PDF is exported, the report includes every saved attendance date on or before the selected date, in chronological order. Each daily report starts on a separate page and includes:
- Class name and attendance date.
- Complete attendance register with register number, student name, and status.
- Total students, present, absent, and attendance percentage.
- Separate Present Students and Absent Students lists.
- Class Representative and Faculty In-charge signature spaces.

Future-dated records are excluded.

### Cumulative Excel export
When a date is selected and Excel is exported, one workbook is created with one worksheet for every saved attendance date on or before the selected date, in chronological order.

Each worksheet contains:
- Attendance Date at the top.
- Four columns in the requested order: Absent D.No, Absent Name, Present Name, Present D.No.
- Absent and present lists aligned row by row, with blank cells where one list is shorter.
- Actual Total Students, Total Absentees, and Total Present counts.
- Leading-zero D.No values and formatted headings, borders, column widths, and frozen heading rows where supported by the workbook library.

Future-dated records are excluded.

### Mobile layout
The student register uses compact responsive rows, tighter spacing, and appropriately sized attendance controls. Desktop layout remains responsive.

### Storage note
Attendance data is stored in this browser on this device using the existing storage key `msc_cs_a_attendance_v1`. Existing V3 data in the same browser profile can therefore be retained. The ZIP does not contain your browser's attendance records. Export a JSON backup regularly before changing devices, browsers, or clearing browser data.
