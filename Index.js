$(document).ready(function () {
  let index = 0;

  const menu = [
    { name: "Margherita Pizza", price: 349 },
    { name: "Farmers Pizza", price: 399 },
    { name: "Arrabiatta Pizza", price: 399 },
    { name: "Paneer Makhani Indiana", price: 449 },
    { name: "Spicy Paneer", price: 449 },
    { name: "Peri Peri Vegetable", price: 399 },
    { name: "Pesto Veg", price: 399 },
    { name: "Bbq Paneer Pizza", price: 499 },
    { name: "Cheese Loaded", price: 549 },
    { name: "Aglio-Olio", price: 449 },
    { name: "Exotic Veg Pizza", price: 649 },
    { name: "Margherita Pizza With Bocconcini Cheese", price: 499 },
    { name: "Pesto Fresh Mozzarella Delight", price: 499 },
    { name: "Margherita Pizza With Fresh Mozzarella Cheese", price: 499 },
  ];

  function getOptions() {
    return menu
      .map(
        (item) =>
          `<option value="${item.price}">${item.name} (₹${item.price})</option>`,
      )
      .join("");
  }

  function addRow() {
    let row = `
      <tr id="row${index}">
        <td>
          <select id="item${index}" class="form-select">
            <option value="">Select Item</option>
            ${getOptions()}
          </select>
        </td>
        <td><input value="12.5" class="form-control" disabled></td>
        <td><input id="qty${index}" type="number" value="1" class="form-control"></td>
        <td><input id="rate${index}" class="form-control" disabled></td>
        <td><input id="total${index}" class="form-control" disabled></td>
        <td><input id="cgst${index}" class="form-control" disabled></td>
        <td><input id="sgst${index}" class="form-control" disabled></td>
        <td><input id="grand${index}" class="form-control" disabled></td>
        <td><button class="btn btn-danger removeBtn" data-index="${index}">X</button></td>
      </tr>`;

    $("#invoiceBody").append(row);
    bindEvents(index);
    index++;
  }

  function bindEvents(i) {
    $(`#item${i}`).change(function () {
      let price = parseFloat($(this).val()) || 0;
      $(`#rate${i}`).val(price);
      calculate(i);
    });

    $(`#qty${i}`).on("input", function () {
      calculate(i);
    });
  }

  function calculate(i) {
    let qty = parseFloat($(`#qty${i}`).val()) || 0;
    let rate = parseFloat($(`#rate${i}`).val()) || 0;
    let gst = 12.5;

    let total = qty * rate;
    let cgst = (total * gst) / 100 / 2;
    let sgst = (total * gst) / 100 / 2;
    let grand = total + cgst + sgst;

    $(`#total${i}`).val(total.toFixed(2));
    $(`#cgst${i}`).val(cgst.toFixed(2));
    $(`#sgst${i}`).val(sgst.toFixed(2));
    $(`#grand${i}`).val(grand.toFixed(2));

    updateTotals();
  }

  function updateTotals() {
    let total = 0,
      cgst = 0,
      sgst = 0;

    $("#invoiceBody tr").each(function () {
      let id = $(this).attr("id").replace("row", "");
      total += parseFloat($(`#total${id}`).val()) || 0;
      cgst += parseFloat($(`#cgst${id}`).val()) || 0;
      sgst += parseFloat($(`#sgst${id}`).val()) || 0;
    });

    $("#totalAmount").text(total.toFixed(2));
    $("#totalCGST").text(cgst.toFixed(2));
    $("#totalGST").text((cgst + sgst).toFixed(2));
    $("#grandTotal").text((total + cgst + sgst).toFixed(2));
  }

  $("#add").click(addRow);

  $(document).on("click", ".removeBtn", function () {
    let id = $(this).data("index");
    $(`#row${id}`).remove();
    updateTotals();
  });

  // ✅ SAVE DATA WITH DATE
  $("#save").click(function () {
    let rows = $("#invoiceBody tr");
    let data = JSON.parse(localStorage.getItem("invoiceData")) || [];

    let now = new Date();
    let currentDate =
      now.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }) +
      " " +
      now.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    let invoice = {
      date: currentDate,
      items: [],
    };

    rows.each(function () {
      let id = $(this).attr("id").replace("row", "");

      let item = $(`#item${id} option:selected`).text();
      let qty = $(`#qty${id}`).val();
      let rate = $(`#rate${id}`).val();
      let cgst = $(`#cgst${id}`).val();
      let sgst = $(`#sgst${id}`).val();
      let total = $(`#total${id}`).val();

      if (item === "Select Item" || !qty || !rate || rate == 0) return;

      invoice.items.push({
        item,
        qty,
        rate,
        cgst,
        sgst,
        total,
      });
    });

    if (invoice.items.length === 0) {
      alert("Add items first!");
      return;
    }

    data.push(invoice);
    localStorage.setItem("invoiceData", JSON.stringify(data));

    displaySavedData();
    $("#invoiceBody").empty();
    addRow();
  });

  // ✅ DISPLAY SAVED DATA GROUPED BY DATE
  function displaySavedData() {
    let data = JSON.parse(localStorage.getItem("invoiceData")) || [];
    let html = "";

    data.forEach((invoice, index) => {
      // 🔵 Date Header + Delete Button
      html += `
      <tr class="table-primary">
        <th colspan="6" class="text-start">
          📅 ${invoice.date}
        </th>
        <th colspan="2" class="text-end">
          <button class="btn btn-danger btn-sm deleteInvoice" data-index="${index}">
            <i class="bi bi-trash"></i> Delete
          </button>
        </th>
      </tr>
    `;

      // ⚫ Column Headers
      html += `
      <tr class="table-dark text-center">
        <th>Item</th>
        <th>GST %</th>
        <th>Qty</th>
        <th>Rate</th>
        <th>Total</th>
        <th>CGST</th>
        <th>SGST</th>
        <th>Grand Total</th>
      </tr>
    `;

      // 🟢 Data Rows
      invoice.items.forEach((item) => {
        let grand =
          parseFloat(item.total) +
          parseFloat(item.cgst) +
          parseFloat(item.sgst);

        html += `
        <tr>
          <td>${item.item}</td>
          <td>12.5%</td>
          <td>${item.qty}</td>
          <td>₹${item.rate}</td>
          <td>₹${item.total}</td>
          <td>₹${item.cgst}</td>
          <td>₹${item.sgst}</td>
          <td class="fw-bold">₹${grand.toFixed(2)}</td>
        </tr>
      `;
      });

      html += `<tr><td colspan="8"></td></tr>`;
    });

    $("#savedTable").html(html);
  }

  // ✅ PDF GENERATION
  $("#downloadPDF").click(function () {
    let data = JSON.parse(localStorage.getItem("invoiceData")) || [];

    if (data.length === 0) {
      alert("No data!");
      return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    let y = 15;

    doc.setFontSize(16);
    doc.text("Invoice Records", 14, y);
    y += 10;

    data.forEach((invoice) => {
      doc.setFontSize(12);
      doc.text("Date: " + invoice.date, 14, y);
      y += 5;

      let rows = invoice.items.map((item) => {
        let grand =
          parseFloat(item.total) +
          parseFloat(item.cgst) +
          parseFloat(item.sgst);

        return [
          item.item,
          "12.5%",
          item.qty,
          "₹" + item.rate,
          "₹" + item.total,
          "₹" + item.cgst,
          "₹" + item.sgst,
          "₹" + grand.toFixed(2),
        ];
      });

      doc.autoTable({
        head: [
          ["Item", "GST", "Qty", "Rate", "Total", "CGST", "SGST", "Grand"],
        ],
        body: rows,
        startY: y,
      });

      y = doc.lastAutoTable.finalY + 10;
    });

    doc.save("invoice.pdf");
  });

  // ✅ DELETE INVOICE (FIXED)
  $(document).on("click", ".deleteInvoice", function () {
    let idx = $(this).data("index");

    let data = JSON.parse(localStorage.getItem("invoiceData")) || [];

    if (!data[idx]) return; // safety check

    if (confirm("Are you sure you want to delete this invoice?")) {
      data.splice(idx, 1);
      localStorage.setItem("invoiceData", JSON.stringify(data));

      displaySavedData(); // refresh UI
    }
  });

  addRow();
  displaySavedData();
});
