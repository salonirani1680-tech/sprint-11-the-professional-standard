
// ==========================================
// THE PROFESSIONAL STANDARD
// Career Growth Platform
// ==========================================

// ---------- DEFAULT DATA ----------

const defaultSkills = [
  { name: "HTML & CSS", level: 85 },
  { name: "JavaScript", level: 65 },
  { name: "React JS", level: 50 },
  { name: "Communication", level: 75 },
  { name: "Problem Solving", level: 60 },
  { name: "Teamwork", level: 80 }
];

const defaultProfile = {
  name: "Professional",
  email: "",
  goal: "Frontend Developer",
  about: ""
};

let skills = JSON.parse(localStorage.getItem("tpsSkills")) || defaultSkills;
let profile = JSON.parse(localStorage.getItem("tpsProfile")) || defaultProfile;
let completed = JSON.parse(localStorage.getItem("tpsLearning")) || [];
let tasks = JSON.parse(localStorage.getItem("tpsTasks")) || [false, false, false, false, false];

const saveData = () => {
  localStorage.setItem("tpsSkills", JSON.stringify(skills));
  localStorage.setItem("tpsProfile", JSON.stringify(profile));
  localStorage.setItem("tpsLearning", JSON.stringify(completed));
  localStorage.setItem("tpsTasks", JSON.stringify(tasks));
};

// Safe HTML output
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// ---------- TOAST MESSAGE ----------

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

// ---------- PAGE NAVIGATION ----------

function navigateTo(page) {
  const target = document.getElementById(page);
  if (!target) return;

  document.querySelectorAll(".page").forEach(section => {
    section.classList.remove("active");
  });

  target.classList.add("active");

  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle("active", link.dataset.page === page);
  });

  document.getElementById("pageTitle").textContent =
    page.charAt(0).toUpperCase() + page.slice(1);

  document.getElementById("sidebar").classList.remove("open");

  if (page === "progress") updateProgress();
  if (page === "dashboard") updateDashboard();

  window.location.hash = page;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    navigateTo(link.dataset.page);
  });
});

document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => {
    navigateTo(button.dataset.go);
  });
});

// Open correct page if URL has a valid hash
const initialPage = location.hash.replace("#", "");
navigateTo(
  document.getElementById(initialPage)?.classList.contains("page")
    ? initialPage
    : "dashboard"
);

// ---------- SIDEBAR MOBILE ----------

document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

// ---------- DARK / LIGHT MODE ----------

const themeToggle = document.getElementById("themeToggle");

function applyTheme() {
  const dark = localStorage.getItem("tpsTheme") === "dark";
  document.body.classList.toggle("dark", dark);

  themeToggle.innerHTML = dark
    ? '<i class="fa-solid fa-sun"></i>'
    : '<i class="fa-solid fa-moon"></i>';
}

themeToggle.addEventListener("click", () => {
  const dark = document.body.classList.toggle("dark");

  localStorage.setItem("tpsTheme", dark ? "dark" : "light");
  applyTheme();

  showToast(dark ? "Dark mode enabled!" : "Light mode enabled!");
});

applyTheme();

// ---------- PROFILE ----------

function loadProfile() {
  document.getElementById("profileName").value = profile.name || "";
  document.getElementById("profileEmail").value = profile.email || "";
  document.getElementById("profileGoal").value = profile.goal || "";
  document.getElementById("profileAbout").value = profile.about || "";

  document.getElementById("resumeName").value = profile.name || "";
  document.getElementById("resumeEmail").value = profile.email || "";

  updateProfileUI();
}

function updateProfileUI() {
  const name = profile.name || "Professional";
  const firstLetter = name.trim().charAt(0).toUpperCase() || "U";

  document.getElementById("welcomeName").textContent = name.split(" ")[0];
  document.getElementById("topUser").textContent = name;
  document.getElementById("profileHeading").textContent = name;
  document.querySelector(".avatar").textContent = firstLetter;
  document.querySelector(".profile-avatar").textContent = firstLetter;
}

document.getElementById("profileForm").addEventListener("submit", event => {
  event.preventDefault();

  profile = {
    name: document.getElementById("profileName").value.trim(),
    email: document.getElementById("profileEmail").value.trim(),
    goal: document.getElementById("profileGoal").value.trim(),
    about: document.getElementById("profileAbout").value.trim()
  };

  saveData();
  updateProfileUI();

  document.getElementById("resumeName").value = profile.name;
  document.getElementById("resumeEmail").value = profile.email;

  showToast("Profile updated successfully!");
});

// ---------- SKILLS ----------

function renderSkills() {
  const container = document.getElementById("skillsList");

  container.innerHTML = skills.map((skill, index) => `
    <div class="skill-item">
      <div class="skill-info">
        <strong>${escapeHTML(skill.name)}</strong>
        <span>${skill.level}%</span>
      </div>
      <div class="skill-edit">
        <input type="range" min="0" max="100"
          value="${skill.level}" data-skill="${index}"
          aria-label="${escapeHTML(skill.name)} skill level">
        <span>${skill.level}%</span>
        <button class="remove-skill" data-remove="${index}" title="Remove skill">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>
    </div>
  `).join("");

  container.querySelectorAll("[data-skill]").forEach(input => {
    input.addEventListener("input", () => {
      const index = Number(input.dataset.skill);
      skills[index].level = Number(input.value);

      input.parentElement.querySelector("span").textContent = input.value + "%";
      input.closest(".skill-item").querySelector(".skill-info span").textContent =
        input.value + "%";

      saveData();
      updateDashboard();
      updateProgress();
    });
  });

  container.querySelectorAll("[data-remove]").forEach(button => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.remove);
      skills.splice(index, 1);
      saveData();
      renderSkills();
      updateDashboard();
      showToast("Skill removed!");
    });
  });
}

document.getElementById("addSkillBtn").addEventListener("click", () => {
  const name = prompt("Enter the name of your new skill:");

  if (!name || !name.trim()) return;

  if (skills.some(skill => skill.name.toLowerCase() === name.trim().toLowerCase())) {
    showToast("This skill already exists!");
    return;
  }

  skills.push({ name: name.trim(), level: 0 });
  saveData();
  renderSkills();
  updateDashboard();

  showToast("New skill added!");
});

// ---------- DASHBOARD ----------

function getAverageSkill() {
  if (!skills.length) return 0;

  return Math.round(
    skills.reduce((sum, skill) => sum + skill.level, 0) / skills.length
  );
}

function getTaskCount() {
  return tasks.filter(Boolean).length;
}

function getCareerScore() {
  return Math.round(
    (getAverageSkill() + (getTaskCount() / 5) * 100 +
      (completed.length / 6) * 100) / 3
  );
}

function updateDashboard() {
  const average = getAverageSkill();
  const taskCount = getTaskCount();

  document.getElementById("totalSkills").textContent = skills.length;
  document.getElementById("averageSkill").textContent = average + "%";
  document.getElementById("completedLearning").textContent = completed.length;
  document.getElementById("careerProgress").textContent = getCareerScore() + "%";

  document.getElementById("dashboardSkills").innerHTML = skills.length
    ? skills.slice(0, 5).map(skill => `
      <div class="skill-item">
        <div class="skill-info">
          <strong>${escapeHTML(skill.name)}</strong>
          <span>${skill.level}%</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${skill.level}%"></div>
        </div>
      </div>
    `).join("")
    : '<p class="muted">Add skills to see your progress.</p>';

  document.getElementById("taskCount").textContent = taskCount + "/5";
  document.getElementById("taskBar").style.width = (taskCount / 5 * 100) + "%";

  document.querySelectorAll(".career-task").forEach((checkbox, index) => {
    checkbox.checked = tasks[index];
  });
}

// ---------- CAREER CHECKLIST ----------

document.querySelectorAll(".career-task").forEach((checkbox, index) => {
  checkbox.addEventListener("change", () => {
    tasks[index] = checkbox.checked;
    saveData();
    updateDashboard();
    updateProgress();
    showToast("Checklist updated!");
  });
});

// ---------- RESUME BUILDER ----------

function getResumeData() {
  return {
    name: document.getElementById("resumeName").value,
    job: document.getElementById("resumeJob").value,
    email: document.getElementById("resumeEmail").value,
    phone: document.getElementById("resumePhone").value,
    location: document.getElementById("resumeLocation").value,
    summary: document.getElementById("resumeSummary").value,
    skills: document.getElementById("resumeSkills").value,
    education: document.getElementById("resumeEducation").value,
    projects: document.getElementById("resumeProjects").value,
    experience: document.getElementById("resumeExperience").value
  };
}

function generateResume() {
  const data = getResumeData();

  const sections = [
    ["Professional Summary", data.summary],
    ["Skills", data.skills],
    ["Education", data.education],
    ["Projects", data.projects],
    ["Experience", data.experience]
  ];

  document.getElementById("resumePreview").innerHTML = `
    <h2>${escapeHTML(data.name || "Your Name")}</h2>
    <h4>${escapeHTML(data.job || "Professional Title")}</h4>
    <p>${escapeHTML([data.email, data.phone, data.location].filter(Boolean).join(" | "))}</p>
    ${sections.filter(item => item[1].trim()).map(item => `
      <h3>${item[0]}</h3>
      <p>${escapeHTML(item[1])}</p>
    `).join("")}
  `;
}

document.getElementById("resumeForm").addEventListener("submit", event => {
  event.preventDefault();
  generateResume();
  showToast("Resume generated successfully!");
});

document.getElementById("downloadResume").addEventListener("click", () => {
  generateResume();

  const content = document.getElementById("resumePreview").innerHTML;
  const printWindow = window.open("", "_blank");

  if (!printWindow) {
    showToast("Please allow pop-ups to print your resume.");
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>My Professional Resume</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 35px; color: #25263a; }
        h2 { color: #4546bd; font-size: 28px; }
        h4 { margin: 8px 0 14px; color: #555; }
        h3 { color: #4546bd; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin-top: 22px; }
        p { white-space: pre-wrap; line-height: 1.6; font-size: 13px; }
        @media print { body { padding: 15px; } }
      </style>
    </head>
    <body>${content}</body>
    </html>
  `);

  printWindow.document.close();
  printWindow.focus();

  setTimeout(() => printWindow.print(), 500);
});

// ---------- INTERVIEW QUESTIONS ----------

const questions = [
  {
    q: "1. Tell me about yourself.",
    a: "Start with your name, educational background, technical skills, projects and career interests. Keep your introduction clear and professional."
  },
  {
    q: "2. What are your strengths?",
    a: "You can discuss problem-solving, teamwork, adaptability, communication and willingness to learn. Give a real example."
  },
  {
    q: "3. Why should we hire you?",
    a: "Explain how your skills, enthusiasm, learning ability and dedication can contribute to the company."
  },
  {
    q: "4. Where do you see yourself in five years?",
    a: "Talk about becoming more skilled, taking greater responsibilities and contributing to meaningful projects."
  },
  {
    q: "5. What is your biggest weakness?",
    a: "Choose a genuine improvement area and explain what steps you are taking to overcome it."
  },
  {
    q: "6. Why do you want to join our company?",
    a: "Mention your interest in the role, the company's work and the opportunities to learn and contribute."
  },
  {
    q: "7. Explain your final-year project.",
    a: "Explain the project's purpose, technologies used, your responsibilities, important features and challenges."
  }
];

function renderInterview() {
  document.getElementById("interviewQuestions").innerHTML =
    questions.map((item, index) => `
      <div class="question-card">
        <h4>${item.q}</h4>
        <button class="answer-btn" data-answer="${index}">
          <i class="fa-solid fa-eye"></i> Show Suggested Answer
        </button>
        <div class="answer-text" id="answer-${index}">
          ${item.a}
        </div>
      </div>
    `).join("");

  document.querySelectorAll("[data-answer]").forEach(button => {
    button.addEventListener("click", () => {
      const answer = document.getElementById(
        "answer-" + button.dataset.answer
      );

      answer.classList.toggle("show");

      button.innerHTML = answer.classList.contains("show")
        ? '<i class="fa-solid fa-eye-slash"></i> Hide Answer'
        : '<i class="fa-solid fa-eye"></i> Show Suggested Answer';
    });
  });
}

// ---------- LEARNING HUB ----------

const learningResources = [
  {
    title: "Web Development",
    icon: "fa-code",
    description: "Learn HTML, CSS, JavaScript and modern frontend development.",
    link: "https://developer.mozilla.org/en-US/docs/Learn"
  },
  {
    title: "Python Programming",
    icon: "fa-brands fa-python",
    description: "Understand Python programming and improve your coding skills.",
    link: "https://docs.python.org/3/tutorial/"
  },
  {
    title: "Data Structures",
    icon: "fa-diagram-project",
    description: "Learn arrays, strings, linked lists, stacks and algorithms.",
    link: "https://www.geeksforgeeks.org/data-structures/"
  },
  {
    title: "Communication Skills",
    icon: "fa-comments",
    description: "Improve your professional communication and speaking skills.",
    link: "https://www.toastmasters.org/"
  },
  {
    title: "Interview Preparation",
    icon: "fa-user-tie",
    description: "Practice interview concepts and prepare for job opportunities.",
    link: "https://www.interviewbit.com/"
  },
  {
    title: "Professional Development",
    icon: "fa-chart-line",
    description: "Explore career planning and professional growth resources.",
    link: "https://www.coursera.org/"
  }
];

function renderLearning() {
  document.getElementById("learningGrid").innerHTML =
    learningResources.map((resource, index) => `
      <div class="learning-card">
        <div class="learning-icon">
          <i class="${resource.icon.startsWith("fa-brands") ? "fa-brands" : "fa-solid"} ${resource.icon.replace("fa-brands ", "").replace("fa-solid ", "")}"></i>
        </div>
        <h3>${resource.title}</h3>
        <p>${resource.description}</p>
        <button class="primary-btn" data-learn="${index}">
          ${completed.includes(index) ? "Completed ✓" : "Mark Complete"}
        </button>
        <button class="text-btn" data-resource="${index}" style="margin-top:12px">
          Explore Resource <i class="fa-solid fa-arrow-up-right-from-square"></i>
        </button>
      </div>
    `).join("");

  document.querySelectorAll("[data-learn]").forEach(button => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.learn);

      if (completed.includes(index)) {
        completed = completed.filter(item => item !== index);
        showToast("Resource marked incomplete.");
      } else {
        completed.push(index);
        showToast("Learning resource completed!");
      }

      saveData();
      renderLearning();
      updateDashboard();
      updateProgress();
    });
  });

  document.querySelectorAll("[data-resource]").forEach(button => {
    button.addEventListener("click", () => {
      const resource = learningResources[Number(button.dataset.resource)];
      window.open(resource.link, "_blank", "noopener,noreferrer");
    });
  });
}

// ---------- PROGRESS TRACKER ----------

function updateProgress() {
  const average = getAverageSkill();
  const taskCount = getTaskCount();
  const score = getCareerScore();

  document.getElementById("progressSkill").textContent = average + "%";
  document.getElementById("progressTasks").textContent = taskCount + "/5";
  document.getElementById("progressLearning").textContent = completed.length;
  document.getElementById("progressScore").textContent = score + "%";

  document.getElementById("progressSkills").innerHTML = skills.length
    ? skills.map(skill => `
      <div class="skill-item">
        <div class="skill-info">
          <strong>${escapeHTML(skill.name)}</strong>
          <span>${skill.level}%</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${skill.level}%"></div>
        </div>
      </div>
    `).join("")
    : '<p class="muted">No skills added yet.</p>';
}

// ---------- RESET DEMO DATA ----------

document.getElementById("resetBtn").addEventListener("click", () => {
  const confirmReset = confirm(
    "Are you sure? This will reset your saved skills, profile, learning and checklist data."
  );

  if (!confirmReset) return;

  localStorage.removeItem("tpsSkills");
  localStorage.removeItem("tpsProfile");
  localStorage.removeItem("tpsLearning");
  localStorage.removeItem("tpsTasks");

  location.reload();
});

// ---------- INITIALIZE APP ----------

loadProfile();
renderSkills();
renderInterview();
renderLearning();
updateDashboard();
updateProgress();

