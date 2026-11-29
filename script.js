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



    if (!uiContainer || !statusBox || !pedestrian ||
        !toggleBtn || !modelGroup || !blindspotZones ||
        !hintRow || !hintToggleBtn || !hintBox ||
        visualSpots.length !== 6 || pointBtns.length !== 6) {

        console.error("Қажетті HTML элементтері табылмады");
        return;

    }



    const spotExplanations = {
        0: "Биік кабинаға байланысты жүргізуші көліктің дәл алдында орналасқан жаяу жүргіншіні байқамай қалуы мүмкін.",
        1: "Оң жақтағы соқыр аймақ бүйірлік айналардың шектеулі көру бұрышына байланысты пайда болады.",
        2: "Жүк көлігінің артқы жағында жүргізушінің көру мүмкіндігі шектеулі.",
        3: "Бұл оқу моделінде жаяу жүргінші жүргізушінің сол жақ айнасынан көрінеді.",
        4: "Бұл оқу моделінде жаяу жүргінші алдыңғы әйнектің көру аймағында орналасқан.",
        5: "Бұл оқу моделінде жаяу жүргінші оң жақ айнаның көру аймағына кіреді."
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
        rotation: "0 -90 0",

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
        "Автобустың алдыңғы бөлігінде жүргізушіге көрінбейтін аймақ болуы мүмкін.",
        "Автобустың ұзын корпусы оң жақтағы көру мүмкіндігін шектейді.",
        "Автобустың артындағы адам тікелей көрінбейді.",
        "Оқу моделінде бұл нүкте сол жақ айнадан көрінеді.",
        "Оқу моделінде адам алдыңғы әйнектен көрінеді.",
        "Оқу моделінде бұл нүкте оң жақ айнадан көрінеді."
    ],

    dump: [
        "Биік кабина алдыңғы соқыр аймақты ұлғайтуы мүмкін.",
        "Үлкен дөңгелектер мен биік корпус бүйірлік көріністі шектейді.",
        "Самосвалдың жүк шанағы артқы көріністі шектейді.",
        "Бұл шартты модельде сол жақ нүкте соқыр аймақта орналасқан.",
        "Бұл шартты модельде алыстағы адам алдыңғы әйнектен көрінеді.",
        "Бұл шартты модельде оң жақ бұрыш көрінбейтін аймаққа кіреді."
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

            tracking.textContent = "Маркер табылды";
            tracking.style.color = "#86efac";

        });

        target.addEventListener("targetLost", () => {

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
    currentView = view;
    const isDriver = view === "driver";


    driverView.classList.toggle(
        "active",
        isDriver
    );


    arViewBtn.classList.toggle(
        "active",
        !isDriver
    );

    driverViewBtn.classList.toggle(
        "active",
        isDriver
    );


    toggleBtn.style.display = isDriver
        ? "none"
        : "block";


    if (legend) {

        legend.classList.toggle(
            "on",
            !isDriver && showBlindSpots
        );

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
