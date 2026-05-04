
Hello! I have built your Attendance Pro system. I’ll explain it
  like I’m telling a story to a 5-year-old, but the code inside is
  very professional and powerful!

  🧑‍🏫 The "Three Friends" who built this:
   1. HTML (The Skeleton): Think of this as the bones of a house. It
      decides where the doors and windows go. In our app, it decides
      where the buttons and the student list are.
   2. CSS (The Clothes/Beauty): This makes the house look pretty! It
      gives us the green and red colors, the professional "Dark
      Mode," and make sure it looks good on a phone.
   3. JavaScript (The Brain): This is the smartest friend. It
      remembers the names of the students (even if you turn off the
      computer!) and does all the math for the charts.

  ---

  📂 Folder Structure
  I have created a folder named attendance-pro with these files:
   * index.html (The Skeleton)
   * style.css (The Clothes)
   * script.js (The Brain)
   * sample_students.csv (A small gift for you to test with Excel)

  ---


  🚀 How to Run It (Super Easy!)
   1. Go to the folder attendance-pro.
   2. Find the file named index.html.
   3. Right-click it and choose "Open with Google Chrome" (or any
      browser).
   4. That’s it! No installation needed.

  ---

  🌟 What makes it "Pro"?
   * Memory (LocalStorage): If you close the browser, your students
     are still there when you come back.
   * Magic Colors: Click a student's status to turn it Green
     (Present) or Red (Absent).
   * Excel Power: Click Export to get a file you can open in
     Microsoft Excel. Use Import to bring names from Excel into the
     app.
   * Dark Mode: Click the little Moon icon in the top right to make
     the app dark and cool for your eyes.
   * The Chart: Watch the colorful circle change as you mark
     students present!

  📊 Sample CSV Format
  I've included sample_students.csv. You can open it in Excel to see
  how it looks, then click Import in the app to see the magic
  happen!

  Enjoy your "Perfect" Attendance System! It's simple, fast, and
  very professional.




# 📋 Attendance Pro | Professional Management System

A lightweight, high-performance, and professional Attendance Management System built with **Vanilla JavaScript**. No frameworks, no servers—just pure, fast web technology.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

---

## 🌟 Key Features

### 🚀 Core Functionality
- **Student CRUD:** Add, Edit, and Delete students with a sleek modal interface.
- **Smart Attendance:** One-tap toggle between "Present" and "Absent" with instant visual feedback.
- **Persistence:** Uses `localStorage` to keep data safe across browser sessions and refreshes.
- **Search & Filter:** Real-time search by name and date-based attendance filtering.

### 📊 Professional Analytics
- **Live Dashboard:** Real-time counters for Total, Present, and Absent students.
- **Visual Insights:** Interactive Doughnut chart powered by **Chart.js** for attendance distribution.

### 📥 Excel / CSV Support
- **Export to CSV:** Generate Excel-compatible reports for any selected date.
- **Import from CSV:** Bulk upload students and attendance records instantly.

### 🎨 Premium UI/UX
- **Pro Design:** Modern, high-contrast interface using "Inter" typography.
- **Dark Mode:** Seamless theme switching with persistent user preference.
- **Responsive:** Fully optimized for Mobile, Tablet, and Desktop.
- **Lucide Icons:** Beautiful, consistent iconography.

---

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3 (Variables, Grid, Flexbox), Vanilla JavaScript (ES6+).
- **Icons:** [Lucide Icons](https://lucide.dev/)
- **Charts:** [Chart.js](https://www.chartjs.org/)
- **Storage:** Web Storage API (LocalStorage).

---

## 🚀 Getting Started

No installation or environment setup is required.

1.  **Clone or Download** the project folder.
2.  Navigate to the `attendance-pro` directory.
3.  Open `index.html` in any modern web browser (Chrome, Firefox, Edge, Safari).

---

## 📁 CSV Import Format

To import data from Excel/CSV, ensure your file follows this header structure:

```csv
Student Name,Status,Date
John Doe,Present,2026-05-04
Jane Smith,Absent,2026-05-04
```

---

## 📝 Usage Guide

1.  **Add Students:** Click the "Add Student" button to populate your list.
2.  **Mark Attendance:** Click the status badge next to a student's name to toggle their status for the selected date.
3.  **Change Dates:** Use the date picker to view or mark attendance for different days.
4.  **Analyze:** View the top dashboard and chart for a quick summary of the day.
5.  **Save Data:** The system saves automatically! To move data to another computer, use the **Export** and **Import** buttons.

---

## 📜 License
Distributed under the MIT License. Feel free to use and modify for your own projects.
