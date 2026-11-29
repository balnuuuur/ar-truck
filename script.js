document.addEventListener("DOMContentLoaded", () => {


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



    const spotExplanations = {

        0: "Биік кабина мен алдыңғы әйнектің төменгі шегіне байланысты жүргізуші дәл алдындағы жаяу жүргіншіні байқамай қалуы мүмкін. Көліктің алдынан тым жақын өтпеңіз.",

        1: "Оң жақтағы соқыр аймақ ең қауіптілердің бірі: бүйірлік айналардағы бұрыштар мен кузовтың кесірінен жақын тұрған адам көрінбей қалуы ықтимал.",

        2: "Жүк көлігінің артында артқы шолу шектеулі немесе мүлдем болмайды. Көлік артқа жүргенде бұл аймақта тұру өте қауіпті.",

        3: "Бұл оқу моделінде жаяу жүргінші жүргізушінің сол жақ бүйірлік айнасынан көрінеді. Дегенмен нақты жағдайда қауіпсіз қашықтық сақтау қажет.",

        4: "Бұл оқу моделінде жаяу жүргінші көліктен белгілі бір қашықтықта орналасқандықтан, жүргізушінің алдыңғы әйнегінен көрінеді.",

        5: "Бұл оқу моделінде оң жақтағы алыс бұрышта орналасқан адам жүргізушінің көру аймағына кіреді. Нақты жағдайда айналар мен көлік өлшемдері нәтижеге әсер етеді."

    };



    let showBlindSpots = false;
    let selected = -1;
    let currentExplanation = "";
    let isHintOpen = false;



    let isDragging = false;
    let startX = 0;
    let currentRotationY = 0;
    const rotationSpeed = 0.45;



    target.addEventListener("targetFound", () => {
        tracking.textContent = "● Маркер табылды";
        tracking.style.color = "#86efac";

    });



    target.addEventListener("targetLost", () => {
        tracking.textContent = "Маркер ізделуде";
        tracking.style.color = "#67e8f9";

    });



    function paintSpots() {
        visualSpots.forEach((spot, index) => {
            const isVisible =
                spot.getAttribute("data-visible") === "true";
            let color;


            if (showBlindSpots) {

                color = isVisible
                    ? "#22c55e"
                    : "#ef4444";

            } else {
                color = index === selected
                    ? "#0891b2"
                    : "#164e63";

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

        hintToggleBtn.textContent =
            open
                ? "Түсіндірмені жабу"
                : "Түсіндірмені ашу";

        hintToggleBtn.setAttribute(
            "aria-expanded",
            String(open)
        );

    }


    hintToggleBtn.addEventListener("click", () => {
        if (!currentExplanation) return;
        hintBox.textContent = currentExplanation;
        setHintOpen(!isHintOpen);

    });



    pointBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            const index = Number(
                btn.getAttribute("data-index")
            );
            const targetSpot = visualSpots[index];
            if (!targetSpot) return;
            selected = index;



            pointBtns.forEach((button, i) => {
                button.classList.toggle(
                    "active",
                    i === selected
                );
                button.setAttribute(
                    "aria-pressed",
                    String(i === selected)
                );

            });



            pointCount.textContent =
                `${String(selected + 1).padStart(2, "0")} / 06`;


            paintSpots();



            const pos = targetSpot.getAttribute("position");
            const isVisible =
                targetSpot.getAttribute("data-visible") === "true";

            const spotName =
                targetSpot.getAttribute("data-name");


            pedestrian.setAttribute(
                "position",
                `${pos.x} 0.01 ${pos.z}`
            );

            pedestrian.setAttribute(
                "visible",
                true
            );



            if (isVisible) {
                statusBox.textContent =
                    `✓ ${spotName}: Жүргізуші көреді`;
                statusBox.dataset.state = "visible";

            } else {


                statusBox.textContent =
                    `⚠ ${spotName}: Жүргізуші көрмейді`;
                statusBox.dataset.state = "hidden";

            }



            currentExplanation =
                spotExplanations[index] || "";

            hintBox.textContent =
                currentExplanation;

            hintRow.style.display =
                currentExplanation ? "flex" : "none";



            setHintOpen(false);

        });

    });



    toggleBtn.addEventListener("click", () => {

        showBlindSpots = !showBlindSpots;



        toggleBtn.textContent = showBlindSpots
            ? "Соқыр аймақтарды жасыру"
            : "Соқыр аймақтарды көрсету";


        toggleBtn.setAttribute(
            "aria-pressed",
            String(showBlindSpots)
        );



        legend.classList.toggle(
            "on",
            showBlindSpots
        );



        blindspotZones.setAttribute(
            "visible",
            showBlindSpots
        );

        paintSpots();

    });



    document.addEventListener("touchstart", (e) => {
        if (uiContainer.contains(e.target)) return;
        if (e.touches.length === 1) {
            isDragging = true;
            startX = e.touches[0].clientX;
        }

    }, { passive: true });



    document.addEventListener("touchmove", (e) => {
        if (!isDragging) return;
        if (e.touches.length !== 1) return;
        if (!modelGroup) return;


        const currentX = e.touches[0].clientX;
        const deltaX = currentX - startX;

        startX = currentX;


        currentRotationY +=
            deltaX * rotationSpeed;

        modelGroup.setAttribute(
            "rotation",
            `0 ${currentRotationY} 0`
        );

    }, { passive: true });


    document.addEventListener("touchend", () => {
        isDragging = false;
    });


    document.addEventListener("touchcancel", () => {
        isDragging = false;
    });


    paintSpots();
    console.log("Road Safety AR іске қосылды");

});
