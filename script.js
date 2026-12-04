function addMonths(date, months) {
    const d = new Date(date);
    d.setMonth(d.getMonth() + months);
    return d;
}

function monthDiff(d1, d2) {
    let months;
    months = (d2.getFullYear() - d1.getFullYear()) * 12;
    months -= d1.getMonth();
    months += d2.getMonth();
    if (d2.getDate() < d1.getDate()) {
        months--;
    }
    return months <= 0 ? 0 : months;
}

function calculateFee() {
    const activationInput = document.getElementById('activationDate').value;
    const closingInput = document.getElementById('closingDate').value;
    const resultDiv = document.getElementById('result');

    resultDiv.classList.add('show');

    if (!activationInput || !closingInput) {
        resultDiv.innerHTML = '<p class="warning-text">⚠️ Будь ласка, заповніть обидві дати.</p>';
        return;
    }

    const activationDate = new Date(activationInput);
    const closingDate = new Date(closingInput);

    if (closingDate < activationDate) {
        resultDiv.innerHTML = '<p class="warning-text">⚠️ Дата закриття не може бути раніше дати активації.</p>';
        return;
    }

    const firstChargeDate = addMonths(activationDate, 1);

    if (closingDate < firstChargeDate) {
        resultDiv.innerHTML = `
            <p class="success-text">✅ Комісія не нараховується (закриття до першого списання).</p>
            <p style="margin-top: 10px; color: #c0c0c0;">
                🆘 Оскільки першого списання ще не було, для коректного закриття картки без комісії, 
                <b>будь ласка, зверніться до СВ</b>.
            </p>
        `;
        return;
    }

    let paidMonths = monthDiff(firstChargeDate, closingDate);
    
    if (closingDate.getTime() === firstChargeDate.getTime()) {
        paidMonths = 1;
    } else {
         paidMonths += 1;
    }

    if (paidMonths > 12) {
        paidMonths = 12;
    }

    const remainingMonths = 12 - paidMonths;

    if (remainingMonths <= 0) {
        resultDiv.innerHTML = '<p class="success-text">✅ Комісія не нараховується, оскільки минув рік користування.</p>';
    } else {
        const fee = remainingMonths * 750;
        const humanText = `Ви користувались карткою ${paidMonths} міс. \nЗа ${remainingMonths} місяців, що залишились, при закритті спишеться ${remainingMonths} × 750 грн = ${fee} грн.`;

        resultDiv.innerHTML = `
            <p><strong>Дата 1-го списання:</strong> ${firstChargeDate.toLocaleDateString('uk-UA')}</p>
            <p><strong>Оплачено місяців:</strong> ${paidMonths}</p>
            <p><strong>Залишилось місяців:</strong> ${remainingMonths}</p>
            <div style="font-size: 18px; margin-top: 10px;">
                <strong>💎 До сплати:</strong> <span style="color: #e94560;">${fee} грн 🪙</span>
            </div>
            
            <div class="copy-section">
                <p style="font-size: 13px; color: #a0a0a0; margin-bottom: 5px;">Готовий текст для клієнта:</p>
                <div id="textToCopy" class="copy-text-box">${humanText}</div>
                <button id="copyBtn" class="btn-copy">📋 Скопіювати текст</button>
            </div>
        `;

        document.getElementById('copyBtn').addEventListener('click', copyToClipboard);
    }
}

function copyToClipboard() {
    const text = document.getElementById('textToCopy').innerText;
    const btn = document.getElementById('copyBtn');
    
    navigator.clipboard.writeText(text).then(() => {
        btn.innerText = '✅ Скопійовано!';
        btn.style.backgroundColor = '#4CAF50';
        
        setTimeout(() => {
            btn.innerText = '📋 Скопіювати текст';
            btn.style.backgroundColor = '#533483';
        }, 2000);
    }).catch(err => {
        console.error('Помилка копіювання: ', err);
        alert('Не вдалося скопіювати.');
    });
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('calculateBtn').addEventListener('click', calculateFee);
});