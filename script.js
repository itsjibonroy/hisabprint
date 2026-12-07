// ============================================
// দৈনিক খরচের হিসাব অ্যাপ — মূল লজিক
// ============================================

// বাংলা সংখ্যায় রূপান্তর
function toBanglaNumber(num) {
  const banglaDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
  return num.toString().replace(/\d/g, d => banglaDigits[d]);
}

// সংখ্যাকে টাকার ফরম্যাটে (কমা সহ) দেখানো
function formatMoney(amount) {
  const num = Number(amount) || 0;
  const formatted = num.toLocaleString('en-IN');
  return toBanglaNumber(formatted);
}

// 🔥 আজকের তারিখ বের করার ফাংশন (বাংলায়)
function updateCurrentDate() {
  const dateEl = document.getElementById('currentDate');
  if(!dateEl) return; 
  
  const today = new Date();
  const day = today.getDate();
  const month = today.getMonth() + 1;
  const year = today.getFullYear();

  const bDay = toBanglaNumber(day.toString().padStart(2, '0'));
  const bMonth = toBanglaNumber(month.toString().padStart(2, '0'));
  const bYear = toBanglaNumber(year);

  dateEl.textContent = `${bDay}/${bMonth}/${bYear} ইং`;
}

// ---------- State ----------
let state = {
  heading: '',
  items: []
};

// ---------- DOM ----------
const headingInput = document.getElementById('headingInput');
const setHeadingBtn = document.getElementById('setHeadingBtn');
const tableHeading = document.getElementById('tableHeading');
const expenseBody = document.getElementById('expenseBody');
const totalAmountEl = document.getElementById('totalAmount');
const itemName = document.getElementById('itemName');
const itemAmount = document.getElementById('itemAmount');
const addBtn = document.getElementById('addBtn');
const printBtn = document.getElementById('printBtn');
const copyTextBtn = document.getElementById('copyTextBtn'); // 🔥 নতুন
const saveImgBtn = document.getElementById('saveImgBtn');
const clearBtn = document.getElementById('clearBtn');
const printArea = document.getElementById('printArea');

// HTML escape (সিকিউরিটি)
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ---------- রেন্ডার ----------
function render() {
  tableHeading.textContent = state.heading || 'খরচের হিসাব'; 
  headingInput.value = state.heading || '';

  expenseBody.innerHTML = '';

  if (state.items.length === 0) {
    expenseBody.innerHTML = `
      <tr>
        <td colspan="2" style="text-align:center;color:#90a4ae;padding:16px;">
          এখনো কোনো খরচ যোগ করা হয়নি
        </td>
      </tr>
    `;
  } else {
    state.items.forEach((item, index) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td class="name-col">${escapeHtml(item.name)}</td>
        <td class="amount-col">
          <span class="amount-number">${formatMoney(item.amount)}</span> <span class="currency-symbol">৳</span>
        </td>
      `;
      expenseBody.appendChild(tr);
    });
  }

  const total = state.items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  totalAmountEl.innerHTML = `<span class="amount-number">${formatMoney(total)}</span> <span class="currency-symbol">৳</span>`;
}

// ---------- অ্যাকশন ----------
setHeadingBtn.addEventListener('click', () => {
  const val = headingInput.value.trim();
  if (!val) {
    alert('খরচের খাতের নাম লিখুন');
    return;
  }
  state.heading = val;
  render();
});

function addItem() {
  const name = itemName.value.trim();
  let amountStr = itemAmount.value.replace(/,/g, '');
  const amount = parseFloat(amountStr);

  if (!name) {
    alert('খরচের নাম লিখুন');
    itemName.focus();
    return;
  }
  if (isNaN(amount) || amount < 0) {
    alert('সঠিক দাম লিখুন (শুধু সংখ্যা লিখুন)');
    itemAmount.focus();
    return;
  }

  state.items.push({ name, amount });
  render();

  itemName.value = '';
  itemAmount.value = '';
  itemName.focus();
}

addBtn.addEventListener('click', function(e) {
  e.preventDefault();
  addItem();
});

[itemName, itemAmount].forEach(input => {
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addItem();
    }
  });
});

// প্রিন্ট
printBtn.addEventListener('click', () => {
  if (state.items.length === 0) {
    alert('প্রথমে কিছু খরচ যোগ করুন');
    return;
  }
  window.print();
});

// 🔥 টেক্সট কপি করার লজিক
copyTextBtn.addEventListener('click', () => {
  if (state.items.length === 0) {
    alert('প্রথমে কিছু খরচ যোগ করুন');
    return;
  }

  let textToCopy = "";
  const dateStr = document.getElementById('currentDate').textContent;
  const headingStr = state.heading || 'খরচের হিসাব';

  textToCopy += "--------------------------------\n";
  textToCopy += `       ${headingStr}\n`;
  textToCopy += `তারিখ: ${dateStr}\n`;
  textToCopy += "--------------------------------\n";
  textToCopy += "খরচের নাম           দাম\n";
  textToCopy += "--------------------------------\n";

  state.items.forEach(item => {
    let name = item.name;
    let amountStr = formatMoney(item.amount) + " ৳";
    
    // লেখা সোজা রাখার জন্য স্পেস (নোট অ্যাপে পেস্ট করার জন্য)
    let spacesCount = 22 - name.length; 
    if(spacesCount < 2) spacesCount = 2;
    let spaces = " ".repeat(spacesCount);
    
    textToCopy += `${name}${spaces}${amountStr}\n`;
  });

  const total = state.items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  let totalStr = formatMoney(total) + " ৳";
  let totalName = "সর্বমোট = ";
  let totalSpaces = 22 - totalName.length;
  if(totalSpaces < 2) totalSpaces = 2;

  textToCopy += "--------------------------------\n";
  textToCopy += `${totalName}${" ".repeat(totalSpaces)}${totalStr}\n`;
  textToCopy += "--------------------------------\n";

  // ক্লিপবোর্ডে কপি করা
  navigator.clipboard.writeText(textToCopy).then(() => {
    alert('✅ হিসাবটি টেক্সট আকারে কপি হয়েছে!\n\nএখন আপনার প্রিন্টার অ্যাপে গিয়ে পেস্ট (Paste) করুন।');
  }).catch(err => {
    console.error('কপি করা যায়নি: ', err);
    alert('দুঃখিত, কপি করা যায়নি। আবার চেষ্টা করুন।');
  });
});

// সেভ ইমেজ (JPG)
saveImgBtn.addEventListener('click', () => {
  if (state.items.length === 0) {
    alert('প্রথমে কিছু খরচ যোগ করুন');
    return;
  }

  const originalText = saveImgBtn.innerHTML;
  saveImgBtn.innerHTML = '⏳ সেভ হচ্ছে...';
  saveImgBtn.disabled = true;

  html2canvas(printArea, {
    scale: 2,
    backgroundColor: '#ffffff'
  }).then(canvas => {
    const imgData = canvas.toDataURL('image/jpeg', 0.9);
    const link = document.createElement('a');
    link.download = `hisab_${new Date().getTime()}.jpg`;
    link.href = imgData;
    link.click();

    saveImgBtn.innerHTML = originalText;
    saveImgBtn.disabled = false;
  }).catch(err => {
    console.error('ছবি তৈরি করতে সমস্যা হয়েছে:', err);
    alert('দুঃখিত, ছবি সেভ করা যায়নি। আবার চেষ্টা করুন।');
    saveImgBtn.innerHTML = originalText;
    saveImgBtn.disabled = false;
  });
});

// 🔥 শেষের খরচটি মুছে ফেলার লজিক
clearBtn.addEventListener('click', () => {
  if (state.items.length > 0) {
    state.items.pop(); // একদম শেষের আইটেমটি মুছে ফেলবে
    render(); 
  } else {
    alert('মুছে ফেলার জন্য কোনো খরচ নেই!');
  }
});

// ---------- ইনিশিয়ালাইজ ----------
updateCurrentDate(); 
render(); 
