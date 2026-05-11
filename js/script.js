// ========== MOBILE MENU ==========
document.getElementById('mobileMenuBtn').addEventListener('click', function() {
    document.getElementById('navLinks').classList.toggle('active');
});

// ========== SMOOTH SCROLL ==========
document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        var target = document.querySelector(this.getAttribute('href'));
        if(target) {
            target.scrollIntoView({behavior:'smooth'});
        }
    });
});

// ========== MODAL FUNCTIONS ==========
function openModal(course) {
    var modalId = 'modal' + course.charAt(0).toUpperCase() + course.slice(1);
    document.getElementById(modalId).classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal(course) {
    var modalId = 'modal' + course.charAt(0).toUpperCase() + course.slice(1);
    document.getElementById(modalId).classList.remove('active');
    document.body.style.overflow = '';
}

// Close modal on outside click
document.querySelectorAll('.modal').forEach(function(modal) {
    modal.addEventListener('click', function(e) {
        if(e.target === this) {
            this.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
});

// Close with Escape key
document.addEventListener('keydown', function(e) {
    if(e.key === 'Escape') {
        document.querySelectorAll('.modal.active').forEach(function(m) {
            m.classList.remove('active');
        });
        document.body.style.overflow = '';
    }
});

// ========== MODULE NAVIGATION ==========
function showModule(course, moduleNum) {
    // Hide all modules for this course
    var contents = document.querySelectorAll('[id^="' + course + '-"]');
    contents.forEach(function(c) {
        c.classList.remove('active');
    });
    
    // Show selected module
    document.getElementById(course + '-' + moduleNum).classList.add('active');
    
    // Update tabs
    var container = event.target.parentElement;
    container.querySelectorAll('.module-tab').forEach(function(t) {
        t.classList.remove('active');
    });
    event.target.classList.add('active');
}

// ========== QUIZ FUNCTIONS ==========
var selectedAnswers = {};

function selectOption(element, quizId, isCorrect) {
    // Remove selection from siblings
    var parent = element.parentElement;
    parent.querySelectorAll('.quiz-option').forEach(function(opt) {
        opt.classList.remove('selected');
        opt.querySelector('i').className = 'far fa-circle';
    });
    
    // Select this option
    element.classList.add('selected');
    element.querySelector('i').className = 'fas fa-check-circle';
    
    // Store answer
    selectedAnswers[quizId] = {element: element, isCorrect: isCorrect};
}

function checkQuiz(quizId) {
    if(!selectedAnswers[quizId]) {
        showToast('Selectionnez une reponse!');
        return;
    }
    
    var answer = selectedAnswers[quizId];
    var feedback = document.getElementById('fb-' + quizId);
    var options = answer.element.parentElement.querySelectorAll('.quiz-option');
    
    options.forEach(function(opt) {
        opt.style.pointerEvents = 'none';
    });
    
    if(answer.isCorrect) {
        answer.element.classList.add('correct');
        feedback.className = 'quiz-feedback correct show';
        feedback.innerHTML = '<i class="fas fa-check-circle"></i> Correct! Excellent travail!';
    } else {
        answer.element.classList.add('incorrect');
        feedback.className = 'quiz-feedback incorrect show';
        feedback.innerHTML = '<i class="fas fa-times-circle"></i> Incorrect. Revoyez le cours!';
        
        // Show correct answer
        options.forEach(function(opt) {
            if(opt !== answer.element && opt.getAttribute('onclick').includes('true')) {
                opt.classList.add('correct');
            }
        });
    }
}

// ========== EXERCISE FUNCTIONS ==========
function checkExercise(inputId, correctAnswer, exerciseName) {
    var input = document.getElementById(inputId);
    var result = document.getElementById('res-' + inputId);
    var userAnswer = input.value.trim().toLowerCase();
    var correct = correctAnswer.toLowerCase();
    
    if(userAnswer === correct) {
        result.className = 'exercise-result correct show';
        result.innerHTML = '<i class="fas fa-check-circle"></i> Correct! ' + exerciseName + ' maitrise!';
    } else {
        result.className = 'exercise-result incorrect show';
        result.innerHTML = '<i class="fas fa-times-circle"></i> Incorrect. La reponse est: ' + correctAnswer;
    }
}

// ========== FINAL EXAM FUNCTION ==========
function checkFinalExam(course, questionIds) {
    var score = 0;
    var total = questionIds.length;
    var allAnswered = true;
    
    questionIds.forEach(function(qId) {
        if(!selectedAnswers[qId]) {
            allAnswered = false;
        } else if(selectedAnswers[qId].isCorrect) {
            score++;
            checkQuiz(qId);
        } else {
            checkQuiz(qId);
        }
    });
    
    if(!allAnswered) {
        showToast('Repondez a toutes les questions!');
        return;
    }
    
    // Update progress bar
    var percentage = (score / total) * 100;
    var progressBar = document.getElementById('prog-' + course);
    if(progressBar) {
        progressBar.style.width = percentage + '%';
    }
    
    // Show result message
    setTimeout(function() {
        if(score === total) {
            showToast('Felicitations! Score: ' + score + '/' + total + ' - PARFAIT!');
        } else if(score >= total / 2) {
            showToast('Bien joue! Score: ' + score + '/' + total + ' - Continuez!');
        } else {
            showToast('Score: ' + score + '/' + total + ' - Revoyez les modules.');
        }
    }, 500);
}

// ========== FORM SUBMISSION ==========
function handleSubmit(event) {
    event.preventDefault();
    showToast('Message envoye avec succes! Nous vous contacterons.');
    event.target.reset();
}

// ========== TOAST NOTIFICATION ==========
function showToast(message) {
    var toast = document.getElementById('toast');
    document.getElementById('toastMessage').textContent = message;
    toast.classList.add('show');
    setTimeout(function() {
        toast.classList.remove('show');
    }, 4000);
}

// ========== COUNTER ANIMATION ==========
function animateCounters() {
    var counters = document.querySelectorAll('.stat-number');
    counters.forEach(function(counter) {
        var target = parseInt(counter.getAttribute('data-target'));
        var duration = 2000;
        var step = target / (duration / 16);
        var current = 0;
        
        function updateCounter() {
            current += step;
            if(current < target) {
                counter.textContent = Math.floor(current).toLocaleString();
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target.toLocaleString() + (target === 98 ? '%' : '+');
            }
        }
        updateCounter();
    });
}

// Intersection Observer for counters
var statsSection = document.querySelector('.stats');
var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
        if(entry.isIntersecting) {
            animateCounters();
            observer.unobserve(entry.target);
        }
    });
}, {threshold: 0.5});
observer.observe(statsSection);

// ========== SCROLL EFFECT FOR NAVBAR ==========
window.addEventListener('scroll', function() {
    var navbar = document.querySelector('.navbar');
    if(window.scrollY > 100) {
        navbar.style.padding = '0.5rem 0';
    } else {
        navbar.style.padding = '1rem 0';
    }
});

console.log('%c✅ Site FormationPlus charge avec succes!', 'color:green;font-size:16px;');

// ========== AUTHENTICATION SYSTEM ==========
function openAuthModal(type) {
    if (type === 'client') {
        document.getElementById('authModal').classList.add('active');
        document.getElementById('authTitle').textContent = 'Espace Client';
        document.getElementById('authForm').style.display = 'block';
        document.getElementById('loginForm').style.display = 'none';
    } else if (type === 'admin') {
        document.getElementById('adminModal').classList.add('active');
    }
}

function closeAuthModal(type) {
    if (type === 'client') {
        document.getElementById('authModal').classList.remove('active');
    } else if (type === 'admin') {
        document.getElementById('adminModal').classList.remove('active');
    }
}

function toggleAuthMode() {
    var isRegister = document.getElementById('authForm').style.display !== 'none';
    if (isRegister) {
        document.getElementById('authForm').style.display = 'none';
        document.getElementById('loginForm').style.display = 'block';
        document.getElementById('authTitle').textContent = 'Connexion Client';
    } else {
        document.getElementById('authForm').style.display = 'block';
        document.getElementById('loginForm').style.display = 'none';
        document.getElementById('authTitle').textContent = 'Inscription Gratuite';
    }
}

function registerUser() {
    var name = document.getElementById('regName').value;
    var email = document.getElementById('regEmail').value;
    var password = document.getElementById('regPassword').value;
    var confirmPassword = document.getElementById('regConfirmPassword').value;

    if (!name || !email || !password || !confirmPassword) {
        showToast('Veuillez remplir tous les champs', 'error');
        return;
    }

    if (password.length < 4) {
        showToast('Le mot de passe doit contenir au moins 4 caractères', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showToast('Les mots de passe ne correspondent pas', 'error');
        return;
    }

    var users = JSON.parse(localStorage.getItem('users') || '[]');

    if (users.find(u => u.email === email)) {
        showToast('Cet email est déjà inscrit', 'error');
        return;
    }

    var newUser = {
        id: Date.now(),
        name: name,
        email: email,
        password: password,
        progress: {},
        achievements: [],
        certificates: [],
        createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    showToast('Inscription réussie! Connectez-vous maintenant', 'success');
    toggleAuthMode();
}

function loginUser() {
    var email = document.getElementById('loginEmail').value;
    var password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        showToast('Veuillez remplir tous les champs', 'error');
        return;
    }

    var users = JSON.parse(localStorage.getItem('users') || '[]');
    var user = users.find(u => u.email === email && u.password === password);

    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        showToast('Connexion réussie!', 'success');
        closeAuthModal('client');
        showClientDashboard();
    } else {
        showToast('Email ou mot de passe incorrect', 'error');
    }
}

function loginAdmin() {
    var email = document.getElementById('adminEmail').value;
    var password = document.getElementById('adminPassword').value;

    if (email === 'admin@formationplus.com' && password === 'admin123') {
        localStorage.setItem('isAdmin', 'true');
        showToast('Connexion Admin réussie!', 'success');
        closeAuthModal('admin');
        showAdminDashboard();
    } else {
        showToast('Identifiants admin incorrects', 'error');
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('isAdmin');
    document.getElementById('clientDashboard').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'none';
    document.getElementById('logoutBtn').style.display = 'none';
    document.getElementById('mainContent').style.display = 'block';
    showToast('Déconnexion réussie', 'success');
}

function showClientDashboard() {
    var user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user) return;

    document.getElementById('mainContent').style.display = 'none';
    document.getElementById('clientDashboard').style.display = 'block';
    document.getElementById('logoutBtn').style.display = 'block';

    document.getElementById('clientName').textContent = user.name;
    document.getElementById('clientEmail').textContent = user.email;

    var users = JSON.parse(localStorage.getItem('users') || '[]');
    var completedCourses = Object.keys(user.progress || {}).filter(k => user.progress[k] >= 80).length;
    var totalProgress = Object.values(user.progress || {}).reduce((a, b) => a + b, 0) / 6;

    document.getElementById('statFormations').textContent = '6';
    document.getElementById('statComplete').textContent = completedCourses;
    document.getElementById('statProgress').textContent = Math.round(totalProgress) + '%';
    document.getElementById('statCertificates').textContent = user.certificates ? user.certificates.length : 0;

    updateClientCourses(user);
}

function updateClientCourses(user) {
    var courses = [
        { id: 'anglais', name: 'Anglais Débutant', icon: 'fa-language' },
        { id: 'francais', name: 'Français Débutant', icon: 'fa-book' },
        { id: 'informatique', name: 'Informatique Bureautique', icon: 'fa-laptop-code' },
        { id: 'marketing', name: 'Marketing Digital', icon: 'fa-bullhorn' },
        { id: 'gestion', name: 'Gestion d\'Entreprise', icon: 'fa-chart-line' },
        { id: 'graphisme', name: 'Design Graphique', icon: 'fa-palette' }
    ];

    var coursesHTML = '';
    courses.forEach(function(course) {
        var progress = user.progress && user.progress[course.id] ? user.progress[course.id] : 0;
        coursesHTML += `
            <div class="client-course-card">
                <div class="course-info">
                    <i class="fas ${course.icon}"></i>
                    <span>${course.name}</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progress}%"></div>
                </div>
                <span class="progress-text">${progress}%</span>
            </div>
        `;
    });

    document.getElementById('clientCourses').innerHTML = coursesHTML;
}

function showAdminDashboard() {
    document.getElementById('mainContent').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'block';
    document.getElementById('logoutBtn').style.display = 'block';

    var users = JSON.parse(localStorage.getItem('users') || '[]');
    var today = new Date().toDateString();
    var newUsers = users.filter(u => new Date(u.createdAt).toDateString() === today).length;

    document.getElementById('adminTotalUsers').textContent = users.length;
    document.getElementById('adminNewUsers').textContent = newUsers;
    document.getElementById('adminActiveCourses').textContent = '6';

    updateAdminUsersTable(users);
}

function updateAdminUsersTable(users) {
    var tableHTML = `
        <thead>
            <tr>
                <th><i class="fas fa-user"></i> Nom</th>
                <th><i class="fas fa-envelope"></i> Email</th>
                <th><i class="fas fa-calendar"></i> Date Inscription</th>
                <th><i class="fas fa-circle"></i> Status</th>
            </tr>
        </thead>
        <tbody>
    `;

    users.forEach(function(user, index) {
        var date = new Date(user.createdAt).toLocaleDateString('fr-FR');
        var statusClass = 'status-active';
        var statusText = 'Actif';

        tableHTML += `
            <tr style="animation-delay: ${index * 0.1}s">
                <td>
                    <div class="user-info">
                        <div class="user-avatar">${user.name.charAt(0).toUpperCase()}</div>
                        <span>${user.name}</span>
                    </div>
                </td>
                <td>${user.email}</td>
                <td>${date}</td>
                <td><span class="status-modern ${statusClass}"><i class="fas fa-check-circle"></i> ${statusText}</span></td>
            </tr>
        `;
    });

    tableHTML += '</tbody>';
    document.getElementById('adminUsersTable').innerHTML = tableHTML;
}

// Check if user is already logged in
window.addEventListener('load', function() {
    var currentUser = localStorage.getItem('currentUser');
    var isAdmin = localStorage.getItem('isAdmin');

    if (currentUser) {
        showClientDashboard();
    } else if (isAdmin) {
        showAdminDashboard();
    }
});
