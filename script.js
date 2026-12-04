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

function getMonthWord(number) {
    const lastDigit = number % 10;
    const lastTwoDigits = number % 100;
    if (lastTwoDigits >= 11 && lastTwoDigits <= 14) return "місяців";
    if (lastDigit === 1) return "місяць";
    if (lastDigit >= 2 && lastDigit <= 4) return "місяці";
    return "місяців";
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
        const paidWord = getMonthWord(paidMonths);
        const remainingWord = getMonthWord(remainingMonths);
        
        const humanText = `Якщо закрити картку IRON до року користування, комісія спишеться за місяці, що залишились.\n\nВи користувалися карткою ${paidMonths} ${paidWord}, тож залишилось ще ${remainingMonths} ${remainingWord}. При закритті зараз спишеться ${remainingMonths} × 750 грн = ${fee} грн.`;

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

// ОНОВЛЕНА ФУНКЦІЯ КОПІЮВАННЯ (з резервним методом)
function copyToClipboard() {
    const text = document.getElementById('textToCopy').innerText;
    const btn = document.getElementById('copyBtn');

    // Метод 1: Сучасний API
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => {
            showSuccess(btn);
        }).catch(err => {
            // Якщо не спрацювало, пробуємо Метод 2
            fallbackCopy(text, btn);
        });
    } else {
        // Якщо API взагалі недоступний, відразу Метод 2
        fallbackCopy(text, btn);
    }
}

// Метод 2: Резервний (працює у 100% випадків, навіть в iframe)
function fallbackCopy(text, btn) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    
    try {
        const successful = document.execCommand('copy');
        if (successful) {
            showSuccess(btn);
        } else {
            alert('Будь ласка, виділіть текст і скопіюйте вручну (Ctrl+C).');
        }
    } catch (err) {
        alert('Будь ласка, виділіть текст і скопіюйте вручну (Ctrl+C).');
    }
    document.body.removeChild(textarea);
}

function showSuccess(btn) {
    btn.innerText = '✅ Скопійовано!';
    btn.style.backgroundColor = '#4CAF50';
    setTimeout(() => {
        btn.innerText = '📋 Скопіювати текст';
        btn.style.backgroundColor = '#533483';
    }, 2000);
}

document.addEventListener('DOMContentLoaded', () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    document.getElementById('closingDate').value = `${yyyy}-${mm}-${dd}`;

    document.getElementById('calculateBtn').addEventListener('click', calculateFee);

    document.getElementById('activationDate').addEventListener('paste', function(e) {
        e.preventDefault();
        let pastedText = (e.clipboardData || window.clipboardData).getData('text');
        pastedText = pastedText.trim();
        let parts = pastedText.match(/\d+/g);
        
        if (parts && parts.length === 3) {
            let day, month, year;
            if (parts[0].length === 4) {
                year = parts[0];
                month = parts[1];
                day = parts[2];
            } else {
                day = parts[0];
                month = parts[1];
                year = parts[2];
            }
            if(month.length === 1) month = '0' + month;
            if(day.length === 1) day = '0' + day;
            this.value = `${year}-${month}-${day}`;
        }
    });
});
