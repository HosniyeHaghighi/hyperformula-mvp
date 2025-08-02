
let hfInstance;

const products = [
    { id: 1, name: "لپ تاپ", price: 25000000 },
    { id: 2, name: "موس", price: 500000 },
    { id: 3, name: "کیبورد", price: 800000 },
    { id: 4, name: "مانیتور", price: 7000000 },
    { id: 5, name: "پرینتر", price: 3000000 }
];


const DISCOUNT_THRESHOLD = 10000000; 
const DISCOUNT_RATE = 0.05; 

function initializeApp() {
    console.log("Initializing invoice app...");

    const options = {
        licenseKey: "gpl-v3",
    };

    try {
        const initialData = [
            ["Product ID", "Quantity", "Unit Price", "Total"], // Row 0 (Headers)
            [1, 1, products[0].price, "=B2*C2"], // Row 1 (First item)
            ["", "", "", ""], // Row 2 (Empty for future items)
            ["", "", "", ""], // Row 3
            ["", "", "", ""], // Row 4
            ["", "", "", ""], // Row 5
            ["Subtotal", "", "", "=SUM(D2:D6)"], // Row 6 (Subtotal calculation)
            ["Tax Rate", 9, "", ""], // Row 7 (Tax rate)
            ["Tax Amount", "", "", "=D7*B8/100"], // Row 8 (Tax calculation)
            ["Grand Total Before Discount", "", "", "=D7+D9"], // Row 9 (Grand Total before discount)
            ["Discount Threshold", DISCOUNT_THRESHOLD, "", ""], // Row 10 (Discount Threshold)
            ["Discount Rate", DISCOUNT_RATE, "", ""], // Row 11 (Discount Rate)
            ["Discount Amount", "", "", `=IF(D10>B11, D10*B12, 0)`], // Row 12 (Conditional Discount)
            ["Final Grand Total", "", "", "=D10-D13"], // Row 13 (Final Grand Total)
        ];

        
        hfInstance = HyperFormula.buildFromArray(initialData, options);
        console.log("HyperFormula instance created successfully");
        
        setupEventListeners();

        updateSummary();
    } catch (error) {
        console.error("Error initializing HyperFormula:", error);
    }
}

function setupEventListeners() {

    document.getElementById("addItemBtn").addEventListener("click", addNewItem);

    document.getElementById("taxRate").addEventListener("input", updateTaxRate);

    setupItemListeners();
}

function setupItemListeners() {
    const itemRows = document.querySelectorAll(".item-row");
    itemRows.forEach((row, index) => {
        const selectElement = row.querySelector(".item-select");
        const quantityInput = row.querySelector(".item-quantity");
        const removeBtn = row.querySelector(".remove-item-btn");

        populateProductDropdown(selectElement);
        
        // Set initial selected product and price
        if (index === 0) {
            selectElement.value = products[0].id;
            row.querySelector(".item-unit-price").value = products[0].price;
        }

        selectElement.addEventListener("change", () => updateProductSelection(row, index + 1));
        quantityInput.addEventListener("input", () => updateItemCalculation(index + 1));
        removeBtn.addEventListener("click", () => removeItem(row, index + 1));
    });
}

function populateProductDropdown(selectElement) {
    selectElement.innerHTML = ""; 
    products.forEach((product) => {
        const option = document.createElement("option");
        option.value = product.id;
        option.textContent = product.name;
        selectElement.appendChild(option);
    });
}

function updateProductSelection(row, rowIndex) {
    try {
        const selectElement = row.querySelector(".item-select");
        const selectedProductId = parseInt(selectElement.value);
        const selectedProduct = products.find(p => p.id === selectedProductId);

        if (selectedProduct) {
            row.querySelector(".item-unit-price").value = selectedProduct.price;
            hfInstance.setCellContents({ col: 0, row: rowIndex, sheet: 0 }, selectedProductId); 
            hfInstance.setCellContents({ col: 2, row: rowIndex, sheet: 0 }, selectedProduct.price); 
            updateItemCalculation(rowIndex);
        }
    } catch (error) {
        console.error("Error updating product selection:", error);
    }
}

function updateItemCalculation(rowIndex) {
    try {
        const itemRow = document.querySelectorAll(".item-row")[rowIndex - 1];
        const quantity = parseFloat(itemRow.querySelector(".item-quantity").value) || 0;
        const unitPrice = parseFloat(itemRow.querySelector(".item-unit-price").value) || 0;

        // Update HyperFormula data (rowIndex + 1 because of header row)
        hfInstance.setCellContents({ col: 1, row: rowIndex, sheet: 0 }, quantity);
        hfInstance.setCellContents({ col: 2, row: rowIndex, sheet: 0 }, unitPrice);

        // Update display
        updateItemDisplay(rowIndex);
        updateSummary();
    } catch (error) {
        console.error("Error updating item calculation:", error);
    }
}

function updateItemDisplay(rowIndex) {
    try {
        const total = hfInstance.getCellValue({ col: 3, row: rowIndex, sheet: 0 }) || 0;
        const itemRow = document.querySelectorAll(".item-row")[rowIndex - 1];
        const totalCell = itemRow.querySelector(".item-total");
        totalCell.textContent = formatCurrency(total);
    } catch (error) {
        console.error("Error updating item display:", error);
    }
}

function updateSummary() {
    try {
        // Get values from HyperFormula
        const subtotal = hfInstance.getCellValue({ col: 3, row: 6, sheet: 0 }) || 0;
        const taxAmount = hfInstance.getCellValue({ col: 3, row: 8, sheet: 0 }) || 0;
        const discountAmount = hfInstance.getCellValue({ col: 3, row: 12, sheet: 0 }) || 0;
        const grandTotal = hfInstance.getCellValue({ col: 3, row: 13, sheet: 0 }) || 0;

        // Update display
        document.getElementById("subtotal").textContent = formatCurrency(subtotal);
        document.getElementById("taxAmount").textContent = formatCurrency(taxAmount);
        document.getElementById("discountAmount").textContent = formatCurrency(discountAmount);
        document.getElementById("grandTotal").textContent = formatCurrency(grandTotal);
    } catch (error) {
        console.error("Error updating summary:", error);
    }
}

function updateTaxRate() {
    try {
        const taxRate = parseFloat(document.getElementById("taxRate").value) || 0;
        hfInstance.setCellContents({ col: 1, row: 7, sheet: 0 }, taxRate);
        updateSummary();
    } catch (error) {
        console.error("Error updating tax rate:", error);
    }
}

function addNewItem() {
    try {
        const tbody = document.getElementById("invoiceItems");
        const currentRows = tbody.children.length;

        if (currentRows >= 5) {
            alert("حداکثر 5 ردیف کالا قابل افزودن است.");
            return;
        }

        const newRow = document.createElement("tr");
        newRow.className = "item-row";
        newRow.innerHTML = `
            <td>
                <select class="item-select">
                    <!-- Options will be populated by JavaScript -->
                </select>
            </td>
            <td><input type="number" class="item-quantity" value="1" min="1"></td>
            <td><input type="number" class="item-unit-price" value="0" readonly></td>
            <td class="item-total">0</td>
            <td><button class="remove-item-btn">حذف</button></td>
        `;

        tbody.appendChild(newRow);

        const rowIndex = currentRows + 1; // HyperFormula row index (1-based, skipping header)

        // Add new row to HyperFormula
        hfInstance.setCellContents({ col: 0, row: rowIndex, sheet: 0 }, products[0].id); // Default product ID
        hfInstance.setCellContents({ col: 1, row: rowIndex, sheet: 0 }, 1); // Default quantity
        hfInstance.setCellContents({ col: 2, row: rowIndex, sheet: 0 }, products[0].price); // Default price
        hfInstance.setCellContents({ col: 3, row: rowIndex, sheet: 0 }, `=B${rowIndex + 1}*C${rowIndex + 1}`); // Total formula

        // Setup listeners for the new row
        const selectElement = newRow.querySelector(".item-select");
        const quantityInput = newRow.querySelector(".item-quantity");
        const removeBtn = newRow.querySelector(".remove-item-btn");

        populateProductDropdown(selectElement);
        selectElement.value = products[0].id; // Set default selected product
        newRow.querySelector(".item-unit-price").value = products[0].price; // Set default price

        selectElement.addEventListener("change", () => updateProductSelection(newRow, rowIndex));
        quantityInput.addEventListener("input", () => updateItemCalculation(rowIndex));
        removeBtn.addEventListener("click", () => removeItem(newRow, rowIndex));

        updateSummary();
    } catch (error) {
        console.error("Error adding new item:", error);
    }
}

function removeItem(row, rowIndex) {
    try {
        const currentRows = document.querySelectorAll(".item-row").length;
        if (currentRows <= 1) {
            alert("حداقل یک ردیف باید باقی بماند");
            return;
        }

        // Clear HyperFormula data for the row being removed
        hfInstance.setCellContents({ col: 0, row: rowIndex, sheet: 0 }, "");
        hfInstance.setCellContents({ col: 1, row: rowIndex, sheet: 0 }, "");
        hfInstance.setCellContents({ col: 2, row: rowIndex, sheet: 0 }, "");
        hfInstance.setCellContents({ col: 3, row: rowIndex, sheet: 0 }, "");

        row.remove();

        // Re-index HyperFormula data for remaining rows (shift up)
        const remainingRows = document.querySelectorAll(".item-row");
        remainingRows.forEach((r, i) => {
            const oldHfRowIndex = i + 1; // Old HyperFormula row index
            const newHfRowIndex = i + 1; // New HyperFormula row index

            if (oldHfRowIndex > rowIndex) {
                const productId = hfInstance.getCellValue({ col: 0, row: oldHfRowIndex, sheet: 0 });
                const quantity = hfInstance.getCellValue({ col: 1, row: oldHfRowIndex, sheet: 0 });
                const unitPrice = hfInstance.getCellValue({ col: 2, row: oldHfRowIndex, sheet: 0 });
                const totalFormula = hfInstance.getCellFormula({ col: 3, row: oldHfRowIndex, sheet: 0 });

                hfInstance.setCellContents({ col: 0, row: oldHfRowIndex, sheet: 0 }, "");
                hfInstance.setCellContents({ col: 1, row: oldHfRowIndex, sheet: 0 }, "");
                hfInstance.setCellContents({ col: 2, row: oldHfRowIndex, sheet: 0 }, "");
                hfInstance.setCellContents({ col: 3, row: oldHfRowIndex, sheet: 0 }, "");

                // Set contents to new row in HF
                hfInstance.setCellContents({ col: 0, row: newHfRowIndex, sheet: 0 }, productId);
                hfInstance.setCellContents({ col: 1, row: newHfRowIndex, sheet: 0 }, quantity);
                hfInstance.setCellContents({ col: 2, row: newHfRowIndex, sheet: 0 }, unitPrice);
                // Adjust formula if it refers to absolute rows
                if (totalFormula) {
                    const newTotalFormula = totalFormula.replace(/B(\d+)/g, (match, p1) => `B${parseInt(p1) - 1}`)
                                                        .replace(/C(\d+)/g, (match, p1) => `C${parseInt(p1) - 1}`);
                    hfInstance.setCellContents({ col: 3, row: newHfRowIndex, sheet: 0 }, newTotalFormula);
                }
            }
            // Update event listeners for shifted rows
            const selectElement = r.querySelector(".item-select");
            const quantityInput = r.querySelector(".item-quantity");
            const removeBtn = r.querySelector(".remove-item-btn");

            // Remove old listeners to prevent duplicates
            const oldSelectListener = selectElement._listener;
            if (oldSelectListener) selectElement.removeEventListener("change", oldSelectListener);
            const oldQuantityListener = quantityInput._listener;
            if (oldQuantityListener) quantityInput.removeEventListener("input", oldQuantityListener);
            const oldRemoveListener = removeBtn._listener;
            if (oldRemoveListener) removeBtn.removeEventListener("click", oldRemoveListener);

            // Add new listeners with updated rowIndex
            const newSelectListener = () => updateProductSelection(r, newHfRowIndex);
            selectElement.addEventListener("change", newSelectListener);
            selectElement._listener = newSelectListener;

            const newQuantityListener = () => updateItemCalculation(newHfRowIndex);
            quantityInput.addEventListener("input", newQuantityListener);
            quantityInput._listener = newQuantityListener;

            const newRemoveListener = () => removeItem(r, newHfRowIndex);
            removeBtn.addEventListener("click", newRemoveListener);
            removeBtn._listener = newRemoveListener;
        });

        updateSummary();
    } catch (error) {
        console.error("Error removing item:", error);
    }
}

function formatCurrency(amount) {
    return new Intl.NumberFormat("fa-IR").format(Math.round(amount));
}

document.addEventListener("DOMContentLoaded", function () {
    // Wait a bit for HyperFormula to load from CDN
    setTimeout(initializeApp, 100);
});


