// Адреса бекенду Django CRM
const DJANGO_API_URL = "https://mykolahurzhii.pythonanywhere.com/api/new-lead/";

const PRODUCTS = {
    sunflower: {
        name: "Насіння соняшнику «ЛГ 5580»",
        price: 4800,
        unit: "п.о.",
        rateLabel: "Площа на 1 посівну одиницю (га):",
        defaultRate: 2.2,
        hint: "1 посівна одиниця (мішок) вистачає на 2,2 га",
        readonlyRate: true
    },
    corn: {
        name: "Насіння кукурудзи «ДКС 3939»",
        price: 5200,
        unit: "п.о.",
        rateLabel: "Площа на 1 посівну одиницю (га):",
        defaultRate: 1.2,
        hint: "1 посівна одиниця (мішок) вистачає на 1,2 га",
        readonlyRate: true
    },
    saltpeter: {
        name: "Аміачна селітра (N 34,4%)",
        price: 18500,
        unit: "т",
        rateLabel: "Норма внесення (кг/га):",
        defaultRate: 150,
        hint: "Рекомендована норма: 150–200 кг/га",
        readonlyRate: false
    },
    herbicide: {
        name: "Гербіцид «Гліфовіт Екстра» (кан. 20 л)",
        price: 3400,
        unit: "кан.",
        rateLabel: "Норма витрати (л/га):",
        defaultRate: 3,
        hint: "Рекомендована норма: 2–4 л/га (1 каністра = 20 л)",
        readonlyRate: false
    }
};

const productSelect = document.getElementById("product");
const areaInput = document.getElementById("area");
const rateInput = document.getElementById("rate");
const rateLabel = document.getElementById("rate-label");
const rateHint = document.getElementById("rate-hint");
const totalQtyEl = document.getElementById("total-qty");
const discountTextEl = document.getElementById("discount-text");
const totalPriceEl = document.getElementById("total-price");
const fillOrderBtn = document.getElementById("fill-order-btn");
const commentInput = document.getElementById("client-comment");

function onProductChange() {
    const item = PRODUCTS[productSelect.value];
    rateLabel.textContent = item.rateLabel;
    rateInput.value = item.defaultRate;
    rateInput.readOnly = item.readonlyRate;
    rateHint.textContent = item.hint;
    calculateOrder();
}

function calculateOrder() {
    const key = productSelect.value;
    const item = PRODUCTS[key];
    const area = parseFloat(areaInput.value) || 0;
    const rate = parseFloat(rateInput.value) || 0;

    let qty = 0;
    let qtyText = "";

    if (key === "sunflower" || key === "corn") {
        qty = area > 0 ? Math.ceil(area / rate) : 0;
        qtyText = `${qty} ${item.unit}`;
    } else if (key === "saltpeter") {
        qty = (area * rate) / 1000;
        qtyText = `${qty.toFixed(2)} ${item.unit}`;
    } else if (key === "herbicide") {
        const liters = area * rate;
        qty = liters > 0 ? Math.ceil(liters / 20) : 0;
        qtyText = `${qty} ${item.unit} (${liters.toFixed(0)} л)`;
    }

    let totalSum = qty * item.price;

    if (totalSum >= 100000) {
        totalSum = totalSum * 0.95;
        discountTextEl.textContent = "5% (активовано)";
    } else {
        discountTextEl.textContent = "Від 100 000 грн";
    }

    totalQtyEl.textContent = qtyText;
    totalPriceEl.textContent = Math.round(totalSum).toLocaleString("uk-UA") + " грн";
}

productSelect.addEventListener("change", onProductChange);
areaInput.addEventListener("input", calculateOrder);
rateInput.addEventListener("input", calculateOrder);

fillOrderBtn.addEventListener("click", () => {
    const item = PRODUCTS[productSelect.value];
    commentInput.value = `Розрахунок: ${item.name}, площа ${areaInput.value} га, кількість ${totalQtyEl.textContent}, сума ${totalPriceEl.textContent}`;
});

// Відправка заявки в Django CRM (який сам сповіщає менеджера в Telegram)
const leadForm = document.getElementById("lead-form");
const formStatus = document.getElementById("form-status");

leadForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const name = document.getElementById("client-name").value;
    const phone = document.getElementById("client-phone").value;
    const comment = commentInput.value.trim();
    const item = PRODUCTS[productSelect.value];
    const areaValue = parseInt(areaInput.value) || 0;
    const productForCrm = comment ? comment : item.name;

    try {
        await fetch(DJANGO_API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                client_name: name,
                phone: phone,
                product: productForCrm,
                area_ha: areaValue
            })
        });
    } catch (err) {
        console.warn("Локальний сервер Django зараз не запущений:", err);
    }

    formStatus.innerHTML = `✅ Дякуємо, <strong>${name}</strong>! Заявку прийнято та передано менеджеру. Також ви можете написати нашому <a href="https://t.me/ai_biz_consult_2026_bot" target="_blank">AI-боту в Telegram</a>.`;
    formStatus.classList.remove("hidden");
    leadForm.reset();
});

onProductChange();
