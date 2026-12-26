const settings = {
  startTime: "08:00",
  endTime: "15:00",
  breakStart: "11:00",
  breakEnd: "12:00",
  slotMinutes: 20,
  studentIdLength: 10
};
const lecturers = [
  { id: 1, name: "د. أسامة إنشاصي",   role: "نظري", days: ["2027-01-10", "2027-01-11"] },
  { id: 2, name: "د. عماد أبو سلمية", role: "عملي", days: ["2027-01-10", "2027-01-12", "2027-01-13"] },
  { id: 3, name: "د. شمس أبو جبارة",  role: "عملي", days: ["2027-01-11", "2027-01-12"] },
  { id: 4, name: "د. عماد الصوالحي",  role: "نظري وعملي", days: ["2027-01-12", "2027-01-13"] }
];

const courses = [
  { code: "MIS231", name: "تصميم وإدارة مواقع الانترنت", lecturerIds: [1, 2] },
  { code: "MIS232", name: "تطبيقات إلكترونية في إدارة المشاريع", lecturerIds: [4] },
  { code: "MIS331", name: "البرمجة المرئية", lecturerIds: [1, 3] }
];
let selectedCourse = null;
let selectedLecturer = null;
let selectedDate = null;
let selectedSlot = null;


function showPanel(step) {
  const panels = document.querySelectorAll(".panel");
  panels.forEach(function (panel) {
    panel.classList.add("hidden");
  });
  document.getElementById("panel-" + step).classList.remove("hidden");

  const tabs = document.querySelectorAll(".step");
  tabs.forEach(function (tab) {
    tab.classList.remove("active");
  });
  document.querySelector('.step[data-step="' + step + '"]').classList.add("active");
}
document.querySelectorAll(".step").forEach(function (tab) {
  tab.addEventListener("click", function () {
    showPanel(tab.dataset.step);
  });
});
document.getElementById("back-to-courses").addEventListener("click", function () {
  showPanel(1);
});
document.getElementById("back-to-lecturers").addEventListener("click", function () {
  showPanel(2);
});
document.getElementById("back-to-days").addEventListener("click", function () {
  showPanel(3);
});
function renderCourses() {
  const list = document.getElementById("courses-list");
  list.innerHTML = "";

  courses.forEach(function (course) {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = "<span class='code'>" + course.code + "</span><h3>" + course.name + "</h3>";

    const btn = document.createElement("button");
    btn.textContent = "اختيار المساق";
      btn.addEventListener("click", function () {
      selectCourse(course);
    });

    card.appendChild(btn);
    list.appendChild(card);
  });
}

function selectCourse(course) {
  selectedCourse = course;
  renderLecturers();
  showPanel(2);
}
function renderLecturers() {
  const list = document.getElementById("lecturers-list");
  list.innerHTML = "";
  const courseLecturers = lecturers.filter(function (lecturer) {
    return selectedCourse.lecturerIds.includes(lecturer.id);
  });

  courseLecturers.forEach(function (lecturer) {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = "<h3>" + lecturer.name + "</h3><p>" + lecturer.role + "</p><p>عدد أيام المناقشة: " + lecturer.days.length + "</p>";   
    const btn = document.createElement("button");
    btn.textContent = "اختيار المحاضر";
    btn.addEventListener("click", function () {
      selectLecturer(lecturer);
    }); 

    card.appendChild(btn);
    list.appendChild(card);
  });
}

function selectLecturer(lecturer) {
  selectedLecturer = lecturer;
  renderDays();
  showPanel(3);
}
renderCourses();
function getDayName(dateStr) {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("ar", { weekday: "long" });
}

function renderDays() {
  const list = document.getElementById("days-list");
  list.innerHTML = "";

  selectedLecturer.days.forEach(function (dateStr) {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = "<h3>" + dateStr + "</h3><p>" + getDayName(dateStr) + "</p>";

    const btn = document.createElement("button");
    btn.textContent = "اختيار اليوم";
    btn.addEventListener("click", function () {
      selectDay(dateStr);
    });

    card.appendChild(btn);
    list.appendChild(card);
  });
}

function selectDay(dateStr) {
  selectedDate = dateStr;
  renderSlots();
  showPanel(4);
}

function timeToMinutes(time) {
  const parts = time.split(":");
  return Number(parts[0]) * 60 + Number(parts[1]);
}

function minutesToTime(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}

function generateSlots() {
  const slots = [];
  const start = timeToMinutes(settings.startTime);
  const end = timeToMinutes(settings.endTime);
  const breakStart = timeToMinutes(settings.breakStart);
  const breakEnd = timeToMinutes(settings.breakEnd);

  for (let t = start; t + settings.slotMinutes <= end; t += settings.slotMinutes) {
    const slotEnd = t + settings.slotMinutes;

    if (t < breakEnd && slotEnd > breakStart) {
      continue;
    }

    slots.push({ start: minutesToTime(t), end: minutesToTime(slotEnd) });
  }
  return slots;
}

function renderSlots() {
  document.getElementById("selection-info").textContent =
    selectedCourse.name + " - " + selectedLecturer.name + " - " + selectedDate;

  document.getElementById("success-message").classList.add("hidden");
  document.getElementById("form-placeholder").classList.remove("hidden");
  document.getElementById("booking-form").classList.add("hidden");
  selectedSlot = null;

  const list = document.getElementById("slots-list");
  list.innerHTML = "";

  const slots = generateSlots();
  let breakShown = false;

  slots.forEach(function (slot) {
    if (!breakShown && timeToMinutes(slot.start) >= timeToMinutes(settings.breakEnd)) {
      const breakRow = document.createElement("div");
      breakRow.className = "break-row";
      breakRow.textContent = "استراحة من " + settings.breakStart + " إلى " + settings.breakEnd;
      list.appendChild(breakRow);
      breakShown = true;
    }

    const btn = document.createElement("button");
    btn.textContent = slot.start + " - " + slot.end;

    if (isBooked(slot)) {
      btn.className = "slot booked";
      btn.disabled = true;
    } else {
      btn.className = "slot available";
           btn.addEventListener("click", function () {
        selectSlot(slot, btn);
      });
    }

    list.appendChild(btn);
  });
}

function selectSlot(slot, btn) {
  selectedSlot = slot;

  document.querySelectorAll(".slot").forEach(function (b) {
    b.classList.remove("selected");
  });
  btn.classList.add("selected");

  document.getElementById("success-message").classList.add("hidden");
  document.getElementById("form-placeholder").classList.add("hidden");
  document.getElementById("booking-form").classList.remove("hidden");
  document.getElementById("chosen-slot").textContent =
    "الموعد المختار: " + slot.start + " - " + slot.end;
}

//  التحقق من النموذج 
function setError(name, message) {
  document.getElementById("error-" + name).textContent = message;
}

function clearErrors() {
  ["name", "id", "email", "title"].forEach(function (field) {
    setError(field, "");
  });
}

function validateForm() {
  clearErrors();
  let valid = true;

  const name = document.getElementById("student-name").value.trim();
  const studentId = document.getElementById("student-id").value.trim();
  const email = document.getElementById("student-email").value.trim();
  const title = document.getElementById("project-title").value.trim();

  if (name.length < 3 || name.length > 100) {
    setError("name", "الاسم يجب أن يكون من 3 إلى 100 حرف");
    valid = false;
  } else if (!/^[\u0600-\u06FFa-zA-Z\s]+$/.test(name)) {
    setError("name", "الاسم يقبل حروفاً عربية أو إنجليزية فقط، بدون أرقام");
    valid = false;
  }

  const idPattern = new RegExp("^[0-9]{" + settings.studentIdLength + "}$");
  if (!idPattern.test(studentId)) {
    setError("id", "الرقم الجامعي يجب أن يتكون من " + settings.studentIdLength + " أرقام فقط");
    valid = false;
  }

  if (email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setError("email", "أدخل بريداً إلكترونياً صحيحاً (حتى 100 حرف)");
    valid = false;
  }

  if (title.length < 5 || title.length > 100) {
    setError("title", "عنوان المشروع يجب أن يكون من 5 إلى 100 حرف");
    valid = false;
  }

  if (!valid) {
    return null;
  }
  return { name: name, studentId: studentId, email: email, title: title };
}

document.getElementById("booking-form").addEventListener("submit", function (event) {
  event.preventDefault();

  const data = validateForm();
  if (data === null || selectedSlot === null) {
    return;
  }

  if (isBooked(selectedSlot)) {
    setError("name", "هذه الفترة محجوزة مسبقاً، اختر فترة أخرى");
    renderSlots();
    return;
  }

  const bookings = getBookings();
  bookings.push({
    courseCode: selectedCourse.code,
    lecturerId: selectedLecturer.id,
    lecturerName: selectedLecturer.name,
    date: selectedDate,
    start: selectedSlot.start,
    end: selectedSlot.end,
    studentName: data.name,
    studentId: data.studentId,
    email: data.email,
    title: data.title
  });
  saveBookings(bookings);

  const message = "تم تأكيد حجزك مع " + selectedLecturer.name + " بتاريخ " + selectedDate +
                  " من " + selectedSlot.start + " إلى " + selectedSlot.end;

  document.getElementById("booking-form").reset();
  renderSlots();

  const successBox = document.getElementById("success-message");
  successBox.textContent = message;
  successBox.classList.remove("hidden");
});

//  التخزين المحلي 
const STORAGE_KEY = "bookings";

function getBookings() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === null) {
    return [];
  }
  try {
    return JSON.parse(saved);
  } catch (error) {
    return [];
  }
}

function saveBookings(bookings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

function isBooked(slot) {
  return getBookings().some(function (booking) {
    return booking.lecturerId === selectedLecturer.id &&
           booking.date === selectedDate &&
           booking.start === slot.start;
  });
}