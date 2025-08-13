class AdvancedMathApp {
  constructor() {
    // Game state
    this.currentQuestion = 0
    this.totalQuestions = 15
    this.score = 0
    this.streak = 0
    this.combo = 0
    this.maxCombo = 0
    this.correctAnswers = 0
    this.wrongAnswers = 0
    this.sessionXP = 0
    this.timeLeft = 30
    this.maxTime = 30
    this.timer = null
    this.questions = []
    this.startTime = null
    this.questionStartTime = null
    this.totalTime = 0
    this.isPaused = false

    // User progress
    this.userLevel = 1
    this.currentXP = 0
    this.totalSolved = 0
    this.totalCorrect = 0
    this.bestStreak = 0
    this.averageTime = 0
    this.achievements = new Set()

    // Settings
    this.difficulty = "intermediate"
    this.enabledOperations = new Set(["addition", "subtraction", "multiplication", "division"])

    // Difficulty settings
    this.difficultySettings = {
      beginner: { range: [1, 50], time: 45, questions: 10, xpMultiplier: 1 },
      intermediate: { range: [1, 100], time: 30, questions: 15, xpMultiplier: 1.5 },
      advanced: { range: [1, 500], time: 20, questions: 20, xpMultiplier: 2 },
      expert: { range: [1, 1000], time: 15, questions: 25, xpMultiplier: 3 },
    }

    // Achievement definitions
    this.achievementDefs = {
      first_steps: { name: "First Steps", desc: "Solve your first problem", icon: "🎯" },
      streak_5: { name: "On Fire", desc: "Get 5 correct in a row", icon: "🔥" },
      streak_10: { name: "Unstoppable", desc: "Get 10 correct in a row", icon: "⚡" },
      speed_demon: { name: "Speed Demon", desc: "Answer in under 5 seconds", icon: "💨" },
      perfectionist: { name: "Perfectionist", desc: "100% accuracy in a session", icon: "💎" },
      mathematician: { name: "Mathematician", desc: "Solve 100 problems", icon: "🧮" },
      level_5: { name: "Rising Star", desc: "Reach level 5", icon: "⭐" },
      combo_master: { name: "Combo Master", desc: "Get a 15x combo", icon: "🎯" },
    }

    this.initializeElements()
    this.bindEvents()
    this.loadUserData()
    this.updateUI()
  }

  initializeElements() {
    // Pages
    this.startPage = document.getElementById("startPage")
    this.exercisePage = document.getElementById("exercisePage")
    this.resultsPage = document.getElementById("resultsPage")
    this.loadingOverlay = document.getElementById("loadingOverlay")
    this.pauseModal = document.getElementById("pauseModal")
    this.achievementToast = document.getElementById("achievementToast")

    // Start page elements
    this.startBtn = document.getElementById("startBtn")
    this.difficultyCards = document.querySelectorAll(".difficulty-card")
    this.operationToggles = document.querySelectorAll('.toggle-item input[type="checkbox"]')

    // Exercise page elements
    this.progressCircle = document.getElementById("progressCircle")
    this.questionNumber = document.getElementById("questionNumber")
    this.totalQuestionsSpan = document.getElementById("totalQuestions")
    this.currentDifficulty = document.getElementById("currentDifficulty")
    this.comboCount = document.getElementById("comboCount")
    this.comboMultiplier = document.getElementById("comboMultiplier")
    this.timerCircle = document.getElementById("timerCircle")
    this.timerText = document.getElementById("timerText")
    this.currentScore = document.getElementById("currentScore")
    this.problemType = document.getElementById("problemType")
    this.hintBtn = document.getElementById("hintBtn")
    this.questionText = document.getElementById("questionText")
    this.hintText = document.getElementById("hintText")
    this.answerInput = document.getElementById("answerInput")
    this.submitBtn = document.getElementById("submitBtn")
    this.skipBtn = document.getElementById("skipBtn")
    this.feedback = document.getElementById("feedback")
    this.feedbackIcon = document.getElementById("feedbackIcon")
    this.feedbackTitle = document.getElementById("feedbackTitle")
    this.feedbackText = document.getElementById("feedbackText")
    this.feedbackStats = document.getElementById("feedbackStats")
    this.pauseBtn = document.getElementById("pauseBtn")
    this.correctCount = document.getElementById("correctCount")
    this.wrongCount = document.getElementById("wrongCount")
    this.sessionXPSpan = document.getElementById("sessionXP")
    this.backBtn = document.getElementById("backBtn")

    // Results page elements
    this.resultsIcon = document.getElementById("resultsIcon")
    this.resultsTitle = document.getElementById("resultsTitle")
    this.resultsSubtitle = document.getElementById("resultsSubtitle")
    this.finalScore = document.getElementById("finalScore")
    this.finalAccuracy = document.getElementById("finalAccuracy")
    this.finalStreak = document.getElementById("finalStreak")
    this.earnedXP = document.getElementById("earnedXP")
    this.newAchievements = document.getElementById("newAchievements")
    this.playAgainBtn = document.getElementById("playAgainBtn")
    this.homeBtn = document.getElementById("homeBtn")

    // Modal elements
    this.resumeBtn = document.getElementById("resumeBtn")
    this.quitBtn = document.getElementById("quitBtn")
  }

  bindEvents() {
    // Start page events
    this.startBtn.addEventListener("click", () => this.startExercise())

    this.difficultyCards.forEach((card) => {
      card.addEventListener("click", () => this.selectDifficulty(card.dataset.level))
    })

    this.operationToggles.forEach((toggle) => {
      toggle.addEventListener("change", () => this.updateOperations())
    })

    // Exercise page events
    this.submitBtn.addEventListener("click", () => this.submitAnswer())
    this.skipBtn.addEventListener("click", () => this.skipQuestion())
    this.hintBtn.addEventListener("click", () => this.showHint())
    this.pauseBtn.addEventListener("click", () => this.pauseGame())
    this.backBtn.addEventListener("click", () => this.goHome())

    // Results page events
    this.playAgainBtn.addEventListener("click", () => this.startExercise())
    this.homeBtn.addEventListener("click", () => this.goHome())

    // Modal events
    this.resumeBtn.addEventListener("click", () => this.resumeGame())
    this.quitBtn.addEventListener("click", () => this.goHome())

    // Keyboard events
    this.answerInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") this.submitAnswer()
    })

    document.addEventListener("keydown", (e) => {
      if (e.code === "Space" && this.exercisePage.classList.contains("active")) {
        e.preventDefault()
        this.pauseGame()
      }
    })
  }

  loadUserData() {
    const data = JSON.parse(localStorage.getItem("mathMasteryData") || "{}")

    this.userLevel = data.userLevel || 1
    this.currentXP = data.currentXP || 0
    this.totalSolved = data.totalSolved || 0
    this.totalCorrect = data.totalCorrect || 0
    this.bestStreak = data.bestStreak || 0
    this.averageTime = data.averageTime || 0
    this.achievements = new Set(data.achievements || [])
  }

  saveUserData() {
    const data = {
      userLevel: this.userLevel,
      currentXP: this.currentXP,
      totalSolved: this.totalSolved,
      totalCorrect: this.totalCorrect,
      bestStreak: this.bestStreak,
      averageTime: this.averageTime,
      achievements: Array.from(this.achievements),
    }
    localStorage.setItem("mathMasteryData", JSON.stringify(data))
  }

  updateUI() {
    // Update start page stats
    document.getElementById("userLevel").textContent = this.userLevel
    document.getElementById("currentXP").textContent = this.currentXP
    document.getElementById("nextLevelXP").textContent = this.userLevel * 100
    document.getElementById("totalSolved").textContent = this.totalSolved
    document.getElementById("accuracy").textContent =
      this.totalSolved > 0 ? Math.round((this.totalCorrect / this.totalSolved) * 100) + "%" : "0%"
    document.getElementById("streak").textContent = this.bestStreak
    document.getElementById("avgTime").textContent = this.averageTime > 0 ? this.averageTime.toFixed(1) + "s" : "0s"

    // Update XP bar
    const xpProgress = (this.currentXP / (this.userLevel * 100)) * 100
    document.getElementById("xpFill").style.width = `${xpProgress}%`

    // Update achievements
    this.updateAchievementsDisplay()
  }

  updateAchievementsDisplay() {
    const achievementsList = document.getElementById("achievementsList")
    achievementsList.innerHTML = ""

    Object.entries(this.achievementDefs).forEach(([key, achievement]) => {
      const isUnlocked = this.achievements.has(key)
      const achievementEl = document.createElement("div")
      achievementEl.className = `achievement ${isUnlocked ? "" : "locked"}`
      achievementEl.innerHTML = `
        <div class="achievement-icon">${achievement.icon}</div>
        <div class="achievement-info">
          <div class="achievement-name">${achievement.name}</div>
          <div class="achievement-desc">${achievement.desc}</div>
        </div>
      `
      achievementsList.appendChild(achievementEl)
    })
  }

  selectDifficulty(level) {
    this.difficulty = level
    this.difficultyCards.forEach((card) => {
      card.classList.toggle("active", card.dataset.level === level)
    })

    const settings = this.difficultySettings[level]
    this.totalQuestions = settings.questions
    this.maxTime = settings.time
  }

  updateOperations() {
    this.enabledOperations.clear()
    this.operationToggles.forEach((toggle) => {
      if (toggle.checked) {
        this.enabledOperations.add(toggle.id)
      }
    })

    // Ensure at least one operation is selected
    if (this.enabledOperations.size === 0) {
      this.enabledOperations.add("addition")
      document.getElementById("addition").checked = true
    }
  }

  generateQuestions() {
    this.questions = []
    const settings = this.difficultySettings[this.difficulty]
    const [min, max] = settings.range
    const operations = Array.from(this.enabledOperations)

    for (let i = 0; i < this.totalQuestions; i++) {
      let operation, num1, num2, answer, hint, type

      // Handle mixed operations
      if (this.enabledOperations.has("mixed")) {
        const complexOperations = ["power", "sqrt", "percentage"]
        operation = complexOperations[Math.floor(Math.random() * complexOperations.length)]
      } else {
        const opKey = operations[Math.floor(Math.random() * operations.length)]
        operation = this.getOperationSymbol(opKey)
      }

      switch (operation) {
        case "+":
          num1 = Math.floor(Math.random() * max) + min
          num2 = Math.floor(Math.random() * max) + min
          answer = num1 + num2
          hint = `Try adding ${num1} and ${num2} step by step`
          type = "Addition"
          break
        case "−":
          num1 = Math.floor(Math.random() * max) + min + 20
          num2 = Math.floor(Math.random() * (num1 - min)) + min
          answer = num1 - num2
          hint = `Start with ${num1} and take away ${num2}`
          type = "Subtraction"
          break
        case "×":
          const maxMult = this.difficulty === "beginner" ? 12 : this.difficulty === "intermediate" ? 15 : 20
          num1 = Math.floor(Math.random() * maxMult) + 1
          num2 = Math.floor(Math.random() * maxMult) + 1
          answer = num1 * num2
          hint = `Think of ${num1} groups of ${num2}`
          type = "Multiplication"
          break
        case "÷":
          const maxDiv = this.difficulty === "beginner" ? 12 : this.difficulty === "intermediate" ? 15 : 20
          answer = Math.floor(Math.random() * maxDiv) + 1
          num2 = Math.floor(Math.random() * maxDiv) + 1
          num1 = answer * num2
          hint = `How many times does ${num2} go into ${num1}?`
          type = "Division"
          break
        case "power":
          num1 = Math.floor(Math.random() * 10) + 2
          num2 = Math.floor(Math.random() * 3) + 2
          answer = Math.pow(num1, num2)
          hint = `${num1} multiplied by itself ${num2} times`
          type = "Exponents"
          break
        case "sqrt":
          answer = Math.floor(Math.random() * 15) + 1
          num1 = answer * answer
          hint = `What number times itself equals ${num1}?`
          type = "Square Root"
          break
        case "percentage":
          num1 = Math.floor(Math.random() * 50) + 10
          num2 = Math.floor(Math.random() * 200) + 100
          answer = Math.round((num1 / 100) * num2)
          hint = `${num1}% of ${num2} = (${num1}/100) × ${num2}`
          type = "Percentage"
          break
      }

      this.questions.push({
        question: this.formatQuestion(operation, num1, num2),
        answer: answer,
        hint: hint,
        type: type,
        operation: operation,
      })
    }
  }

  getOperationSymbol(opKey) {
    const symbols = {
      addition: "+",
      subtraction: "−",
      multiplication: "×",
      division: "÷",
    }
    return symbols[opKey] || "+"
  }

  formatQuestion(operation, num1, num2) {
    switch (operation) {
      case "power":
        return `${num1}^${num2}`
      case "sqrt":
        return `√${num1}`
      case "percentage":
        return `${num1}% of ${num2}`
      default:
        return `${num1} ${operation} ${num2}`
    }
  }

  startExercise() {
    this.showLoading("Generating questions...")

    setTimeout(() => {
      this.generateQuestions()
      this.resetSession()
      this.hideLoading()
      this.showExercisePage()
      this.displayQuestion()
      this.startTimer()
      this.startTime = Date.now()
    }, 1500)
  }

  resetSession() {
    this.currentQuestion = 0
    this.score = 0
    this.streak = 0
    this.combo = 0
    this.maxCombo = 0
    this.correctAnswers = 0
    this.wrongAnswers = 0
    this.sessionXP = 0
    this.timeLeft = this.maxTime
    this.totalTime = 0
    this.isPaused = false
  }

  showLoading(text = "Loading...") {
    document.getElementById("loadingText").textContent = text
    this.loadingOverlay.classList.remove("hidden")
  }

  hideLoading() {
    this.loadingOverlay.classList.add("hidden")
  }

  showExercisePage() {
    this.startPage.classList.remove("active")
    this.resultsPage.classList.remove("active")
    this.exercisePage.classList.add("active")

    // Update UI elements
    this.totalQuestionsSpan.textContent = this.totalQuestions
    this.currentDifficulty.textContent = this.difficulty.charAt(0).toUpperCase() + this.difficulty.slice(1)
  }

  displayQuestion() {
    if (this.currentQuestion < this.questions.length) {
      const question = this.questions[this.currentQuestion]

      this.questionText.textContent = `${question.question} = ?`
      this.problemType.textContent = question.type
      this.answerInput.value = ""
      this.answerInput.focus()
      this.hintText.classList.add("hidden")

      this.updateProgress()
      this.hideFeedback()
      this.questionStartTime = Date.now()
    } else {
      this.endExercise()
    }
  }

  updateProgress() {
    // Update circular progress
    const progress = ((this.currentQuestion + 1) / this.totalQuestions) * 157
    this.progressCircle.style.strokeDashoffset = 157 - progress

    // Update question counter
    this.questionNumber.textContent = this.currentQuestion + 1

    // Update score and combo
    this.currentScore.textContent = this.score
    this.comboCount.textContent = this.combo
    this.comboMultiplier.textContent = `×${Math.floor(this.combo / 5) + 1}`

    // Update session stats
    this.correctCount.textContent = this.correctAnswers
    this.wrongCount.textContent = this.wrongAnswers
    this.sessionXPSpan.textContent = this.sessionXP
  }

  startTimer() {
    this.stopTimer()

    this.timeLeft = this.maxTime
    this.updateTimerDisplay()

    this.timer = setInterval(() => {
      if (!this.isPaused) {
        this.timeLeft--
        this.updateTimerDisplay()

        if (this.timeLeft <= 0) {
          this.submitAnswer(true)
        }
      }
    }, 1000)
  }

  updateTimerDisplay() {
    if (!this.timerText || !this.timerCircle) return

    this.timerText.textContent = this.timeLeft

    const progress = Math.max(0, (this.timeLeft / this.maxTime) * 220)
    this.timerCircle.style.strokeDashoffset = 220 - progress

    // Change color based on time left
    if (this.timeLeft <= 5) {
      this.timerCircle.style.stroke = "#ef4444"
    } else if (this.timeLeft <= 10) {
      this.timerCircle.style.stroke = "#f59e0b"
    } else {
      this.timerCircle.style.stroke = "#10b981"
    }
  }

  stopTimer() {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
  }

  submitAnswer(timeUp = false) {
    this.stopTimer()

    const userAnswer = Number.parseInt(this.answerInput.value)
    const correctAnswer = this.questions[this.currentQuestion].answer
    const isCorrect = userAnswer === correctAnswer
    const responseTime = (Date.now() - this.questionStartTime) / 1000

    this.totalSolved++

    if (isCorrect) {
      this.handleCorrectAnswer(responseTime, timeUp)
    } else {
      this.handleIncorrectAnswer(timeUp, correctAnswer)
    }

    this.checkAchievements(responseTime, isCorrect)
    this.saveUserData()

    setTimeout(() => {
      this.currentQuestion++
      this.displayQuestion()
      if (this.currentQuestion < this.questions.length) {
        this.startTimer()
      }
    }, 2500)
  }

  handleCorrectAnswer(responseTime, timeUp) {
    this.correctAnswers++
    this.totalCorrect++
    this.streak++
    this.combo++
    this.maxCombo = Math.max(this.maxCombo, this.combo)

    // Calculate score with combo multiplier
    const basePoints = 10
    const timeBonus = Math.max(0, Math.floor((this.maxTime - responseTime) / 2))
    const comboMultiplier = Math.floor(this.combo / 5) + 1
    const points = (basePoints + timeBonus) * comboMultiplier

    this.score += points

    // Calculate XP
    const xpGained = Math.floor(points * this.difficultySettings[this.difficulty].xpMultiplier)
    this.sessionXP += xpGained
    this.currentXP += xpGained

    // Check for level up
    this.checkLevelUp()

    const messages = [
      "Excellent!",
      "Perfect!",
      "Outstanding!",
      "Brilliant!",
      "Amazing!",
      "Fantastic!",
      "Superb!",
      "Incredible!",
    ]
    const message = timeUp ? "Time's up, but correct!" : messages[Math.floor(Math.random() * messages.length)]

    this.showFeedback(true, message, `+${points} points | +${xpGained} XP | ${responseTime.toFixed(1)}s`)
  }

  handleIncorrectAnswer(timeUp, correctAnswer) {
    this.wrongAnswers++
    this.streak = 0
    this.combo = 0

    const message = timeUp ? `Time's up! Answer: ${correctAnswer}` : `Not quite! Answer: ${correctAnswer}`

    this.showFeedback(false, message, "Keep trying!")
  }

  checkLevelUp() {
    const requiredXP = this.userLevel * 100
    if (this.currentXP >= requiredXP) {
      this.userLevel++
      this.currentXP -= requiredXP
      this.showAchievementToast(`Level Up! You're now level ${this.userLevel}!`)
    }
  }

  checkAchievements(responseTime, isCorrect) {
    const newAchievements = []

    // First problem solved
    if (this.totalSolved === 1 && !this.achievements.has("first_steps")) {
      this.achievements.add("first_steps")
      newAchievements.push("first_steps")
    }

    // Streak achievements
    if (this.streak === 5 && !this.achievements.has("streak_5")) {
      this.achievements.add("streak_5")
      newAchievements.push("streak_5")
    }
    if (this.streak === 10 && !this.achievements.has("streak_10")) {
      this.achievements.add("streak_10")
      newAchievements.push("streak_10")
    }

    // Speed achievement
    if (responseTime < 5 && isCorrect && !this.achievements.has("speed_demon")) {
      this.achievements.add("speed_demon")
      newAchievements.push("speed_demon")
    }

    // Combo achievement
    if (this.combo >= 15 && !this.achievements.has("combo_master")) {
      this.achievements.add("combo_master")
      newAchievements.push("combo_master")
    }

    // Total problems achievement
    if (this.totalSolved >= 100 && !this.achievements.has("mathematician")) {
      this.achievements.add("mathematician")
      newAchievements.push("mathematician")
    }

    // Level achievement
    if (this.userLevel >= 5 && !this.achievements.has("level_5")) {
      this.achievements.add("level_5")
      newAchievements.push("level_5")
    }

    // Show achievement toasts
    newAchievements.forEach((achievement, index) => {
      setTimeout(() => {
        this.showAchievementToast(this.achievementDefs[achievement].name)
      }, index * 2000)
    })
  }

  showAchievementToast(text) {
    document.getElementById("toastAchievement").textContent = text
    this.achievementToast.classList.remove("hidden")

    setTimeout(() => {
      this.achievementToast.classList.add("hidden")
    }, 3000)
  }

  skipQuestion() {
    this.stopTimer()

    this.wrongAnswers++
    this.combo = 0
    this.showFeedback(false, "Question Skipped", `Answer: ${this.questions[this.currentQuestion].answer}`)

    setTimeout(() => {
      this.currentQuestion++
      this.displayQuestion()
      if (this.currentQuestion < this.questions.length) {
        this.startTimer()
      }
    }, 2000)
  }

  showFeedback(isCorrect, title, stats) {
    this.feedback.classList.remove("hidden", "correct", "incorrect")
    this.feedback.classList.add(isCorrect ? "correct" : "incorrect")

    this.feedbackIcon.textContent = isCorrect ? "🎉" : "😔"
    this.feedbackTitle.textContent = title
    this.feedbackText.textContent = isCorrect ? "Keep up the great work!" : "Don't give up!"
    this.feedbackStats.textContent = stats

    // Add particle effects for correct answers
    if (isCorrect) {
      this.createParticleEffect()
    }
  }

  createParticleEffect() {
    const particles = document.querySelector(".feedback-particles")
    particles.innerHTML = ""

    for (let i = 0; i < 10; i++) {
      const particle = document.createElement("div")
      particle.style.cssText = `
        position: absolute;
        width: 4px;
        height: 4px;
        background: #10b981;
        border-radius: 50%;
        animation: particle 1s ease-out forwards;
        animation-delay: ${i * 0.1}s;
        left: 50%;
        top: 50%;
      `
      particles.appendChild(particle)
    }
  }

  hideFeedback() {
    this.feedback.classList.add("hidden")
  }

  pauseGame() {
    this.isPaused = true
    this.pauseModal.classList.remove("hidden")
  }

  resumeGame() {
    this.isPaused = false
    this.pauseModal.classList.add("hidden")
  }

  endExercise() {
    this.stopTimer()
    const sessionTime = (Date.now() - this.startTime) / 1000
    const accuracy = Math.round((this.correctAnswers / this.totalQuestions) * 100)

    // Update best streak
    this.bestStreak = Math.max(this.bestStreak, this.maxCombo)

    // Update average time
    if (this.correctAnswers > 0) {
      const newAvgTime = sessionTime / this.correctAnswers
      this.averageTime = this.averageTime === 0 ? newAvgTime : (this.averageTime + newAvgTime) / 2
    }

    // Check for perfectionist achievement
    if (accuracy === 100 && this.totalQuestions >= 10 && !this.achievements.has("perfectionist")) {
      this.achievements.add("perfectionist")
      setTimeout(() => this.showAchievementToast("Perfectionist"), 1000)
    }

    this.saveUserData()
    this.showResults(accuracy)
  }

  showResults(accuracy) {
    this.exercisePage.classList.remove("active")
    this.resultsPage.classList.add("active")

    // Set results content
    if (accuracy >= 90) {
      this.resultsIcon.textContent = "🏆"
      this.resultsTitle.textContent = "Outstanding!"
      this.resultsSubtitle.textContent = "You're a math champion!"
    } else if (accuracy >= 70) {
      this.resultsIcon.textContent = "🎉"
      this.resultsTitle.textContent = "Great Job!"
      this.resultsSubtitle.textContent = "Keep up the excellent work!"
    } else {
      this.resultsIcon.textContent = "💪"
      this.resultsTitle.textContent = "Good Effort!"
      this.resultsSubtitle.textContent = "Practice makes perfect!"
    }

    this.finalScore.textContent = this.score
    this.finalAccuracy.textContent = accuracy + "%"
    this.finalStreak.textContent = this.maxCombo
    this.earnedXP.textContent = this.sessionXP
  }

  goHome() {
    this.stopTimer()
    this.exercisePage.classList.remove("active")
    this.resultsPage.classList.remove("active")
    this.pauseModal.classList.add("hidden")
    this.startPage.classList.add("active")
    this.updateUI()
  }
}

// Add particle animation CSS
const style = document.createElement("style")
style.textContent = `
  @keyframes particle {
    0% {
      transform: translate(-50%, -50%) scale(0);
      opacity: 1;
    }
    100% {
      transform: translate(-50%, -50%) translate(${Math.random() * 200 - 100}px, ${Math.random() * 200 - 100}px) scale(1);
      opacity: 0;
    }
  }
`
document.head.appendChild(style)

// Initialize the app
document.addEventListener("DOMContentLoaded", () => {
  new AdvancedMathApp()
})
