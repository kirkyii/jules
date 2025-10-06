document.addEventListener('DOMContentLoaded', () => {
    const generateBtn = document.getElementById('generate-btn');
    const studentsTextarea = document.getElementById('students');
    const rowsInput = document.getElementById('rows');
    const colsInput = document.getElementById('cols');
    const seatingChartContainer = document.getElementById('seating-chart');
    const exportBtn = document.getElementById('export-btn');

    generateBtn.addEventListener('click', () => {
        // 1. 讀取學生名單並過濾掉空行
        const students = studentsTextarea.value.split('\n').filter(name => name.trim() !== '');

        // 2. 獲取行列數
        const rows = parseInt(rowsInput.value, 10);
        const cols = parseInt(colsInput.value, 10);
        const totalSeats = rows * cols;

        if (students.length === 0) {
            alert('請至少輸入一位學生！');
            return;
        }

        // 3. 隨機打亂學生名單 (Fisher-Yates Shuffle)
        const shuffledStudents = [...students];
        for (let i = shuffledStudents.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffledStudents[i], shuffledStudents[j]] = [shuffledStudents[j], shuffledStudents[i]];
        }

        // 4. 建立座位表陣列
        const seatingChart = [];
        for (let i = 0; i < totalSeats; i++) {
            if (i < shuffledStudents.length) {
                seatingChart.push(shuffledStudents[i]);
            } else {
                seatingChart.push(null); // 代表空位
            }
        }

        // 視覺化座位表
        displaySeatingChart(seatingChart, rows, cols);
    });

    exportBtn.addEventListener('click', () => {
        if (seatingChartContainer.innerHTML.trim() === '') {
            alert('請先生成座位表，再進行匯出！');
            return;
        }

        html2canvas(seatingChartContainer, {
            scale: 2 // 提高解析度，讓圖片更清晰
        }).then(canvas => {
            const link = document.createElement('a');
            link.download = 'seating-chart.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
        });
    });

    function displaySeatingChart(chart, rows, cols) {
        seatingChartContainer.innerHTML = '';
        seatingChartContainer.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

        let draggedItem = null;

        chart.forEach(studentName => {
            const seatElement = document.createElement('div');
            seatElement.classList.add('seat');
            seatElement.setAttribute('draggable', true);

            if (studentName) {
                seatElement.textContent = studentName;
            } else {
                seatElement.textContent = '空位';
                seatElement.classList.add('empty');
            }

            // Drag and Drop Event Listeners
            seatElement.addEventListener('dragstart', (e) => {
                draggedItem = e.target;
                setTimeout(() => e.target.style.opacity = '0.5', 0);
            });

            seatElement.addEventListener('dragend', (e) => {
                e.target.style.opacity = '1';
                draggedItem = null;
            });

            seatElement.addEventListener('dragover', (e) => {
                e.preventDefault();
            });

            seatElement.addEventListener('drop', (e) => {
                e.preventDefault();
                if (draggedItem && draggedItem !== e.target) {
                    // Swap content and classes
                    const tempContent = e.target.textContent;
                    const tempIsEmpty = e.target.classList.contains('empty');

                    e.target.textContent = draggedItem.textContent;
                    draggedItem.textContent = tempContent;

                    if (draggedItem.classList.contains('empty')) {
                        e.target.classList.add('empty');
                    } else {
                        e.target.classList.remove('empty');
                    }

                    if (tempIsEmpty) {
                        draggedItem.classList.add('empty');
                    } else {
                        draggedItem.classList.remove('empty');
                    }
                }
            });

            seatingChartContainer.appendChild(seatElement);
        });
    }
});