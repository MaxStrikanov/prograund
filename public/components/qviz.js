const qviz = () => {
  const quizData = {};
  const utmData = getUTMParameters();

  // ===== Обработка кликов по вариантам ответов =====
  document.querySelectorAll(".qviz__item").forEach((item) => {
    item.addEventListener("click", () => {
      const question = item.dataset.question;
      const answer = item.dataset.answer;
      const nextSlideId = item.dataset.next;

      // Удаляем "selected" из других в этом вопросе
      const itemsGroup = item.closest(".qviz__items").querySelectorAll(".qviz__item");
      itemsGroup.forEach((el) => el.classList.remove("selected"));
      item.classList.add("selected");

      if (question && answer) {
        quizData[question] = answer;
      }

      if (nextSlideId) {
        nextSlide(nextSlideId);
      }
    });
  });

  // ===== Обработка кнопок "Пропустить" =====
  document.querySelectorAll(".qviz__next_btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextSlideId = btn.dataset.next;
      if (nextSlideId) {
        nextSlide(nextSlideId);
      }
    });
  });

  // ===== Обработка формы =====
  document.getElementById("query__form").addEventListener("submit", function (event) {
    event.preventDefault();
    quizData["Телефон"] = document.getElementById("phone").value;

    // Сбор ответов с выбранных .selected
    document.querySelectorAll(".qviz").forEach((questionBlock) => {
      const questionText = questionBlock.querySelector(".qviz__title")?.textContent?.trim();
      const selected = questionBlock.querySelector(".qviz__item.selected");
      const answerText = selected?.querySelector("p")?.textContent?.trim();

      if (questionText && answerText) {
        quizData[questionText] = answerText;
      }
    });

    const combinedData = { ...quizData, ...utmData };
    sendToBitrix24(combinedData);
  });
};

// ===== Хелперы =====
function nextSlide(slideId) {
  document.querySelectorAll(".qviz").forEach((slide) => {
    slide.classList.remove("active");
  });
  document.getElementById(slideId)?.classList.add("active");
}

function getUTMParameters() {
  const urlParams = new URLSearchParams(window.location.search);
  const utmParams = {};
  urlParams.forEach((value, key) => {
    if (key.startsWith("utm_")) {
      utmParams[key.toUpperCase()] = value;
    }
  });
  return utmParams;
}

function sendToBitrix24(data) {
  const url = "https://scenapro.bitrix24.ru/rest/9578/9sge3ln4bmhj2ewn/crm.lead.add.json";
  const title = 'Заявка с сайта propodium.ru (квиз)';
  const assigned = 327;

  const comments = [
    `Источник: ${title}`,
    `Телефон: ${data["Телефон"]}`,
    `UTM Source: ${data["UTM_SOURCE"] || ""}`,
    `UTM Medium: ${data["UTM_MEDIUM"] || ""}`,
    `UTM Campaign: ${data["UTM_CAMPAIGN"] || ""}`,
    `UTM Content: ${data["UTM_CONTENT"] || ""}`,
    `UTM Term: ${data["UTM_TERM"] || ""}`,
    "Ответы на вопросы квиза:",
    ...Object.entries(data)
      .filter(([key]) => ![
        "Телефон", "Имя", "Электронная почта",
        "UTM_SOURCE", "UTM_MEDIUM", "UTM_CAMPAIGN",
        "UTM_CONTENT", "UTM_TERM"
      ].includes(key))
      .map(([question, answer]) => `${question}: ${answer}`)
  ].join("\n");

  const leadData = {
    fields: {
      TITLE: title,
      NAME: data["Имя"] || "",
      PHONE: [{ VALUE: data["Телефон"], VALUE_TYPE: "WORK" }],
      EMAIL: [{ VALUE: data["Электронная почта"] || "", VALUE_TYPE: "WORK" }],
      COMMENTS: comments,
      ASSIGNED_BY_ID: assigned,
      UTM_SOURCE: data["UTM_SOURCE"] || "",
      UTM_MEDIUM: data["UTM_MEDIUM"] || "",
      UTM_CAMPAIGN: data["UTM_CAMPAIGN"] || "",
      UTM_CONTENT: data["UTM_CONTENT"] || "",
      UTM_TERM: data["UTM_TERM"] || "",
    }
  };

  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(leadData),
  })
    .then((res) => res.json())
    .then((result) => {
      if (result.error) {
        console.error("Ошибка при отправке:", result.error_description);
        alert("Ошибка при отправке: " + result.error_description);
      } else {
        window.location.href = "/thanks/";
      }
    })
    .catch((error) => {
      console.error("Ошибка:", error);
    });
}

export default qviz;
