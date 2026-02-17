import { useRef, useCallback } from "react";

const useSlider = ({ autoPlay = true, interval = 2000, next }) => {
  const timerRef = useRef(null);

  const startAutoPlay = useCallback(() => {
    if (!autoPlay) return;

    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = setInterval(() => {
      next(); // call next from Slider.jsx
    }, interval);
  }, [autoPlay, interval, next]);

  const stopAutoPlay = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  return { startAutoPlay, stopAutoPlay };
};

export default useSlider;
