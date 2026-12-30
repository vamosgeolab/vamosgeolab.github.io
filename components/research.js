document.querySelectorAll("[data-carousel]").forEach(carousel => {
    const slides = [...carousel.querySelectorAll(".slide")];
    const indicators = carousel.querySelector(".carousel-dots");
    const dots = slides.map(() => {
        const dot = document.createElement("span");
        dot.className = "dot";
        indicators.append(dot);
        return dot;
    });
    let index = 0;
    function move(step) {
        index = (index + step + slides.length) % slides.length;
        slides.forEach((slide, i) => {
            slide.toggleAttribute("data-active", i === index);
            dots[i].classList.toggle("active", i === index);
        });
    }
    carousel.querySelector(".next").addEventListener("click", () => move(1));
    carousel.querySelector(".prev").addEventListener("click", () => move(-1));
    move(0);
});
