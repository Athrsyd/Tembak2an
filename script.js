const lobby = document.getElementById('lobby');
const gamePlay = document.getElementById('gamePlay');
const inscturctionMenu = document.getElementById('inscturctionMenu');
const instructionToogle = document.getElementById('instructionToogle');
const closeInstructionBtn = document.getElementById('closeInstructionBtn');
const playerName = document.getElementById('playerName');
const scoreDisplay = document.getElementById('scoreDisplay');
const timerDisplay = document.getElementById('timerDisplay');
const playGameBtn = document.getElementById('playGameBtn');
const gunnerSkinDisplay = document.getElementById('gunnerSkinDisplay');
const chooseSkins = document.querySelector('.chooseSkins');
const displayGame = document.querySelector('.displayGame');
const inputs = document.querySelector('.inputs');
const boom = document.querySelector('.boom');
const targets = document.querySelectorAll('.target')
const modal = document.querySelector('.modal');
const modalTitle = document.getElementById('modalTitle');
const modalDescription = document.getElementById('modalDescription');
const counter = document.getElementById('counter');
const restartBtn = document.getElementById('restartBtn');
const saveBtn = document.getElementById('saveBtn');
const sortBySelect = document.getElementById('sortBySelect');
const buttonsGame = document.querySelector('.buttonsGame');
const gunner = document.querySelector('.gunner');
const background = document.querySelector('.background');
const leaderboardWrapper = document.querySelector('.leaderboardWrapper');
const pointer = document.querySelector('.pointer');
let historyData = JSON.parse(localStorage.getItem('historyGame')) || [];


let level = null;


let targetPath = ''
// inputs

let isCounterPhase = false
let isGameStart = false
let isPause = false
let isGameEnd = false
let isInscturctionOpen = false
let dataUser = {
    username: 'test',
    level: "medium",
    score: 0,
    target: 'target1',
    gun: 'gun1',
    time: null
}
const timeData = {
    "easy": 30,
    "medium": 20,
    "hard": 15,
}

const showInsctuctionMenu = () => {
    if (isInscturctionOpen) {
        inscturctionMenu.style.display = 'flex'
        instructionToogle.innerText = "Close Instruction"
    } else {
        instructionToogle.innerText = "Instruction"
        inscturctionMenu.style.display = 'none'
    }
}

const disabledPLayButton = () => {
    const invalidCondition = (
        !dataUser.username ||
        !dataUser.target ||
        !dataUser.level ||
        !dataUser.gun
    )
    playGameBtn.disabled = invalidCondition
}

instructionToogle.addEventListener('click', () => {
    isInscturctionOpen = !isInscturctionOpen
    showInsctuctionMenu()
})
closeInstructionBtn.addEventListener('click', () => {
    isInscturctionOpen = !isInscturctionOpen
    showInsctuctionMenu()
})

chooseSkins.addEventListener('change', (e) => {
    if (e.target.type !== 'radio') return;

    dataUser[e.target.name] = e.target.value
    console.log(dataUser)
    disabledPLayButton()
})
inputs.addEventListener('change', (e) => {

    dataUser[e.target.name] = e.target.value
    console.log(dataUser)
    disabledPLayButton()
})


disabledPLayButton()


const handleClickTarget = (e, y, x) => {
    if (isPause || isGameEnd) {
        return
    }
    boom.style.top = `${y + 10}px`
    boom.style.left = `${x + 10}px`
    boom.classList.remove('hidden')
    setTimeout(() => {
        boom.classList.add('hidden')
    }, 300)
    dataUser.score += 3
    e.target.classList.add('drop')
    gunnerSkinDisplay.classList.add('hit')
    setTimeout(() => {
        gunnerSkinDisplay.classList.remove('hit')
        e.target.remove()
    }, 300)
}

background.addEventListener('click', (e) => {
    dataUser.time -= 5
    if (isPause || isGameEnd) {
        return
    }
    const rect = displayGame.getBoundingClientRect()
    boom.style.top = `${e.clientY - rect.top}px`
    boom.style.left = `${e.clientX - rect.left}px`
    boom.classList.remove('hidden')
    setTimeout(() => {
        boom.classList.add('hidden')
    }, 300)
    gunnerSkinDisplay.classList.add('hit')
    setTimeout(() => {
        gunnerSkinDisplay.classList.remove('hit')
    }, 300)
    renderGame()
})

const summonTargets = () => {
    const target = document.createElement('img')
    target.src = targetPath;
    target.className = 'target'
    const maxLeft = displayGame.clientWidth - 100;
    const maxTop = displayGame.clientHeight - 60;

    const Y = 60 + Math.random() * (maxTop - 60);
    const X = Math.random() * maxLeft;

    target.style.top = `${Y}px`
    target.style.left = `${X}px`

    target.addEventListener('click', (e) => handleClickTarget(e, Y, X))
    displayGame.appendChild(target)
}
const summonTreeTarget = () => {
    summonTargets()
    summonTargets()
    summonTargets()
}
const renderLeaderboard = () => {
    const sortMethod = sortBySelect.value == "score" ?
        (a, b) => b.score - a.score :
        (a, b) => b.created_at.localeCompare(a.created_at);
    leaderboardWrapper.innerHTML = [...historyData]
        .sort(sortMethod)
        .slice(0, 5)
        .map((data) => `
        <div class="person">
              <div class="user">
                <h1>${data.username}</h1>
                <p>Score : ${data.score}</p>
              </div>
              <button>Detail</button>
            </div>
            `)
        .join('')
}
const renderSection = () => {
    if (isGameStart) {
        renderLeaderboard()
        gamePlay.style.display = 'flex'
        lobby.style.display = 'none'
    } else {
        gamePlay.style.display = 'none'
        lobby.style.display = 'flex'
    }
}

const timeParse = (time) => {
    return String(time).padStart(2, '0')
}

const renderGame = () => {
    renderSection()
    targetPath = `./Sprites/${dataUser.target}.png`
    gunnerSkinDisplay.src = `./Sprites/${dataUser.gun}.png`
    playerName.innerText = dataUser.username;
    scoreDisplay.innerText = ` Score : ${String(dataUser.score)}`;
    timerDisplay.innerText = ` Time : 00:${timeParse(dataUser.time)}`;
}

let timerInterval = null
const countdownTime = () => {
    clearInterval(timerInterval)
    timerInterval = setInterval(() => {
        if (isPause) return

        if (dataUser.time <= 0) {
            clearInterval(timerInterval)
            isGameEnd = true
            renderPopUp('Game Over', `Username : ${dataUser.username} | Score : ${dataUser.score}`)
            return
        }
        dataUser.time -= 1;
        renderGame()
    }, 1000)
}
// renderGame()


let targetTimerInterval = null
const summonAutoTarget = () => {
    clearTimeout(targetTimerInterval)

    targetTimerInterval = setInterval(() => {
        if (isPause) return
        if (dataUser.time <= 0) {
            clearTimeout(targetTimerInterval)
            return
        }
        summonTargets()
    }, 3000)
}
const handleStartGame = () => {
    isGameStart = true
    isPause = false
    isGameEnd = false
    dataUser.time = timeData[dataUser.level]
    level = dataUser.level;
    renderGame()
    counterDown(() => onCompleteCounter())

    modal.style.display = 'none'
}

const onCompleteCounter = () => {
    countdownTime()
    summonAutoTarget()
    summonTreeTarget()
}

let counterInterval = null
const counterDown = (onComplete) => {
    clearInterval(counterInterval)
    let count = 3;
    counter.style.display = 'flex'
    counter.innerText = String(count)
    counterInterval = setInterval(() => {
        count -= 1
        counter.innerText = String(count)
        if (count == 0) {
            counter.style.display = 'none'
            clearInterval(counterInterval)
            onComplete ? onComplete() : null
            return
        }
    }, 1000)
}


playGameBtn.addEventListener('click', handleStartGame)
// Game Logic
renderSection()

const renderPopUp = (title, desc) => {
    modal.style.display = 'flex';
    modalTitle.innerText = title;
    modalDescription.innerText = desc;
}
const handlePause = (e) => {
    if (!isGameStart || e.key !== 'Escape') return;
    buttonsGame.style.display = 'none'
    if (!isPause) {
        isPause = true
        renderPopUp("Game Pause", "Press 'Esc' to continue")
    } else {
        counterDown(() => { isPause = false })
        buttonsGame.style.display = 'flex'
        modal.style.display = 'none';
    }
}

const handleRestart = () => {
    clearInterval(timerInterval)
    clearInterval(targetTimerInterval)

    isGameStart = true
    isPause = false
    isGameEnd = false
    dataUser.score = 0
    dataUser.time = timeData[dataUser.level]
    level = dataUser.level;
    modal.style.display = 'none'
    document.querySelectorAll('.target').forEach((target) => target.remove());

    renderGame()
    counterDown(() => onCompleteCounter())
}

const handleSave = () => {
    const now = new Date().toISOString()
    const dataSave = {
        username: dataUser.username,
        score: dataUser.score,
        created_at: now
    }
    historyData.push(dataSave)
    localStorage.setItem('historyGame', JSON.stringify(historyData))
    isGameStart = false
    renderSection()
}

restartBtn.addEventListener('click', () => handleRestart())
saveBtn.addEventListener('click', () => handleSave())

const changeGunSkin = (e) => {
    if (!isGameStart || isPause || isGameEnd || e.code !== 'Space') return;
    e.preventDefault()
    dataUser.gun = dataUser.gun === 'gun1' ? 'gun2' : 'gun1';
    gunnerSkinDisplay.classList.add('hit');
    setTimeout(() => {
        gunnerSkinDisplay.classList.remove('hit');
        gunnerSkinDisplay.src = `./Sprites/${dataUser.gun}.png`;
        renderGame()
    }, 150);

}


document.addEventListener('keydown', (e) => handlePause(e))
document.addEventListener('keydown', (e) => changeGunSkin(e))



displayGame.addEventListener('mousemove', (e) => {
    const rect = displayGame.getBoundingClientRect();
    const x = e.clientX - rect.left + 110;
    const y = e.clientY - rect.top;

    pointer.style.left = `${x}px`;
    pointer.style.top = `${y}px`;

    const offsetX = (x - rect.width / 2) * 0.1;
    gunner.style.transform = `translate(calc(-50% + ${offsetX}px), 0)`;
})
renderGame()
