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
            spotExplanations[index] || "";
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
