(() => {
  const form = document.querySelector("#cadastro");
  const status = form?.querySelector(".form-status");
  const submitButton = form?.querySelector('button[type="submit"]');
  const buttonText = submitButton?.querySelector(".button__text");
  const modal = document.querySelector("[data-success-modal]");
  const countdown = document.querySelector("[data-countdown]");

  document.querySelectorAll("[data-year]").forEach((element) => {
    element.textContent = new Date().getFullYear();
  });

  const launchDate = new Date("2026-06-29T20:00:00-03:00");
  const updateCountdown = () => {
    if (!countdown) return;
    const distance = launchDate.getTime() - Date.now();

    if (distance <= 0) {
      countdown.classList.add("is-live");
      countdown.innerHTML = "As inscrições estão abertas";
      return;
    }

    const days = Math.floor(distance / 86400000);
    const hours = Math.floor((distance % 86400000) / 3600000);
    const minutes = Math.floor((distance % 3600000) / 60000);
    const seconds = Math.floor((distance % 60000) / 1000);

    countdown.querySelector("[data-days]").textContent = String(days).padStart(2, "0");
    countdown.querySelector("[data-hours]").textContent = String(hours).padStart(2, "0");
    countdown.querySelector("[data-minutes]").textContent = String(minutes).padStart(2, "0");
    countdown.querySelector("[data-seconds]").textContent = String(seconds).padStart(2, "0");
  };

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

  const formatPhone = (value) => {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits.length <= 2) return digits.replace(/(\d{0,2})/, "($1");
    if (digits.length <= 7) return digits.replace(/(\d{2})(\d+)/, "($1) $2");
    if (digits.length <= 10) return digits.replace(/(\d{2})(\d{4})(\d+)/, "($1) $2-$3");
    return digits.replace(/(\d{2})(\d{5})(\d+)/, "($1) $2-$3");
  };

  const phoneInput = form?.querySelector('input[name="whatsapp"]');
  phoneInput?.addEventListener("input", (event) => {
    event.target.value = formatPhone(event.target.value);
  });

  const showStatus = (message) => {
    if (!status) return;
    status.textContent = message;
    status.className = "form-status is-error";
  };

  const clearStatus = () => {
    if (!status) return;
    status.textContent = "";
    status.className = "form-status";
  };

  const openModal = () => {
    if (!modal) return;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    modal.querySelector("[data-close-modal]")?.focus();
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  };

  document.querySelectorAll("[data-close-modal]").forEach((button) => {
    button.addEventListener("click", closeModal);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });

  const getTrackingData = () => {
    const params = new URLSearchParams(window.location.search);
    return {
      utm_source: params.get("utm_source") || "",
      utm_medium: params.get("utm_medium") || "",
      utm_campaign: params.get("utm_campaign") || "",
      utm_content: params.get("utm_content") || "",
      utm_term: params.get("utm_term") || "",
      origem: params.get("origem") || "Landing Page Lista de Espera",
      pagina: window.location.href,
      referrer: document.referrer || "direto"
    };
  };

  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearStatus();

    const data = new FormData(form);
    const nome = String(data.get("nome") || "").trim();
    const email = String(data.get("email") || "").trim().toLowerCase();
    const whatsapp = String(data.get("whatsapp") || "").trim();
    const website = String(data.get("website") || "").trim();
    const consentimento = data.get("consentimento") === "on";

    form.querySelectorAll("input").forEach((input) => input.classList.remove("is-invalid"));

    const invalid = [];
    if (nome.length < 2) invalid.push("nome");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) invalid.push("email");
    if (whatsapp.replace(/\D/g, "").length < 10) invalid.push("whatsapp");
    if (!consentimento) invalid.push("consentimento");

    if (invalid.length) {
      invalid.forEach((name) => form.querySelector(`[name="${name}"]`)?.classList.add("is-invalid"));
      showStatus("Confira os campos obrigatórios antes de continuar.");
      form.querySelector(`[name="${invalid[0]}"]`)?.focus();
      return;
    }

    const payload = {
      nome,
      email,
      whatsapp,
      website,
      consentimento,
      ...getTrackingData()
    };

    submitButton.disabled = true;
    if (buttonText) buttonText.textContent = "ENVIANDO...";

    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Não foi possível concluir seu cadastro.");
      }

      form.reset();
      openModal();
      window.dataLayer?.push({ event: "lead", form_name: "lista_espera" });
    } catch (error) {
      showStatus(error.message || "Ocorreu um erro. Tente novamente em instantes.");
    } finally {
      submitButton.disabled = false;
      if (buttonText) buttonText.textContent = "QUERO ENTRAR NA LISTA DE ESPERA";
    }
  });
})();
