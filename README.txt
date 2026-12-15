CLASS ATTENDANCE MANAGEMENT APP – V4
M.Sc. Computer Science – Section A

Files
- index.html: application page and PDF/Excel library references
- style.css: responsive desktop/mobile interface
- app.js: attendance, browser storage, backup/restore and exports

How to run
1. Extract the ZIP.
2. Open class_attendance_app/index.html in a modern browser.
3. Allow internet access for the jsPDF and xlsx-js-style CDN libraries used by PDF/Excel exports.

Data
- Attendance is saved in this browser's localStorage under the existing key:
  msc_cs_a_attendance_v1
- Existing V3 browser data is retained and loaded.
- Export a JSON backup regularly. Browser-local data does not automatically sync between devices.

Cumulative exports
- PDF and Excel include all saved attendance dates on or before the date currently selected.
- PDF contains a separate daily report for each date.
- Excel contains one worksheet per saved date.

Register numbers use the format 26PCS8XX. D.No is the final two digits.
