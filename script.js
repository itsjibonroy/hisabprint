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
    // colspan=2 করা হলো কারণ এখন আর ৩টি কলাম নেই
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
      // 🔥 ডিলিট বাটনের td বাদ দেওয়া হলো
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
  
  // 🔥 সর্বমোটের ক্ষেত্রেও সংখ্যা এবং ৳ আলাদা করা হলো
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

// 🔥 ডিলিট বাটন লজিক মুছে ফেলা হলো (expenseBody.addEventListener)

// প্রিন্ট
printBtn.addEventListener('click', () => {
  if (state.items.length === 0) {
    alert('প্রথমে কিছু খরচ যোগ করুন');
    return;
  }
  window.print();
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

// 🔥 শেষের খরচটি মুছে ফেলার লজিক (Undo)
clearBtn.addEventListener('click', () => {
  if (state.items.length > 0) {
    // state.items এর ভেতরে থাকা একদম শেষের আইটেমটি মুছে ফেলবে
    state.items.pop();
    render(); // স্ক্রিন আপডেট করবে
  } else {
    alert('মুছে ফেলার জন্য কোনো খরচ নেই!');
  }
});
});

// ---------- ইনিশিয়ালাইজ ----------
updateCurrentDate(); // পেজ লোড হলেই তারিখ আপডেট হবে
render(); // সবশেষে রেন্ডার হবে
