
import { useEffect } from "react";

function SparkleCursor() {
  useEffect(() => {
    const handleMouseMove = (event) => {
      if (event.pointerType !== "mouse") return;

      const sparkle = document.createElement("span");

      sparkle.className = "sparkle";

      sparkle.style.left = `${event.clientX}px`;
      sparkle.style.top = `${event.clientY}px`;

      document.body.appendChild(sparkle);

      setTimeout(() => {
        sparkle.remove();
      }, 700);
    };

    window.addEventListener("pointermove", handleMouseMove);

    return () => {
      window.removeEventListener("pointermove", handleMouseMove);
    };
  }, []);

  return null;
}

export default SparkleCursor;
