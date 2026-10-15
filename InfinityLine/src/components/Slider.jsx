import { useEffect, useState } from "react";
import "./Slider.css";

const slides = [
  {
    image: "/images/dslide1.png",
     title: "Big Sale",
    subtitle: "Up to 50% off on selected items",
    button: "Shop Now",
  },
 
  {
    image: "/images/dslide2.png",
   title: "Big Sale",
    subtitle: "Up to 40% off on Ladies Fashion",
    button: "Shop Sale",
  },
   {
    image: "/images/dslide3.png",
   
    button: "Shop Now",
  },
   {
    image: "/images/dslide4.png",
    title: "Big Sale",
  
    button: "Shop Now",
  },
];

function Slider() {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Next slide
  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  // Previous slide
  const prevSlide = () => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  };

  // Auto slide
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      nextSlide();
    }, 5000);

    return () => clearInterval(interval);
  }, [isPaused]);

  return (
    <section
      className="slider"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Slides */}
      <div
        className="slides-container"
        style={{
          transform:`translateX(-${current * 100}%)`,
        }}
      >
        {slides.map((slide, index) => (
          <div className="slide" key={index}>
            
            <img
              src={slide.image}
              alt={slide.title}
              className="slide-image"
            />

            <div className="slide-overlay"></div>

            <div className="slide-content">
              <p>{slide.subtitle}</p>

              <h1>{slide.title}</h1>

              <button>{slide.button}</button>
            </div>
          </div>
        ))}
      </div>

      {/* Previous */}
      <button
        className="slider-arrow prev"
        onClick={prevSlide}
        aria-label="Previous slide"
      >
        &#10094;
      </button>

      {/* Next */}
      <button
        className="slider-arrow next"
        onClick={nextSlide}
        aria-label="Next slide"
      >
        &#10095;
      </button>

      {/* Dots */}
      <div className="slider-dots">
        {slides.map((_, index) => (
          <button
            key={index}
            className={`dot ${current === index ? "active" : ""}`}
            onClick={() => setCurrent(index)}
            aria-label={`Go to slide ${index + 1}`}
          ></button>
        ))}
      </div>
    </section>
  );
}

export default Slider;