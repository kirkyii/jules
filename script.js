document.addEventListener('DOMContentLoaded', () => {
    const generateGridBtn = document.getElementById('generate-grid');
    const seatingChart = document.getElementById('seating-chart');
    const studentNameInput = document.getElementById('student-name');
    const addStudentBtn = document.getElementById('add-student');
    const studentList = document.getElementById('student-list');
    const rowsInput = document.getElementById('rows');
    const colsInput = document.getElementById('cols');
    const randomizeBtn = document.getElementById('randomize');
    const exportChartBtn = document.getElementById('export-chart');

    const exportChart = () => {
        seatingChart.style.border = 'none';
        html2canvas(seatingChart, {
            backgroundColor: "#ffffff",
            onclone: (document) => {
                const clonedChart = document.getElementById('seating-chart');
                clonedChart.style.border = '2px solid #ccc';
            }
        }).then(canvas => {
            const link = document.createElement('a');
            link.download = 'seating-chart.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
            seatingChart.style.border = '2px dashed #ccc';
        });
    };

    const randomizeSeating = () => {
        const studentsToPlace = Array.from(studentList.querySelectorAll('.student'));
        const emptySeats = Array.from(seatingChart.querySelectorAll('.seat:empty'));
        for (let i = studentsToPlace.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [studentsToPlace[i], studentsToPlace[j]] = [studentsToPlace[j], studentsToPlace[i]];
        }
        studentsToPlace.forEach((student, index) => {
            if (emptySeats[index]) {
                emptySeats[index].appendChild(student);
            }
        });
        setupDragAndDrop();
    };

    const generateGrid = () => {
        const rows = rowsInput.value;
        const cols = colsInput.value;
        seatingChart.innerHTML = '';
        seatingChart.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
        seatingChart.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
        for (let i = 0; i < rows * cols; i++) {
            const seat = document.createElement('div');
            seat.classList.add('seat', 'dropzone');
            seat.dataset.seatId = i;
            seatingChart.appendChild(seat);
        }
    };

    let draggedStudent = null;

    const setupDragAndDrop = () => {
        document.querySelectorAll('.student').forEach(student => {
            student.removeEventListener('dragstart', handleDragStart);
            student.removeEventListener('dragend', handleDragEnd);
            student.addEventListener('dragstart', handleDragStart);
            student.addEventListener('dragend', handleDragEnd);
        });

        document.querySelectorAll('.dropzone').forEach(zone => {
            zone.removeEventListener('dragover', handleDragOver);
            zone.removeEventListener('dragleave', handleDragLeave);
            zone.removeEventListener('drop', handleDrop);
            zone.addEventListener('dragover', handleDragOver);
            zone.addEventListener('dragleave', handleDragLeave);
            zone.addEventListener('drop', handleDrop);
        });
    };

    const handleDragStart = (e) => {
        draggedStudent = e.target;
        setTimeout(() => e.target.classList.add('dragging'), 0);
    };

    const handleDragEnd = (e) => {
        e.target.classList.remove('dragging');
        draggedStudent = null;
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        const dropzone = e.target.closest('.dropzone');
        if (dropzone) {
            dropzone.classList.add('over');
        }
    };

    const handleDragLeave = (e) => {
        const dropzone = e.target.closest('.dropzone');
        if (dropzone) {
            dropzone.classList.remove('over');
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        if (!draggedStudent) return;

        const dropzone = e.target.closest('.dropzone');
        if (!dropzone) return;

        dropzone.classList.remove('over');
        const sourceParent = draggedStudent.parentElement;

        const studentInSeat = dropzone.classList.contains('seat') ? dropzone.firstElementChild : null;

        if (studentInSeat === draggedStudent) return;

        if (dropzone.classList.contains('seat')) {
            dropzone.appendChild(draggedStudent);
            if (studentInSeat) {
                if (sourceParent && sourceParent.classList.contains('seat')) {
                    sourceParent.appendChild(studentInSeat);
                } else {
                    studentList.appendChild(studentInSeat);
                }
            }
        } else if (dropzone.id === 'student-list') {
            dropzone.appendChild(draggedStudent);
        }

        setupDragAndDrop();
    };

    const addStudent = () => {
        const name = studentNameInput.value.trim();
        if (name) {
            const student = document.createElement('div');
            student.textContent = name;
            student.classList.add('student');
            student.setAttribute('draggable', true);
            student.dataset.studentName = name;
            studentList.appendChild(student);
            studentNameInput.value = '';
            setupDragAndDrop();
        }
    };

    generateGridBtn.addEventListener('click', () => {
        generateGrid();
        setupDragAndDrop();
    });
    addStudentBtn.addEventListener('click', addStudent);
    studentNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addStudent();
        }
    });
    randomizeBtn.addEventListener('click', randomizeSeating);
    exportChartBtn.addEventListener('click', exportChart);

    // Initial setup
    generateGrid();
    setupDragAndDrop();
});