
document.addEventListener("DOMContentLoaded", function () {
    // Smooth navigation
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
        link.addEventListener("click", function (event) {
            const targetId = this.getAttribute("href");

            if (targetId && targetId.length > 1) {
                const target = document.querySelector(targetId);

                if (target) {
                    event.preventDefault();
                    target.scrollIntoView({
                        behavior: "smooth"
                    });
                }
            }
        });
    });

    // Subject card interaction
    document.querySelectorAll(".subject-card").forEach(function (card) {
        card.addEventListener("mouseenter", function () {
            card.style.cursor = "pointer";
        });
    });

    console.log("StudyNova website loaded successfully!");
});

