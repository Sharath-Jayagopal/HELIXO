async function initTimer() {
  const container = document.querySelector(".timer-container");
  if (!container) return;
  const productId = container.dataset.productId;
  const shop = Shopify.shop;

  const response = await fetch(
    `https://cabinet-tractor-float-waves.trycloudflare.com/api/public/timer?shop=${shop}&productId=${productId}`,
  );
  const timerData = await response.json();

  if (timerData) {
    const endTime = new Date(timerData.endTime).getTime();

    // Send Analytics to the server
    const analyticsUrl = `https://cabinet-tractor-float-waves.trycloudflare.com/api/public/analytics`;
    const blob = new Blob(
      [
        JSON.stringify({
          timerId: timerData._id,
          shop,
        }),
      ],
      { type: "application/json" },
    );

    navigator.sendBeacon(analyticsUrl, blob);

    const timerInterval = setInterval(() => {
      const now = new Date().getTime();
      const distance = endTime - now;

      container.style.display = "block";

      // 1. If the timer is finished
      if (distance < 0) {
        clearInterval(timerInterval);
        document.getElementById("countdown-clock").innerHTML = "OFFER EXPIRED!";
        return;
      }

      // 2. Calculations for hours, minutes and seconds
      // Math.floor(distance / (1000 * 60 * 60)) calculates total hours
      const hours = Math.floor(
        (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
      );
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      // 3. Format with leading zeros (so 5 seconds becomes "05")
      const formattedTime = [
        hours.toString().padStart(2, "0"),
        minutes.toString().padStart(2, "0"),
        seconds.toString().padStart(2, "0"),
      ].join(":");

      document.getElementById("timer-text").innerHTML = "SPECIAL OFFER ENDS IN";
      document.getElementById("countdown-clock").innerHTML = formattedTime;
    }, 1000);
  } else {
    container.style.display = "none"; // Hide if no timer exists for this product
  }
}

// Ensure the function runs even if the script loads before the HTML
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initTimer);
} else {
  initTimer();
}
