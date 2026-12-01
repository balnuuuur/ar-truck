function initAR() {

    const pointBtns = document.querySelectorAll(".point-btn");
    const visualSpots = document.querySelectorAll(".visual-spot");

    const blindspotZones = document.querySelector("#blindspot-zones");
    const pedestrian = document.querySelector("#pedestrian");
    const modelGroup = document.querySelector("#model-group");

    const uiContainer = document.querySelector("#ui-container");
    const statusBox = document.querySelector("#status-box");
    const toggleBtn = document.querySelector("#toggle-blindspots");

    const hintRow = document.querySelector("#hint-row");
    const hintToggleBtn = document.querySelector("#hint-toggle-btn");
    const hintBox = document.querySelector("#hint-box");

    const tracking = document.querySelector("#tracking");
    const target = document.querySelector("[mindar-image-target]");

    const pointCount = document.querySelector("#point-count");
    const legend = document.querySelector("#legend");
    const lockBtn = document.querySelector("#lock-model");

let isModelLocked = false;
let isMarkerFound = false;

let frozenAnchor = null;
let originalParent = null;
let originalLocalMatrix = null;
    const vehicleBtns = document.querySelectorAll(".vehicle-btn");
  
    const vehicleModel = document.querySelector("#truck");

    const vehicleLoading = document.querySelector("#vehicle-loading");

    let currentVehicle = "truck";
    let vehicleBusy = false;

    const arViewBtn = document.querySelector("#ar-view-btn");
const driverViewBtn = document.querySelector("#driver-view-btn");

const driverView = document.querySelector("#driver-view");
const driverPerson = document.querySelector("#driver-person");

const leftMirrorPerson =
    document.querySelector("#left-mirror-person");

const rightMirrorPerson =
    document.querySelector("#right-mirror-person");

const driverResult =
    document.querySelector("#driver-result");

let currentView = "ar";


const quizViewBtn = document.querySelector("#quiz-view-btn");
const quizPanel = document.querySelector("#quiz-panel");

const quizCounter = document.querySelector("#quiz-counter");
const quizProgress = document.querySelector("#quiz-progress-fill");

const quizContent = document.querySelector("#quiz-content");
const quizLocation = document.querySelector("#quiz-location");

const quizYes = document.querySelector("#quiz-yes");
const quizNo = document.querySelector("#quiz-no");

const quizFeedback = document.querySelector("#quiz-feedback");
const quizExplanation = document.querySelector("#quiz-explanation");

const quizNext = document.querySelector("#quiz-next");
const quizScoreText = document.querySelector("#quiz-score");

const quizResult = document.querySelector("#quiz-result");
const quizFinalScore = document.querySelector("#quiz-final-score");
const quizPercent = document.querySelector("#quiz-percent");

const quizCorrectCount =
    document.querySelector("#quiz-correct-count");

const quizWrongCount =
    document.querySelector("#quiz-wrong-count");

const quizFinalMessage =
    document.querySelector("#quiz-final-message");

const quizRestart = document.querySelector("#quiz-restart");


const QUIZ_TOTAL = 6;

let quizQuestions = [];
let quizIndex = 0;
let quizScore = 0;
let quizAnswered = false;
let quizVehicle = "truck";


    if (!uiContainer || !statusBox || !pedestrian ||
        !toggleBtn || !modelGroup || !blindspotZones ||
        !hintRow || !hintToggleBtn || !hintBox ||
        visualSpots.length !== 6 || pointBtns.length !== 6) {

        console.error("Қажетті HTML элементтері табылмады");
        return;

    }



    const spotExplanations = {
    0: "Жүк көлігінің кабинасы биік орналасқандықтан, жүргізушінің көру сызығы көліктің дәл алдындағы төмен аймақты қамтымайды. Сондықтан жақын тұрған жаяу жүргінші көрінбей қалуы мүмкін.",
    1: "Жүргізуші кабинаның сол жағында отыратындықтан, көліктің оң жағындағы көру мүмкіндігі шектеулі. Бүйірлік айналар көлікке жақын орналасқан барлық аймақты қамти алмайды.",
    2: "Жүк көлігінің ұзын тіркемесі жүргізушінің артқы көрінісін бөгейді. Көліктің дәл артындағы жаяу жүргінші бүйірлік айналардың көру аймағынан тыс қалуы мүмкін.",
    3: "Сол жақ бүйірлік айна жүргізушіге көліктің сол жағындағы кеңістікті бақылауға мүмкіндік береді. Жаяу жүргінші айнаның көру бұрышына кірген жағдайда көрінеді.",
    4: "Көліктен жеткілікті қашықтықта орналасқан жаяу жүргінші алдыңғы әйнектің көру аймағына кіреді. Қашықтық артқан сайын биік кабинаның көруді шектеу әсері азаяды.",
    5: "Оң жақ бүйірлік айна көліктің оң жағындағы кеңістікті бақылауға арналған. Жаяу жүргінші айнаның көру бұрышына кірсе, жүргізуші оны байқай алады."
};


const vehicles = {

    truck: {
        name: "Жүк көлігі",
        src: "./truck.glb",
        scale: 0.11,
        rotation: "0 0 0",

        points: [
            [0, 0.55],
            [0.22, 0.15],
            [0, -0.55],
            [-0.32, 0.05],
            [-0.15, 0.65],
            [0.45, -0.25]
        ],

        visibility: [
            false, false, false,
            true, true, true
        ],

        zones: [
            [0, 0.44, 0.34, 0.24],
            [0.21, 0.08, 0.26, 0.45],
            [0, -0.52, 0.36, 0.28]
        ]
    },

    bus: {
        name: "Автобус",
        src: "./bus.glb",
        length: 0.85,
        rotation: "0 0 0",

        points: [
            [0, 0.51],
            [0.26, 0.12],
            [0, -0.55],
            [-0.32, 0.16],
            [-0.15, 0.65],
            [0.45, -0.18]
        ],

        visibility: [
            false, false, false,
            true, true, true
        ],

        zones: [
            [0, 0.49, 0.32, 0.16],
            [0.27, 0.02, 0.24, 0.60],
            [0, -0.53, 0.36, 0.20]
        ]
    },

    dump: {
        name: "Самосвал",
        src: "./dump_truck.glb",
        length: 0.72,
        rotation: "0 90 0",

        points: [
            [0, 0.48],
            [0.35, 0.10],
            [0, -0.48],
            [-0.42, 0.05],
            [-0.15, 0.65],
            [0.55, -0.20]
        ],

        visibility: [
            false, false, false,
            false, true, false
        ],

        zones: [
            [0, 0.49, 0.48, 0.26],
            [0.43, 0, 0.38, 0.70],
            [0, -0.49, 0.48, 0.28],
            [-0.42, 0, 0.25, 0.45]
        ]
    }

};

const vehicleExplanations = {

    bus: [
    "Автобустың алдыңғы панелі мен әйнегінің төменгі шекарасы жүргізушінің көлікке өте жақын орналасқан кеңістікті көруін шектейді. Әсіресе бойы аласа жаяу жүргіншілер байқалмай қалуы мүмкін.",
    "Автобустың ұзын корпусы, есік жақтаулары және терезе тіректері оң жақтағы көру мүмкіндігін шектейді. Көлікке жақын тұрған адам айналардың көру аймағынан тыс қалуы мүмкін.",
    "Автобустың көлемді корпусы жүргізушінің артқы кеңістікті тікелей көруіне кедергі жасайды. Артқы камера болмаған жағдайда көліктің дәл артындағы адамды байқау қиын.",
    "Сол жақ бүйірлік айна автобуспен қатар орналасқан кеңістікті бақылауға мүмкіндік береді. Айнаның дұрыс реттелуі жаяу жүргіншіні байқау ықтималдығын арттырады.",
    "Автобустың кең алдыңғы әйнегі жүргізушіге алдағы жолды бақылауға мүмкіндік береді. Жеткілікті қашықтықта тұрған жаяу жүргінші тікелей көру аймағына кіреді.",
    "Оң жақ бүйірлік айна аялдама, тротуар және автобустың оң жағындағы кеңістікті бақылауға көмектеседі. Айнаның көру бұрышына кірген жаяу жүргінші көрінуі мүмкін."
],

    dump: [
    "Самосвалдың биік кабинасы мен көлемді капоты жүргізушінің көлік алдындағы төмен кеңістікті көруін шектейді. Көлікке жақын тұрған жаяу жүргінші капоттың тасасында қалуы мүмкін.",
    "Самосвалдың биік шассиі, үлкен дөңгелектері және кабинаның орналасуы бүйірлік соқыр аймақтардың пайда болуына әсер етеді. Оң жақтағы жақын кеңістік жүргізушіге көрінбей қалуы мүмкін.",
    "Самосвалдың көлемді жүк шанағы жүргізушінің артқы кеңістікті тікелей көруіне кедергі жасайды. Артқы камерасыз немесе қосымша бақылау жүйесінсіз көліктің артындағы адамды анықтау қиын.",
    "Кабинаның биіктігі мен бүйірлік айнаның шектеулі көру бұрышы сол жақтағы соқыр аймақтың пайда болуына себеп болуы мүмкін. Көлікке тым жақын тұрған адам айнаның көру аймағынан тыс қалады.",
    "Самосвалдан жеткілікті қашықтықта орналасқан жаяу жүргінші капоттың тасасынан шығып, алдыңғы әйнек арқылы жүргізушінің тікелей көру аймағына кіреді.",
    "Самосвалдың көлемді жүк шанағы мен бүйірлік айналардың шектеулі көру бұрышы оң жақ артқы кеңістікті бақылауды қиындатады. Осы аймақтағы жаяу жүргінші жүргізушіге көрінбей қалуы мүмкін."
]

};


    let selected = -1;
    let showBlindSpots = false;
    let isHintOpen = false;
    let currentExplanation = "";

    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let currentRotationX = 0;
    let currentRotationY = 0;
    const rotationSpeed = 0.45;
if (target && tracking) {

    target.addEventListener("targetFound", () => {

        isMarkerFound = true;

        if (isModelLocked) return;

        tracking.textContent = "Маркер табылды";
        tracking.style.color = "#86efac";

    });

    target.addEventListener("targetLost", () => {

        isMarkerFound = false;

        if (isModelLocked) return;

        tracking.textContent = "Маркер ізделуде";
        tracking.style.color = "#67e8f9";

    });

}



    function paintSpots() {

        visualSpots.forEach((spot, index) => {

            const isVisible =
                spot.getAttribute("data-visible") === "true";

            let color = "#164e63";

            if (showBlindSpots) {

                color = isVisible
                    ? "#22c55e"
                    : "#ef4444";

            } else if (index === selected) {

                color = "#0891b2";

            }

            spot.setAttribute("color", color);

            const ring = spot.querySelector("a-ring");

            if (ring) {

                ring.setAttribute(
                    "color",
                    index === selected
                        ? "#ffffff"
                        : "#67e8f9"
                );

            }

        });

    }



    function setHintOpen(open) {

        isHintOpen = open;

        hintBox.style.display =
            open ? "block" : "none";

        hintToggleBtn.textContent = open
            ? "Түсіндірмені жабу"
            : "Түсіндірмені ашу";

        hintToggleBtn.setAttribute(
            "aria-expanded",
            String(open)
        );

    }


function updateDriverView() {


    driverPerson.style.display = "none";

    leftMirrorPerson.style.display = "none";

    rightMirrorPerson.style.display = "none";


    if (selected === -1) {

        driverResult.textContent =
            "Жаяу жүргіншінің орнын таңдаңыз";

        driverResult.style.color = "#ffffff";

        return;
    }


    const spot = visualSpots[selected];

    const isVisible =
        spot.getAttribute("data-visible") === "true";



    if (!isVisible) {

        driverResult.textContent =
            "Жаяу жүргінші көрінбейді";

        driverResult.style.color = "#fca5a5";

        driverResult.style.background = "#35212d";

        return;

    }



    if (selected === 3) {

        leftMirrorPerson.style.display = "block";

        driverResult.textContent =
            "Жаяу жүргінші сол жақ айнадан көрінеді";

    }



    else if (selected === 4) {

        driverPerson.style.display = "block";

        driverPerson.style.left = "38%";

        driverResult.textContent =
            "Жаяу жүргінші алдыңғы әйнектен көрінеді";

    }



    else if (selected === 5) {

        rightMirrorPerson.style.display = "block";

        driverResult.textContent =
            "Жаяу жүргінші оң жақ айнадан көрінеді";

    }


    driverResult.style.color = "#bbf7d0";

    driverResult.style.background = "#15352e";

}

    function selectPoint(index) {
        const spot = visualSpots[index];
        if (!spot) return;
        selected = index;



        pointBtns.forEach((button, i) => {
            button.classList.toggle(
                "active",
                i === index
            );

            button.setAttribute(
                "aria-pressed",
                String(i === index)
            );

        });



        if (pointCount) {
            pointCount.textContent =
                `${String(index + 1).padStart(2, "0")} / 06`;
        }


        const pos = spot.getAttribute("position");
        const isVisible =
            spot.getAttribute("data-visible") === "true";

        const spotName =
            spot.getAttribute("data-name");



        pedestrian.setAttribute(
            "position",
            {
                x: pos.x,
                y: 0.01,
                z: pos.z
            }
        );

        pedestrian.setAttribute("visible", true);



        if (isVisible) {
            statusBox.textContent =
                `✓ ${spotName}: Жүргізуші көреді`;

            statusBox.dataset.state = "visible";
            statusBox.style.background = "#15352e";
            statusBox.style.color = "#bbf7d0";
            statusBox.style.borderColor = "#27896a";

        } else {

            statusBox.textContent =
                `⚠ ${spotName}: Жүргізуші көрмейді`;

            statusBox.dataset.state = "hidden";

            statusBox.style.background = "#35212d";
            statusBox.style.color = "#fecaca";
            statusBox.style.borderColor = "#a94b59";

        }



        currentExplanation =
    vehicleExplanations[currentVehicle]?.[index]
    || spotExplanations[index]
    || "";
        hintBox.textContent = currentExplanation;
        hintRow.style.display = "flex";
        setHintOpen(false);
        paintSpots();
        updateDriverView();
        console.log("Таңдалған нүкте:", index + 1);
    }



    function bindButton(button, action) {
        if (!button) return;
        button.type = "button";
        button.style.pointerEvents = "auto";
        button.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            action();

        });

    }

function lockModel() {

    if (!isMarkerFound) {

        tracking.textContent = "Алдымен маркерді табыңыз";
        tracking.style.color = "#facc15";

        return;

    }

    const THREE = AFRAME.THREE;

    const scene = document.querySelector("a-scene");
    const camera = scene.camera;
    const model = modelGroup.object3D;

    if (!camera || !model.parent) return;

    scene.object3D.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);
    model.updateMatrixWorld(true);

    originalParent = model.parent;

    model.updateMatrix();

    originalLocalMatrix = model.matrix.clone();


    frozenAnchor = new THREE.Group();

    const parentMatrix =
        originalParent.matrixWorld.clone();

    const cameraInverse =
        camera.matrixWorld.clone().invert();

    const anchorMatrix =
        cameraInverse.multiply(parentMatrix);

    anchorMatrix.decompose(
        frozenAnchor.position,
        frozenAnchor.quaternion,
        frozenAnchor.scale
    );

    camera.add(frozenAnchor);

    frozenAnchor.add(model);

    isModelLocked = true;

    document.body.classList.add("model-locked");

    lockBtn.textContent = "Босату";
    lockBtn.classList.add("locked");

    lockBtn.setAttribute("aria-pressed", "true");

    tracking.textContent = "Модель бекітілді";
    tracking.style.color = "#67e8f9";

}

function unlockModel() {

    if (!isModelLocked || !originalParent) return;

    const model = modelGroup.object3D;

    originalParent.add(model);

    if (frozenAnchor && frozenAnchor.parent) {

        frozenAnchor.parent.remove(frozenAnchor);

    }

    frozenAnchor = null;

    isModelLocked = false;

    document.body.classList.remove("model-locked");

    lockBtn.textContent = "Бекіту";
    lockBtn.classList.remove("locked");

    lockBtn.setAttribute("aria-pressed", "false");

    tracking.textContent = isMarkerFound
        ? "Маркер табылды"
        : "Маркер ізделуде";

    tracking.style.color = isMarkerFound
        ? "#86efac"
        : "#67e8f9";

}


bindButton(lockBtn, () => {

    if (isModelLocked) {

        unlockModel();

    } else {

        lockModel();

    }

});



function shuffleQuestions(array) {

    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [result[i], result[j]] =
            [result[j], result[i]];

    }

    return result;

}


function startQuiz() {

    if (vehicleBusy) return;

    quizVehicle = currentVehicle;

    quizQuestions = shuffleQuestions(
        [0, 1, 2, 3, 4, 5]
    );

    quizIndex = 0;
    quizScore = 0;
    quizAnswered = false;

    vehicleBtns.forEach(button => {

        button.disabled = true;

    });

    showBlindSpots = false;

    blindspotZones.setAttribute("visible", false);

    toggleBtn.textContent =
        "Соқыр аймақтарды көрсету";

    toggleBtn.style.background = "#0891b2";

    toggleBtn.setAttribute("aria-pressed", "false");

    if (legend) {

        legend.classList.remove("on");

    }

    quizContent.style.display = "flex";
    quizResult.style.display = "none";

    showQuizQuestion();

}


function showQuizQuestion() {

    quizAnswered = false;

    const pointIndex = quizQuestions[quizIndex];

    const spot = visualSpots[pointIndex];

    const pos = spot.getAttribute("position");

    selected = pointIndex;

    pedestrian.setAttribute("position", {

        x: pos.x,
        y: 0.01,
        z: pos.z

    });

    pedestrian.setAttribute("visible", true);

    paintSpots();

    quizCounter.textContent =
        `${String(quizIndex + 1).padStart(2, "0")} / 06`;

    quizProgress.style.width =
        `${quizIndex / QUIZ_TOTAL * 100}%`;

    quizLocation.textContent =
        "Орналасқан жері: " +
        spot.getAttribute("data-name");

    quizYes.disabled = false;
    quizNo.disabled = false;

    quizYes.classList.remove(
        "correct-answer",
        "wrong-answer"
    );

    quizNo.classList.remove(
        "correct-answer",
        "wrong-answer"
    );

    quizFeedback.style.display = "none";
    quizExplanation.style.display = "none";
    quizNext.style.display = "none";

    quizScoreText.textContent =
        `Ұпай: ${quizScore}`;

}


function checkQuizAnswer(answer) {

    if (quizAnswered) return;

    quizAnswered = true;

    const pointIndex = quizQuestions[quizIndex];

    const spot = visualSpots[pointIndex];

    const correctAnswer =
        spot.getAttribute("data-visible") === "true";

    const isCorrect = answer === correctAnswer;

    quizYes.disabled = true;
    quizNo.disabled = true;

    quizFeedback.style.display = "block";

    if (isCorrect) {

        quizScore++;

        quizFeedback.textContent =
            "✓ Дұрыс жауап!";

        quizFeedback.style.background = "#15352e";
        quizFeedback.style.color = "#86efac";

    } else {

        quizFeedback.textContent =
            "✕ Қате жауап!";

        quizFeedback.style.background = "#35212d";
        quizFeedback.style.color = "#fca5a5";

    }

    const correctButton =
        correctAnswer ? quizYes : quizNo;

    correctButton.classList.add("correct-answer");

    if (!isCorrect) {

        const wrongButton =
            answer ? quizYes : quizNo;

        wrongButton.classList.add("wrong-answer");

    }

    spot.setAttribute(
        "color",
        correctAnswer ? "#22c55e" : "#ef4444"
    );

    quizExplanation.textContent =

        vehicleExplanations[quizVehicle]?.[pointIndex]

        || spotExplanations[pointIndex]

        || "";

    quizExplanation.style.display = "block";

    quizScoreText.textContent =
        `Ұпай: ${quizScore}`;

    quizProgress.style.width =
        `${(quizIndex + 1) / QUIZ_TOTAL * 100}%`;

    quizNext.style.display = "block";

    quizNext.textContent =
        quizIndex === QUIZ_TOTAL - 1

        ? "Қорытынды нәтижені көру"

        : "Келесі сұрақ →";

}

function nextQuizQuestion() {

    if (!quizAnswered) return;

    quizIndex++;

    if (quizIndex >= QUIZ_TOTAL) {

        finishQuiz();

    } else {

        showQuizQuestion();

    }

}

function finishQuiz() {

    quizContent.style.display = "none";

    quizResult.style.display = "flex";

    quizProgress.style.width = "100%";

    quizCounter.textContent = "06 / 06";

    const percent = Math.round(
        quizScore / QUIZ_TOTAL * 100
    );

    quizFinalScore.textContent =
        `${quizScore} / ${QUIZ_TOTAL}`;

    quizPercent.textContent =
        `${percent}%`;

    quizCorrectCount.textContent =
        `Дұрыс жауаптар: ${quizScore}`;

    quizWrongCount.textContent =
        `Қате жауаптар: ${QUIZ_TOTAL - quizScore}`;

    if (quizScore === 6) {

        quizFinalMessage.textContent =
            "Керемет! Барлық сұраққа дұрыс жауап бердіңіз.";

    } else if (quizScore >= 4) {

        quizFinalMessage.textContent =
            "Жақсы нәтиже! Соқыр аймақтар туралы біліміңізді жетілдіре беріңіз.";

    } else {

        quizFinalMessage.textContent =
            "Соқыр аймақтарды AR режимінде қайта зерттеп, тестті қайталап көріңіз.";

    }

}


bindButton(quizViewBtn, () => {

    if (vehicleBusy) return;

    if (currentView === "quiz") return;

    switchView("quiz");

});

bindButton(quizYes, () => {

    checkQuizAnswer(true);

});

bindButton(quizNo, () => {

    checkQuizAnswer(false);

});

bindButton(quizNext, () => {

    nextQuizQuestion();

});

bindButton(quizRestart, () => {

    startQuiz();

});



function updateVehicleZones(config) {

    blindspotZones.innerHTML = "";

    config.zones.forEach(zone => {

        const [x, z, width, height] = zone;

        const plane = document.createElement("a-plane");

        plane.setAttribute("position", {
            x: x,
            y: 0.005,
            z: z
        });

        plane.setAttribute("rotation", "-90 0 0");

        plane.setAttribute("width", width);
        plane.setAttribute("height", height);

        plane.setAttribute("material", {
            color: "#ef4444",
            opacity: 0.48,
            transparent: true,
            shader: "flat",
            depthWrite: false
        });

        blindspotZones.appendChild(plane);

    });

    blindspotZones.setAttribute(
        "visible",
        showBlindSpots
    );

}


function normalizeVehicle(config) {

    const THREE = AFRAME.THREE;

    const mesh = vehicleModel.getObject3D("mesh");

    if (!mesh) return;

    vehicleModel.setAttribute("scale", "1 1 1");
    vehicleModel.setAttribute("position", "0 0 0");

    mesh.updateMatrixWorld(true);

    const inverse = new THREE.Matrix4()
        .copy(vehicleModel.object3D.matrixWorld)
        .invert();

    const box = new THREE.Box3();

    mesh.traverse(child => {

        if (!child.isMesh) return;

        child.geometry.computeBoundingBox();

        const matrix = new THREE.Matrix4()
            .multiplyMatrices(inverse, child.matrixWorld);

        const bounds = child.geometry.boundingBox
            .clone()
            .applyMatrix4(matrix);

        box.union(bounds);

    });

    if (box.isEmpty()) return;

    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    const longest = Math.max(size.x, size.z);

    if (longest <= 0) return;

    const scale = config.length / longest;

    vehicleModel.setAttribute("scale", {
        x: scale,
        y: scale,
        z: scale
    });

    vehicleModel.setAttribute("position", {
        x: -center.x * scale,
        y: -box.min.y * scale,
        z: -center.z * scale
    });

}



function applyVehicle(type) {

    const config = vehicles[type];

    currentVehicle = type;

    visualSpots.forEach((spot, index) => {

        const [x, z] = config.points[index];

        spot.setAttribute("position", {
            x: x,
            y: 0.01,
            z: z
        });

        spot.setAttribute(
            "data-visible",
            String(config.visibility[index])
        );

    });

    updateVehicleZones(config);

    vehicleBtns.forEach(button => {

        const active =
            button.dataset.vehicle === type;

        button.classList.toggle("active", active);

        button.setAttribute(
            "aria-pressed",
            String(active)
        );

    });

    if (selected !== -1) {

        selectPoint(selected);

    } else {

        paintSpots();

    }

    vehicleModel.setAttribute("visible", true);

    vehicleLoading.textContent = "";

    vehicleBusy = false;

    vehicleBtns.forEach(button => {
        button.disabled = false;
    });

}

function switchVehicle(type) {

    if (!vehicles[type]) return;

    if (vehicleBusy) return;

    if (type === currentVehicle) return;

    const config = vehicles[type];

    const previousVehicle = currentVehicle;

    vehicleBusy = true;

    vehicleBtns.forEach(button => {
        button.disabled = true;
    });

    vehicleLoading.textContent =
        config.name + " жүктелуде...";

    vehicleModel.setAttribute("visible", false);

    function onLoaded() {

        vehicleModel.removeEventListener(
            "model-error", onError
        );

        if (type === "truck") {

            vehicleModel.setAttribute(
                "scale", "0.11 0.11 0.11"
            );

            vehicleModel.setAttribute(
                "position", "0 0 0"
            );

        } else {

            normalizeVehicle(config);

        }

        applyVehicle(type);

    }

    function onError() {

        vehicleModel.removeEventListener(
            "model-loaded", onLoaded
        );

        vehicleLoading.textContent =
            "Модель жүктелмеді. GLB файлын тексеріңіз.";

        vehicleBusy = false;

        currentVehicle = previousVehicle;

        vehicleBtns.forEach(button => {
            button.disabled = false;
        });

        vehicleModel.setAttribute(
            "rotation",
            vehicles[previousVehicle].rotation
        );

        vehicleModel.addEventListener(
            "model-loaded",
            () => {

                if (currentVehicle !== previousVehicle) return;

                if (previousVehicle === "truck") {
                    vehicleModel.setAttribute(
                        "scale", "0.11 0.11 0.11"
                    );
                    vehicleModel.setAttribute(
                        "position", "0 0 0"
                    );
                } else {
                    normalizeVehicle(
                        vehicles[previousVehicle]
                    );
                }

                vehicleModel.setAttribute("visible", true);

            },
            { once: true }
        );

        vehicleModel.setAttribute(
            "gltf-model",
            vehicles[previousVehicle].src
        );

    }

    vehicleModel.addEventListener(
        "model-loaded",
        onLoaded,
        { once: true }
    );

    vehicleModel.addEventListener(
        "model-error",
        onError,
        { once: true }
    );

    vehicleModel.setAttribute(
        "rotation",
        config.rotation
    );

    vehicleModel.setAttribute(
        "gltf-model",
        config.src
    );

}



vehicleBtns.forEach(button => {

    bindButton(button, () => {

        switchVehicle(button.dataset.vehicle);

    });

});



function switchView(view) {

    if (vehicleBusy) return;

    const previousView = currentView;

    currentView = view;

    const isDriver = view === "driver";
    const isQuiz = view === "quiz";
    const isAR = view === "ar";


    driverView.classList.toggle(
        "active",
        isDriver
    );

    quizPanel.classList.toggle(
        "active",
        isQuiz
    );

    uiContainer.classList.toggle(
        "quiz-mode",
        isQuiz
    );
    
    uiContainer.classList.toggle(
    "driver-mode",
    isDriver
);


    arViewBtn.classList.toggle(
        "active",
        isAR
    );

    driverViewBtn.classList.toggle(
        "active",
        isDriver
    );

    quizViewBtn.classList.toggle(
        "active",
        isQuiz
    );


    toggleBtn.style.display =
        isAR ? "block" : "none";

    if (legend) {

        legend.classList.toggle(
            "on",
            isAR && showBlindSpots
        );

    }


    if (isQuiz) {

        startQuiz();

        return;

    }


    vehicleBtns.forEach(button => {

        button.disabled = false;

    });


    if (previousView === "quiz" && selected !== -1) {

        selectPoint(selected);

    }


    if (isDriver) {

        updateDriverView();

    }

}



bindButton(arViewBtn, () => {

    switchView("ar");

});


bindButton(driverViewBtn, () => {

    switchView("driver");

});




    pointBtns.forEach((button) => {
        bindButton(button, () => {
            const index = Number(button.dataset.index);
            selectPoint(index);

        });

    });

const HIT_RADIUS = 40;
const TAP_THRESHOLD = 12;

let tapStart = null;

document.addEventListener("pointerdown", (event) => {

    tapStart = null;

    if (currentView !== "ar") return;
    if (uiContainer.contains(event.target)) return;
    if (!event.isPrimary) return;

    tapStart = {
        x: event.clientX,
        y: event.clientY,
        id: event.pointerId
    };

});

document.addEventListener("pointerup", (event) => {

    const start = tapStart;
    tapStart = null;

    if (!start) return;
    if (event.pointerId !== start.id) return;

    if (currentView !== "ar") return;
    if (uiContainer.contains(event.target)) return;
    if (vehicleBusy) return;

    if (!isMarkerFound && !isModelLocked) return;

    const moveDistance = Math.hypot(
        event.clientX - start.x,
        event.clientY - start.y
    );

    if (moveDistance > TAP_THRESHOLD) return;

    const scene = document.querySelector("a-scene");

    if (!scene || !scene.camera || !scene.canvas) return;

    const camera = scene.camera;
    const rect = scene.canvas.getBoundingClientRect();

    const THREE = AFRAME.THREE;

    scene.object3D.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);

    let nearestIndex = -1;
    let nearestDistance = HIT_RADIUS;

    visualSpots.forEach((spot, index) => {

        const worldPosition = new THREE.Vector3();

        spot.object3D.getWorldPosition(worldPosition);

        worldPosition.project(camera);

        if (
            worldPosition.z < -1 ||
            worldPosition.z > 1
        ) return;

        const screenX =
            rect.left +
            (worldPosition.x + 1) * rect.width / 2;

        const screenY =
            rect.top +
            (1 - worldPosition.y) * rect.height / 2;

        const distance = Math.hypot(
            event.clientX - screenX,
            event.clientY - screenY
        );

        if (distance <= nearestDistance) {

            nearestDistance = distance;
            nearestIndex = index;

        }

    });

    if (nearestIndex !== -1) {

        selectPoint(nearestIndex);

        console.log(
            "AR нүктесі таңдалды:",
            nearestIndex + 1
        );

    }

});


document.addEventListener("pointercancel", () => {

    tapStart = null;

});


    bindButton(hintToggleBtn, () => {
        if (!currentExplanation) return;
        hintBox.textContent = currentExplanation;
        setHintOpen(!isHintOpen);

    });



    bindButton(toggleBtn, () => {
        showBlindSpots = !showBlindSpots;
        blindspotZones.setAttribute(
            "visible",
            showBlindSpots
        );

        toggleBtn.textContent = showBlindSpots
            ? "Соқыр аймақтарды жасыру"
            : "Соқыр аймақтарды көрсету";

        toggleBtn.style.background = showBlindSpots
            ? "#9f3445"
            : "#0891b2";

        toggleBtn.setAttribute(
            "aria-pressed",
            String(showBlindSpots)
        );

        if (legend) {

            legend.classList.toggle(
                "on",
                showBlindSpots
            );

        }

        paintSpots();

        console.log("Соқыр аймақтар:", showBlindSpots);

    });



    ["touchstart", "touchmove", "touchend",
     "pointerdown", "pointerup"].forEach((eventName) => {

        uiContainer.addEventListener(
            eventName,
            (event) => {

                event.stopPropagation();

            },
            { passive: true }
        );

    });




document.addEventListener("touchstart", (event) => {
   if (currentView === "driver") return;

    if (uiContainer.contains(event.target)) return;

    if (event.touches.length !== 1) return;

    isDragging = true;

    startX = event.touches[0].clientX;
    startY = event.touches[0].clientY;

}, { passive: true });



document.addEventListener("touchmove", (event) => {

   if (currentView === "driver") return;

    if (!isDragging) return;

    if (uiContainer.contains(event.target)) return;

    if (event.touches.length !== 1) return;

    const currentX = event.touches[0].clientX;
    const currentY = event.touches[0].clientY;

    const deltaX = currentX - startX;
    const deltaY = currentY - startY;

    startX = currentX;
    startY = currentY;



    currentRotationY += deltaX * rotationSpeed;

    currentRotationX += deltaY * rotationSpeed;

    currentRotationX = Math.max(
        -85,
        Math.min(85, currentRotationX)
    );



    modelGroup.setAttribute("rotation", {
        x: currentRotationX,
        y: currentRotationY,
        z: 0
    });

}, { passive: true });



document.addEventListener("touchend", () => {

    isDragging = false;

}, { passive: true });



document.addEventListener("touchcancel", () => {

    isDragging = false;

}, { passive: true });



    paintSpots();

    console.log("Road Safety AR сәтті іске қосылды");

}


if (document.readyState === "loading") {

    document.addEventListener("DOMContentLoaded", initAR);

} else {

    initAR();

}
