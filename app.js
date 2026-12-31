const billingSwitch = document.querySelector(".billing-switch");
const monthlyLabel = document.querySelector("#monthly-label");
const yearlyLabel = document.querySelector("#yearly-label");
const prices = document.querySelectorAll(".price[data-monthly][data-yearly]");
const billingDetails = document.querySelectorAll(".billing-detail");
const actionStatus = document.querySelector("#plan-feedback");

function setBillingCycle(isYearly) {
  billingSwitch.setAttribute("aria-checked", String(isYearly));
  monthlyLabel.classList.toggle("is-active", !isYearly);
  yearlyLabel.classList.toggle("is-active", isYearly);

  prices.forEach((price) => {
    const nextPrice = isYearly ? price.dataset.yearly : price.dataset.monthly;
    if (price.textContent === nextPrice) return;

    price.classList.add("is-changing");
    window.setTimeout(() => {
      price.textContent = nextPrice;
      price.classList.remove("is-changing");
    }, 120);
  });

  billingDetails.forEach((detail) => {
    detail.textContent = isYearly ? detail.dataset.yearly : detail.dataset.monthly;
  });
}

billingSwitch.addEventListener("click", () => {
  const isYearly = billingSwitch.getAttribute("aria-checked") !== "true";
  setBillingCycle(isYearly);
});

monthlyLabel.classList.add("is-active");

document.querySelectorAll(".demo-action").forEach((action) => {
  action.addEventListener("click", () => {
    actionStatus.textContent = action.dataset.plan
      ? `${action.dataset.plan} signup isn’t connected in this pricing page.`
      : action.dataset.message;
  });
});
