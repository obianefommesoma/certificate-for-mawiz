document.addEventListener('DOMContentLoaded', () => {
    // Input elements
    const studentNameInput = document.getElementById('studentName');
    const studentIdInput = document.getElementById('studentId');
    const courseNameInput = document.getElementById('courseName');
    const gradeInput = document.getElementById('grade');
    const completionDateInput = document.getElementById('completionDate');
    const issueDateInput = document.getElementById('issueDate');
    
    // --- URL Parameter Support --- //
    const urlParams = new URLSearchParams(window.location.search);
    const urlName = urlParams.get('name');
    const urlId = urlParams.get('id');

    if (urlName) {
        studentNameInput.value = urlName;
        certName.textContent = urlName;
    }
    if (urlId) {
        studentIdInput.value = urlId;
        certId.textContent = urlId;
    }
    
    // Certificate elements
    const certName = document.getElementById('certName');
    const certId = document.getElementById('certId');
    const certCourse = document.getElementById('certCourse');
    const certMonth = document.getElementById('certMonth');
    const certYear = document.getElementById('certYear');
    const certGrade = document.getElementById('certGrade');
    const certDate = document.getElementById('certDate');
    const qrCodeContainer = document.getElementById('qrcode');
    
    // Buttons
    const downloadBtn = document.getElementById('downloadBtn');
    const printBtn = document.getElementById('printBtn');
    
    // Default values mapping
    const defaultValues = {
        name: '[Student Name]',
        id: '[Student ID]',
        course: '[Course / Program Name]'
    };

    // Color constants
    const COLOR_NAVY = 'var(--cert-border)';
    const COLOR_MUTED = '#94a3b8';

    // Set initial dates
    const today = new Date();
    issueDateInput.valueAsDate = today;
    completionDateInput.valueAsDate = today;
    
    // Helper to format date
    const formatDate = (dateString) => {
        if (!dateString) return '';
        const d = new Date(dateString);
        // Fix timezone offset issue when parsing date input
        d.setMinutes(d.getMinutes() + d.getTimezoneOffset());
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return d.toLocaleDateString('en-US', options);
    };

    // Helper to extract month and year
    const getMonthYear = (dateString) => {
        if (!dateString) return { month: '[Month]', year: '[Year]' };
        const d = new Date(dateString);
        d.setMinutes(d.getMinutes() + d.getTimezoneOffset());
        return {
            month: d.toLocaleDateString('en-US', { month: 'long' }),
            year: d.getFullYear()
        };
    };

    // Initialize dates
    certDate.textContent = formatDate(issueDateInput.value);
    const initialMY = getMonthYear(completionDateInput.value);
    certMonth.textContent = initialMY.month;
    certYear.textContent = initialMY.year;

    // QR Code Instance
    let qrcode = new QRCode(qrCodeContainer, {
        text: "Mawiz Technologies - Verification Pending",
        width: 80,
        height: 80,
        colorDark : "#0A192F",
        colorLight : "#ffffff",
        correctLevel : QRCode.CorrectLevel.H
    });

    // Update QR Code
    const updateQRCode = () => {
        const name = studentNameInput.value.trim() || 'Unknown Student';
        const id = studentIdInput.value.trim() || 'Unknown ID';
        const course = courseNameInput.value.trim() || 'Unknown Course';
        const grade = gradeInput.value;
        const month = certMonth.textContent;
        const year = certYear.textContent;
        const date = certDate.textContent;
        
        // Data to encode in QR
        const verifyData = `MAWIZ VERIFICATION\nName: ${name}\nID: ${id}\nCourse: ${course}\nCompleted: ${month} ${year}\nGrade: ${grade}\nIssued: ${date}`;
        
        qrcode.clear();
        qrcode.makeCode(verifyData);
    };

    // Generic updater function for text inputs
    const setupLiveUpdate = (inputEl, targetEl, defaultText, isItalic = false) => {
        inputEl.addEventListener('input', (e) => {
            const val = e.target.value.trim();
            if (val) {
                targetEl.textContent = val;
                targetEl.style.color = COLOR_NAVY;
                if(isItalic) targetEl.style.fontStyle = 'italic';
            } else {
                targetEl.textContent = defaultText;
                targetEl.style.color = COLOR_MUTED;
                targetEl.style.fontStyle = 'normal';
            }
            updateQRCode();
        });
    };

    // Set up live updates
    setupLiveUpdate(studentNameInput, certName, defaultValues.name, true);
    setupLiveUpdate(studentIdInput, certId, defaultValues.id);
    setupLiveUpdate(courseNameInput, certCourse, defaultValues.course);

    // Grade update
    gradeInput.addEventListener('change', (e) => {
        certGrade.textContent = e.target.value;
        updateQRCode();
    });

    // Date updates
    issueDateInput.addEventListener('change', (e) => {
        if(e.target.value) {
            certDate.textContent = formatDate(e.target.value);
            updateQRCode();
        }
    });

    completionDateInput.addEventListener('change', (e) => {
        if(e.target.value) {
            const my = getMonthYear(e.target.value);
            certMonth.textContent = my.month;
            certYear.textContent = my.year;
            updateQRCode();
        }
    });

    // Initial QR Code setup
    setTimeout(updateQRCode, 100);

    // Handle Print
    printBtn.addEventListener('click', () => {
        const certElement = document.getElementById('certificate');
        const printContainer = document.querySelector('.print-container');
        
        printContainer.innerHTML = '';
        const clone = certElement.cloneNode(true);
        clone.removeAttribute('id');
        
        // The QR code canvas isn't cloned automatically, we need to convert it to image for the clone
        const qrCanvas = certElement.querySelector('#qrcode canvas');
        if(qrCanvas) {
            const qrImage = new Image();
            qrImage.src = qrCanvas.toDataURL('image/png');
            const cloneQrContainer = clone.querySelector('#qrcode');
            cloneQrContainer.innerHTML = '';
            cloneQrContainer.appendChild(qrImage);
        }

        printContainer.appendChild(clone);
        window.print();
    });

    // Handle Download Image (using html2canvas)
    downloadBtn.addEventListener('click', () => {
        const certElement = document.getElementById('certificate');
        
        const originalTransform = certElement.style.transform;
        certElement.style.transform = 'scale(1)';
        
        const originalBtnText = downloadBtn.innerHTML;
        downloadBtn.innerHTML = 'Generating...';
        downloadBtn.disabled = true;

        // Pre-warm the logo image to ensure it's in cache
        const logoImg = document.querySelector('.cert-logo-img');
        if (logoImg && !logoImg.complete) {
            logoImg.onload = () => console.log('Logo warmed');
        }

        setTimeout(() => {
            html2canvas(certElement, {
                scale: 3, // Even higher resolution
                backgroundColor: '#ffffff',
                logging: true, // Enable logging to see errors in console
                useCORS: true,
                allowTaint: true,
                letterRendering: true,
                imageTimeout: 15000, // Long timeout for images
            }).then(canvas => {
                certElement.style.transform = originalTransform;
                
                const image = canvas.toDataURL('image/png', 1.0);
                const link = document.createElement('a');
                
                const nameVal = studentNameInput.value.trim();
                const fileName = nameVal ? `Mawiz_Certificate_${nameVal.replace(/\s+/g, '_')}.png` : 'Mawiz_Certificate.png';
                
                link.download = fileName;
                link.href = image;
                link.click();
                
                downloadBtn.innerHTML = originalBtnText;
                downloadBtn.disabled = false;
            }).catch(err => {
                console.error('Error generating image:', err);
                alert('There was an error generating your certificate. Please try the Print option instead.');
                
                certElement.style.transform = originalTransform;
                downloadBtn.innerHTML = originalBtnText;
                downloadBtn.disabled = false;
            });
        }, 100);
    });
});
