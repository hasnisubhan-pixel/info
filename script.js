// ================= AGE =================
const dob = new Date(document.getElementById("dob").innerText);
const today = new Date();

let age = today.getFullYear() - dob.getFullYear();
const m = today.getMonth() - dob.getMonth();

if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
  age--;
}

document.getElementById("age").innerText = `${age} yrs`;



// OPEN WEBSITE
function openProject(url) {
  window.open(url, "_blank");
}

// DOWNLOAD APP
function downloadApp(file) {
  window.location.href = file;
}

let igIndex = 0;
let igSlides = document.querySelectorAll(".ig-slide");
let igInterval;

// SHOW SLIDE
function showIGSlide(index) {
  igSlides.forEach(slide => slide.classList.remove("active"));
  igSlides[index].classList.add("active");
}

// NEXT
function igNext() {
  igIndex = (igIndex + 1) % igSlides.length;
  showIGSlide(igIndex);
  resetAutoSlide();
}

// PREV
function igPrev() {
  igIndex = (igIndex - 1 + igSlides.length) % igSlides.length;
  showIGSlide(igIndex);
  resetAutoSlide();
}

// AUTO SLIDE START
function startAutoSlide() {
  igInterval = setInterval(() => {
    igNext();
  }, 3000); // change speed (3000 = 3 sec)
}

// RESET TIMER AFTER CLICK
function resetAutoSlide() {
  clearInterval(igInterval);
  startAutoSlide();
}

// START ON LOAD
window.addEventListener("load", () => {
  igSlides = document.querySelectorAll(".ig-slide");
  showIGSlide(igIndex);
  startAutoSlide();
});

